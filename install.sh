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
REPO_URL="https://github.com/vbc-official/vbc-panel.git"
SERVICE_USER="vbcpanel"
SSH_PORT="${SSH_PORT:-22}"

RANDOM_PORT="$(shuf -i 10000-45000 -n 1 2>/dev/null || echo $((10000 + RANDOM % 32768)))"
SECRET_ENTRANCE="$(openssl rand -hex 4 2>/dev/null || echo '7dd4079a')"
ADMIN_USER="$(openssl rand -hex 4 2>/dev/null || echo 'vbcadmin')"
ADMIN_PASSWORD="$(openssl rand -base64 24 2>/dev/null | tr -dc 'A-Za-z0-9' | cut -c1-12 || true)"
if [ "${#ADMIN_PASSWORD}" -lt 12 ]; then
  ADMIN_PASSWORD="VbcPass2026a"
fi
TOTP_SECRET="$((openssl rand 20 | base32 | tr -d '=\n') 2>/dev/null || echo 'JBSWY3DPEHPK3PXP')"

if [ "$DRY_RUN" = true ]; then
  PUBLIC_IPV4="198.51.100.10"
  INTERNAL_IP="10.0.0.10"
else
  PUBLIC_IPV4="$(curl -4 -fsSL --max-time 4 https://ifconfig.me 2>/dev/null || curl -4 -fsSL --max-time 4 https://api.ipify.org 2>/dev/null || echo '198.51.100.10')"
  INTERNAL_IP="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
  if [ -z "${INTERNAL_IP}" ]; then
    INTERNAL_IP="10.0.0.10"
  fi
fi

run_step() {
  if [ "$DRY_RUN" = true ]; then
    echo "[DRY-RUN] $*"
  else
    eval "$@"
  fi
}

echo "=== VBC Panel v2.0.0 Zero-Trust Installer (dry_run=${DRY_RUN}) ==="

if [ "$DRY_RUN" = false ] && [ "$(id -u)" -ne 0 ]; then
  echo "Error: Please run as root (sudo bash install.sh)." >&2
  exit 1
fi

# 1. Prerequisites & Node.js 22+
if [ "$DRY_RUN" = false ]; then
  if command -v apt-get >/dev/null 2>&1; then
    apt-get update -qq
    apt-get install -y -qq curl git openssl ca-certificates
  fi

  NEED_NODE=false
  if ! command -v node >/dev/null 2>&1; then
    NEED_NODE=true
  else
    NODE_MAJOR="$(node -v | sed 's/^v//' | cut -d. -f1)"
    if [ "${NODE_MAJOR:-0}" -lt 20 ]; then
      NEED_NODE=true
    fi
  fi

  if [ "$NEED_NODE" = true ]; then
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    apt-get install -y -qq nodejs
  fi

  # Clone or update repository
  if [ -d "${INSTALL_DIR}/.git" ]; then
    git -C "${INSTALL_DIR}" pull --ff-only
  else
    rm -rf "${INSTALL_DIR}"
    git clone --depth 1 "${REPO_URL}" "${INSTALL_DIR}"
  fi
else
  echo "[DRY-RUN] Install prerequisites (curl, git, openssl, ca-certificates, Node.js 22+)"
  echo "[DRY-RUN] Clone/pull ${REPO_URL} to ${INSTALL_DIR}"
fi

# 2. System user & runtime directories
run_step "id -u ${SERVICE_USER} >/dev/null 2>&1 || useradd -r -M -d ${INSTALL_DIR} -s /usr/sbin/nologin ${SERVICE_USER}"
run_step "mkdir -p ${INSTALL_DIR}/data/runtime ${INSTALL_DIR}/data/tls"
run_step "chmod 700 ${INSTALL_DIR}/data ${INSTALL_DIR}/data/runtime"

# 3. Self-signed TLS certificate
run_step "openssl req -x509 -newkey rsa:2048 -nodes -keyout ${INSTALL_DIR}/data/tls/panel.key -out ${INSTALL_DIR}/data/tls/panel.crt -days 365 -subj '/CN=vbc-panel.local'"
run_step "chmod 600 ${INSTALL_DIR}/data/tls/panel.key"

# 4. Save install-info.json
INFO_FILE="${INSTALL_DIR}/data/runtime/install-info.json"
if [ "$DRY_RUN" = true ]; then
  echo "[DRY-RUN] Write ${INFO_FILE} (chmod 600, owner ${SERVICE_USER})"
else
  cat > "${INFO_FILE}" <<EOF
{
  "version": "2.0.0",
  "public_ipv4": "${PUBLIC_IPV4}",
  "internal_ip": "${INTERNAL_IP}",
  "port": ${RANDOM_PORT},
  "secret_entrance": "${SECRET_ENTRANCE}",
  "username": "${ADMIN_USER}",
  "tls": true,
  "internet_url": "https://${PUBLIC_IPV4}:${RANDOM_PORT}/${SECRET_ENTRANCE}",
  "internal_url": "https://${INTERNAL_IP}:${RANDOM_PORT}/${SECRET_ENTRANCE}",
  "installed_at": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
  chmod 600 "${INFO_FILE}"
  chown -R "${SERVICE_USER}:${SERVICE_USER}" "${INSTALL_DIR}/data"
fi

# 5. Zero-Lockout UFW firewall rules (always preserve SSH port)
if command -v ufw >/dev/null 2>&1 || [ "$DRY_RUN" = true ]; then
  run_step "ufw allow ${SSH_PORT}/tcp comment 'VBC Zero-Lockout SSH'"
  run_step "ufw allow 80/tcp comment 'HTTP'"
  run_step "ufw allow 443/tcp comment 'HTTPS'"
  run_step "ufw allow ${RANDOM_PORT}/tcp comment 'VBC Panel Stealth Port'"
  run_step "ufw --force enable"
fi

# 6. Hardened systemd unit & sudoers rule
SUDOERS_FILE="/etc/sudoers.d/vbcpanel"
if [ "$DRY_RUN" = true ]; then
  echo "[DRY-RUN] Write hardened sudoers rule to ${SUDOERS_FILE} (chmod 440)"
else
  cat > "${SUDOERS_FILE}" <<EOF
${SERVICE_USER} ALL=(root) NOPASSWD: /usr/bin/python3 ${INSTALL_DIR}/scripts/vbc_root_helper.py *
EOF
  chmod 440 "${SUDOERS_FILE}"
fi

UNIT_FILE="/etc/systemd/system/vbc-panel.service"
NODE_BIN="$(command -v node 2>/dev/null || echo '/usr/bin/node')"
if [ "$DRY_RUN" = true ]; then
  echo "[DRY-RUN] Write hardened systemd unit to ${UNIT_FILE} (VBC_TLS=true, VBC_LIVE_DRIVER=true, VBC_TOTP_REQUIRED=false, NoNewPrivileges=true, ProtectSystem=strict)"
else
  cat > "${UNIT_FILE}" <<EOF
[Unit]
Description=VBC Panel Zero-Trust Control Panel
After=network.target

[Service]
Type=simple
User=${SERVICE_USER}
WorkingDirectory=${INSTALL_DIR}
Environment=VBC_HOST=0.0.0.0
Environment=VBC_PORT=${RANDOM_PORT}
Environment=VBC_ENTRANCE=${SECRET_ENTRANCE}
Environment=VBC_STEALTH_STRICT=true
Environment=VBC_TLS=true
Environment=VBC_LIVE_DRIVER=true
Environment=VBC_TOTP_REQUIRED=false
Environment=VBC_ADMIN_USER=${ADMIN_USER}
Environment=VBC_ADMIN_PASSWORD=${ADMIN_PASSWORD}
Environment=VBC_TOTP_SECRET=${TOTP_SECRET}
ExecStart=${NODE_BIN} ${INSTALL_DIR}/server/vbc_panel_server.js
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

# 7. CLI symlink
run_step "chmod +x ${INSTALL_DIR}/scripts/vbc"
run_step "ln -sf ${INSTALL_DIR}/scripts/vbc /usr/local/bin/vbc"

echo "=================================================================="
echo "Congratulations! Installed successfully!"
echo "=================================================================="
echo "VBC Panel Internet IPv4 Address: https://${PUBLIC_IPV4}:${RANDOM_PORT}/${SECRET_ENTRANCE}"
echo "VBC Panel Internal Address: https://${INTERNAL_IP}:${RANDOM_PORT}/${SECRET_ENTRANCE}"
echo "username: ${ADMIN_USER}"
echo "password: ${ADMIN_PASSWORD}"
echo "=================================================================="
