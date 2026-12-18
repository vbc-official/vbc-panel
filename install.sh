#!/usr/bin/env bash
set -euo pipefail

# VBC Panel 1-Line Zero-Trust Installer (Ubuntu / Debian)
# Usage: curl -fsSL https://raw.githubusercontent.com/vbc-official/vbc-panel/main/install.sh | sudo bash
# Dry-run: bash install.sh --dry-run

DRY_RUN=false
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
  esac
done

INSTALL_DIR="/opt/vbc-panel"
SERVICE_USER="vbcpanel"
RANDOM_PORT="$((20000 + RANDOM % 29000))"
SECRET_ENTRANCE="vbc-$(openssl rand -hex 6 2>/dev/null || echo 'gate0000demo')"
ADMIN_PASSWORD="$(openssl rand -hex 12 2>/dev/null || echo 'VbcTempPass2026')"
TOTP_SECRET="JBSWY3DPEHPK3PXP"
SSH_PORT="${SSH_PORT:-22}"

run_step() {
  if [ "$DRY_RUN" = true ]; then
    echo "[DRY-RUN] $*"
  else
    eval "$@"
  fi
}

echo "=== VBC Panel Zero-Trust Installer (dry_run=${DRY_RUN}) ==="

if [ "$DRY_RUN" = false ] && [ "$(id -u)" -ne 0 ]; then
  echo "Error: Please run as root (sudo bash install.sh)." >&2
  exit 1
fi

# 1. System user & directories
run_step "id -u ${SERVICE_USER} >/dev/null 2>&1 || useradd -r -m -d ${INSTALL_DIR} -s /usr/sbin/nologin ${SERVICE_USER}"
run_step "mkdir -p ${INSTALL_DIR}/data/runtime ${INSTALL_DIR}/data/tls"
run_step "chmod 700 ${INSTALL_DIR}/data ${INSTALL_DIR}/data/runtime"

# 2. Self-signed TLS certificate
run_step "openssl req -x509 -newkey rsa:2048 -nodes -keyout ${INSTALL_DIR}/data/tls/panel.key -out ${INSTALL_DIR}/data/tls/panel.crt -days 365 -subj '/CN=vbc-panel.local'"
run_step "chmod 600 ${INSTALL_DIR}/data/tls/panel.key"

# 3. Zero-Lockout UFW firewall rules (always preserve SSH port)
if command -v ufw >/dev/null 2>&1 || [ "$DRY_RUN" = true ]; then
  run_step "ufw allow ${SSH_PORT}/tcp comment 'VBC Zero-Lockout SSH'"
  run_step "ufw allow 80/tcp comment 'HTTP'"
  run_step "ufw allow 443/tcp comment 'HTTPS'"
  run_step "ufw allow ${RANDOM_PORT}/tcp comment 'VBC Panel Stealth Port'"
  run_step "ufw --force enable"
fi

# 4. Hardened systemd unit
UNIT_FILE="/etc/systemd/system/vbc-panel.service"
if [ "$DRY_RUN" = true ]; then
  echo "[DRY-RUN] Write hardened systemd unit to ${UNIT_FILE} (NoNewPrivileges=true, ProtectSystem=strict)"
else
  cat > "${UNIT_FILE}" <<EOF
[Unit]
Description=VBC Panel Zero-Trust Control Panel
After=network.target

[Service]
Type=simple
User=${SERVICE_USER}
WorkingDirectory=${INSTALL_DIR}
Environment=VBC_PORT=${RANDOM_PORT}
Environment=VBC_ENTRANCE=${SECRET_ENTRANCE}
Environment=VBC_STEALTH_STRICT=true
Environment=VBC_ADMIN_PASSWORD=${ADMIN_PASSWORD}
Environment=VBC_TOTP_SECRET=${TOTP_SECRET}
ExecStart=/usr/bin/node ${INSTALL_DIR}/server/vbc_panel_server.js
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
PrivateTmp=true
ReadWritePaths=${INSTALL_DIR}/data

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable --now vbc-panel.service
fi

# 5. CLI symlink
run_step "chmod +x ${INSTALL_DIR}/scripts/vbc"
run_step "ln -sf ${INSTALL_DIR}/scripts/vbc /usr/local/bin/vbc"

echo "=== Installation Summary ==="
echo "  Panel URL : https://198.51.100.10:${RANDOM_PORT}/${SECRET_ENTRANCE}/"
echo "  Username  : admin"
echo "  CLI       : vbc --cmd info --json"
