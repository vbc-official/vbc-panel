# 8-Layer Zero-Trust Security Architecture

VBC Panel enforces defense-in-depth across eight independent layers using only Node.js and Python 3.12 standard libraries.

## Layer 1: Privilege Separation Worker (`scripts/vbc_root_helper.py`)
- The HTTP server (`server/vbc_panel_server.js`) runs as an unprivileged `vbcpanel` system user with `NoNewPrivileges=true` and `ProtectSystem=strict` in systemd.
- Privileged operations (`create_isolated_site`, `clone_staging_site`, `toggle_tamper_proof`, `apply_firewall_bundle`, `scan_webshell_fim`, `create_encrypted_backup`, `issue_ssl`, `manage_docker`) are dispatched via strict JSON RPC to `vbc_root_helper.py`.
- All parameters (domains, ports, container names, paths) are validated against strict allowlist regexes before execution.
- Subprocesses are invoked exclusively with argument arrays and `shell=False`.

## Layer 2: Stealth Entrance & Socket Drop
- The Web UI (`docs/`) is mounted only at `/<secret_entrance>/` (for example `/vbc-gate-demo/` in local dev, or a random 16-character token in production).
- API routes are mounted at `/api/v1/*`.
- When `stealth_strict=true`, any request to `/`, `/admin`, `/login`, or unknown paths immediately calls `res.socket.destroy()` to drop the TCP connection without leaking server banners or HTTP status codes.
- CORS is disabled by default and enabled only when `allow_remote_console=true`.

## Layer 3: Strong Auth, RFC 6238 TOTP 2FA, IP Jail & Rotating CSRF
- Passwords are hashed with `crypto.scryptSync` and a per-user random salt, compared via `crypto.timingSafeEqual`.
- TOTP 2FA implements RFC 6238 (Base32 secret + HMAC-SHA1, 30s period, `+-1` step tolerance).
- Progressive IP brute-force jail locks an IP after 5 consecutive failed logins.
- Sessions use `HttpOnly; SameSite=Strict` cookies paired with a rotating `X-VBC-CSRF` header required on all state-mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`).

## Layer 4: Jailed File Manager
- All file operations in `/api/v1/files` normalize and resolve paths against an explicit jail root (`path.resolve`).
- Any path escaping the jail (`..`, null bytes, or disallowed prefixes) is rejected with HTTP `403`.

## Layer 5: Terminal Command Safety Guard
- `/api/v1/terminal/exec` evaluates every command against a deny-list of catastrophic patterns before execution:
  - Root/disk destruction (`rm -rf /`, `mkfs`, `dd if=... of=/dev/...`, `:(){ :|:& };:`)
  - SSH / firewall self-lockout (`ufw disable` without deadman, `iptables -F`, `sshd` stop)
  - Credential/vault exfiltration (`master.key`, `vault.enc`)

## Layer 6: File Integrity Monitoring (FIM) & Tamper-Proof Sites
- `scan_webshell_fim` computes SHA-256 digests of files under a site root and flags suspicious webshell signatures (`eval(base64_decode`, `shell_exec`, `system($_GET`, etc.).
- Sites can be toggled into `tamper_proof` mode (`chattr +i` in production, tracked state in local runtime).

## Layer 7: 60-Second Dead-Man's Switch
- Risky firewall or SSH policy updates arm a server-side 60-second timer via `POST /api/v1/security/deadman/arm`.
- If the operator loses connectivity (for example, accidental SSH lockout), the timer expires and automatically executes the rollback snapshot.
- If connectivity remains healthy, the operator confirms via `POST /api/v1/security/deadman/confirm` to disarm the timer and commit the rules.

## Layer 8: AES-256-GCM Vault & SHA-256 Hash-Chained Audit Log
- Secrets (API keys, DB passwords, webhook tokens) are encrypted using AES-256-GCM (`encryptSecret` / `decryptSecret`) with a 32-byte master key (`data/master.key`, `0600`) stored in `data/vault.enc`.
- Every security-relevant event is appended to the audit log with `prev_hash` and `hash = sha256(prev_hash + timestamp + actor + action + details)`.
- `GET /api/v1/audit/verify` recomputes the entire chain and returns `chain_valid: true` only if no entry was altered or deleted.
