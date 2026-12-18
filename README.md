# VBC Panel - Free Open-Source Zero-Trust AI VPS Control Panel

[![License: MIT](https://img.shields.io/badge/License-MIT-10B981.svg)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20External-06B6D4.svg)](#)
[![Security: 8-Layer Zero-Trust](https://img.shields.io/badge/Security-8--Layer%20Zero--Trust-3B82F6.svg)](#8-layer-zero-trust-security-architecture)

**Live Demo:** [https://vbc-official.github.io/vbc-panel/](https://vbc-official.github.io/vbc-panel/)

> **English:** VBC Panel is a 100% free, open-source, zero-dependency VPS control panel built with an **8-Layer Zero-Trust Security Architecture**, full Web UI, Web Terminal with Command Safety Guard, Docker manager, Nginx/WAF & SSL automation, 2FA TOTP, 60-second Dead-Man's Switch firewall protection, 3-2-1 encrypted backups, and a built-in AI SysAdmin Copilot.
>
> **Tiếng Việt:** **VBC Panel** là hệ thống quản trị VPS mã nguồn mở miễn phí 100%, không phụ thuộc thư viện ngoài (`pip`/`npm` = 0), tích hợp **Kiến trúc Bảo mật Zero-Trust 8 Lớp**, giao diện Web UI hiện đại, Web Terminal có bộ lọc lệnh nguy hiểm, quản lý Docker, Nginx/WAF & SSL tự động, xác thực 2 lớp TOTP, cơ chế Dead-Man's Switch 60 giây chống khóa SSH, sao lưu mã hóa 3-2-1 và Trợ lý AI SysAdmin tích hợp sẵn.

---

## Quick 1-Line Installer (Ubuntu / Debian)

```bash
curl -fsSL https://raw.githubusercontent.com/vbc-official/vbc-panel/main/install.sh | sudo bash
```

Dry-run preview without modifying the host:

```bash
bash install.sh --dry-run
```

Post-install terminal output (`v3.0.0`):

```text
==================================================================
Congratulations! Installed successfully!
==================================================================
VBC Panel Internet IPv4 Address: https://198.51.100.10:28443/7dd4079a
VBC Panel Internal Address: https://10.0.0.10:28443/7dd4079a
username: 8a4f2c19
password: <generated-12-char-password>
==================================================================
```

---

## Why VBC Panel? (Comparison vs Freemium Panels)

| Feature / Tính năng | VBC Panel (MIT) | Freemium Panels (aaPanel / CyberPanel / Hestia) |
| :--- | :--- | :--- |
| **License & Cost / Bản quyền** | 100% Free & Open-Source (MIT), no paywalled modules | Pro WAF, Tamper-Proof, Backup & Monitor often paid |
| **External Dependencies / Thư viện ngoài** | **0** (`Node.js` + `Python 3` stdlib only) | Heavy Python/PHP/Go stacks, dozens of packages |
| **Stealth Entrance / Cổng ẩn** | Layer 2 Secret Path + Socket Drop (`stealth_strict`) | Fixed predictable admin ports/paths |
| **Auth & 2FA / Xác thực** | `scrypt` + RFC 6238 TOTP + IP Jail + Rotating CSRF | Optional 2FA or plugin-based |
| **SSH Lockout Protection / Chống khóa SSH** | 60s Dead-Man's Switch auto-rollback | Manual console recovery required |
| **Tamper-Evident Audit / Nhật ký kiểm toán** | SHA-256 hash-chained log + verification API | Plain text logs |
| **Secrets Vault / Kho bí mật** | AES-256-GCM encrypted vault (`encryptSecret`) | Often plaintext or base64 configs |
| **AI SysAdmin Copilot** | Built-in bilingual EN/VI + optional Gemini/OpenAI | Paid add-on or unavailable |

---

## 19 Management Modules (Single-VPS Architecture)

Navigate all 19 single-VPS modules seamlessly via the **Collapsible Icon-Rail Sidebar** (`v2.0.0`) with instant bilingual EN/VI switching:

1. **System Overview & Live Telemetry / Giám sát hệ thống:** Real-time CPU, RAM, disk, load average, uptime, and security score.
2. **Websites & Staging Clone / Quản lý Website & Staging:** Isolated per-site Linux users, Nginx vhosts, 1-click staging clone (`staging.example.vn`), tamper-proof lock, and Git webhook tokens.
3. **WP Toolkit / Quản lý WordPress:** 1-click WordPress installer with security hardening flags (`block_xmlrpc`, `hide_login`, `disable_file_edit`, `redis_cache`, `auto_update`).
4. **SSL / TLS Automation / Chứng chỉ SSL:** Automated Let's Encrypt issuance & renewal tracking with HSTS/TLS 1.3 profiles.
5. **Databases / Cơ sở dữ liệu:** PostgreSQL, MySQL/MariaDB, and Redis provisioning with least-privilege credentials.
6. **Jailed File Manager / Quản lý tệp tin:** Path-traversal-proof file browser jailed strictly to authorized web roots.
7. **FTP Manager / Quản lý FTP:** Isolated FTP accounts with chroot jails, storage quotas, and custom port bindings.
8. **Docker & Compose Manager / Quản lý Docker:** Container lifecycle (`start`, `stop`, `restart`, `logs`), resource stats, and image hygiene.
9. **Resource Monitor / Giám sát tài nguyên:** Historical CPU/RAM/Disk/Network series, live process table, and process kill control.
10. **8-Layer Security & Dead-Man's Switch / Bảo mật 8 lớp:** UFW zero-lockout rules, Fail2ban / IP jail, FIM webshell scanner, and 60s Dead-Man's Switch.
11. **Web Application Firewall (WAF) / Tường lửa ứng dụng:** Real-time L7 attack stats, SQLi/XSS/CC/Bot toggles, and IP Blacklist/Whitelist management.
12. **Mail Server / Máy chủ Mail:** Mailbox provisioning, Postfix/Dovecot/Rspamd health checks, MX/SPF/DKIM/DMARC records, and test email dispatch.
13. **Domains & DNS Manager / Tên miền & DNS:** DNS zone management with A/AAAA/CNAME/MX/TXT records and Cloudflare proxy toggle.
14. **Web Terminal + Command Safety Guard / Terminal an toàn:** Interactive shell execution with built-in guard blocking destructive commands (`rm -rf /`, `mkfs`, fork bombs, `dd`, SSH lockout, vault reads).
15. **3-2-1 Encrypted Backups / Sao lưu 3-2-1:** AES-256-GCM encrypted archives with local + offsite S3/remote targets and retention policies.
16. **Cron & Task Scheduler / Lập lịch Cron:** Managed background jobs with execution history.
17. **App Store / Kho ứng dụng:** 1-click install, configure, and uninstall for Nginx WAF, Redis, Node.js LTS, and PostgreSQL packages.
18. **Tamper-Evident Audit Log / Nhật ký Hash-Chain:** Immutable SHA-256 chained audit trail with `/api/v1/audit/verify`.
19. **Panel Settings & AI SysAdmin Copilot / Cài đặt & Trợ lý AI:** Panel alias, port, stealth entrance rotation, IP whitelist, session timeout, 2FA/Open API toggles, plus bilingual EN/VI AI Copilot.

---

## What's New in v3.0.0 (6 Enterprise Capabilities)

1. **DB Studio (`/api/v1/db-studio`):** Interactive table/row CRUD and instant `.csv` / `.sql` export.
2. **Scoped RBAC Enforcement (`/api/v1/rbac`):** Sub-accounts (`owner`, `devops`, `scoped_dev`, `auditor`) with per-site `allowed_sites` filtering and `403 Forbidden (RBAC scope denied)` blocking on `/api/v1/terminal/exec` and `/api/v1/settings`.
3. **Enterprise SaaS Hub (`/api/v1/saas-hub` + `deploy_enterprise_saas`):** 8 isolated templates (`n8n`, `chatwoot`, `odoo`, `metabase`, `minio`, `listmonk`, `openwebui`, `pocketbase`) with 1-click `docker-compose.yml` + Nginx TLS proxy generation.
4. **Load Balancer (`/api/v1/load-balancer` + `configure_load_balancer`):** Upstream cluster CRUD (`round_robin`, `least_conn`, `ip_hash`), weights/backup flags, health checks, and `nginx -t` validation.
5. **Site Doctor (`/api/v1/site-doctor`):** 4-pillar audit (Speed, Security Headers, WHOIS expiry, VN Legal MOIT Decree 248/2026 & PDPD Law 91/2025) with technical auto-fix.
6. **Public Status Page (`/api/v1/status-page` & `/api/v1/status-page/public`):** Configurable component uptime/incidents with an unauthenticated standalone HTML status page (`200 OK`).

---

## What's New in v2.0.0 (10 Autonomous Ops & Defense Capabilities)

1. **Controlled Live Linux Execution (`--execute-live` + `VBC_LIVE_DRIVER=true`):** `scripts/vbc_root_helper.py` defaults to `--dry-run` and supports live Linux execution with `shell=False`, strict regex validation, and hardened `/etc/sudoers.d/vbcpanel`.
2. **Allowlisted Systemd Service Control (`service_control`):** Safe `systemctl start|stop|restart|reload|status` for `nginx`, `mariadb`, `mysql`, `postgresql`, `redis-server`, `php8.3-fpm`, `php8.2-fpm`, `docker`, `fail2ban`, `ufw`, `postfix`, `dovecot`, and `pure-ftpd`.
3. **Zero-Downtime Deploy & 1-Second Rollback (`/api/v1/deploys`):** Atomic `releases/<id>` -> `current` symlink switch after TCP port healthcheck (`zero_downtime_deploy`, `rollback_release`).
4. **Live Port Map & Free Port Allocator (`/api/v1/ports`):** Reads `/proc/net/tcp` (with synthetic fallback) via `scan_port_map` and allocates the next free TCP port.
5. **Hardware Auto-Tune (`/api/v1/autotune`):** Computes MySQL `innodb_buffer_pool_size`, PHP-FPM `pm.max_children`, Nginx `worker_connections`, and ZRAM from RAM MB and CPU cores (`autotune_hardware`), auto-snapshotting to Time-Machine.
6. **Panic / Under-Attack Mode (`/api/v1/panic`):** Generates and toggles Nginx L7 JS cookie challenge + strict rate-limit snippet with `nginx -t` validation (`panic_under_attack`).
7. **Self-Healing Watchdog (`/api/v1/watchdog`):** Monitors service health rules and performs/simulates automatic incident recovery.
8. **Active Honeypot Trap (`/api/v1/honeypot`):** Intercepts unauthenticated probes to decoy paths (`/.env.backup`, `/wp-config.php.bak`, `/db_dump.sql`, `/.git/config`), logs captures, jails public attacker IPs (rejecting loopback/RFC 1918/Cloudflare ranges via `honeypot_ban_ip`), and returns `403`.
9. **Config Time-Machine (`/api/v1/timemachine`):** Creates config snapshots, computes unified line diffs (`difflib.unified_diff`), and restores snapshots atomically (`config_timemachine`).
10. **Cloudflare Auto-DNS & Zero-Trust Tunnel (`/api/v1/cloudflare`):** Manages Auto-DNS zone/proxy configuration and Zero-Trust Tunnel ingress rules.

---

## 8-Layer Zero-Trust Security Architecture

See full specification in [references/eight-layer-zero-trust-architecture.md](references/eight-layer-zero-trust-architecture.md).

- **Layer 1 - Privilege Separation:** Unprivileged `vbcpanel` web daemon communicates via strict JSON RPC with `scripts/vbc_root_helper.py` (strict regex validation + `subprocess.run(..., shell=False)`).
- **Layer 2 - Stealth Entrance:** Panel UI (`docs/`) is served ONLY under `/<secret_entrance>/`. Unknown paths are dropped via `res.socket.destroy()` when `stealth_strict=true`.
- **Layer 3 - Strong Auth & Anti-Brute-Force:** `crypto.scryptSync` password hashing, RFC 6238 TOTP 2FA (`+-1` 30s window), progressive IP jail after 5 failures, `HttpOnly; SameSite=Strict` cookies, and rotating `X-VBC-CSRF` tokens.
- **Layer 4 - Jailed File & Path Isolation:** Canonical `path.resolve` containment preventing `../` traversal and symlink escapes.
- **Layer 5 - Terminal Command Safety Guard:** Blocks catastrophic disk/system/vault/lockout commands before execution.
- **Layer 6 - File Integrity Monitoring (FIM) & Tamper-Proof:** SHA-256 baseline hashing for web roots and webshell pattern scanning.
- **Layer 7 - 60s Dead-Man's Switch:** Risky firewall/SSH changes arm a 60-second server-side countdown; if the admin does not confirm (`confirm`) within 60s, the panel automatically rolls back (`rollback`).
- **Layer 8 - AES-256-GCM Vault & SHA-256 Hash-Chained Audit Log:** All secrets encrypted at rest; every sensitive action is cryptographically linked to the previous audit entry.

---

## `vbc` CLI Commands

```bash
vbc default
vbc --cmd default
vbc --cmd info --json
vbc --cmd security-score --json
vbc --cmd audit-verify --json
vbc --cmd reset-password
vbc --cmd rotate-entrance
vbc --cmd show-2fa
vbc --cmd unlock-ip
vbc --cmd cancel-rollback
```

Interactive menu mode (options `1..14`):

```bash
vbc
```

---

## Local Verification & Self-Tests

```bash
node server/vbc_panel_server.js --self-test
python3 scripts/vbc_root_helper.py --self-test
node scripts/vbc_cli.ts --cmd info --json
```

Windows PowerShell runner:

```powershell
.\scripts\Invoke-VbcPanel.ps1 -Mode SelfTest
```

---

## License

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC). See [LICENSE](LICENSE).
