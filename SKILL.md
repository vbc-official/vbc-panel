---
name: vbc-panel
description: "Operate, audit, and deploy VBC Panel (Zero-Trust AI VPS Control Panel) with zero external dependencies, 8-layer security, 60s Dead-Man's Switch, and bilingual EN/VI SysAdmin workflows. | Quản trị, kiểm toán bảo mật 8 lớp và triển khai VBC Panel miễn phí không phụ thuộc thư viện ngoài."
---

# VBC Panel Zero-Trust Operations

> **Language Rule / Quy tắc ngôn ngữ:** Reply in the same language as the user (English or Vietnamese). Keep CLI flags, API paths, and JSON keys exact. | Trả lời cùng ngôn ngữ với người dùng (tiếng Việt hoặc tiếng Anh), giữ nguyên chính xác tên lệnh CLI, đường dẫn API và khóa JSON.

## Core Safety & Zero-Trust Rules

1. **Zero External Dependencies:** Never add `npm` or `pip` packages. Use Node.js stdlib (`node:http`, `node:crypto`, `node:fs`, `node:os`, `node:path`, `node:url`) and Python 3.12 stdlib only.
2. **8-Layer Zero-Trust Enforcement:**
   - **Layer 1 (Privilege Separation):** Privileged host actions go through `scripts/vbc_root_helper.py` with strict regex validation and `subprocess.run(..., shell=False)`.
   - **Layer 2 (Stealth Entrance):** Never expose the panel on `/`. Serve UI only under `/<secret_entrance>/` and API under `/api/v1/*`.
   - **Layer 3 (Auth + 2FA + CSRF):** Enforce `scrypt` password hashes, RFC 6238 TOTP (`+-1` 30s window), 5-attempt IP jail, `HttpOnly; SameSite=Strict` session cookies, and rotating `X-VBC-CSRF` tokens.
   - **Layer 5 (Terminal Safety Guard):** Block `rm -rf /`, `mkfs`, fork bombs, `dd`, SSH port lockout, and direct vault/master.key reads.
   - **Layer 7 (60s Dead-Man's Switch):** Any firewall or SSH change MUST arm `/api/v1/security/deadman/arm` and require explicit `/api/v1/security/deadman/confirm` within 60 seconds, otherwise auto-rollback triggers.
   - **Layer 8 (Vault & Audit Chain):** Store secrets via AES-256-GCM (`encryptSecret`/`decryptSecret`) and verify log integrity with `/api/v1/audit/verify`.
3. **No Real Secrets or PII:** Use only RFC 5737 IPs (`198.51.100.10`, `203.0.113.45`, `192.0.2.99`, `127.0.0.1`) and synthetic domains (`example.vn`, `app.example.vn`, `staging.example.vn`) in examples and tests.

## v3.0.0 Enterprise Capabilities

1. **DB Studio (`/api/v1/db-studio`):** Table/row CRUD and `.csv`/`.sql` export (`?table=<name>&format=csv|sql`).
2. **Scoped RBAC Enforcement (`/api/v1/rbac`):** Sub-accounts (`owner`, `devops`, `scoped_dev`, `auditor`) with `allowed_sites` filtering on `GET /api/v1/sites` and `403 Forbidden (RBAC scope denied)` on `/api/v1/terminal/exec` and `/api/v1/settings`.
3. **Enterprise SaaS Hub (`/api/v1/saas-hub` + `deploy_enterprise_saas`):** 8 isolated templates (`n8n`, `chatwoot`, `odoo`, `metabase`, `minio`, `listmonk`, `openwebui`, `pocketbase`) generating `docker-compose.yml` and Nginx TLS proxy configs.
4. **Load Balancer (`/api/v1/load-balancer` + `configure_load_balancer`):** Upstream clusters (`round_robin`, `least_conn`, `ip_hash`), weights/backup flags, health checks, and `nginx -t` validation.
5. **Site Doctor (`/api/v1/site-doctor`):** 4-pillar scan (Speed, Security Headers, WHOIS expiry, VN Legal MOIT Decree 248/2026 & PDPD Law 91/2025) + technical auto-fix.
6. **Public Status Page (`/api/v1/status-page` & `/api/v1/status-page/public`):** Configurable uptime/incident tracker with unauthenticated standalone HTML status page (`200 OK`).

## v2.0.0 Autonomous Ops & Defense Capabilities

1. **Controlled Live Linux Execution (`--execute-live` + `VBC_LIVE_DRIVER=true`):** `scripts/vbc_root_helper.py` defaults to `--dry-run` and supports live Linux execution with `shell=False` and `/etc/sudoers.d/vbcpanel`.
2. **Allowlisted Service Control (`service_control`):** `systemctl start|stop|restart|reload|status` for allowlisted services (`nginx`, `mariadb`, `mysql`, `postgresql`, `redis-server`, `php8.3-fpm`, `php8.2-fpm`, `docker`, `fail2ban`, `ufw`, `postfix`, `dovecot`, `pure-ftpd`).
3. **Zero-Downtime Deploy & Rollback (`/api/v1/deploys`):** Atomic `releases/<id>` -> `current` symlink switch after port healthcheck (`zero_downtime_deploy`, `rollback_release`).
4. **Port Map & Free Port Allocator (`/api/v1/ports`):** Scans `/proc/net/tcp` (or synthetic fallback) via `scan_port_map` and allocates the next free port.
5. **Hardware Auto-Tune (`/api/v1/autotune`):** Computes MySQL `innodb_buffer_pool_size`, PHP-FPM `pm.max_children`, Nginx `worker_connections`, and ZRAM from RAM/CPU (`autotune_hardware`) with automatic Time-Machine snapshot.
6. **Panic / Under-Attack Mode (`/api/v1/panic`):** Toggles Nginx L7 JS cookie challenge & strict rate-limit snippet + `nginx -t` (`panic_under_attack`).
7. **Self-Healing Watchdog (`/api/v1/watchdog`):** Tracks service health rules and simulates/executes auto-healing incidents.
8. **Active Honeypot Trap (`/api/v1/honeypot`):** Intercepts decoy probes (`/.env.backup`, `/wp-config.php.bak`, `/db_dump.sql`, `/.git/config`) with `403`, logs captures, and bans public attacker IPs via `honeypot_ban_ip` (rejecting loopback/RFC 1918/Cloudflare).
9. **Config Time-Machine (`/api/v1/timemachine`):** Creates config snapshots, computes line diffs (`difflib.unified_diff`), and restores snapshots atomically (`config_timemachine`).
10. **Cloudflare Auto-DNS & Zero-Trust Tunnel (`/api/v1/cloudflare`):** Configures Auto-DNS zone/proxy state and Zero-Trust Tunnel ingress rules.

## Exact Commands

### Self-Tests & Verification

```bash
node server/vbc_panel_server.js --self-test
python3 scripts/vbc_root_helper.py --self-test
node scripts/vbc_cli.ts --cmd info --json
```

Windows PowerShell:

```powershell
.\scripts\Invoke-VbcPanel.ps1 -Mode SelfTest
```

### CLI Administration (`vbc` / `scripts/vbc_cli.ts`)

```bash
node scripts/vbc_cli.ts --cmd info --json
node scripts/vbc_cli.ts --cmd security-score --json
node scripts/vbc_cli.ts --cmd audit-verify --json
node scripts/vbc_cli.ts --cmd reset-password
node scripts/vbc_cli.ts --cmd rotate-entrance
node scripts/vbc_cli.ts --cmd show-2fa
node scripts/vbc_cli.ts --cmd unlock-ip
node scripts/vbc_cli.ts --cmd cancel-rollback
```

### Production Installation (Ubuntu / Debian)

```bash
curl -fsSL https://raw.githubusercontent.com/vbc-official/vbc-panel/main/install.sh | sudo bash
bash install.sh --dry-run
```

## References

- [references/eight-layer-zero-trust-architecture.md](references/eight-layer-zero-trust-architecture.md)
- [references/install-and-production-deployment.md](references/install-and-production-deployment.md)
- [templates/sample-panel-config.json](templates/sample-panel-config.json)
