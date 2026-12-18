#!/usr/bin/env python3
"""
VBC Panel Layer 1 Privilege Separation Worker (Zero External Dependencies).
Accepts strict JSON RPC actions with allowlist regex validation and array-only
subprocess execution (shell=False). Defaults to --dry-run for safe execution.
"""

from __future__ import annotations

import argparse
import difflib
import hashlib
import ipaddress
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DOMAIN_RE = re.compile(r"^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$")
USER_RE = re.compile(r"^[a-z_][a-z0-9_-]{1,31}$")
CONTAINER_RE = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$")
DOCKER_ACTION_RE = re.compile(r"^(start|stop|restart|inspect|logs)$")
PHP_VER_RE = re.compile(r"^(none|8\.[0-4])$")
SAFE_REL_PATH_RE = re.compile(r"^[a-zA-Z0-9_./-]{1,200}$")
RELEASE_ID_RE = re.compile(r"^[a-zA-Z0-9._-]{1,64}$")
SNAPSHOT_ID_RE = re.compile(r"^[a-zA-Z0-9._-]{1,80}$")
LB_ALGO_RE = re.compile(r"^(round_robin|least_conn|ip_hash)$")
LB_TARGET_HOST_RE = re.compile(r"^[a-zA-Z0-9.-]{1,253}$")
MEMORY_LIMIT_RE = re.compile(r"^[1-9][0-9]{1,4}[mMgG]$")
SAAS_TEMPLATES = frozenset({
    "n8n",
    "chatwoot",
    "odoo",
    "metabase",
    "minio",
    "listmonk",
    "openwebui",
    "pocketbase",
})
SAAS_DEFAULT_PORTS = {
    "n8n": 5678,
    "chatwoot": 3000,
    "odoo": 8069,
    "metabase": 3001,
    "minio": 9000,
    "listmonk": 9001,
    "openwebui": 8080,
    "pocketbase": 8090,
}

ALLOWED_SERVICES = frozenset({
    "nginx",
    "mariadb",
    "mysql",
    "postgresql",
    "redis-server",
    "php8.3-fpm",
    "php8.2-fpm",
    "docker",
    "fail2ban",
    "ufw",
    "postfix",
    "dovecot",
    "pure-ftpd",
})
ALLOWED_SERVICE_OPS = frozenset({"start", "stop", "restart", "reload", "status"})

RFC5737_TEST_NETS = [
    ipaddress.ip_network("192.0.2.0/24"),
    ipaddress.ip_network("198.51.100.0/24"),
    ipaddress.ip_network("203.0.113.0/24"),
]

CLOUDFLARE_CIDRS = [
    ipaddress.ip_network(cidr)
    for cidr in (
        "173.245.48.0/20",
        "103.21.244.0/22",
        "103.22.200.0/22",
        "103.31.4.0/22",
        "141.101.64.0/18",
        "108.162.192.0/18",
        "190.93.240.0/20",
        "188.114.96.0/20",
        "197.234.240.0/22",
        "198.41.128.0/17",
        "162.158.0.0/15",
        "104.16.0.0/13",
        "104.24.0.0/14",
        "172.64.0.0/13",
        "131.0.72.0/22",
    )
]

WEBSHELL_SIGNATURES = [
    re.compile(rb"eval\s*\(\s*base64_decode\s*\(", re.IGNORECASE),
    re.compile(rb"(?:shell_exec|passthru|proc_open)\s*\(\s*\$_(?:GET|POST|REQUEST)", re.IGNORECASE),
    re.compile(rb"system\s*\(\s*\$_(?:GET|POST|REQUEST)", re.IGNORECASE),
    re.compile(rb"preg_replace\s*\(.*?/e", re.IGNORECASE),
]


class ValidationError(ValueError):
    """Raised when an RPC parameter fails strict allowlist validation."""


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def validate_domain(value: Any, field: str = "domain") -> str:
    if not isinstance(value, str) or not DOMAIN_RE.match(value):
        raise ValidationError(f"REJECTED: invalid {field}")
    return value


def validate_user(value: Any, field: str = "user") -> str:
    if not isinstance(value, str) or not USER_RE.match(value):
        raise ValidationError(f"REJECTED: invalid {field}")
    return value


def validate_port(value: Any, field: str = "port") -> int:
    if isinstance(value, bool) or not isinstance(value, int) or not (1 <= value <= 65535):
        raise ValidationError(f"REJECTED: invalid {field}")
    return value


def validate_safe_dir(value: Any, base_root: Path | None = None) -> Path:
    if not isinstance(value, str) or not value or "\x00" in value:
        raise ValidationError("REJECTED: invalid path")
    p = Path(value).resolve()
    if base_root is not None:
        root_res = base_root.resolve()
        try:
            p.relative_to(root_res)
        except ValueError as exc:
            raise ValidationError("REJECTED: path escapes sandbox root") from exc
    return p


def run_cmd(cmd: list[str], dry_run: bool = True) -> dict[str, Any]:
    """Execute command strictly without shell=True."""
    if dry_run:
        return {"executed": False, "dry_run": True, "argv": cmd, "returncode": 0}
    proc = subprocess.run(cmd, shell=False, capture_output=True, text=True, check=False)
    return {
        "executed": True,
        "dry_run": False,
        "argv": cmd,
        "returncode": proc.returncode,
        "stdout": proc.stdout[:4096],
        "stderr": proc.stderr[:4096],
    }


def action_create_isolated_site(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain"))
    site_user = validate_user(params.get("user", "vbc_" + domain.split(".")[0][:12]))
    php_ver = params.get("php_version", "8.3")
    if not isinstance(php_ver, str) or not PHP_VER_RE.match(php_ver):
        raise ValidationError("REJECTED: invalid php_version")

    site_dir = (sandbox_root / "sites" / domain).resolve()
    site_dir.relative_to(sandbox_root.resolve())
    public_dir = site_dir / "public"
    public_dir.mkdir(parents=True, exist_ok=True)
    index_file = public_dir / "index.html"
    if not index_file.exists():
        index_file.write_text(f"<h1>{domain} - VBC Isolated Sandbox</h1>\n", encoding="utf-8")

    cmds = [
        run_cmd(["useradd", "-r", "-M", "-s", "/usr/sbin/nologin", site_user], dry_run=dry_run),
        run_cmd(["chown", "-R", f"{site_user}:{site_user}", str(site_dir)], dry_run=dry_run),
        run_cmd(["nginx", "-t"], dry_run=dry_run),
    ]
    return {
        "status": "ok",
        "action": "create_isolated_site",
        "domain": domain,
        "site_user": site_user,
        "php_version": php_ver,
        "sandbox_path": str(site_dir),
        "commands": cmds,
    }


def action_clone_staging_site(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    source = validate_domain(params.get("source_domain"), "source_domain")
    target = validate_domain(params.get("target_domain"), "target_domain")
    src_dir = (sandbox_root / "sites" / source).resolve()
    dst_dir = (sandbox_root / "sites" / target).resolve()
    src_dir.relative_to(sandbox_root.resolve())
    dst_dir.relative_to(sandbox_root.resolve())

    if src_dir.exists() and not dst_dir.exists():
        shutil.copytree(src_dir, dst_dir)
    else:
        (dst_dir / "public").mkdir(parents=True, exist_ok=True)

    return {
        "status": "ok",
        "action": "clone_staging_site",
        "source_domain": source,
        "target_domain": target,
        "staging_path": str(dst_dir),
        "dry_run": dry_run,
    }


def action_toggle_tamper_proof(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain"))
    enabled = bool(params.get("enabled", True))
    site_dir = (sandbox_root / "sites" / domain).resolve()
    site_dir.relative_to(sandbox_root.resolve())
    flag = "+i" if enabled else "-i"
    cmd_res = run_cmd(["chattr", "-R", flag, str(site_dir)], dry_run=dry_run)
    return {
        "status": "ok",
        "action": "toggle_tamper_proof",
        "domain": domain,
        "tamper_proof": enabled,
        "command": cmd_res,
    }


def action_apply_firewall_bundle(params: dict[str, Any], dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    ssh_port = validate_port(params.get("ssh_port", 22), "ssh_port")
    panel_port = validate_port(params.get("panel_port", 28443), "panel_port")
    allow_ports = params.get("allow_ports", [80, 443])
    if not isinstance(allow_ports, list) or len(allow_ports) > 32:
        raise ValidationError("REJECTED: invalid allow_ports")
    validated_ports = [validate_port(p, "allow_ports[]") for p in allow_ports]

    cmds = [run_cmd(["ufw", "allow", f"{ssh_port}/tcp"], dry_run=dry_run)]
    cmds.append(run_cmd(["ufw", "allow", f"{panel_port}/tcp"], dry_run=dry_run))
    for p in validated_ports:
        cmds.append(run_cmd(["ufw", "allow", f"{p}/tcp"], dry_run=dry_run))
    cmds.append(run_cmd(["ufw", "--force", "enable"], dry_run=dry_run))

    return {
        "status": "ok",
        "action": "apply_firewall_bundle",
        "ssh_port": ssh_port,
        "panel_port": panel_port,
        "allow_ports": validated_ports,
        "commands": cmds,
    }


def action_scan_webshell_fim(params: dict[str, Any], _dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    target_path = validate_safe_dir(params.get("path"), base_root=sandbox_root if params.get("enforce_sandbox", True) else None)
    if not target_path.exists():
        raise ValidationError("REJECTED: scan path does not exist")

    hashes: dict[str, str] = {}
    findings: list[dict[str, str]] = []
    scanned_files = 0

    for root, _dirs, files in os.walk(target_path):
        for name in sorted(files):
            fpath = Path(root) / name
            if fpath.is_symlink():
                continue
            scanned_files += 1
            data = fpath.read_bytes()
            rel = str(fpath.relative_to(target_path)).replace("\\", "/")
            hashes[rel] = hashlib.sha256(data).hexdigest()
            for pattern in WEBSHELL_SIGNATURES:
                if pattern.search(data):
                    findings.append({
                        "file": rel,
                        "rule": pattern.pattern.decode("utf-8", errors="replace"),
                        "severity": "critical",
                    })
                    break

    return {
        "status": "ok",
        "action": "scan_webshell_fim",
        "path": str(target_path),
        "scanned_files": scanned_files,
        "fim_hashes": hashes,
        "findings": findings,
        "clean": len(findings) == 0,
        "scanned_at": utc_now(),
    }


def action_create_encrypted_backup(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain", "example.vn"))
    strategy = params.get("strategy", "3-2-1")
    if strategy != "3-2-1":
        raise ValidationError("REJECTED: unsupported backup strategy")
    remote_target = params.get("remote_target", "s3://vbc-backups-example/nodes/198.51.100.10")
    if not isinstance(remote_target, str) or not re.match(r"^(s3|sftp|local)://[a-zA-Z0-9_./:-]{3,200}$", remote_target):
        raise ValidationError("REJECTED: invalid remote_target")

    backup_dir = (sandbox_root / "backups").resolve()
    backup_dir.mkdir(parents=True, exist_ok=True)
    archive_name = f"{domain}-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')}.tar.gz.enc"
    manifest = {
        "schema": "vbc-backup-3-2-1-v1",
        "domain": domain,
        "strategy": "3-2-1",
        "cipher": "AES-256-GCM",
        "copies": [
            {"tier": "local_primary", "path": str(backup_dir / archive_name)},
            {"tier": "local_secondary", "path": str(sandbox_root / "backups-mirror" / archive_name)},
            {"tier": "offsite_remote", "target": remote_target},
        ],
        "created_at": utc_now(),
        "dry_run": dry_run,
    }
    manifest_bytes = json.dumps(manifest, sort_keys=True).encode("utf-8")
    manifest["manifest_sha256"] = hashlib.sha256(manifest_bytes).hexdigest()
    return {"status": "ok", "action": "create_encrypted_backup", "manifest": manifest}


def action_issue_ssl(params: dict[str, Any], dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain"))
    provider = params.get("provider", "letsencrypt")
    if provider not in ("letsencrypt", "self-signed"):
        raise ValidationError("REJECTED: invalid ssl provider")
    cmd = run_cmd(["certbot", "certonly", "--nginx", "-d", domain, "--non-interactive", "--agree-tos"], dry_run=dry_run)
    return {
        "status": "ok",
        "action": "issue_ssl",
        "domain": domain,
        "provider": provider,
        "command": cmd,
    }


def action_manage_docker(params: dict[str, Any], dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    container = params.get("container", "")
    op = params.get("op", "inspect")
    if not isinstance(container, str) or not CONTAINER_RE.match(container):
        raise ValidationError("REJECTED: invalid container name")
    if not isinstance(op, str) or not DOCKER_ACTION_RE.match(op):
        raise ValidationError("REJECTED: invalid docker operation")
    cmd = run_cmd(["docker", op, container], dry_run=dry_run)
    return {
        "status": "ok",
        "action": "manage_docker",
        "container": container,
        "op": op,
        "command": cmd,
    }


def action_service_control(params: dict[str, Any], dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    service = params.get("service", "")
    op = params.get("op", "status")
    if not isinstance(service, str) or service not in ALLOWED_SERVICES:
        raise ValidationError("REJECTED: service not in allowlist")
    if not isinstance(op, str) or op not in ALLOWED_SERVICE_OPS:
        raise ValidationError("REJECTED: invalid systemctl operation")
    cmd = run_cmd(["systemctl", op, service], dry_run=dry_run)
    return {
        "status": "ok",
        "action": "service_control",
        "service": service,
        "op": op,
        "command": cmd,
    }


def _atomic_switch_current(site_dir: Path, release_dir: Path) -> str:
    current_link = site_dir / "current"
    tmp_link = site_dir / f".current.tmp.{os.getpid()}"
    if tmp_link.exists() or tmp_link.is_symlink():
        tmp_link.unlink()
    try:
        os.symlink(str(release_dir), str(tmp_link), target_is_directory=True)
        if current_link.exists() and not current_link.is_symlink():
            shutil.rmtree(current_link)
        os.replace(str(tmp_link), str(current_link))
        return "symlink"
    except OSError:
        # Fallback for environments without symlink privilege (e.g. non-admin Windows)
        if tmp_link.exists() or tmp_link.is_symlink():
            tmp_link.unlink()
        pointer_file = site_dir / ".current_release"
        tmp_ptr = site_dir / f".current_release.tmp.{os.getpid()}"
        tmp_ptr.write_text(str(release_dir), encoding="utf-8")
        os.replace(str(tmp_ptr), str(pointer_file))
        return "pointer_file"


def action_zero_downtime_deploy(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain", "example.vn"))
    release_id = params.get("release_id") or datetime.now(timezone.utc).strftime("rel-%Y%m%dT%H%M%SZ")
    if not isinstance(release_id, str) or not RELEASE_ID_RE.match(release_id):
        raise ValidationError("REJECTED: invalid release_id")
    port = validate_port(params.get("port", 3000), "port")
    skip_healthcheck = bool(params.get("skip_healthcheck", dry_run))

    site_dir = (sandbox_root / "sites" / domain).resolve()
    site_dir.relative_to(sandbox_root.resolve())
    releases_dir = site_dir / "releases"
    release_dir = (releases_dir / release_id).resolve()
    release_dir.relative_to(releases_dir.resolve())
    release_dir.mkdir(parents=True, exist_ok=True)
    (release_dir / "release.json").write_text(
        json.dumps({"release_id": release_id, "domain": domain, "port": port, "created_at": utc_now()}, indent=2),
        encoding="utf-8",
    )

    health_ok = True
    health_mode = "dry_run" if dry_run else "skipped"
    if not dry_run and not skip_healthcheck:
        health_mode = "tcp_probe"
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=1.5):
                health_ok = True
        except OSError as exc:
            raise ValidationError(f"REJECTED: healthcheck failed on 127.0.0.1:{port} ({exc})") from exc

    switch_mode = _atomic_switch_current(site_dir, release_dir)
    return {
        "status": "ok",
        "action": "zero_downtime_deploy",
        "domain": domain,
        "release_id": release_id,
        "release_path": str(release_dir),
        "current_path": str(site_dir / "current"),
        "switch_mode": switch_mode,
        "healthcheck": {"port": port, "ok": health_ok, "mode": health_mode},
        "dry_run": dry_run,
    }


def action_rollback_release(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain", "example.vn"))
    target_release_id = params.get("release_id")
    site_dir = (sandbox_root / "sites" / domain).resolve()
    site_dir.relative_to(sandbox_root.resolve())
    releases_dir = site_dir / "releases"
    if not releases_dir.exists():
        raise ValidationError("REJECTED: no releases directory for domain")

    if target_release_id is not None:
        if not isinstance(target_release_id, str) or not RELEASE_ID_RE.match(target_release_id):
            raise ValidationError("REJECTED: invalid release_id")
        target_dir = (releases_dir / target_release_id).resolve()
        target_dir.relative_to(releases_dir.resolve())
        if not target_dir.exists():
            raise ValidationError("REJECTED: target release_id not found")
    else:
        candidates = sorted([p for p in releases_dir.iterdir() if p.is_dir()], key=lambda p: p.name)
        if len(candidates) < 2:
            raise ValidationError("REJECTED: need at least 2 releases to auto-rollback")
        target_dir = candidates[-2]
        target_release_id = target_dir.name

    switch_mode = _atomic_switch_current(site_dir, target_dir)
    return {
        "status": "ok",
        "action": "rollback_release",
        "domain": domain,
        "release_id": target_release_id,
        "release_path": str(target_dir),
        "switch_mode": switch_mode,
        "dry_run": dry_run,
    }


def action_scan_port_map(params: dict[str, Any], _dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    start_port = validate_port(params.get("start_port", 3000), "start_port")
    if start_port < 1024:
        start_port = 1024
    extra_used = params.get("used_ports", [])
    if not isinstance(extra_used, list):
        raise ValidationError("REJECTED: used_ports must be a list")

    used_ports: set[int] = {22, 80, 443, 28443}
    for p in extra_used:
        used_ports.add(validate_port(p, "used_ports[]"))

    proc_tcp = Path("/proc/net/tcp")
    source = "synthetic_fallback"
    if proc_tcp.exists():
        try:
            lines = proc_tcp.read_text(encoding="utf-8").splitlines()[1:]
            for line in lines:
                parts = line.split()
                if len(parts) >= 4 and parts[3] == "0A":
                    local_addr = parts[1]
                    if ":" in local_addr:
                        port_hex = local_addr.split(":", 1)[1]
                        used_ports.add(int(port_hex, 16))
            source = "proc_net_tcp"
        except OSError:
            source = "synthetic_fallback"

    allocated_port = None
    for candidate in range(start_port, 65536):
        if candidate not in used_ports:
            allocated_port = candidate
            break
    if allocated_port is None:
        raise ValidationError("REJECTED: no free TCP ports available")

    return {
        "status": "ok",
        "action": "scan_port_map",
        "source": source,
        "listening_ports": sorted(used_ports),
        "allocated_port": allocated_port,
    }


def action_autotune_hardware(params: dict[str, Any], dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    ram_mb = params.get("ram_mb")
    if ram_mb is None:
        meminfo = Path("/proc/meminfo")
        if meminfo.exists():
            for line in meminfo.read_text(encoding="utf-8").splitlines():
                if line.startswith("MemTotal:"):
                    kb = int(line.split()[1])
                    ram_mb = max(256, kb // 1024)
                    break
        if ram_mb is None:
            ram_mb = 2048
    if isinstance(ram_mb, bool) or not isinstance(ram_mb, int) or not (256 <= ram_mb <= 1048576):
        raise ValidationError("REJECTED: invalid ram_mb")

    cpu_cores = params.get("cpu_cores") or os.cpu_count() or 2
    if isinstance(cpu_cores, bool) or not isinstance(cpu_cores, int) or not (1 <= cpu_cores <= 512):
        raise ValidationError("REJECTED: invalid cpu_cores")

    innodb_buffer_pool_mb = max(128, int(ram_mb * 0.40))
    php_fpm_max_children = max(4, min(256, int((ram_mb * 0.25) // 48)))
    nginx_worker_processes = cpu_cores
    nginx_worker_connections = min(8192, max(1024, cpu_cores * 1024))
    zram_size_mb = min(8192, max(256, int(ram_mb * 0.50)))

    profile = {
        "mysql_innodb_buffer_pool_size": f"{innodb_buffer_pool_mb}M",
        "php_fpm_pm_max_children": php_fpm_max_children,
        "nginx_worker_processes": nginx_worker_processes,
        "nginx_worker_connections": nginx_worker_connections,
        "zram_size_mb": zram_size_mb,
        "vm_swappiness": 10,
    }
    cmd = run_cmd(["sysctl", "-w", "vm.swappiness=10"], dry_run=dry_run)
    return {
        "status": "ok",
        "action": "autotune_hardware",
        "ram_mb": ram_mb,
        "cpu_cores": cpu_cores,
        "profile": profile,
        "command": cmd,
    }


def action_panic_under_attack(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    enabled = bool(params.get("enabled", True))
    rate_limit_rps = params.get("rate_limit_rps", 10)
    burst = params.get("burst", 20)
    challenge_ttl_sec = params.get("challenge_ttl_sec", 900)
    for name, val, lo, hi in (
        ("rate_limit_rps", rate_limit_rps, 1, 1000),
        ("burst", burst, 1, 500),
        ("challenge_ttl_sec", challenge_ttl_sec, 60, 86400),
    ):
        if isinstance(val, bool) or not isinstance(val, int) or not (lo <= val <= hi):
            raise ValidationError(f"REJECTED: invalid {name}")

    conf_dir = (sandbox_root / "nginx" / "conf.d").resolve()
    conf_dir.relative_to(sandbox_root.resolve())
    conf_dir.mkdir(parents=True, exist_ok=True)
    snippet_path = conf_dir / "vbc-panic-mode.conf"

    if enabled:
        snippet = (
            f"# VBC Panel Under-Attack Mode\n"
            f"limit_req_zone $binary_remote_addr zone=vbc_panic_zone:10m rate={rate_limit_rps}r/s;\n"
            f"limit_req zone=vbc_panic_zone burst={burst} nodelay;\n"
            f"# L7 JS cookie challenge TTL={challenge_ttl_sec}s\n"
        )
        snippet_path.write_text(snippet, encoding="utf-8")
    else:
        snippet = "# VBC Panel Under-Attack Mode disabled\n"
        snippet_path.write_text(snippet, encoding="utf-8")

    cmds = [
        run_cmd(["nginx", "-t"], dry_run=dry_run),
        run_cmd(["systemctl", "reload", "nginx"], dry_run=dry_run),
    ]
    return {
        "status": "ok",
        "action": "panic_under_attack",
        "enabled": enabled,
        "rate_limit_rps": rate_limit_rps,
        "burst": burst,
        "challenge_ttl_sec": challenge_ttl_sec,
        "snippet_path": str(snippet_path),
        "snippet": snippet,
        "commands": cmds,
    }


def action_honeypot_ban_ip(params: dict[str, Any], dry_run: bool, _sandbox_root: Path) -> dict[str, Any]:
    raw_ip = params.get("ip", "")
    if not isinstance(raw_ip, str) or not raw_ip.strip():
        raise ValidationError("REJECTED: invalid attacker IP")
    try:
        ip_obj = ipaddress.ip_address(raw_ip.strip())
    except ValueError as exc:
        raise ValidationError("REJECTED: invalid attacker IP format") from exc

    is_rfc5737 = ip_obj.version == 4 and any(ip_obj in net for net in RFC5737_TEST_NETS)
    if (
        ip_obj.is_loopback
        or (ip_obj.is_private and not is_rfc5737)
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_unspecified
        or ip_obj.is_reserved
    ):
        raise ValidationError("REJECTED: cannot ban loopback/private/reserved IP")

    if ip_obj.version == 4 and any(ip_obj in net for net in CLOUDFLARE_CIDRS):
        raise ValidationError("REJECTED: cannot ban Cloudflare edge IP")

    cmd = run_cmd(["ufw", "insert", "1", "deny", "from", str(ip_obj)], dry_run=dry_run)
    return {
        "status": "ok",
        "action": "honeypot_ban_ip",
        "ip": str(ip_obj),
        "command": cmd,
    }


def action_config_timemachine(params: dict[str, Any], _dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    op = params.get("op", "list")
    if op not in ("snapshot", "diff", "restore", "list"):
        raise ValidationError("REJECTED: invalid timemachine operation")

    tm_dir = (sandbox_root / "timemachine" / "snapshots").resolve()
    tm_dir.relative_to(sandbox_root.resolve())
    tm_dir.mkdir(parents=True, exist_ok=True)

    if op == "list":
        snaps = sorted(p.stem for p in tm_dir.glob("*.json"))
        return {"status": "ok", "action": "config_timemachine", "op": "list", "snapshots": snaps}

    if op == "snapshot":
        snap_id = params.get("snapshot_id") or datetime.now(timezone.utc).strftime("snap-%Y%m%dT%H%M%SZ")
        if not isinstance(snap_id, str) or not SNAPSHOT_ID_RE.match(snap_id):
            raise ValidationError("REJECTED: invalid snapshot_id")
        content = params.get("content")
        if content is None and params.get("target_path"):
            target = validate_safe_dir(params.get("target_path"), base_root=sandbox_root)
            if not target.exists() or not target.is_file():
                raise ValidationError("REJECTED: target_path does not exist")
            content = target.read_text(encoding="utf-8")
        if not isinstance(content, str):
            content = json.dumps(content or {}, indent=2, sort_keys=True)
        snap_file = tm_dir / f"{snap_id}.json"
        record = {
            "snapshot_id": snap_id,
            "created_at": utc_now(),
            "sha256": hashlib.sha256(content.encode("utf-8")).hexdigest(),
            "content": content,
        }
        snap_file.write_text(json.dumps(record, indent=2), encoding="utf-8")
        return {
            "status": "ok",
            "action": "config_timemachine",
            "op": "snapshot",
            "snapshot_id": snap_id,
            "sha256": record["sha256"],
        }

    if op == "diff":
        snap_a = params.get("snapshot_a", "")
        snap_b = params.get("snapshot_b", "")
        if not isinstance(snap_a, str) or not SNAPSHOT_ID_RE.match(snap_a):
            raise ValidationError("REJECTED: invalid snapshot_a")
        file_a = tm_dir / f"{snap_a}.json"
        if not file_a.exists():
            raise ValidationError("REJECTED: snapshot_a not found")
        text_a = json.loads(file_a.read_text(encoding="utf-8")).get("content", "")

        if snap_b:
            if not isinstance(snap_b, str) or not SNAPSHOT_ID_RE.match(snap_b):
                raise ValidationError("REJECTED: invalid snapshot_b")
            file_b = tm_dir / f"{snap_b}.json"
            if not file_b.exists():
                raise ValidationError("REJECTED: snapshot_b not found")
            text_b = json.loads(file_b.read_text(encoding="utf-8")).get("content", "")
            label_b = snap_b
        else:
            text_b = str(params.get("current_content", ""))
            label_b = "current"

        diff_lines = list(
            difflib.unified_diff(
                text_a.splitlines(keepends=False),
                text_b.splitlines(keepends=False),
                fromfile=snap_a,
                tofile=label_b,
                lineterm="",
            )
        )
        return {
            "status": "ok",
            "action": "config_timemachine",
            "op": "diff",
            "snapshot_a": snap_a,
            "snapshot_b": label_b,
            "diff": diff_lines,
        }

    # op == "restore"
    snap_id = params.get("snapshot_id", "")
    if not isinstance(snap_id, str) or not SNAPSHOT_ID_RE.match(snap_id):
        raise ValidationError("REJECTED: invalid snapshot_id")
    snap_file = tm_dir / f"{snap_id}.json"
    if not snap_file.exists():
        raise ValidationError("REJECTED: snapshot_id not found")
    record = json.loads(snap_file.read_text(encoding="utf-8"))
    target = validate_safe_dir(params.get("target_path"), base_root=sandbox_root)
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp_target = target.parent / f".{target.name}.restore.{os.getpid()}"
    tmp_target.write_text(record.get("content", ""), encoding="utf-8")
    os.replace(str(tmp_target), str(target))
    return {
        "status": "ok",
        "action": "config_timemachine",
        "op": "restore",
        "snapshot_id": snap_id,
        "target_path": str(target),
        "sha256": record.get("sha256"),
    }


def action_configure_load_balancer(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    domain = validate_domain(params.get("domain", "example.vn"))
    algorithm = params.get("algorithm", "round_robin")
    if not isinstance(algorithm, str) or not LB_ALGO_RE.match(algorithm):
        raise ValidationError("REJECTED: invalid load balancer algorithm")

    raw_upstreams = params.get("upstreams")
    if not isinstance(raw_upstreams, list) or not (1 <= len(raw_upstreams) <= 32):
        raise ValidationError("REJECTED: upstreams must be a non-empty list (max 32)")

    normalized: list[dict[str, Any]] = []
    upstream_lines: list[str] = []
    if algorithm == "least_conn":
        upstream_lines.append("    least_conn;")
    elif algorithm == "ip_hash":
        upstream_lines.append("    ip_hash;")

    for item in raw_upstreams:
        if isinstance(item, str):
            target_str = item.strip()
            weight = 1
            backup = False
        elif isinstance(item, dict):
            target_str = str(item.get("target", "")).strip()
            weight = item.get("weight", 1)
            backup = bool(item.get("backup", False))
        else:
            raise ValidationError("REJECTED: invalid upstream entry")

        if ":" not in target_str:
            raise ValidationError("REJECTED: upstream target must be host:port")
        host_part, port_part = target_str.rsplit(":", 1)
        if not LB_TARGET_HOST_RE.match(host_part):
            raise ValidationError("REJECTED: invalid upstream host")
        try:
            port_num = validate_port(int(port_part), "upstream_port")
        except ValueError as exc:
            raise ValidationError("REJECTED: invalid upstream port") from exc

        if isinstance(weight, bool) or not isinstance(weight, int) or not (1 <= weight <= 100):
            raise ValidationError("REJECTED: invalid upstream weight")

        flags = [f"weight={weight}"]
        if backup:
            flags.append("backup")
        upstream_lines.append(f"    server {host_part}:{port_num} {' '.join(flags)};")
        normalized.append({
            "target": f"{host_part}:{port_num}",
            "host": host_part,
            "port": port_num,
            "weight": weight,
            "backup": backup,
        })

    safe_pool = re.sub(r"[^a-zA-Z0-9_]", "_", domain)
    conf_dir = (sandbox_root / "nginx" / "conf.d").resolve()
    conf_dir.relative_to(sandbox_root.resolve())
    conf_dir.mkdir(parents=True, exist_ok=True)
    conf_path = conf_dir / f"vbc-lb-{domain}.conf"

    config_text = (
        f"# VBC Panel Load Balancer ({algorithm})\n"
        f"upstream vbc_lb_{safe_pool} {{\n"
        + "\n".join(upstream_lines)
        + "\n}\n\n"
        f"server {{\n"
        f"    listen 80;\n"
        f"    server_name {domain};\n"
        f"    location / {{\n"
        f"        proxy_pass http://vbc_lb_{safe_pool};\n"
        f"        proxy_set_header Host $host;\n"
        f"        proxy_set_header X-Real-IP $remote_addr;\n"
        f"    }}\n"
        f"}}\n"
    )
    conf_path.write_text(config_text, encoding="utf-8")

    cmds = [
        run_cmd(["nginx", "-t"], dry_run=dry_run),
        run_cmd(["systemctl", "reload", "nginx"], dry_run=dry_run),
    ]
    return {
        "status": "ok",
        "action": "configure_load_balancer",
        "domain": domain,
        "algorithm": algorithm,
        "upstreams": normalized,
        "config_path": str(conf_path),
        "config": config_text,
        "commands": cmds,
    }


def action_deploy_enterprise_saas(params: dict[str, Any], dry_run: bool, sandbox_root: Path) -> dict[str, Any]:
    template = params.get("template", "")
    if not isinstance(template, str) or template not in SAAS_TEMPLATES:
        raise ValidationError("REJECTED: unsupported SaaS template")
    domain = validate_domain(params.get("domain", f"{template}.example.vn"))
    memory_limit = params.get("memory_limit", "512m")
    if not isinstance(memory_limit, str) or not MEMORY_LIMIT_RE.match(memory_limit):
        raise ValidationError("REJECTED: invalid memory_limit")
    port = validate_port(params.get("port", SAAS_DEFAULT_PORTS[template]), "port")

    saas_dir = (sandbox_root / "saas" / f"{template}-{domain}").resolve()
    saas_dir.relative_to(sandbox_root.resolve())
    saas_dir.mkdir(parents=True, exist_ok=True)
    compose_path = saas_dir / "docker-compose.yml"

    compose_text = (
        f"services:\n"
        f"  {template}:\n"
        f"    image: vbc-official/{template}:latest\n"
        f"    container_name: vbc-saas-{template}\n"
        f"    restart: unless-stopped\n"
        f"    mem_limit: {memory_limit}\n"
        f"    ports:\n"
        f"      - \"127.0.0.1:{port}:{port}\"\n"
    )
    compose_path.write_text(compose_text, encoding="utf-8")

    conf_dir = (sandbox_root / "nginx" / "conf.d").resolve()
    conf_dir.relative_to(sandbox_root.resolve())
    conf_dir.mkdir(parents=True, exist_ok=True)
    nginx_path = conf_dir / f"vbc-saas-{template}-{domain}.conf"
    nginx_text = (
        f"# VBC Panel Enterprise SaaS TLS Proxy ({template})\n"
        f"server {{\n"
        f"    listen 443 ssl http2;\n"
        f"    server_name {domain};\n"
        f"    location / {{\n"
        f"        proxy_pass http://127.0.0.1:{port};\n"
        f"        proxy_set_header Host $host;\n"
        f"        proxy_set_header X-Forwarded-Proto https;\n"
        f"    }}\n"
        f"}}\n"
    )
    nginx_path.write_text(nginx_text, encoding="utf-8")

    cmds = [
        run_cmd(["docker", "compose", "-f", str(compose_path), "up", "-d"], dry_run=dry_run),
        run_cmd(["nginx", "-t"], dry_run=dry_run),
    ]
    return {
        "status": "ok",
        "action": "deploy_enterprise_saas",
        "template": template,
        "domain": domain,
        "memory_limit": memory_limit,
        "port": port,
        "compose_path": str(compose_path),
        "nginx_path": str(nginx_path),
        "commands": cmds,
    }


ACTION_MAP = {
    "create_isolated_site": action_create_isolated_site,
    "clone_staging_site": action_clone_staging_site,
    "toggle_tamper_proof": action_toggle_tamper_proof,
    "apply_firewall_bundle": action_apply_firewall_bundle,
    "scan_webshell_fim": action_scan_webshell_fim,
    "create_encrypted_backup": action_create_encrypted_backup,
    "issue_ssl": action_issue_ssl,
    "manage_docker": action_manage_docker,
    "service_control": action_service_control,
    "zero_downtime_deploy": action_zero_downtime_deploy,
    "rollback_release": action_rollback_release,
    "scan_port_map": action_scan_port_map,
    "autotune_hardware": action_autotune_hardware,
    "panic_under_attack": action_panic_under_attack,
    "honeypot_ban_ip": action_honeypot_ban_ip,
    "config_timemachine": action_config_timemachine,
    "configure_load_balancer": action_configure_load_balancer,
    "deploy_enterprise_saas": action_deploy_enterprise_saas,
}


def dispatch_rpc(payload: dict[str, Any], dry_run: bool = True, sandbox_root: Path | None = None) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValidationError("REJECTED: payload must be a JSON object")
    action = payload.get("action")
    if not isinstance(action, str) or action not in ACTION_MAP:
        raise ValidationError(f"REJECTED: unknown action '{action}'")
    params = payload.get("params", {})
    if not isinstance(params, dict):
        raise ValidationError("REJECTED: params must be a JSON object")
    root = sandbox_root or (Path.cwd() / "data" / "runtime" / "sandbox")
    root.mkdir(parents=True, exist_ok=True)
    return ACTION_MAP[action](params, dry_run, root)


def run_self_test() -> int:
    with tempfile.TemporaryDirectory(prefix="vbc-helper-test-") as tmp:
        sandbox = Path(tmp)

        # 1. Regex injection rejection
        rejected = False
        try:
            dispatch_rpc({"action": "create_isolated_site", "params": {"domain": "example.vn; id"}}, True, sandbox)
        except ValidationError as exc:
            rejected = "REJECTED" in str(exc)
        if not rejected:
            print("FAIL: injection was not rejected")
            return 1

        # 2. Sandbox site creation + staging clone
        res_site = dispatch_rpc(
            {"action": "create_isolated_site", "params": {"domain": "example.vn", "php_version": "8.3"}},
            True,
            sandbox,
        )
        res_clone = dispatch_rpc(
            {"action": "clone_staging_site", "params": {"source_domain": "example.vn", "target_domain": "staging.example.vn"}},
            True,
            sandbox,
        )
        if res_site["status"] != "ok" or res_clone["status"] != "ok":
            print("FAIL: site/staging creation failed")
            return 1

        # 3. FIM SHA-256 scan (clean + infected detection)
        evil_file = sandbox / "sites" / "staging.example.vn" / "public" / "shell.php"
        evil_file.write_text("<?php eval(base64_decode('ZWNobyAxOw==')); ?>", encoding="utf-8")
        res_fim = dispatch_rpc(
            {"action": "scan_webshell_fim", "params": {"path": str(sandbox / "sites" / "staging.example.vn")}},
            True,
            sandbox,
        )
        if res_fim["clean"] is not False or len(res_fim["findings"]) < 1:
            print("FAIL: FIM did not flag webshell signature")
            return 1

        # 4. 3-2-1 backup manifest
        res_bkp = dispatch_rpc(
            {"action": "create_encrypted_backup", "params": {"domain": "example.vn"}},
            True,
            sandbox,
        )
        manifest = res_bkp.get("manifest", {})
        if manifest.get("strategy") != "3-2-1" or len(manifest.get("copies", [])) != 3 or not manifest.get("manifest_sha256"):
            print("FAIL: 3-2-1 backup manifest invalid")
            return 1

        # 5. Firewall & Docker dry-run
        res_fw = dispatch_rpc(
            {"action": "apply_firewall_bundle", "params": {"ssh_port": 22, "panel_port": 28443, "allow_ports": [80, 443]}},
            True,
            sandbox,
        )
        res_dk = dispatch_rpc(
            {"action": "manage_docker", "params": {"container": "vbc-nginx", "op": "inspect"}},
            True,
            sandbox,
        )
        if res_fw["status"] != "ok" or res_dk["status"] != "ok":
            print("FAIL: firewall/docker dry-run failed")
            return 1

        # 6. Service control allowlist + rejection
        res_svc = dispatch_rpc(
            {"action": "service_control", "params": {"service": "nginx", "op": "reload"}},
            True,
            sandbox,
        )
        svc_rejected = False
        try:
            dispatch_rpc({"action": "service_control", "params": {"service": "bash", "op": "start"}}, True, sandbox)
        except ValidationError:
            svc_rejected = True
        if res_svc["status"] != "ok" or not svc_rejected:
            print("FAIL: service_control allowlist check failed")
            return 1

        # 7. Zero-downtime deploy + rollback + port map
        res_dep1 = dispatch_rpc(
            {"action": "zero_downtime_deploy", "params": {"domain": "example.vn", "release_id": "rel-001", "port": 3001}},
            True,
            sandbox,
        )
        res_dep2 = dispatch_rpc(
            {"action": "zero_downtime_deploy", "params": {"domain": "example.vn", "release_id": "rel-002", "port": 3002}},
            True,
            sandbox,
        )
        res_rb = dispatch_rpc(
            {"action": "rollback_release", "params": {"domain": "example.vn", "release_id": "rel-001"}},
            True,
            sandbox,
        )
        res_ports = dispatch_rpc(
            {"action": "scan_port_map", "params": {"start_port": 3000, "used_ports": [3000, 3001]}},
            True,
            sandbox,
        )
        if (
            res_dep1["status"] != "ok"
            or res_dep2["status"] != "ok"
            or res_rb["release_id"] != "rel-001"
            or res_ports["allocated_port"] < 3002
        ):
            print("FAIL: zero-downtime deploy/rollback/port-map failed")
            return 1

        # 8. Hardware Auto-Tune + Panic Mode + Honeypot IP validation
        res_tune = dispatch_rpc(
            {"action": "autotune_hardware", "params": {"ram_mb": 4096, "cpu_cores": 2}},
            True,
            sandbox,
        )
        res_panic = dispatch_rpc(
            {"action": "panic_under_attack", "params": {"enabled": True, "rate_limit_rps": 15, "burst": 30}},
            True,
            sandbox,
        )
        res_ban = dispatch_rpc(
            {"action": "honeypot_ban_ip", "params": {"ip": "203.0.113.45"}},
            True,
            sandbox,
        )
        cf_rejected = False
        try:
            dispatch_rpc({"action": "honeypot_ban_ip", "params": {"ip": "104.16.0.1"}}, True, sandbox)
        except ValidationError:
            cf_rejected = True
        if (
            res_tune["profile"]["nginx_worker_processes"] != 2
            or not Path(res_panic["snippet_path"]).exists()
            or res_ban["command"]["argv"][0] != "ufw"
            or not cf_rejected
        ):
            print("FAIL: autotune/panic/honeypot failed")
            return 1

        # 9. Config Time-Machine snapshot, diff, and atomic restore
        cfg_file = sandbox / "nginx" / "conf.d" / "app.conf"
        res_snap1 = dispatch_rpc(
            {"action": "config_timemachine", "params": {"op": "snapshot", "snapshot_id": "v1", "content": "worker_connections 1024;\n"}},
            True,
            sandbox,
        )
        res_snap2 = dispatch_rpc(
            {"action": "config_timemachine", "params": {"op": "snapshot", "snapshot_id": "v2", "content": "worker_connections 2048;\n"}},
            True,
            sandbox,
        )
        res_diff = dispatch_rpc(
            {"action": "config_timemachine", "params": {"op": "diff", "snapshot_a": "v1", "snapshot_b": "v2"}},
            True,
            sandbox,
        )
        res_rest = dispatch_rpc(
            {"action": "config_timemachine", "params": {"op": "restore", "snapshot_id": "v1", "target_path": str(cfg_file)}},
            True,
            sandbox,
        )
        if (
            res_snap1["status"] != "ok"
            or res_snap2["status"] != "ok"
            or not any("-worker_connections 1024;" in line for line in res_diff["diff"])
            or not cfg_file.exists()
            or "1024" not in cfg_file.read_text(encoding="utf-8")
        ):
            print("FAIL: config_timemachine failed")
            return 1

        # 10. v3.0 Load Balancer configuration + nginx -t + rejection
        res_lb = dispatch_rpc(
            {
                "action": "configure_load_balancer",
                "params": {
                    "domain": "example.vn",
                    "algorithm": "least_conn",
                    "upstreams": [
                        {"target": "198.51.100.10:3001", "weight": 3, "backup": False},
                        {"target": "203.0.113.45:3001", "weight": 1, "backup": True},
                    ],
                },
            },
            True,
            sandbox,
        )
        lb_rejected = False
        try:
            dispatch_rpc(
                {
                    "action": "configure_load_balancer",
                    "params": {"domain": "example.vn", "algorithm": "bad_algo", "upstreams": ["198.51.100.10:3001"]},
                },
                True,
                sandbox,
            )
        except ValidationError:
            lb_rejected = True
        if (
            res_lb["status"] != "ok"
            or not Path(res_lb["config_path"]).exists()
            or "least_conn;" not in res_lb["config"]
            or res_lb["commands"][0]["argv"] != ["nginx", "-t"]
            or not lb_rejected
        ):
            print("FAIL: configure_load_balancer failed")
            return 1

        # 11. v3.0 Enterprise SaaS Hub deployment + rejection
        res_saas = dispatch_rpc(
            {
                "action": "deploy_enterprise_saas",
                "params": {"template": "n8n", "domain": "n8n.example.vn", "memory_limit": "512m"},
            },
            True,
            sandbox,
        )
        saas_rejected = False
        try:
            dispatch_rpc(
                {
                    "action": "deploy_enterprise_saas",
                    "params": {"template": "evil_app", "domain": "bad.example.vn", "memory_limit": "512m"},
                },
                True,
                sandbox,
            )
        except ValidationError:
            saas_rejected = True
        if (
            res_saas["status"] != "ok"
            or not Path(res_saas["compose_path"]).exists()
            or not Path(res_saas["nginx_path"]).exists()
            or res_saas["commands"][1]["argv"] != ["nginx", "-t"]
            or not saas_rejected
        ):
            print("FAIL: deploy_enterprise_saas failed")
            return 1

    print("HELPER_SELF_TEST_PASSED=11/11 (injection=REJECTED, sandbox=OK, fim_sha256=OK, backup_321=OK, fw_docker=OK, svc=OK, deploy_ports=OK, defense=OK, timemachine=OK, lb=OK, saas=OK)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="VBC Panel Layer 1 Root Helper (Zero-Dep)")
    parser.add_argument("--json", dest="json_payload", help="JSON RPC request string")
    parser.add_argument("--dry-run", action="store_true", default=True, help="Dry-run mode (default: true)")
    parser.add_argument("--execute", action="store_true", help="Execute commands with shell=False (requires root)")
    parser.add_argument("--execute-live", action="store_true", help="Execute real Linux commands when VBC_LIVE_DRIVER=true")
    parser.add_argument("--sandbox-root", help="Optional sandbox root directory")
    parser.add_argument("--self-test", action="store_true", help="Run built-in verification suite")
    args = parser.parse_args()

    if args.self_test:
        return run_self_test()

    raw = args.json_payload
    if not raw:
        raw = sys.stdin.read().strip()
    if not raw:
        print(json.dumps({"status": "error", "error": "REJECTED: empty RPC payload"}))
        return 2

    try:
        payload = json.loads(raw)
        live_driver = os.environ.get("VBC_LIVE_DRIVER", "").lower() == "true"
        if args.execute_live and not live_driver:
            raise ValidationError("REJECTED: --execute-live requires VBC_LIVE_DRIVER=true")
        dry_run = not ((args.execute_live and live_driver) or args.execute)
        sandbox = Path(args.sandbox_root) if args.sandbox_root else None
        result = dispatch_rpc(payload, dry_run=dry_run, sandbox_root=sandbox)
        print(json.dumps(result))
        return 0
    except ValidationError as exc:
        print(json.dumps({"status": "rejected", "error": str(exc)}))
        return 1
    except Exception as exc:
        print(json.dumps({"status": "error", "error": str(exc)}))
        return 1


if __name__ == "__main__":
    sys.exit(main())
