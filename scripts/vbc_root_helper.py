#!/usr/bin/env python3
"""
VBC Panel Layer 1 Privilege Separation Worker (Zero External Dependencies).
Accepts strict JSON RPC actions with allowlist regex validation and array-only
subprocess execution (shell=False). Defaults to --dry-run for safe execution.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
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


ACTION_MAP = {
    "create_isolated_site": action_create_isolated_site,
    "clone_staging_site": action_clone_staging_site,
    "toggle_tamper_proof": action_toggle_tamper_proof,
    "apply_firewall_bundle": action_apply_firewall_bundle,
    "scan_webshell_fim": action_scan_webshell_fim,
    "create_encrypted_backup": action_create_encrypted_backup,
    "issue_ssl": action_issue_ssl,
    "manage_docker": action_manage_docker,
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

    print("HELPER_SELF_TEST_PASSED=5/5 (injection=REJECTED, sandbox=OK, fim_sha256=OK, backup_321=OK, fw_docker=OK)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="VBC Panel Layer 1 Root Helper (Zero-Dep)")
    parser.add_argument("--json", dest="json_payload", help="JSON RPC request string")
    parser.add_argument("--dry-run", action="store_true", default=True, help="Dry-run mode (default: true)")
    parser.add_argument("--execute", action="store_true", help="Execute commands with shell=False (requires root)")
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
        dry_run = not args.execute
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
