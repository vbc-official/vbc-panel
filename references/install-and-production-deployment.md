# Install & Production Deployment Guide

## Prerequisites
- OS: Ubuntu 22.04 / 24.04 LTS or Debian 12
- Runtimes: Node.js 22+ (or Node 26+ for native TypeScript CLI), Python 3.10+ (3.12 recommended)
- Root privileges (`sudo`) for `install.sh`

## 1-Line Production Installation

```bash
curl -fsSL https://raw.githubusercontent.com/vbc-official/vbc-panel/main/install.sh | sudo bash
```

### What `install.sh` Configures
1. Creates unprivileged system user `vbcpanel` and runtime directories under `/opt/vbc-panel/data/runtime` with `0700` permissions.
2. Generates:
   - Random high port (`20000-49999`)
   - Random 16-character stealth entrance path (`/<secret_entrance>/`)
   - Random 24-character admin password (stored as `scrypt` hash)
   - Random Base32 TOTP 2FA secret + `otpauth://` provisioning URI
   - 32-byte AES-256-GCM master key (`0600`)
3. Generates a self-signed TLS certificate (`openssl`) for encrypted panel transport.
4. Configures Zero-Lockout UFW rules (always preserves active SSH port `22` or detected `SSH_CONNECTION` port, plus `80`, `443`, and panel port).
5. Installs a hardened `systemd` unit (`vbc-panel.service`) with `NoNewPrivileges=true`, `ProtectSystem=strict`, `PrivateTmp=true`, and `ReadWritePaths=/opt/vbc-panel/data`.
6. Symlinks `/usr/local/bin/vbc` -> `/opt/vbc-panel/scripts/vbc`.

## Dry-Run Verification

Before running on a production VPS, inspect all planned actions safely:

```bash
bash install.sh --dry-run
```

## Post-Install Verification Checklist

```bash
vbc --cmd info --json
vbc --cmd security-score --json
vbc --cmd audit-verify --json
```

Example synthetic configuration (`198.51.100.10`, `example.vn`) is provided in [templates/sample-panel-config.json](../templates/sample-panel-config.json).
