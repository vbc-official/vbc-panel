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
3. **No Real Secrets or PII:** Use only RFC 5737 IPs (`198.51.100.10`, `203.0.113.x`, `192.0.2.x`) and synthetic domains (`example.vn`, `app.example.vn`, `staging.example.vn`) in examples and tests.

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
