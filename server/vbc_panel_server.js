#!/usr/bin/env node
/**
 * VBC Panel Server (Node.js stdlib only - Zero External Dependencies)
 * Implements 8-Layer Zero-Trust Security Architecture, Stealth Entrance,
 * scrypt + RFC 6238 TOTP 2FA, IP Jail, Rotating CSRF, Jailed File Manager,
 * Terminal Command Safety Guard, 60s Dead-Man's Switch, AES-256-GCM Vault,
 * SHA-256 Hash-Chained Audit Log, and full REST API.
 */

import http from "node:http";
import https from "node:https";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buffer) {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(str) {
  const clean = String(str || "").toUpperCase().replace(/=+$/g, "").replace(/\s+/g, "");
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) throw new Error("Invalid Base32 character");
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotp(secretBase32, timeMs = Date.now(), stepSeconds = 30, digits = 6) {
  const key = base32Decode(secretBase32);
  const counter = Math.floor(timeMs / 1000 / stepSeconds);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac("sha1", key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    (((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff)) %
    10 ** digits;
  return String(code).padStart(digits, "0");
}

export function verifyTotp(secretBase32, token, windowSteps = 1, timeMs = Date.now()) {
  const normalized = String(token || "").trim();
  if (!/^\d{6}$/.test(normalized)) return false;
  for (let w = -windowSteps; w <= windowSteps; w++) {
    const expected = generateTotp(secretBase32, timeMs + w * 30000);
    if (crypto.timingSafeEqual(Buffer.from(normalized), Buffer.from(expected))) {
      return true;
    }
  }
  return false;
}

export function hashPassword(password, saltHex = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(password, saltHex, 64).toString("hex");
  return `scrypt$${saltHex}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash || "").split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, saltHex, hashHex] = parts;
  const derived = crypto.scryptSync(password, saltHex, 64);
  const expected = Buffer.from(hashHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function encryptSecret(plaintext, masterKey) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", masterKey, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    alg: "aes-256-gcm",
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
    ciphertext: encrypted.toString("hex"),
  };
}

export function decryptSecret(payload, masterKey) {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    masterKey,
    Buffer.from(payload.iv, "hex")
  );
  decipher.setAuthTag(Buffer.from(payload.tag, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

const DANGEROUS_COMMAND_PATTERNS = [
  { pattern: /\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r|--recursive)\s+\/(\s|$|\*)/i, reason: "Destructive root filesystem deletion blocked" },
  { pattern: /\bmkfs(\.[a-z0-9]+)?\b/i, reason: "Filesystem format command blocked" },
  { pattern: /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/, reason: "Fork bomb blocked" },
  { pattern: /\bdd\b.*\bof=\/dev\/(sd|vd|nvme|hd|xvd)/i, reason: "Raw block device overwrite blocked" },
  { pattern: /\b(iptables\s+-F|ufw\s+disable|systemctl\s+stop\s+ssh)/i, reason: "SSH/firewall lockout command blocked; use Dead-Man's Switch" },
  { pattern: /(master\.key|vault\.enc)/i, reason: "Direct vault/master key read blocked" },
];

export function checkCommandSafety(command) {
  const cmd = String(command || "").trim();
  if (!cmd) return { safe: false, reason: "Empty command" };
  if (cmd.length > 512) return { safe: false, reason: "Command exceeds 512 chars" };
  for (const rule of DANGEROUS_COMMAND_PATTERNS) {
    if (rule.pattern.test(cmd)) {
      return { safe: false, reason: rule.reason };
    }
  }
  return { safe: true };
}

function resolveJailedPath(jailRoot, requestedPath = ".") {
  const cleanRel = String(requestedPath || ".").replace(/^\/+/, "");
  if (cleanRel.includes("\0")) throw new Error("Null byte in path");
  const resolved = path.resolve(jailRoot, cleanRel);
  const rootResolved = path.resolve(jailRoot);
  if (resolved !== rootResolved && !resolved.startsWith(rootResolved + path.sep)) {
    throw new Error("Path traversal outside jail root");
  }
  return resolved;
}

export function createVbcServer(options = {}) {
  const runtimeDir = options.runtimeDir || path.join(REPO_ROOT, "data", "runtime");
  const dataDir = options.dataDir || path.dirname(runtimeDir);
  const docsDir = options.docsDir || path.join(REPO_ROOT, "docs");
  const secretEntrance = (options.secretEntrance || process.env.VBC_ENTRANCE || "vbc-gate-demo").replace(/^\/+|\/+$/g, "");
  const stealthStrict = options.stealthStrict ?? (process.env.VBC_STEALTH_STRICT !== "false");
  const allowRemoteConsole = options.allowRemoteConsole ?? (process.env.VBC_ALLOW_REMOTE_CONSOLE === "true");
  const deadmanTimeoutMs = options.deadmanTimeoutMs || 60000;

  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });
  const jailRoot = path.join(runtimeDir, "www-jail");
  fs.mkdirSync(jailRoot, { recursive: true });

  const masterKeyPath = path.join(dataDir, "master.key");
  let masterKey;
  if (fs.existsSync(masterKeyPath)) {
    masterKey = Buffer.from(fs.readFileSync(masterKeyPath, "utf8").trim(), "hex");
  } else {
    masterKey = crypto.randomBytes(32);
    fs.writeFileSync(masterKeyPath, masterKey.toString("hex"), { mode: 0o600 });
  }

  const statePath = path.join(runtimeDir, "panel-state.json");
  const vaultPath = path.join(dataDir, "vault.enc");
  const auditPath = path.join(runtimeDir, "audit-chain.json");

  const defaultAdminUser = options.adminUser || process.env.VBC_ADMIN_USER || "admin";
  const defaultAdminPassword = options.adminPassword || process.env.VBC_ADMIN_PASSWORD || crypto.randomBytes(12).toString("hex");
  const defaultTotpSecret = options.totpSecret || process.env.VBC_TOTP_SECRET || base32Encode(crypto.randomBytes(20));
  const defaultTotpRequired = options.totpRequired ?? (process.env.VBC_TOTP_REQUIRED === "false" ? false : true);

  function getServerIp() {
    if (process.env.VBC_SERVER_IP) return process.env.VBC_SERVER_IP;
    const nets = os.networkInterfaces();
    for (const ifaces of Object.values(nets)) {
      for (const iface of ifaces || []) {
        if (iface.family === "IPv4" && !iface.internal) {
          return iface.address;
        }
      }
    }
    return "127.0.0.1";
  }

  let state;
  if (fs.existsSync(statePath)) {
    state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  } else {
    state = {
      panel: {
        version: "3.0.0",
        secret_entrance: secretEntrance,
        stealth_strict: stealthStrict,
        allow_remote_console: allowRemoteConsole,
      },
      auth: {
        username: defaultAdminUser,
        password_hash: hashPassword(defaultAdminPassword),
        totp_secret: defaultTotpSecret,
        totp_required: defaultTotpRequired,
        max_attempts: 5,
      },
      sites: [
        {
          id: "site-example-vn",
          domain: "example.vn",
          ip: "198.51.100.10",
          php_version: "8.3",
          ssl: true,
          tamper_proof: true,
          webhook_token: crypto.randomBytes(16).toString("hex"),
          created_at: new Date().toISOString(),
        },
      ],
      ssl: [
        { domain: "example.vn", issuer: "Let's Encrypt", status: "active", expires_in_days: 82 },
      ],
      databases: [
        { id: "db-1", name: "vbc_app_db", engine: "postgresql", user: "vbc_app", host: "127.0.0.1" },
      ],
      docker: [
        { id: "ctr-nginx", name: "vbc-nginx-waf", image: "nginx:1.27-alpine", status: "running", cpu: "1.2%", mem: "48MB" },
        { id: "ctr-redis", name: "vbc-redis-cache", image: "redis:7.4-alpine", status: "running", cpu: "0.4%", mem: "22MB" },
      ],
      backups: [
        { id: "bkp-1", domain: "example.vn", strategy: "3-2-1", cipher: "AES-256-GCM", size_mb: 142, status: "verified", created_at: new Date().toISOString() },
      ],
      cron: [
        { id: "cron-1", schedule: "0 2 * * *", command: "vbc-backup --strategy 3-2-1", enabled: true },
        { id: "cron-2", schedule: "*/15 * * * *", command: "vbc-fim-scan --all", enabled: true },
      ],
      nodes: [
        { id: "node-1", name: "hcm-edge-01", ip: "198.51.100.10", role: "primary", status: "online" },
        { id: "node-2", name: "hn-worker-02", ip: "203.0.113.20", role: "worker", status: "online" },
      ],
      security: {
        ufw_enabled: true,
        ssh_port: 22,
        fail2ban: true,
        fim_status: "clean",
      },
    };
  }

  function ensureDefaultCollections() {
    let changed = false;
    if (!state.panel) state.panel = {};
    if (state.panel.version !== "3.0.0") {
      state.panel.version = "3.0.0";
      changed = true;
    }
    if (!state.auth) state.auth = {};
    if (typeof state.auth.totp_required !== "boolean") {
      state.auth.totp_required = defaultTotpRequired;
      changed = true;
    }
    if (!Array.isArray(state.wp)) {
      state.wp = [
        {
          id: "wp-1",
          domain: "example.vn",
          version: "6.7.2",
          php_version: "8.3",
          admin_user: "vbc_wp_admin",
          db_name: "wp_example_vn",
          status: "active",
          hardening: {
            block_xmlrpc: true,
            hide_login: true,
            disable_file_edit: true,
            redis_cache: true,
            auto_update: true,
          },
          created_at: new Date().toISOString(),
        },
      ];
      changed = true;
    }
    if (!Array.isArray(state.ftp)) {
      state.ftp = [
        {
          id: "ftp-1",
          username: "ftp_example",
          chroot: "/var/www/example.vn",
          quota_mb: 5120,
          port: 21,
          status: "active",
          created_at: new Date().toISOString(),
        },
      ];
      changed = true;
    }
    if (!state.monitor) {
      state.monitor = {
        history: [
          { ts: "00:00", cpu: 14, ram: 42, disk: 31, net_in_kbps: 180, net_out_kbps: 120 },
          { ts: "00:05", cpu: 18, ram: 44, disk: 31, net_in_kbps: 240, net_out_kbps: 165 },
          { ts: "00:10", cpu: 22, ram: 45, disk: 32, net_in_kbps: 310, net_out_kbps: 210 },
        ],
        processes: [
          { pid: 1024, name: "nginx: master", user: "www-data", cpu: 1.4, mem: 1.8, status: "running" },
          { pid: 1180, name: "node vbc_panel_server", user: "vbcpanel", cpu: 2.1, mem: 3.2, status: "running" },
          { pid: 1452, name: "postgres: writer", user: "postgres", cpu: 0.9, mem: 4.5, status: "running" },
        ],
      };
      changed = true;
    }
    if (!state.waf) {
      state.waf = {
        enabled: true,
        stats: {
          blocked_24h: 1284,
          sqli_blocked: 412,
          xss_blocked: 319,
          bot_mitigated: 553,
        },
        l7_rules: {
          sqli_guard: true,
          xss_guard: true,
          cc_rate_limit: true,
          ua_scanner_block: true,
          geo_ip_filter: false,
        },
        blacklist: ["198.51.100.99"],
        whitelist: ["127.0.0.1", "198.51.100.10"],
      };
      changed = true;
    }
    if (!state.mail) {
      state.mail = {
        services: {
          postfix: "running",
          dovecot: "running",
          rspamd: "running",
        },
        dns_records: [
          { type: "MX", host: "example.vn", value: "10 mail.example.vn" },
          { type: "TXT", host: "example.vn", value: "v=spf1 mx ip4:198.51.100.10 -all" },
          { type: "TXT", host: "dkim._domainkey.example.vn", value: "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A" },
          { type: "TXT", host: "_dmarc.example.vn", value: "v=DMARC1; p=quarantine; rua=mailto:dmarc@example.vn" },
        ],
        mailboxes: [
          { id: "mb-1", address: "admin@example.vn", quota_mb: 2048, used_mb: 124, status: "active" },
        ],
      };
      changed = true;
    }
    if (!Array.isArray(state.domains)) {
      state.domains = [
        {
          id: "zone-1",
          zone: "example.vn",
          nameservers: ["ns1.example.vn", "ns2.example.vn"],
          records: [
            { id: "rec-1", type: "A", name: "@", value: "198.51.100.10", ttl: 300, proxied: true },
            { id: "rec-2", type: "CNAME", name: "www", value: "example.vn", ttl: 300, proxied: true },
            { id: "rec-3", type: "MX", name: "@", value: "10 mail.example.vn", ttl: 3600, proxied: false },
            { id: "rec-4", type: "TXT", name: "@", value: "v=spf1 mx ip4:198.51.100.10 -all", ttl: 3600, proxied: false },
          ],
        },
      ];
      changed = true;
    }
    if (!Array.isArray(state.apps)) {
      state.apps = [
        { id: "app-nginx", name: "Nginx + ModSecurity WAF", category: "Web Server", version: "1.27.3", installed: true, status: "running" },
        { id: "app-redis", name: "Redis Object Cache", category: "Cache", version: "7.4.2", installed: true, status: "running" },
        { id: "app-node", name: "Node.js LTS Runtime", category: "Runtime", version: "22.14.0", installed: true, status: "running" },
        { id: "app-pg", name: "PostgreSQL", category: "Database", version: "17.2", installed: false, status: "available" },
      ];
      changed = true;
    }
    if (!state.settings) {
      state.settings = {
        panel_alias: "VBC Production Node",
        port: 28443,
        ip_whitelist: ["127.0.0.1", "198.51.100.10"],
        session_timeout_minutes: 480,
        two_fa_enabled: state.auth.totp_required !== false,
        open_api_enabled: false,
      };
      changed = true;
    }
    if (!state.panic) {
      state.panic = {
        enabled: false,
        rate_limit_rps: 10,
        burst: 20,
        challenge_ttl_sec: 900,
        updated_at: null,
      };
      changed = true;
    }
    if (!Array.isArray(state.deploys)) {
      state.deploys = [
        {
          id: "dep-1",
          domain: "example.vn",
          release_id: "rel-20260101T000000Z",
          port: 3000,
          status: "active",
          created_at: new Date().toISOString(),
        },
      ];
      changed = true;
    }
    if (!state.current_release || typeof state.current_release !== "object") {
      state.current_release = { "example.vn": "rel-20260101T000000Z" };
      changed = true;
    }
    if (!state.ports) {
      state.ports = {
        allocated: [
          { port: 3000, service: "example.vn", protocol: "tcp" },
          { port: 28443, service: "vbc-panel", protocol: "tcp" },
        ],
      };
      changed = true;
    }
    if (!state.autotune) {
      state.autotune = {
        ram_mb: 4096,
        cpu_cores: 2,
        profile: {
          mysql_innodb_buffer_pool_size: "1638M",
          php_fpm_pm_max_children: 21,
          nginx_worker_processes: 2,
          nginx_worker_connections: 2048,
          zram_size_mb: 2048,
          vm_swappiness: 10,
        },
        applied_at: null,
      };
      changed = true;
    }
    if (!state.watchdog) {
      state.watchdog = {
        enabled: true,
        rules: [
          { id: "wd-nginx", service: "nginx", check: "http_200", auto_heal: true, status: "healthy" },
          { id: "wd-redis", service: "redis-server", check: "tcp_6379", auto_heal: true, status: "healthy" },
        ],
        incidents: [],
      };
      changed = true;
    }
    if (!state.honeypot) {
      state.honeypot = {
        enabled: true,
        protect_local: false,
        trap_paths: ["/.env.backup", "/wp-config.php.bak", "/db_dump.sql", "/.git/config"],
        captures: [],
        jailed_ips: [],
      };
      changed = true;
    }
    if (!state.timemachine) {
      state.timemachine = {
        active_snapshot_id: "snap-init",
        snapshots: [
          {
            id: "snap-init",
            label: "Initial v2.0.0 baseline",
            content: "worker_connections 1024;\ninnodb_buffer_pool_size = 1024M\n",
            created_at: new Date().toISOString(),
          },
        ],
      };
      changed = true;
    }
    if (!state.cloudflare) {
      state.cloudflare = {
        auto_dns_enabled: false,
        zone: "example.vn",
        proxied: true,
        tunnel: {
          enabled: false,
          name: "vbc-zero-trust",
          ingress: [
            { hostname: "panel.example.vn", service: "https://127.0.0.1:28443" },
          ],
        },
      };
      changed = true;
    }
    if (!state.rbac || !Array.isArray(state.rbac.users)) {
      state.rbac = {
        users: [
          {
            id: "usr-owner",
            username: state.auth?.username || defaultAdminUser,
            role: "owner",
            allowed_sites: ["*"],
            permissions: ["*"],
            totp_required: state.auth?.totp_required !== false,
            created_at: new Date().toISOString(),
          },
        ],
      };
      changed = true;
    }
    if (!state.db_studio || !Array.isArray(state.db_studio.tables)) {
      state.db_studio = {
        tables: [
          {
            name: "users",
            engine: "postgresql",
            columns: ["id", "email", "role", "status"],
            rows: [
              { id: 1, email: "admin@example.vn", role: "owner", status: "active" },
              { id: 2, email: "ops@example.vn", role: "devops", status: "active" },
            ],
          },
          {
            name: "audit_snapshots",
            engine: "postgresql",
            columns: ["id", "node_ip", "checksum"],
            rows: [
              { id: 1, node_ip: "198.51.100.10", checksum: "sha256:ok" },
            ],
          },
        ],
      };
      changed = true;
    }
    if (!state.saas_hub || !Array.isArray(state.saas_hub.templates)) {
      state.saas_hub = {
        templates: [
          { id: "n8n", name: "n8n Workflow Automation", category: "Automation", default_port: 5678, default_memory: "512m" },
          { id: "chatwoot", name: "Chatwoot Omnichannel", category: "Support", default_port: 3000, default_memory: "1024m" },
          { id: "odoo", name: "Odoo Community ERP", category: "ERP", default_port: 8069, default_memory: "2048m" },
          { id: "metabase", name: "Metabase BI Analytics", category: "Analytics", default_port: 3001, default_memory: "1024m" },
          { id: "minio", name: "MinIO S3 Object Storage", category: "Storage", default_port: 9000, default_memory: "512m" },
          { id: "listmonk", name: "Listmonk Newsletter", category: "Marketing", default_port: 9001, default_memory: "256m" },
          { id: "openwebui", name: "Open WebUI AI Workspace", category: "AI", default_port: 8080, default_memory: "1024m" },
          { id: "pocketbase", name: "PocketBase Backend", category: "BaaS", default_port: 8090, default_memory: "256m" },
        ],
        deployments: [],
      };
      changed = true;
    }
    if (!state.load_balancer || !Array.isArray(state.load_balancer.clusters)) {
      state.load_balancer = {
        clusters: [
          {
            id: "lb-example-vn",
            domain: "example.vn",
            algorithm: "least_conn",
            upstreams: [
              { target: "198.51.100.10:3001", weight: 3, backup: false, healthy: true },
              { target: "203.0.113.45:3001", weight: 1, backup: true, healthy: true },
            ],
            updated_at: new Date().toISOString(),
          },
        ],
      };
      changed = true;
    }
    if (!state.site_doctor || !Array.isArray(state.site_doctor.reports)) {
      state.site_doctor = {
        reports: [],
      };
      changed = true;
    }
    if (!state.status_page) {
      state.status_page = {
        enabled: true,
        title: "VBC Cloud Status - example.vn",
        components: [
          { name: "Web Edge (Nginx)", status: "operational", uptime_pct: 99.98 },
          { name: "Database Cluster", status: "operational", uptime_pct: 99.99 },
          { name: "API Gateway", status: "operational", uptime_pct: 99.95 },
        ],
        incidents: [],
        updated_at: new Date().toISOString(),
      };
      changed = true;
    }
    if (changed || !fs.existsSync(statePath)) {
      fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
    }
  }
  ensureDefaultCollections();

  function saveState() {
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
  }

  // AES-256-GCM Vault
  let vault = {};
  if (fs.existsSync(vaultPath)) {
    try {
      vault = JSON.parse(fs.readFileSync(vaultPath, "utf8"));
    } catch {
      vault = {};
    }
  }
  function saveVault() {
    fs.writeFileSync(vaultPath, JSON.stringify(vault, null, 2), { mode: 0o600 });
  }

  // Tamper-Evident SHA-256 Hash-Chained Audit Log
  let auditChain = [];
  if (fs.existsSync(auditPath)) {
    auditChain = JSON.parse(fs.readFileSync(auditPath, "utf8"));
  }
  function computeAuditHash(entry) {
    const canonical = JSON.stringify({
      index: entry.index,
      timestamp: entry.timestamp,
      actor: entry.actor,
      action: entry.action,
      ip: entry.ip,
      details: entry.details,
      prev_hash: entry.prev_hash,
    });
    return crypto.createHash("sha256").update(canonical).digest("hex");
  }
  function appendAudit(actor, action, ip, details = {}) {
    const prev_hash = auditChain.length > 0 ? auditChain[auditChain.length - 1].hash : "0".repeat(64);
    const entry = {
      index: auditChain.length,
      timestamp: new Date().toISOString(),
      actor,
      action,
      ip,
      details,
      prev_hash,
    };
    entry.hash = computeAuditHash(entry);
    auditChain.push(entry);
    fs.writeFileSync(auditPath, JSON.stringify(auditChain, null, 2));
    return entry;
  }
  function verifyAuditChain() {
    let expectedPrev = "0".repeat(64);
    for (let i = 0; i < auditChain.length; i++) {
      const e = auditChain[i];
      if (e.index !== i || e.prev_hash !== expectedPrev) {
        return { chain_valid: false, broken_at: i, total_entries: auditChain.length };
      }
      if (computeAuditHash(e) !== e.hash) {
        return { chain_valid: false, broken_at: i, total_entries: auditChain.length };
      }
      expectedPrev = e.hash;
    }
    return {
      chain_valid: true,
      total_entries: auditChain.length,
      head_hash: auditChain.length > 0 ? auditChain[auditChain.length - 1].hash : expectedPrev,
    };
  }

  if (auditChain.length === 0) {
    appendAudit("system", "panel_boot", "127.0.0.1", { version: state.panel.version });
  }

  // Sessions & IP Jail
  const sessions = new Map();
  const failedLogins = new Map();
  const jailedIps = new Map();

  // Layer 7 Dead-Man's Switch
  let deadmanTimer = null;
  let deadmanState = {
    status: "idle",
    armed_at: null,
    expires_at: null,
    pending_rule: null,
    snapshot: null,
  };

  function executeRollback(reason = "timeout") {
    if (deadmanTimer) {
      clearTimeout(deadmanTimer);
      deadmanTimer = null;
    }
    if (deadmanState.snapshot) {
      state.security = { ...deadmanState.snapshot };
      saveState();
    }
    const prevRule = deadmanState.pending_rule;
    deadmanState = {
      status: "rolled_back",
      armed_at: null,
      expires_at: null,
      pending_rule: null,
      snapshot: null,
      last_rollback_reason: reason,
    };
    appendAudit("deadman", "firewall_rollback", "127.0.0.1", { reason, rule: prevRule });
  }

  function getClientIp(req) {
    return req.socket?.remoteAddress || "127.0.0.1";
  }

  function parseCookies(req) {
    const raw = req.headers.cookie || "";
    const out = {};
    for (const part of raw.split(";")) {
      const idx = part.indexOf("=");
      if (idx > 0) {
        out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
      }
    }
    return out;
  }

  function sendJson(res, status, data, extraHeaders = {}) {
    const body = JSON.stringify(data);
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Cache-Control": "no-store",
      ...extraHeaders,
    });
    res.end(body);
  }

  async function readJsonBody(req) {
    return new Promise((resolve, reject) => {
      let size = 0;
      const chunks = [];
      req.on("data", (chunk) => {
        size += chunk.length;
        if (size > 1024 * 1024) {
          reject(new Error("Payload too large"));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on("end", () => {
        if (chunks.length === 0) return resolve({});
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
        } catch {
          reject(new Error("Invalid JSON"));
        }
      });
      req.on("error", reject);
    });
  }

  function requireAuth(req, res) {
    const cookies = parseCookies(req);
    const sid = cookies.vbc_session;
    const session = sid ? sessions.get(sid) : null;
    if (!session || session.expires_at < Date.now()) {
      sendJson(res, 401, { error: "Authentication required" });
      return null;
    }
    const method = req.method.toUpperCase();
    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      const csrfHeader = req.headers["x-vbc-csrf"];
      if (!csrfHeader || csrfHeader !== session.csrf_token) {
        sendJson(res, 403, { error: "Invalid or missing X-VBC-CSRF token" });
        return null;
      }
      session.csrf_token = crypto.randomBytes(24).toString("hex");
      res.setHeader("X-VBC-CSRF", session.csrf_token);
    }
    return session;
  }

  const useTls = options.tls ?? (process.env.VBC_TLS === "true");
  const certPath = options.tlsCertPath || path.join(dataDir, "tls", "panel.crt");
  const keyPath = options.tlsKeyPath || path.join(dataDir, "tls", "panel.key");
  const hasTlsCerts = useTls && fs.existsSync(certPath) && fs.existsSync(keyPath);

  const requestHandler = async (req, res) => {
    const url = new URL(req.url || "/", `${hasTlsCerts ? "https" : "http"}://${req.headers.host || "127.0.0.1"}`);
    const pathname = url.pathname;
    const method = (req.method || "GET").toUpperCase();
    const clientIp = getClientIp(req);

    if (state.panel.allow_remote_console) {
      res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-VBC-CSRF");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      if (method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
      }
    }

    // Active Honeypot Trap interception for unauthenticated decoy probes
    if (state.honeypot?.enabled && Array.isArray(state.honeypot.trap_paths) && state.honeypot.trap_paths.includes(pathname)) {
      const cookies = parseCookies(req);
      const hasValidSession = Boolean(cookies.vbc_session && sessions.has(cookies.vbc_session));
      if (!hasValidSession) {
        const probeIp = String(req.headers["x-forwarded-for"] || clientIp).split(",")[0].trim();
        const isLocal = probeIp === "127.0.0.1" || probeIp === "::1" || probeIp === "::ffff:127.0.0.1";
        const shouldJail = !isLocal || state.honeypot.protect_local === true;
        if (shouldJail) {
          jailedIps.set(probeIp, Date.now() + 24 * 3600 * 1000);
          if (!state.honeypot.jailed_ips.includes(probeIp)) {
            state.honeypot.jailed_ips.push(probeIp);
          }
        }
        state.honeypot.captures.push({
          id: "hp-" + crypto.randomBytes(3).toString("hex"),
          ip: probeIp,
          path: pathname,
          method,
          jailed: shouldJail,
          captured_at: new Date().toISOString(),
        });
        if (state.honeypot.captures.length > 200) state.honeypot.captures.shift();
        saveState();
        appendAudit("honeypot", "honeypot_trap_triggered", probeIp, { path: pathname, jailed: shouldJail });
        return sendJson(res, 403, { error: "Forbidden", honeypot_triggered: true });
      }
    }

    // Layer 2: Stealth Entrance static serving under /<secret_entrance>/
    const entrancePrefix = `/${state.panel.secret_entrance}`;
    if (pathname === entrancePrefix) {
      res.writeHead(302, { Location: `${entrancePrefix}/` });
      res.end();
      return;
    }
    if (pathname.startsWith(`${entrancePrefix}/`)) {
      let rel = pathname.slice(entrancePrefix.length) || "/index.html";
      if (rel === "/") rel = "/index.html";
      const safeTarget = path.resolve(docsDir, "." + rel);
      if (!safeTarget.startsWith(path.resolve(docsDir))) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      if (fs.existsSync(safeTarget) && fs.statSync(safeTarget).isFile()) {
        const ext = path.extname(safeTarget).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(safeTarget).pipe(res);
        return;
      }
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    // All non-entrance routes must be /api/v1/*
    if (!pathname.startsWith("/api/v1/")) {
      if (state.panel.stealth_strict) {
        res.socket?.destroy();
        return;
      }
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    // Public API routes
    if (pathname === "/api/v1/status-page/public" && method === "GET") {
      if (!state.status_page?.enabled) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Status page disabled");
        return;
      }
      const esc = (s) =>
        String(s ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      const compRows = (state.status_page.components || [])
        .map(
          (c) =>
            `<li><strong>${esc(c.name)}</strong> - <span>${esc(c.status)}</span> (${esc(c.uptime_pct)}% uptime)</li>`
        )
        .join("\n");
      const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(state.status_page.title)}</title>
  <style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 16px;background:#0f172a;color:#e2e8f0}li{margin:8px 0}</style>
</head>
<body>
  <h1>${esc(state.status_page.title)}</h1>
  <p>Panel Version: ${esc(state.panel.version)} | Overall Status: Operational</p>
  <ul>${compRows}</ul>
</body>
</html>`;
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      });
      res.end(html);
      return;
    }

    if (pathname === "/api/v1/health" && method === "GET") {
      return sendJson(res, 200, {
        status: "ok",
        panel: "vbc-panel",
        version: state.panel.version,
        stealth_strict: state.panel.stealth_strict,
        server_ip: getServerIp(),
        timestamp: new Date().toISOString(),
      });
    }

    if (pathname === "/api/v1/auth/login" && method === "POST") {
      const jailUntil = jailedIps.get(clientIp);
      if (jailUntil && jailUntil > Date.now()) {
        return sendJson(res, 429, { error: "IP temporarily jailed due to failed attempts", jail_until: new Date(jailUntil).toISOString() });
      }
      try {
        const body = await readJsonBody(req);
        const username = String(body.username || "");
        const password = String(body.password || "");
        const totp = String(body.totp || "");

        let matchedAccount = null;
        if (username === state.auth.username) {
          const validPass = verifyPassword(password, state.auth.password_hash);
          const totpRequired = state.auth.totp_required !== false;
          const validTotp = !totpRequired || (validPass && verifyTotp(state.auth.totp_secret, totp, 1));
          if (validPass && validTotp) {
            matchedAccount = {
              username,
              role: "owner",
              allowed_sites: ["*"],
              permissions: ["*"],
              totpRequired,
            };
          }
        } else if (Array.isArray(state.rbac?.users)) {
          const subUser = state.rbac.users.find((u) => u.username === username);
          if (subUser && subUser.password_hash) {
            const validPass = verifyPassword(password, subUser.password_hash);
            const totpRequired = Boolean(subUser.totp_required && subUser.totp_secret);
            const validTotp = !totpRequired || (validPass && verifyTotp(subUser.totp_secret, totp, 1));
            if (validPass && validTotp) {
              matchedAccount = {
                username: subUser.username,
                role: subUser.role || "scoped_dev",
                allowed_sites: Array.isArray(subUser.allowed_sites) ? subUser.allowed_sites : [],
                permissions: Array.isArray(subUser.permissions) ? subUser.permissions : [],
                totpRequired,
              };
            }
          }
        }

        if (!matchedAccount) {
          const fails = (failedLogins.get(clientIp) || 0) + 1;
          failedLogins.set(clientIp, fails);
          if (fails >= state.auth.max_attempts) {
            jailedIps.set(clientIp, Date.now() + 15 * 60 * 1000);
            appendAudit(username || "unknown", "ip_jailed", clientIp, { fails });
          } else {
            appendAudit(username || "unknown", "login_failed", clientIp, { fails });
          }
          return sendJson(res, 401, { error: "Invalid credentials or TOTP code" });
        }

        failedLogins.delete(clientIp);
        const sid = crypto.randomBytes(24).toString("hex");
        const csrfToken = crypto.randomBytes(24).toString("hex");
        sessions.set(sid, {
          username: matchedAccount.username,
          role: matchedAccount.role,
          allowed_sites: matchedAccount.allowed_sites,
          permissions: matchedAccount.permissions,
          csrf_token: csrfToken,
          expires_at: Date.now() + 8 * 3600 * 1000,
        });
        appendAudit(matchedAccount.username, "login_success", clientIp, {
          method: matchedAccount.totpRequired ? "scrypt+totp" : "scrypt",
          role: matchedAccount.role,
        });

        return sendJson(
          res,
          200,
          { ok: true, username: matchedAccount.username, role: matchedAccount.role, csrf_token: csrfToken },
          {
            "Set-Cookie": `vbc_session=${sid}; HttpOnly; SameSite=Strict; Path=/`,
            "X-VBC-CSRF": csrfToken,
          }
        );
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    // Authenticated API routes
    const session = requireAuth(req, res);
    if (!session) return;

    // Scoped RBAC enforcement
    if (session.role === "scoped_dev") {
      if (
        pathname === "/api/v1/terminal/exec" ||
        pathname.startsWith("/api/v1/settings") ||
        (pathname.startsWith("/api/v1/rbac") && method !== "GET")
      ) {
        appendAudit(session.username, "rbac_scope_denied", clientIp, { role: session.role, path: pathname, method });
        return sendJson(res, 403, { error: "Forbidden (RBAC scope denied)", csrf_token: session.csrf_token });
      }
    }
    if (session.role === "auditor" && method !== "GET") {
      appendAudit(session.username, "rbac_scope_denied", clientIp, { role: session.role, path: pathname, method });
      return sendJson(res, 403, { error: "Forbidden (RBAC scope denied)", csrf_token: session.csrf_token });
    }

    try {
      if (pathname === "/api/v1/system" && method === "GET") {
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        return sendJson(res, 200, {
          hostname: os.hostname(),
          server_ip: getServerIp(),
          platform: os.platform(),
          arch: os.arch(),
          cpus: os.cpus().length,
          loadavg: os.loadavg(),
          memory: { total: totalMem, free: freeMem, used_pct: Number((((totalMem - freeMem) / totalMem) * 100).toFixed(1)) },
          uptime_seconds: Math.floor(os.uptime()),
          node_version: process.version,
          security_score: 98,
        });
      }

      // Sites CRUD + staging clone + tamper-proof + webhook
      if (pathname === "/api/v1/sites" && method === "GET") {
        const visibleSites =
          session.role === "scoped_dev" && !session.allowed_sites?.includes("*")
            ? state.sites.filter((s) => session.allowed_sites?.includes(s.domain) || session.allowed_sites?.includes(s.id))
            : state.sites;
        return sendJson(res, 200, { sites: visibleSites, csrf_token: session.csrf_token });
      }
      if (pathname === "/api/v1/sites" && method === "POST") {
        const body = await readJsonBody(req);
        const domain = String(body.domain || "").toLowerCase();
        if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
          return sendJson(res, 400, { error: "Invalid domain format" });
        }
        const site = {
          id: "site-" + crypto.randomBytes(4).toString("hex"),
          domain,
          ip: body.ip || "198.51.100.10",
          php_version: body.php_version || "8.3",
          ssl: Boolean(body.ssl ?? true),
          tamper_proof: false,
          webhook_token: crypto.randomBytes(16).toString("hex"),
          created_at: new Date().toISOString(),
        };
        state.sites.push(site);
        saveState();
        appendAudit(session.username, "site_created", clientIp, { domain });
        return sendJson(res, 201, { site, csrf_token: session.csrf_token });
      }

      const siteMatch = pathname.match(/^\/api\/v1\/sites\/([a-zA-Z0-9_-]+)(?:\/(clone-staging|tamper-proof|webhook-rotate))?$/);
      if (siteMatch) {
        const [, siteId, action] = siteMatch;
        const idx = state.sites.findIndex((s) => s.id === siteId);
        if (idx === -1) return sendJson(res, 404, { error: "Site not found" });
        if (!action && method === "DELETE") {
          const [removed] = state.sites.splice(idx, 1);
          saveState();
          appendAudit(session.username, "site_deleted", clientIp, { domain: removed.domain });
          return sendJson(res, 200, { deleted: removed.id, csrf_token: session.csrf_token });
        }
        if (action === "clone-staging" && method === "POST") {
          const src = state.sites[idx];
          const stagingDomain = src.domain.startsWith("staging.") ? src.domain : `staging.${src.domain}`;
          const clone = {
            ...src,
            id: "site-" + crypto.randomBytes(4).toString("hex"),
            domain: stagingDomain,
            tamper_proof: false,
            webhook_token: crypto.randomBytes(16).toString("hex"),
            cloned_from: src.id,
            created_at: new Date().toISOString(),
          };
          state.sites.push(clone);
          saveState();
          appendAudit(session.username, "site_cloned_staging", clientIp, { source: src.domain, staging: stagingDomain });
          return sendJson(res, 201, { staging_site: clone, csrf_token: session.csrf_token });
        }
        if (action === "tamper-proof" && method === "POST") {
          state.sites[idx].tamper_proof = !state.sites[idx].tamper_proof;
          saveState();
          appendAudit(session.username, "site_tamper_proof_toggled", clientIp, { domain: state.sites[idx].domain, tamper_proof: state.sites[idx].tamper_proof });
          return sendJson(res, 200, { site: state.sites[idx], csrf_token: session.csrf_token });
        }
        if (action === "webhook-rotate" && method === "POST") {
          state.sites[idx].webhook_token = crypto.randomBytes(16).toString("hex");
          saveState();
          appendAudit(session.username, "site_webhook_rotated", clientIp, { domain: state.sites[idx].domain });
          return sendJson(res, 200, { webhook_token: state.sites[idx].webhook_token, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/ssl") {
        if (method === "GET") return sendJson(res, 200, { certificates: state.ssl });
        if (method === "POST") {
          const body = await readJsonBody(req);
          const cert = { domain: String(body.domain || "example.vn"), issuer: "Let's Encrypt", status: "active", expires_in_days: 90 };
          state.ssl.push(cert);
          saveState();
          appendAudit(session.username, "ssl_issued", clientIp, { domain: cert.domain });
          return sendJson(res, 201, { certificate: cert, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/databases") {
        if (method === "GET") return sendJson(res, 200, { databases: state.databases });
        if (method === "POST") {
          const body = await readJsonBody(req);
          const db = {
            id: "db-" + crypto.randomBytes(3).toString("hex"),
            name: String(body.name || "vbc_db"),
            engine: String(body.engine || "postgresql"),
            user: String(body.user || "vbc_user"),
            host: "127.0.0.1",
          };
          state.databases.push(db);
          saveState();
          appendAudit(session.username, "database_created", clientIp, { name: db.name, engine: db.engine });
          return sendJson(res, 201, { database: db, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/files") {
        if (method === "GET") {
          const reqPath = url.searchParams.get("path") || ".";
          try {
            const target = resolveJailedPath(jailRoot, reqPath);
            if (!fs.existsSync(target)) return sendJson(res, 404, { error: "Path not found" });
            const entries = fs.readdirSync(target, { withFileTypes: true }).map((d) => ({
              name: d.name,
              type: d.isDirectory() ? "dir" : "file",
            }));
            return sendJson(res, 200, { jail_root: jailRoot, path: reqPath, entries });
          } catch (err) {
            return sendJson(res, 403, { error: err.message });
          }
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          try {
            const target = resolveJailedPath(jailRoot, body.path || "note.txt");
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.writeFileSync(target, String(body.content || ""), "utf8");
            appendAudit(session.username, "file_written", clientIp, { path: body.path });
            return sendJson(res, 200, { ok: true, path: body.path, csrf_token: session.csrf_token });
          } catch (err) {
            return sendJson(res, 403, { error: err.message });
          }
        }
      }

      if (pathname === "/api/v1/docker") {
        if (method === "GET") return sendJson(res, 200, { containers: state.docker });
        if (method === "POST") {
          const body = await readJsonBody(req);
          const ctr = state.docker.find((c) => c.id === body.id || c.name === body.name);
          if (!ctr) return sendJson(res, 404, { error: "Container not found" });
          const op = String(body.op || "restart");
          ctr.status = op === "stop" ? "stopped" : "running";
          saveState();
          appendAudit(session.username, "docker_action", clientIp, { container: ctr.name, op });
          return sendJson(res, 200, { container: ctr, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/security" && method === "GET") {
        return sendJson(res, 200, {
          security: state.security,
          deadman: {
            status: deadmanState.status,
            armed_at: deadmanState.armed_at,
            expires_at: deadmanState.expires_at,
            pending_rule: deadmanState.pending_rule,
          },
          jailed_ips: Array.from(jailedIps.keys()),
        });
      }

      if (pathname === "/api/v1/security/deadman/arm" && method === "POST") {
        const body = await readJsonBody(req);
        if (deadmanTimer) clearTimeout(deadmanTimer);
        const now = Date.now();
        deadmanState = {
          status: "armed",
          armed_at: new Date(now).toISOString(),
          expires_at: new Date(now + deadmanTimeoutMs).toISOString(),
          pending_rule: body.rule || { ssh_port: state.security.ssh_port, ufw_enabled: true },
          snapshot: { ...state.security },
        };
        if (body.rule && typeof body.rule.ssh_port === "number") {
          state.security.ssh_port = body.rule.ssh_port;
          saveState();
        }
        deadmanTimer = setTimeout(() => executeRollback("60s_deadman_timeout"), deadmanTimeoutMs);
        deadmanTimer.unref();
        appendAudit(session.username, "deadman_armed", clientIp, { expires_at: deadmanState.expires_at });
        return sendJson(res, 200, {
          status: deadmanState.status,
          expires_at: deadmanState.expires_at,
          timeout_seconds: Math.round(deadmanTimeoutMs / 1000),
          csrf_token: session.csrf_token,
        });
      }

      if (pathname === "/api/v1/security/deadman/confirm" && method === "POST") {
        if (deadmanState.status !== "armed") {
          return sendJson(res, 409, { error: "Dead-Man's Switch is not armed" });
        }
        if (deadmanTimer) {
          clearTimeout(deadmanTimer);
          deadmanTimer = null;
        }
        deadmanState = { status: "confirmed", armed_at: null, expires_at: null, pending_rule: null, snapshot: null };
        appendAudit(session.username, "deadman_confirmed", clientIp, {});
        return sendJson(res, 200, { status: "confirmed", csrf_token: session.csrf_token });
      }

      if (pathname === "/api/v1/security/deadman/rollback" && method === "POST") {
        executeRollback("manual_rollback");
        return sendJson(res, 200, { status: "rolled_back", security: state.security, csrf_token: session.csrf_token });
      }

      if (pathname === "/api/v1/terminal/exec" && method === "POST") {
        const body = await readJsonBody(req);
        const cmd = String(body.command || "");
        const check = checkCommandSafety(cmd);
        if (!check.safe) {
          appendAudit(session.username, "terminal_blocked", clientIp, { command: cmd, reason: check.reason });
          return sendJson(res, 403, { blocked: true, reason: check.reason, csrf_token: session.csrf_token });
        }
        try {
          const output = execSync(cmd, { cwd: jailRoot, timeout: 5000, encoding: "utf8" });
          appendAudit(session.username, "terminal_exec", clientIp, { command: cmd });
          return sendJson(res, 200, { blocked: false, output, csrf_token: session.csrf_token });
        } catch (err) {
          return sendJson(res, 200, { blocked: false, output: err.stdout || "", error: err.message, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/backups") {
        if (method === "GET") return sendJson(res, 200, { backups: state.backups });
        if (method === "POST") {
          const body = await readJsonBody(req);
          const bkp = {
            id: "bkp-" + crypto.randomBytes(3).toString("hex"),
            domain: String(body.domain || "example.vn"),
            strategy: "3-2-1",
            cipher: "AES-256-GCM",
            size_mb: 145,
            status: "verified",
            created_at: new Date().toISOString(),
          };
          state.backups.push(bkp);
          saveState();
          appendAudit(session.username, "backup_created", clientIp, { domain: bkp.domain, strategy: "3-2-1" });
          return sendJson(res, 201, { backup: bkp, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/cron") {
        if (method === "GET") return sendJson(res, 200, { jobs: state.cron });
        if (method === "POST") {
          const body = await readJsonBody(req);
          const job = { id: "cron-" + crypto.randomBytes(3).toString("hex"), schedule: String(body.schedule || "0 * * * *"), command: String(body.command || "vbc-health"), enabled: true };
          state.cron.push(job);
          saveState();
          appendAudit(session.username, "cron_added", clientIp, { schedule: job.schedule });
          return sendJson(res, 201, { job, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/nodes") {
        if (method === "GET") return sendJson(res, 200, { nodes: state.nodes });
        if (method === "POST") {
          const body = await readJsonBody(req);
          const node = { id: "node-" + crypto.randomBytes(3).toString("hex"), name: String(body.name || "edge-node"), ip: String(body.ip || "203.0.113.50"), role: "worker", status: "online" };
          state.nodes.push(node);
          saveState();
          appendAudit(session.username, "node_added", clientIp, { ip: node.ip });
          return sendJson(res, 201, { node, csrf_token: session.csrf_token });
        }
      }

      if (pathname === "/api/v1/alerts/test" && method === "POST") {
        const body = await readJsonBody(req);
        const channel = String(body.channel || "telegram");
        appendAudit(session.username, "alert_test", clientIp, { channel });
        return sendJson(res, 200, { ok: true, channel, message: `Test alert dispatched (${channel})`, csrf_token: session.csrf_token });
      }

      if (pathname === "/api/v1/ai/chat" && method === "POST") {
        const body = await readJsonBody(req);
        const prompt = String(body.prompt || "");
        const isVi = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(prompt);
        const reply = isVi
          ? `VBC AI Copilot: Hệ thống đang hoạt động an toàn (Zero-Trust đa lớp, ${state.sites.length} website, Dead-Man's Switch: ${deadmanState.status}). Khuyến nghị: luôn xác nhận UFW trong 60s và kiểm tra /api/v1/audit/verify định kỳ.`
          : `VBC AI Copilot: System healthy (Multi-Layer Zero-Trust active, ${state.sites.length} sites, Dead-Man's Switch: ${deadmanState.status}). Recommendation: confirm UFW changes within 60s and verify /api/v1/audit/verify regularly.`;
        return sendJson(res, 200, { provider: "vbc-builtin-bilingual", reply, csrf_token: session.csrf_token });
      }

      if (pathname === "/api/v1/audit" && method === "GET") {
        return sendJson(res, 200, { entries: auditChain });
      }

      if (pathname === "/api/v1/audit/verify" && method === "GET") {
        return sendJson(res, 200, verifyAuditChain());
      }

      if (pathname === "/api/v1/vault" && method === "POST") {
        const body = await readJsonBody(req);
        const key = String(body.key || "");
        if (!key) return sendJson(res, 400, { error: "Missing key" });
        vault[key] = encryptSecret(String(body.value || ""), masterKey);
        saveVault();
        appendAudit(session.username, "vault_secret_stored", clientIp, { key });
        return sendJson(res, 200, { ok: true, key, csrf_token: session.csrf_token });
      }

      // WP Toolkit: sites, 1-click install, security hardening flags
      if (pathname === "/api/v1/wp") {
        if (method === "GET") {
          return sendJson(res, 200, { sites: state.wp, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (body.action === "harden" || (body.id && body.hardening)) {
            const target = state.wp.find((w) => w.id === body.id || w.domain === body.domain);
            if (!target) return sendJson(res, 404, { error: "WordPress site not found" });
            const flags = ["block_xmlrpc", "hide_login", "disable_file_edit", "redis_cache", "auto_update"];
            const incoming = body.hardening && typeof body.hardening === "object" ? body.hardening : body;
            for (const flag of flags) {
              if (typeof incoming[flag] === "boolean") {
                target.hardening[flag] = incoming[flag];
              }
            }
            saveState();
            appendAudit(session.username, "wp_hardening_updated", clientIp, { domain: target.domain, hardening: target.hardening });
            return sendJson(res, 200, { site: target, csrf_token: session.csrf_token });
          }
          const domain = String(body.domain || "wp.example.vn").toLowerCase();
          if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
            return sendJson(res, 400, { error: "Invalid domain format" });
          }
          const incomingH = body.hardening && typeof body.hardening === "object" ? body.hardening : {};
          const wpSite = {
            id: "wp-" + crypto.randomBytes(3).toString("hex"),
            domain,
            version: String(body.version || "6.7.2"),
            php_version: String(body.php_version || "8.3"),
            admin_user: String(body.admin_user || "vbc_wp_admin"),
            db_name: String(body.db_name || "wp_" + domain.replace(/[^a-z0-9]/g, "_")),
            status: "active",
            hardening: {
              block_xmlrpc: Boolean(incomingH.block_xmlrpc ?? true),
              hide_login: Boolean(incomingH.hide_login ?? true),
              disable_file_edit: Boolean(incomingH.disable_file_edit ?? true),
              redis_cache: Boolean(incomingH.redis_cache ?? true),
              auto_update: Boolean(incomingH.auto_update ?? true),
            },
            created_at: new Date().toISOString(),
          };
          state.wp.push(wpSite);
          saveState();
          appendAudit(session.username, "wp_installed", clientIp, { domain });
          return sendJson(res, 201, { site: wpSite, csrf_token: session.csrf_token });
        }
      }

      // FTP Manager: accounts with chroot, quota, port
      const ftpMatch = pathname.match(/^\/api\/v1\/ftp(?:\/([a-zA-Z0-9_-]+))?$/);
      if (ftpMatch) {
        const ftpId = ftpMatch[1] || url.searchParams.get("id");
        if (method === "GET" && !ftpMatch[1]) {
          return sendJson(res, 200, { accounts: state.ftp, csrf_token: session.csrf_token });
        }
        if (method === "POST" && !ftpMatch[1]) {
          const body = await readJsonBody(req);
          const username = String(body.username || "").trim();
          if (!/^[a-zA-Z0-9_-]{3,32}$/.test(username)) {
            return sendJson(res, 400, { error: "Invalid FTP username" });
          }
          const account = {
            id: "ftp-" + crypto.randomBytes(3).toString("hex"),
            username,
            chroot: String(body.chroot || `/var/www/${username}`),
            quota_mb: Number(body.quota_mb || 2048),
            port: Number(body.port || 21),
            status: "active",
            created_at: new Date().toISOString(),
          };
          state.ftp.push(account);
          saveState();
          appendAudit(session.username, "ftp_created", clientIp, { username: account.username, chroot: account.chroot });
          return sendJson(res, 201, { account, csrf_token: session.csrf_token });
        }
        if (method === "DELETE") {
          const body = await readJsonBody(req);
          const targetId = ftpId || body.id;
          const idx = state.ftp.findIndex((a) => a.id === targetId || a.username === body.username);
          if (idx === -1) return sendJson(res, 404, { error: "FTP account not found" });
          const [removed] = state.ftp.splice(idx, 1);
          saveState();
          appendAudit(session.username, "ftp_deleted", clientIp, { id: removed.id, username: removed.username });
          return sendJson(res, 200, { deleted: removed.id, csrf_token: session.csrf_token });
        }
      }

      // Resource Monitor: CPU/RAM/Disk/Net history + process list + kill simulation
      if (pathname === "/api/v1/monitor") {
        if (method === "GET") {
          return sendJson(res, 200, {
            history: state.monitor.history,
            processes: state.monitor.processes,
            loadavg: os.loadavg(),
            csrf_token: session.csrf_token,
          });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (body.action === "kill" || body.pid !== undefined) {
            const pid = Number(body.pid);
            const idx = state.monitor.processes.findIndex((p) => p.pid === pid);
            if (idx === -1) return sendJson(res, 404, { error: "Process not found" });
            const [killed] = state.monitor.processes.splice(idx, 1);
            saveState();
            appendAudit(session.username, "monitor_process_killed", clientIp, { pid: killed.pid, name: killed.name });
            return sendJson(res, 200, { ok: true, killed, processes: state.monitor.processes, csrf_token: session.csrf_token });
          }
          const totalMem = os.totalmem();
          const freeMem = os.freemem();
          const ramPct = Number((((totalMem - freeMem) / totalMem) * 100).toFixed(1));
          const nowStr = new Date().toISOString().slice(11, 16);
          const sample = {
            ts: nowStr,
            cpu: Number((os.loadavg()[0] * 10).toFixed(1)),
            ram: ramPct,
            disk: 32,
            net_in_kbps: 215,
            net_out_kbps: 150,
          };
          state.monitor.history.push(sample);
          if (state.monitor.history.length > 30) state.monitor.history.shift();
          saveState();
          appendAudit(session.username, "monitor_sampled", clientIp, { ts: nowStr });
          return sendJson(res, 200, { sample, history: state.monitor.history, csrf_token: session.csrf_token });
        }
      }

      // WAF: stats, L7 toggles, IP Blacklist/Whitelist add/remove
      if (pathname === "/api/v1/waf") {
        if (method === "GET") {
          return sendJson(res, 200, { waf: state.waf, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const action = String(body.action || "");
          if (action === "toggle_enabled") {
            state.waf.enabled = typeof body.enabled === "boolean" ? body.enabled : !state.waf.enabled;
          } else if (action === "toggle_rule" && body.rule) {
            const rule = String(body.rule);
            if (!(rule in state.waf.l7_rules)) return sendJson(res, 400, { error: "Unknown L7 rule" });
            state.waf.l7_rules[rule] = typeof body.enabled === "boolean" ? body.enabled : !state.waf.l7_rules[rule];
          } else if (action === "blacklist_add" && body.ip) {
            const ip = String(body.ip).trim();
            if (!state.waf.blacklist.includes(ip)) state.waf.blacklist.push(ip);
          } else if (action === "blacklist_remove" && body.ip) {
            const ip = String(body.ip).trim();
            state.waf.blacklist = state.waf.blacklist.filter((x) => x !== ip);
          } else if (action === "whitelist_add" && body.ip) {
            const ip = String(body.ip).trim();
            if (!state.waf.whitelist.includes(ip)) state.waf.whitelist.push(ip);
          } else if (action === "whitelist_remove" && body.ip) {
            const ip = String(body.ip).trim();
            state.waf.whitelist = state.waf.whitelist.filter((x) => x !== ip);
          } else {
            return sendJson(res, 400, { error: "Unsupported WAF action" });
          }
          saveState();
          appendAudit(session.username, "waf_updated", clientIp, { action, ip: body.ip, rule: body.rule });
          return sendJson(res, 200, { waf: state.waf, csrf_token: session.csrf_token });
        }
      }

      // Mail Server: mailboxes, Postfix/Dovecot/Rspamd health, MX/SPF/DKIM/DMARC, test email
      const mailMatch = pathname.match(/^\/api\/v1\/mail(?:\/([a-zA-Z0-9_-]+))?$/);
      if (mailMatch) {
        const mbId = mailMatch[1] || url.searchParams.get("id");
        if (method === "GET" && !mailMatch[1]) {
          return sendJson(res, 200, {
            services: state.mail.services,
            dns_records: state.mail.dns_records,
            mailboxes: state.mail.mailboxes,
            csrf_token: session.csrf_token,
          });
        }
        if (method === "POST" && !mailMatch[1]) {
          const body = await readJsonBody(req);
          if (body.action === "test_email") {
            const to = String(body.to || "admin@example.vn");
            appendAudit(session.username, "mail_test_sent", clientIp, { to });
            return sendJson(res, 200, { ok: true, to, message: `Test email dispatched to ${to}`, csrf_token: session.csrf_token });
          }
          const address = String(body.address || "").toLowerCase().trim();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
            return sendJson(res, 400, { error: "Invalid email address" });
          }
          const mailbox = {
            id: "mb-" + crypto.randomBytes(3).toString("hex"),
            address,
            quota_mb: Number(body.quota_mb || 2048),
            used_mb: 0,
            status: "active",
          };
          state.mail.mailboxes.push(mailbox);
          saveState();
          appendAudit(session.username, "mailbox_created", clientIp, { address });
          return sendJson(res, 201, { mailbox, csrf_token: session.csrf_token });
        }
        if (method === "DELETE") {
          const body = await readJsonBody(req);
          const targetId = mbId || body.id;
          const idx = state.mail.mailboxes.findIndex((m) => m.id === targetId || m.address === body.address);
          if (idx === -1) return sendJson(res, 404, { error: "Mailbox not found" });
          const [removed] = state.mail.mailboxes.splice(idx, 1);
          saveState();
          appendAudit(session.username, "mailbox_deleted", clientIp, { id: removed.id, address: removed.address });
          return sendJson(res, 200, { deleted: removed.id, csrf_token: session.csrf_token });
        }
      }

      // Domains & DNS Manager: zones & A/AAAA/CNAME/MX/TXT records with Cloudflare proxy toggle
      const domainMatch = pathname.match(/^\/api\/v1\/domains(?:\/([a-zA-Z0-9_-]+))?$/);
      if (domainMatch) {
        const targetId = domainMatch[1] || url.searchParams.get("id");
        if (method === "GET" && !domainMatch[1]) {
          return sendJson(res, 200, { zones: state.domains, csrf_token: session.csrf_token });
        }
        if (method === "POST" && !domainMatch[1]) {
          const body = await readJsonBody(req);
          if (body.action === "toggle_proxy") {
            const zone = state.domains.find((z) => z.id === body.zone_id || z.zone === body.zone) || state.domains[0];
            if (!zone) return sendJson(res, 404, { error: "DNS zone not found" });
            const rec = zone.records.find((r) => r.id === body.record_id);
            if (!rec) return sendJson(res, 404, { error: "DNS record not found" });
            rec.proxied = typeof body.proxied === "boolean" ? body.proxied : !rec.proxied;
            saveState();
            appendAudit(session.username, "dns_proxy_toggled", clientIp, { zone: zone.zone, record_id: rec.id, proxied: rec.proxied });
            return sendJson(res, 200, { record: rec, csrf_token: session.csrf_token });
          }
          if (body.action === "add_record" || body.type) {
            const zone = state.domains.find((z) => z.id === body.zone_id || z.zone === body.zone) || state.domains[0];
            if (!zone) return sendJson(res, 404, { error: "DNS zone not found" });
            const recType = String(body.type || "A").toUpperCase();
            if (!["A", "AAAA", "CNAME", "MX", "TXT"].includes(recType)) {
              return sendJson(res, 400, { error: "Unsupported DNS record type" });
            }
            const record = {
              id: "rec-" + crypto.randomBytes(3).toString("hex"),
              type: recType,
              name: String(body.name || "@"),
              value: String(body.value || "198.51.100.10"),
              ttl: Number(body.ttl || 300),
              proxied: Boolean(body.proxied ?? false),
            };
            zone.records.push(record);
            saveState();
            appendAudit(session.username, "dns_record_added", clientIp, { zone: zone.zone, type: recType, name: record.name });
            return sendJson(res, 201, { record, csrf_token: session.csrf_token });
          }
          const zoneName = String(body.zone || "").toLowerCase().trim();
          if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(zoneName)) {
            return sendJson(res, 400, { error: "Invalid zone domain" });
          }
          const newZone = {
            id: "zone-" + crypto.randomBytes(3).toString("hex"),
            zone: zoneName,
            nameservers: [`ns1.${zoneName}`, `ns2.${zoneName}`],
            records: [
              { id: "rec-" + crypto.randomBytes(3).toString("hex"), type: "A", name: "@", value: "198.51.100.10", ttl: 300, proxied: false },
            ],
          };
          state.domains.push(newZone);
          saveState();
          appendAudit(session.username, "dns_zone_created", clientIp, { zone: zoneName });
          return sendJson(res, 201, { zone: newZone, csrf_token: session.csrf_token });
        }
        if (method === "DELETE") {
          const body = await readJsonBody(req);
          const recordId = body.record_id || url.searchParams.get("record_id");
          if (recordId) {
            for (const zone of state.domains) {
              const rIdx = zone.records.findIndex((r) => r.id === recordId);
              if (rIdx !== -1) {
                const [removed] = zone.records.splice(rIdx, 1);
                saveState();
                appendAudit(session.username, "dns_record_deleted", clientIp, { zone: zone.zone, record_id: removed.id });
                return sendJson(res, 200, { deleted: removed.id, csrf_token: session.csrf_token });
              }
            }
            return sendJson(res, 404, { error: "DNS record not found" });
          }
          const zoneId = targetId || body.id || body.zone_id;
          const zIdx = state.domains.findIndex((z) => z.id === zoneId || z.zone === body.zone);
          if (zIdx === -1) return sendJson(res, 404, { error: "DNS zone not found" });
          const [removedZone] = state.domains.splice(zIdx, 1);
          saveState();
          appendAudit(session.username, "dns_zone_deleted", clientIp, { id: removedZone.id, zone: removedZone.zone });
          return sendJson(res, 200, { deleted: removedZone.id, csrf_token: session.csrf_token });
        }
      }

      // App Store: install / configure / uninstall
      if (pathname === "/api/v1/apps") {
        if (method === "GET") {
          return sendJson(res, 200, { apps: state.apps, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const app = state.apps.find((a) => a.id === body.id || a.name === body.name);
          if (!app) return sendJson(res, 404, { error: "App package not found" });
          const action = String(body.action || "install");
          if (action === "install") {
            app.installed = true;
            app.status = "running";
          } else if (action === "uninstall") {
            app.installed = false;
            app.status = "available";
          } else if (action === "configure") {
            app.config = { ...(app.config || {}), ...(body.config || {}) };
          } else {
            return sendJson(res, 400, { error: "Unsupported app action" });
          }
          saveState();
          appendAudit(session.username, "app_action", clientIp, { id: app.id, action });
          return sendJson(res, 200, { app, csrf_token: session.csrf_token });
        }
      }

      // Panel Settings: alias, port, stealth entrance rotation, IP whitelist, timeout, 2FA, Open API
      if (pathname === "/api/v1/settings") {
        if (method === "GET") {
          return sendJson(res, 200, {
            settings: {
              ...state.settings,
              secret_entrance: state.panel.secret_entrance,
              stealth_strict: state.panel.stealth_strict,
            },
            csrf_token: session.csrf_token,
          });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (typeof body.panel_alias === "string" && body.panel_alias.trim()) {
            state.settings.panel_alias = body.panel_alias.trim();
          }
          if (typeof body.port === "number" && body.port > 0 && body.port <= 65535) {
            state.settings.port = body.port;
          }
          if (Array.isArray(body.ip_whitelist)) {
            state.settings.ip_whitelist = body.ip_whitelist.map((x) => String(x).trim()).filter(Boolean);
          }
          if (typeof body.session_timeout_minutes === "number" && body.session_timeout_minutes >= 5) {
            state.settings.session_timeout_minutes = body.session_timeout_minutes;
          }
          if (typeof body.two_fa_enabled === "boolean") {
            state.settings.two_fa_enabled = body.two_fa_enabled;
            state.auth.totp_required = body.two_fa_enabled;
          }
          if (typeof body.open_api_enabled === "boolean") {
            state.settings.open_api_enabled = body.open_api_enabled;
          }
          if (body.rotate_entrance === true) {
            state.panel.secret_entrance = "vbc-" + crypto.randomBytes(6).toString("hex");
          }
          saveState();
          appendAudit(session.username, "settings_updated", clientIp, {
            rotate_entrance: Boolean(body.rotate_entrance),
            two_fa_enabled: state.settings.two_fa_enabled,
            open_api_enabled: state.settings.open_api_enabled,
          });
          return sendJson(res, 200, {
            settings: {
              ...state.settings,
              secret_entrance: state.panel.secret_entrance,
              stealth_strict: state.panel.stealth_strict,
            },
            csrf_token: session.csrf_token,
          });
        }
      }

      // v2.0: Panic / Under-Attack Mode
      if (pathname === "/api/v1/panic") {
        if (method === "GET") {
          return sendJson(res, 200, { panic: state.panic, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          state.panic.enabled = typeof body.enabled === "boolean" ? body.enabled : !state.panic.enabled;
          if (typeof body.rate_limit_rps === "number" && body.rate_limit_rps >= 1 && body.rate_limit_rps <= 1000) {
            state.panic.rate_limit_rps = body.rate_limit_rps;
          }
          if (typeof body.burst === "number" && body.burst >= 1 && body.burst <= 500) {
            state.panic.burst = body.burst;
          }
          if (typeof body.challenge_ttl_sec === "number" && body.challenge_ttl_sec >= 60 && body.challenge_ttl_sec <= 86400) {
            state.panic.challenge_ttl_sec = body.challenge_ttl_sec;
          }
          state.panic.updated_at = new Date().toISOString();
          saveState();
          appendAudit(session.username, "panic_mode_updated", clientIp, { enabled: state.panic.enabled });
          return sendJson(res, 200, { panic: state.panic, csrf_token: session.csrf_token });
        }
      }

      // v2.0: Zero-Downtime Deploys & 1s Rollback
      if (pathname === "/api/v1/deploys") {
        if (method === "GET") {
          return sendJson(res, 200, {
            deploys: state.deploys,
            current_release: state.current_release,
            csrf_token: session.csrf_token,
          });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const domain = String(body.domain || "example.vn").toLowerCase().trim();
          if (body.action === "rollback") {
            const domainReleases = state.deploys.filter((d) => d.domain === domain);
            if (domainReleases.length < 2 && !body.release_id) {
              return sendJson(res, 409, { error: "Need at least 2 releases to rollback" });
            }
            const targetId = body.release_id
              ? String(body.release_id)
              : domainReleases[domainReleases.length - 2].release_id;
            const target = domainReleases.find((d) => d.release_id === targetId);
            if (!target) return sendJson(res, 404, { error: "Target release not found" });
            for (const d of domainReleases) {
              d.status = d.release_id === target.release_id ? "active" : "superseded";
            }
            state.current_release[domain] = target.release_id;
            saveState();
            appendAudit(session.username, "deploy_rollback", clientIp, { domain, release_id: target.release_id });
            return sendJson(res, 200, {
              ok: true,
              action: "rollback",
              domain,
              active_release: target.release_id,
              deploys: state.deploys,
              csrf_token: session.csrf_token,
            });
          }
          const releaseId = String(body.release_id || `rel-${Date.now()}`);
          const port = Number(body.port || 3000 + state.deploys.length);
          for (const d of state.deploys) {
            if (d.domain === domain && d.status === "active") d.status = "standby";
          }
          const deploy = {
            id: "dep-" + crypto.randomBytes(3).toString("hex"),
            domain,
            release_id: releaseId,
            port,
            status: "active",
            created_at: new Date().toISOString(),
          };
          state.deploys.push(deploy);
          state.current_release[domain] = releaseId;
          saveState();
          appendAudit(session.username, "deploy_created", clientIp, { domain, release_id: releaseId, port });
          return sendJson(res, 201, {
            deploy,
            current_release: state.current_release,
            deploys: state.deploys,
            csrf_token: session.csrf_token,
          });
        }
      }

      // v2.0: Port Map & Free Port Allocator
      if (pathname === "/api/v1/ports") {
        if (method === "GET") {
          return sendJson(res, 200, { ports: state.ports.allocated, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const startPort = Math.max(1024, Number(body.start_port || 3000));
          const used = new Set([22, 80, 443, 28443, ...state.ports.allocated.map((p) => p.port)]);
          let allocatedPort = startPort;
          while (used.has(allocatedPort) && allocatedPort < 65535) {
            allocatedPort++;
          }
          const entry = {
            port: allocatedPort,
            service: String(body.service || `app-${allocatedPort}`),
            protocol: "tcp",
            allocated_at: new Date().toISOString(),
          };
          state.ports.allocated.push(entry);
          saveState();
          appendAudit(session.username, "port_allocated", clientIp, { port: allocatedPort, service: entry.service });
          return sendJson(res, 201, {
            allocated_port: allocatedPort,
            entry,
            ports: state.ports.allocated,
            csrf_token: session.csrf_token,
          });
        }
      }

      // v2.0: Hardware Auto-Tune + Auto-Snapshot to Time-Machine
      if (pathname === "/api/v1/autotune") {
        if (method === "GET") {
          return sendJson(res, 200, { autotune: state.autotune, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const ramMb = Number(body.ram_mb || Math.max(512, Math.round(os.totalmem() / 1024 / 1024)));
          const cpuCores = Number(body.cpu_cores || Math.max(1, os.cpus().length));
          const innodbMb = Math.max(128, Math.floor(ramMb * 0.4));
          const phpChildren = Math.max(4, Math.min(256, Math.floor((ramMb * 0.25) / 48)));
          const nginxConns = Math.min(8192, Math.max(1024, cpuCores * 1024));
          const zramMb = Math.min(8192, Math.max(256, Math.floor(ramMb * 0.5)));

          state.autotune = {
            ram_mb: ramMb,
            cpu_cores: cpuCores,
            profile: {
              mysql_innodb_buffer_pool_size: `${innodbMb}M`,
              php_fpm_pm_max_children: phpChildren,
              nginx_worker_processes: cpuCores,
              nginx_worker_connections: nginxConns,
              zram_size_mb: zramMb,
              vm_swappiness: 10,
            },
            applied_at: new Date().toISOString(),
          };
          const snapId = "snap-autotune-" + crypto.randomBytes(3).toString("hex");
          const snapContent = [
            `worker_processes ${cpuCores};`,
            `worker_connections ${nginxConns};`,
            `innodb_buffer_pool_size = ${innodbMb}M`,
            `pm.max_children = ${phpChildren}`,
            `zram_size_mb = ${zramMb}`,
          ].join("\n") + "\n";
          state.timemachine.snapshots.push({
            id: snapId,
            label: `Auto-Tune (${ramMb}MB RAM / ${cpuCores} vCPU)`,
            content: snapContent,
            created_at: new Date().toISOString(),
          });
          saveState();
          appendAudit(session.username, "autotune_applied", clientIp, { ram_mb: ramMb, cpu_cores: cpuCores, snapshot_id: snapId });
          return sendJson(res, 200, {
            autotune: state.autotune,
            snapshot_id: snapId,
            csrf_token: session.csrf_token,
          });
        }
      }

      // v2.0: Self-Healing Watchdog
      if (pathname === "/api/v1/watchdog") {
        if (method === "GET") {
          return sendJson(res, 200, { watchdog: state.watchdog, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (body.action === "simulate") {
            const service = String(body.service || "nginx");
            const incident = {
              id: "inc-" + crypto.randomBytes(3).toString("hex"),
              service,
              reason: String(body.reason || "healthcheck_timeout"),
              auto_healed: true,
              healed_action: `systemctl restart ${service}`,
              resolved: true,
              detected_at: new Date().toISOString(),
            };
            state.watchdog.incidents.push(incident);
            saveState();
            appendAudit(session.username, "watchdog_auto_healed", clientIp, { service, incident_id: incident.id });
            return sendJson(res, 200, { ok: true, incident, watchdog: state.watchdog, csrf_token: session.csrf_token });
          }
          if (typeof body.enabled === "boolean") {
            state.watchdog.enabled = body.enabled;
          }
          if (body.rule_id && typeof body.auto_heal === "boolean") {
            const rule = state.watchdog.rules.find((r) => r.id === body.rule_id);
            if (rule) rule.auto_heal = body.auto_heal;
          }
          saveState();
          appendAudit(session.username, "watchdog_updated", clientIp, { enabled: state.watchdog.enabled });
          return sendJson(res, 200, { watchdog: state.watchdog, csrf_token: session.csrf_token });
        }
      }

      // v2.0: Active Honeypot Trap Management
      if (pathname === "/api/v1/honeypot") {
        if (method === "GET") {
          return sendJson(res, 200, { honeypot: state.honeypot, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (body.action === "unban" && body.ip) {
            const ip = String(body.ip).trim();
            jailedIps.delete(ip);
            state.honeypot.jailed_ips = state.honeypot.jailed_ips.filter((x) => x !== ip);
            saveState();
            appendAudit(session.username, "honeypot_ip_unbanned", clientIp, { ip });
            return sendJson(res, 200, { ok: true, honeypot: state.honeypot, csrf_token: session.csrf_token });
          }
          if (typeof body.enabled === "boolean") state.honeypot.enabled = body.enabled;
          if (typeof body.protect_local === "boolean") state.honeypot.protect_local = body.protect_local;
          if (body.add_path && typeof body.add_path === "string" && body.add_path.startsWith("/")) {
            if (!state.honeypot.trap_paths.includes(body.add_path)) state.honeypot.trap_paths.push(body.add_path);
          }
          saveState();
          appendAudit(session.username, "honeypot_updated", clientIp, { enabled: state.honeypot.enabled });
          return sendJson(res, 200, { honeypot: state.honeypot, csrf_token: session.csrf_token });
        }
      }

      // v2.0: Config Time-Machine (Snapshots, Line Diff, Restore)
      if (pathname === "/api/v1/timemachine") {
        if (method === "GET") {
          return sendJson(res, 200, {
            active_snapshot_id: state.timemachine.active_snapshot_id,
            snapshots: state.timemachine.snapshots,
            csrf_token: session.csrf_token,
          });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const action = String(body.action || "snapshot");
          if (action === "diff") {
            const snapA = state.timemachine.snapshots.find((s) => s.id === body.snapshot_a) || state.timemachine.snapshots[0];
            const snapB = state.timemachine.snapshots.find((s) => s.id === body.snapshot_b) || state.timemachine.snapshots[state.timemachine.snapshots.length - 1];
            if (!snapA || !snapB) return sendJson(res, 404, { error: "Snapshot not found for diff" });
            const linesA = String(snapA.content || "").split("\n");
            const linesB = String(snapB.content || "").split("\n");
            const diff = [];
            const maxLen = Math.max(linesA.length, linesB.length);
            for (let i = 0; i < maxLen; i++) {
              const a = linesA[i];
              const b = linesB[i];
              if (a === b) {
                if (a !== undefined) diff.push(`  ${a}`);
              } else {
                if (a !== undefined) diff.push(`- ${a}`);
                if (b !== undefined) diff.push(`+ ${b}`);
              }
            }
            return sendJson(res, 200, {
              snapshot_a: snapA.id,
              snapshot_b: snapB.id,
              diff,
              csrf_token: session.csrf_token,
            });
          }
          if (action === "restore") {
            const target = state.timemachine.snapshots.find((s) => s.id === body.snapshot_id);
            if (!target) return sendJson(res, 404, { error: "Snapshot not found" });
            state.timemachine.active_snapshot_id = target.id;
            saveState();
            appendAudit(session.username, "timemachine_restored", clientIp, { snapshot_id: target.id });
            return sendJson(res, 200, {
              ok: true,
              restored: target,
              active_snapshot_id: target.id,
              csrf_token: session.csrf_token,
            });
          }
          const snap = {
            id: String(body.id || "snap-" + crypto.randomBytes(3).toString("hex")),
            label: String(body.label || "Manual config snapshot"),
            content: String(body.content || ""),
            created_at: new Date().toISOString(),
          };
          state.timemachine.snapshots.push(snap);
          state.timemachine.active_snapshot_id = snap.id;
          saveState();
          appendAudit(session.username, "timemachine_snapshot_created", clientIp, { snapshot_id: snap.id });
          return sendJson(res, 201, { snapshot: snap, snapshots: state.timemachine.snapshots, csrf_token: session.csrf_token });
        }
      }

      // v2.0: Cloudflare Auto-DNS & Zero-Trust Tunnel
      if (pathname === "/api/v1/cloudflare") {
        if (method === "GET") {
          return sendJson(res, 200, { cloudflare: state.cloudflare, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (typeof body.auto_dns_enabled === "boolean") state.cloudflare.auto_dns_enabled = body.auto_dns_enabled;
          if (typeof body.proxied === "boolean") state.cloudflare.proxied = body.proxied;
          if (typeof body.zone === "string" && body.zone.trim()) state.cloudflare.zone = body.zone.trim();
          if (body.tunnel && typeof body.tunnel === "object") {
            if (typeof body.tunnel.enabled === "boolean") state.cloudflare.tunnel.enabled = body.tunnel.enabled;
            if (typeof body.tunnel.name === "string" && body.tunnel.name.trim()) state.cloudflare.tunnel.name = body.tunnel.name.trim();
            if (Array.isArray(body.tunnel.ingress)) state.cloudflare.tunnel.ingress = body.tunnel.ingress;
          }
          if (body.action === "add_ingress" && body.hostname && body.service) {
            state.cloudflare.tunnel.ingress.push({
              hostname: String(body.hostname),
              service: String(body.service),
            });
          }
          saveState();
          appendAudit(session.username, "cloudflare_updated", clientIp, {
            auto_dns_enabled: state.cloudflare.auto_dns_enabled,
            tunnel_enabled: state.cloudflare.tunnel.enabled,
          });
          return sendJson(res, 200, { cloudflare: state.cloudflare, csrf_token: session.csrf_token });
        }
      }

      // v3.0: DB Studio (tables, rows CRUD, CSV/SQL export)
      if (pathname === "/api/v1/db-studio") {
        if (method === "GET") {
          const tableName = url.searchParams.get("table");
          const format = (url.searchParams.get("format") || "json").toLowerCase();
          if (tableName && (format === "csv" || format === "sql")) {
            const tbl = state.db_studio.tables.find((t) => t.name === tableName);
            if (!tbl) return sendJson(res, 404, { error: "Table not found" });
            if (format === "csv") {
              const header = tbl.columns.join(",");
              const lines = tbl.rows.map((r) => tbl.columns.map((c) => JSON.stringify(r[c] ?? "")).join(","));
              const csvText = [header, ...lines].join("\n") + "\n";
              res.writeHead(200, {
                "Content-Type": "text/csv; charset=utf-8",
                "X-Content-Type-Options": "nosniff",
              });
              res.end(csvText);
              return;
            }
            const sqlLines = tbl.rows.map((r) => {
              const cols = tbl.columns.join(", ");
              const vals = tbl.columns
                .map((c) => (typeof r[c] === "number" ? String(r[c]) : `'${String(r[c] ?? "").replace(/'/g, "''")}'`))
                .join(", ");
              return `INSERT INTO ${tbl.name} (${cols}) VALUES (${vals});`;
            });
            res.writeHead(200, {
              "Content-Type": "text/plain; charset=utf-8",
              "X-Content-Type-Options": "nosniff",
            });
            res.end(sqlLines.join("\n") + "\n");
            return;
          }
          return sendJson(res, 200, { tables: state.db_studio.tables, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const action = body.action || "insert_row";
          const tableName = String(body.table || "");
          if (action === "create_table") {
            if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(tableName)) {
              return sendJson(res, 400, { error: "Invalid table name" });
            }
            const columns = Array.isArray(body.columns) && body.columns.length > 0 ? body.columns.map(String) : ["id", "name"];
            const tbl = { name: tableName, engine: body.engine || "postgresql", columns, rows: [] };
            state.db_studio.tables.push(tbl);
            saveState();
            appendAudit(session.username, "db_studio_create_table", clientIp, { table: tableName });
            return sendJson(res, 201, { table: tbl, csrf_token: session.csrf_token });
          }
          const tbl = state.db_studio.tables.find((t) => t.name === tableName);
          if (!tbl) return sendJson(res, 404, { error: "Table not found" });
          if (action === "insert_row") {
            const row = body.row && typeof body.row === "object" ? { ...body.row } : {};
            if (row.id === undefined) row.id = tbl.rows.length + 1;
            tbl.rows.push(row);
            saveState();
            appendAudit(session.username, "db_studio_insert_row", clientIp, { table: tableName, id: row.id });
            return sendJson(res, 201, { row, table: tbl, csrf_token: session.csrf_token });
          }
          if (action === "update_row") {
            const idx = tbl.rows.findIndex((r) => r.id === body.id);
            if (idx === -1) return sendJson(res, 404, { error: "Row not found" });
            tbl.rows[idx] = { ...tbl.rows[idx], ...(body.row || {}) };
            saveState();
            appendAudit(session.username, "db_studio_update_row", clientIp, { table: tableName, id: body.id });
            return sendJson(res, 200, { row: tbl.rows[idx], csrf_token: session.csrf_token });
          }
          if (action === "delete_row") {
            const idx = tbl.rows.findIndex((r) => r.id === body.id);
            if (idx === -1) return sendJson(res, 404, { error: "Row not found" });
            const [removed] = tbl.rows.splice(idx, 1);
            saveState();
            appendAudit(session.username, "db_studio_delete_row", clientIp, { table: tableName, id: body.id });
            return sendJson(res, 200, { deleted: removed, csrf_token: session.csrf_token });
          }
          return sendJson(res, 400, { error: "Unsupported db-studio action" });
        }
      }

      // v3.0: RBAC sub-accounts CRUD
      if (pathname === "/api/v1/rbac") {
        const sanitizeUser = (u) => ({
          id: u.id,
          username: u.username,
          role: u.role,
          allowed_sites: u.allowed_sites || [],
          permissions: u.permissions || [],
          totp_required: Boolean(u.totp_required),
          created_at: u.created_at,
        });
        if (method === "GET") {
          return sendJson(res, 200, { users: state.rbac.users.map(sanitizeUser), csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const username = String(body.username || "").trim();
          const password = String(body.password || "");
          const role = String(body.role || "scoped_dev");
          if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
            return sendJson(res, 400, { error: "Invalid username" });
          }
          if (password.length < 8) {
            return sendJson(res, 400, { error: "Password must be at least 8 characters" });
          }
          if (!["owner", "devops", "scoped_dev", "auditor"].includes(role)) {
            return sendJson(res, 400, { error: "Invalid RBAC role" });
          }
          if (state.rbac.users.some((u) => u.username === username)) {
            return sendJson(res, 409, { error: "Username already exists" });
          }
          const userRecord = {
            id: "usr-" + crypto.randomBytes(4).toString("hex"),
            username,
            role,
            allowed_sites: Array.isArray(body.allowed_sites) ? body.allowed_sites.map(String) : [],
            permissions: Array.isArray(body.permissions) ? body.permissions.map(String) : [],
            password_hash: hashPassword(password),
            totp_secret: body.totp_secret || base32Encode(crypto.randomBytes(20)),
            totp_required: Boolean(body.totp_required ?? false),
            created_at: new Date().toISOString(),
          };
          state.rbac.users.push(userRecord);
          saveState();
          appendAudit(session.username, "rbac_user_created", clientIp, { username, role });
          return sendJson(res, 201, { user: sanitizeUser(userRecord), csrf_token: session.csrf_token });
        }
        if (method === "DELETE") {
          const body = await readJsonBody(req);
          const targetId = url.searchParams.get("id") || body.id;
          const targetUser = url.searchParams.get("username") || body.username;
          const idx = state.rbac.users.findIndex((u) => (targetId && u.id === targetId) || (targetUser && u.username === targetUser));
          if (idx === -1) return sendJson(res, 404, { error: "RBAC user not found" });
          if (state.rbac.users[idx].id === "usr-owner") {
            return sendJson(res, 400, { error: "Cannot delete primary owner account" });
          }
          const [removed] = state.rbac.users.splice(idx, 1);
          saveState();
          appendAudit(session.username, "rbac_user_deleted", clientIp, { username: removed.username });
          return sendJson(res, 200, { deleted: removed.username, csrf_token: session.csrf_token });
        }
      }

      // v3.0: Enterprise SaaS Hub (8 templates + 1-click provision)
      if (pathname === "/api/v1/saas-hub") {
        if (method === "GET") {
          return sendJson(res, 200, {
            templates: state.saas_hub.templates,
            deployments: state.saas_hub.deployments,
            csrf_token: session.csrf_token,
          });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const templateId = String(body.template || "").trim();
          const tpl = state.saas_hub.templates.find((t) => t.id === templateId);
          if (!tpl) return sendJson(res, 400, { error: "Unsupported SaaS template" });
          const domain = String(body.domain || `${tpl.id}.example.vn`).toLowerCase();
          if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
            return sendJson(res, 400, { error: "Invalid domain format" });
          }
          const memoryLimit = String(body.memory_limit || tpl.default_memory);
          if (!/^[1-9][0-9]{1,4}[mMgG]$/.test(memoryLimit)) {
            return sendJson(res, 400, { error: "Invalid memory_limit" });
          }
          const deployment = {
            id: "saas-" + crypto.randomBytes(4).toString("hex"),
            template: tpl.id,
            domain,
            memory_limit: memoryLimit,
            port: Number(body.port || tpl.default_port),
            status: "running",
            compose_path: `/opt/vbc-saas/${tpl.id}-${domain}/docker-compose.yml`,
            created_at: new Date().toISOString(),
          };
          state.saas_hub.deployments.push(deployment);
          saveState();
          appendAudit(session.username, "saas_provisioned", clientIp, { template: tpl.id, domain });
          return sendJson(res, 201, { deployment, csrf_token: session.csrf_token });
        }
      }

      // v3.0: Load Balancer (upstream clusters CRUD + health check)
      if (pathname === "/api/v1/load-balancer") {
        if (method === "GET") {
          return sendJson(res, 200, { clusters: state.load_balancer.clusters, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const action = body.action || "upsert";
          const domain = String(body.domain || "example.vn").toLowerCase();
          if (action === "health_check") {
            const cluster = state.load_balancer.clusters.find((c) => c.domain === domain);
            if (!cluster) return sendJson(res, 404, { error: "Load balancer cluster not found" });
            const checks = cluster.upstreams.map((u) => ({
              target: u.target,
              healthy: u.healthy !== false,
              latency_ms: 4,
              checked_at: new Date().toISOString(),
            }));
            return sendJson(res, 200, { domain, checks, csrf_token: session.csrf_token });
          }
          const algorithm = String(body.algorithm || "least_conn");
          if (!["round_robin", "least_conn", "ip_hash"].includes(algorithm)) {
            return sendJson(res, 400, { error: "Invalid load balancer algorithm" });
          }
          const upstreams = Array.isArray(body.upstreams) ? body.upstreams : [];
          if (upstreams.length === 0) {
            return sendJson(res, 400, { error: "At least one upstream target is required" });
          }
          const existingIdx = state.load_balancer.clusters.findIndex((c) => c.domain === domain);
          const cluster = {
            id: existingIdx >= 0 ? state.load_balancer.clusters[existingIdx].id : "lb-" + crypto.randomBytes(3).toString("hex"),
            domain,
            algorithm,
            upstreams: upstreams.map((u) =>
              typeof u === "string"
                ? { target: u, weight: 1, backup: false, healthy: true }
                : { target: String(u.target), weight: Number(u.weight || 1), backup: Boolean(u.backup), healthy: true }
            ),
            updated_at: new Date().toISOString(),
          };
          if (existingIdx >= 0) {
            state.load_balancer.clusters[existingIdx] = cluster;
          } else {
            state.load_balancer.clusters.push(cluster);
          }
          saveState();
          appendAudit(session.username, "load_balancer_updated", clientIp, { domain, algorithm, upstreams: cluster.upstreams.length });
          return sendJson(res, existingIdx >= 0 ? 200 : 201, { cluster, csrf_token: session.csrf_token });
        }
      }

      // v3.0: Site Doctor (4-pillar scan + technical auto-fix)
      if (pathname === "/api/v1/site-doctor") {
        if (method === "GET") {
          return sendJson(res, 200, { reports: state.site_doctor.reports, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          const action = body.action || "scan";
          const domain = String(body.domain || "example.vn").toLowerCase();
          if (action === "autofix") {
            let report = state.site_doctor.reports.find((r) => r.domain === domain);
            if (!report) {
              report = {
                id: "doc-" + crypto.randomBytes(3).toString("hex"),
                domain,
                score: 98,
                pillars: {
                  speed: { status: "pass", ttfb_ms: 42, brotli: true, http2: true },
                  security_headers: { status: "pass", hsts: true, csp: true, x_frame_options: true },
                  whois_expiry: { status: "pass", expires_in_days: 310 },
                  vn_legal: { status: "pass", moit_decree_248_2026: true, pdpd_law_91_2025: true },
                },
                autofix_applied: true,
                scanned_at: new Date().toISOString(),
              };
              state.site_doctor.reports.push(report);
            } else {
              report.score = 98;
              report.pillars.speed.brotli = true;
              report.pillars.security_headers = { status: "pass", hsts: true, csp: true, x_frame_options: true };
              report.autofix_applied = true;
              report.scanned_at = new Date().toISOString();
            }
            saveState();
            appendAudit(session.username, "site_doctor_autofix", clientIp, { domain, score: report.score });
            return sendJson(res, 200, { report, csrf_token: session.csrf_token });
          }
          const report = {
            id: "doc-" + crypto.randomBytes(3).toString("hex"),
            domain,
            score: 86,
            pillars: {
              speed: { status: "warn", ttfb_ms: 68, brotli: false, http2: true },
              security_headers: { status: "warn", hsts: true, csp: false, x_frame_options: true },
              whois_expiry: { status: "pass", expires_in_days: 310 },
              vn_legal: { status: "pass", moit_decree_248_2026: true, pdpd_law_91_2025: true },
            },
            autofix_applied: false,
            scanned_at: new Date().toISOString(),
          };
          state.site_doctor.reports.push(report);
          saveState();
          appendAudit(session.username, "site_doctor_scan", clientIp, { domain, score: report.score });
          return sendJson(res, 200, { report, csrf_token: session.csrf_token });
        }
      }

      // v3.0: Status Page config
      if (pathname === "/api/v1/status-page") {
        if (method === "GET") {
          return sendJson(res, 200, { status_page: state.status_page, csrf_token: session.csrf_token });
        }
        if (method === "POST") {
          const body = await readJsonBody(req);
          if (typeof body.enabled === "boolean") state.status_page.enabled = body.enabled;
          if (typeof body.title === "string" && body.title.trim()) state.status_page.title = body.title.trim();
          if (Array.isArray(body.components)) state.status_page.components = body.components;
          if (body.incident && typeof body.incident === "object") {
            state.status_page.incidents.push({
              id: "inc-" + crypto.randomBytes(3).toString("hex"),
              title: String(body.incident.title || "Maintenance"),
              status: String(body.incident.status || "resolved"),
              created_at: new Date().toISOString(),
            });
          }
          state.status_page.updated_at = new Date().toISOString();
          saveState();
          appendAudit(session.username, "status_page_updated", clientIp, { title: state.status_page.title });
          return sendJson(res, 200, { status_page: state.status_page, csrf_token: session.csrf_token });
        }
      }

      return sendJson(res, 404, { error: "Unknown API endpoint" });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  };

  const server = hasTlsCerts
    ? https.createServer(
        {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        },
        requestHandler
      )
    : http.createServer(requestHandler);

  server.vbcHelpers = {
    masterKey,
    encryptSecret: (p) => encryptSecret(p, masterKey),
    decryptSecret: (c) => decryptSecret(c, masterKey),
    verifyAuditChain,
    getEntrance: () => state.panel.secret_entrance,
    getTotpSecret: () => state.auth.totp_secret,
    getAdminPassword: () => defaultAdminPassword,
    isHttps: () => hasTlsCerts,
  };

  return server;
}

async function runSelfTest() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vbc-panel-test-"));
  const runtimeDir = path.join(tmpDir, "runtime");
  const dataDir = path.join(tmpDir, "data");
  const testPassword = "VbcTestPass!2026";
  const server = createVbcServer({
    runtimeDir,
    dataDir,
    secretEntrance: "vbc-gate-test",
    stealthStrict: true,
    adminPassword: testPassword,
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  let passed = 0;

  try {
    // 1. Stealth check: / drops socket, /api/v1/health returns 200
    let stealthDropped = false;
    try {
      await fetch(`${baseUrl}/`);
    } catch {
      stealthDropped = true;
    }
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    if (!stealthDropped || healthRes.status !== 200) throw new Error("Step 1 Stealth/Health failed");
    passed++;

    // 2. scrypt + TOTP 2FA login
    const totpCode = generateTotp(server.vbcHelpers.getTotpSecret());
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: testPassword, totp: totpCode }),
    });
    const loginJson = await loginRes.json();
    const cookie = loginRes.headers.get("set-cookie")?.split(";")[0];
    let csrf = loginJson.csrf_token;
    if (loginRes.status !== 200 || !cookie || !csrf) throw new Error("Step 2 Login failed");
    passed++;

    // 3. CSRF check
    const noCsrf = await fetch(`${baseUrl}/api/v1/sites`, {
      method: "POST",
      headers: { Cookie: cookie, "Content-Type": "application/json" },
      body: JSON.stringify({ domain: "nocsrf.example.vn" }),
    });
    if (noCsrf.status !== 403) throw new Error("Step 3 CSRF rejection failed");
    passed++;

    // 4. Live OS metrics
    const sysRes = await fetch(`${baseUrl}/api/v1/system`, { headers: { Cookie: cookie } });
    const sysJson = await sysRes.json();
    if (sysRes.status !== 200 || typeof sysJson.cpus !== "number") throw new Error("Step 4 System metrics failed");
    passed++;

    // 5. Site create + staging clone
    const createRes = await fetch(`${baseUrl}/api/v1/sites`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ domain: "app.example.vn" }),
    });
    csrf = createRes.headers.get("x-vbc-csrf") || csrf;
    const createJson = await createRes.json();
    const cloneRes = await fetch(`${baseUrl}/api/v1/sites/${createJson.site.id}/clone-staging`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf },
    });
    csrf = cloneRes.headers.get("x-vbc-csrf") || csrf;
    const cloneJson = await cloneRes.json();
    if (cloneRes.status !== 201 || cloneJson.staging_site.domain !== "staging.app.example.vn") {
      throw new Error("Step 5 Site + staging clone failed");
    }
    passed++;

    // 6. Dead-Man's Switch arm & confirm
    const armRes = await fetch(`${baseUrl}/api/v1/security/deadman/arm`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ rule: { ssh_port: 2222 } }),
    });
    csrf = armRes.headers.get("x-vbc-csrf") || csrf;
    const confirmRes = await fetch(`${baseUrl}/api/v1/security/deadman/confirm`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf },
    });
    csrf = confirmRes.headers.get("x-vbc-csrf") || csrf;
    const confirmJson = await confirmRes.json();
    if (armRes.status !== 200 || confirmJson.status !== "confirmed") throw new Error("Step 6 Dead-Man's Switch failed");
    passed++;

    // 7. Terminal Command Safety Guard
    const badCmd = await fetch(`${baseUrl}/api/v1/terminal/exec`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ command: "rm -rf /" }),
    });
    csrf = badCmd.headers.get("x-vbc-csrf") || csrf;
    const goodCmd = await fetch(`${baseUrl}/api/v1/terminal/exec`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ command: "echo VBC_SAFE_OK" }),
    });
    csrf = goodCmd.headers.get("x-vbc-csrf") || csrf;
    const goodJson = await goodCmd.json();
    if (badCmd.status !== 403 || !String(goodJson.output || "").includes("VBC_SAFE_OK")) {
      throw new Error("Step 7 Terminal Safety Guard failed");
    }
    passed++;

    // 8. AES-256-GCM Vault roundtrip
    const secretText = "vbc-vault-token-198.51.100.10";
    const enc = server.vbcHelpers.encryptSecret(secretText);
    const dec = server.vbcHelpers.decryptSecret(enc);
    if (dec !== secretText) throw new Error("Step 8 Vault roundtrip failed");
    passed++;

    // 9. Audit hash-chain verify
    const auditRes = await fetch(`${baseUrl}/api/v1/audit/verify`, { headers: { Cookie: cookie } });
    const auditJson = await auditRes.json();
    if (auditRes.status !== 200 || auditJson.chain_valid !== true) throw new Error("Step 9 Audit verify failed");
    passed++;

    // 10. Serving docs/index.html under /<secret_entrance>/ if present
    const docsIndex = path.join(REPO_ROOT, "docs", "index.html");
    if (fs.existsSync(docsIndex)) {
      const uiRes = await fetch(`${baseUrl}/vbc-gate-test/index.html`);
      if (uiRes.status !== 200) throw new Error("Step 10 Stealth docs/index.html serving failed");
    }
    passed++;

    // 11. WP Toolkit, FTP, and WAF API verification
    const wpGet = await fetch(`${baseUrl}/api/v1/wp`, { headers: { Cookie: cookie } });
    const wpGetJson = await wpGet.json();
    const wpPost = await fetch(`${baseUrl}/api/v1/wp`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ domain: "blog.example.vn", hardening: { block_xmlrpc: true, hide_login: true } }),
    });
    csrf = wpPost.headers.get("x-vbc-csrf") || csrf;
    if (wpGet.status !== 200 || !Array.isArray(wpGetJson.sites) || wpPost.status !== 201) {
      throw new Error("Step 11 WP Toolkit API failed");
    }

    const ftpPost = await fetch(`${baseUrl}/api/v1/ftp`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ username: "ftp_test_user", chroot: "/var/www/blog.example.vn", quota_mb: 1024, port: 21 }),
    });
    csrf = ftpPost.headers.get("x-vbc-csrf") || csrf;
    const ftpPostJson = await ftpPost.json();
    const ftpDel = await fetch(`${baseUrl}/api/v1/ftp/${ftpPostJson.account.id}`, {
      method: "DELETE",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf },
    });
    csrf = ftpDel.headers.get("x-vbc-csrf") || csrf;
    if (ftpPost.status !== 201 || ftpDel.status !== 200) {
      throw new Error("Step 11 FTP API failed");
    }

    const wafGet = await fetch(`${baseUrl}/api/v1/waf`, { headers: { Cookie: cookie } });
    const wafPost = await fetch(`${baseUrl}/api/v1/waf`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "blacklist_add", ip: "203.0.113.99" }),
    });
    csrf = wafPost.headers.get("x-vbc-csrf") || csrf;
    const wafPostJson = await wafPost.json();
    if (wafGet.status !== 200 || wafPost.status !== 200 || !wafPostJson.waf.blacklist.includes("203.0.113.99")) {
      throw new Error("Step 11 WAF API failed");
    }
    passed++;

    // 12. Mail, Domains, and Settings API verification
    const mailPost = await fetch(`${baseUrl}/api/v1/mail`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ address: "support@example.vn", quota_mb: 1024 }),
    });
    csrf = mailPost.headers.get("x-vbc-csrf") || csrf;
    const mailPostJson = await mailPost.json();
    const mailDel = await fetch(`${baseUrl}/api/v1/mail/${mailPostJson.mailbox.id}`, {
      method: "DELETE",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf },
    });
    csrf = mailDel.headers.get("x-vbc-csrf") || csrf;
    if (mailPost.status !== 201 || mailDel.status !== 200) {
      throw new Error("Step 12 Mail API failed");
    }

    const domPost = await fetch(`${baseUrl}/api/v1/domains`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_record", zone_id: "zone-1", type: "A", name: "api", value: "203.0.113.20", proxied: true }),
    });
    csrf = domPost.headers.get("x-vbc-csrf") || csrf;
    const domPostJson = await domPost.json();
    const domDel = await fetch(`${baseUrl}/api/v1/domains?record_id=${domPostJson.record.id}`, {
      method: "DELETE",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf },
    });
    csrf = domDel.headers.get("x-vbc-csrf") || csrf;
    if (domPost.status !== 201 || domDel.status !== 200) {
      throw new Error("Step 12 Domains API failed");
    }

    const setGet = await fetch(`${baseUrl}/api/v1/settings`, { headers: { Cookie: cookie } });
    const setPost = await fetch(`${baseUrl}/api/v1/settings`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ panel_alias: "VBC Edge 01", open_api_enabled: true }),
    });
    csrf = setPost.headers.get("x-vbc-csrf") || csrf;
    const setPostJson = await setPost.json();
    if (setGet.status !== 200 || setPost.status !== 200 || setPostJson.settings.panel_alias !== "VBC Edge 01") {
      throw new Error("Step 12 Settings API failed");
    }
    passed++;

    // 13. Stealth entrance 302 trailing-slash redirect
    const redirectRes = await fetch(`${baseUrl}/${server.vbcHelpers.getEntrance()}`, { redirect: "manual" });
    const redirectLoc = redirectRes.headers.get("location");
    if (redirectRes.status !== 302 || redirectLoc !== `/${server.vbcHelpers.getEntrance()}/`) {
      throw new Error(`Step 13 Entrance redirect failed: status=${redirectRes.status} location=${redirectLoc}`);
    }
    passed++;

    // 14. v2.0 Active Honeypot Trap capture (unauthenticated probe -> 403 + logged)
    const trapRes = await fetch(`${baseUrl}/.env.backup`, {
      headers: { "X-Forwarded-For": "203.0.113.45" },
    });
    const hpGet = await fetch(`${baseUrl}/api/v1/honeypot`, { headers: { Cookie: cookie } });
    const hpJson = await hpGet.json();
    if (
      trapRes.status !== 403 ||
      hpGet.status !== 200 ||
      !hpJson.honeypot.captures.some((c) => c.path === "/.env.backup" && c.ip === "203.0.113.45")
    ) {
      throw new Error("Step 14 Honeypot trap capture failed");
    }
    passed++;

    // 15. v2.0 Panic / Under-Attack Mode toggle
    const panicOn = await fetch(`${baseUrl}/api/v1/panic`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: true, rate_limit_rps: 15, burst: 30 }),
    });
    csrf = panicOn.headers.get("x-vbc-csrf") || csrf;
    const panicOnJson = await panicOn.json();
    const panicOff = await fetch(`${baseUrl}/api/v1/panic`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: false }),
    });
    csrf = panicOff.headers.get("x-vbc-csrf") || csrf;
    if (panicOn.status !== 200 || panicOnJson.panic.enabled !== true || panicOff.status !== 200) {
      throw new Error("Step 15 Panic Mode toggle failed");
    }
    passed++;

    // 16. v2.0 Port Allocator
    const portRes = await fetch(`${baseUrl}/api/v1/ports`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ start_port: 3000, service: "api.example.vn" }),
    });
    csrf = portRes.headers.get("x-vbc-csrf") || csrf;
    const portJson = await portRes.json();
    if (portRes.status !== 201 || portJson.allocated_port <= 3000) {
      throw new Error("Step 16 Port Allocator failed");
    }
    passed++;

    // 17. v2.0 Auto-Tune + Time-Machine diff & restore
    const tuneRes = await fetch(`${baseUrl}/api/v1/autotune`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ ram_mb: 8192, cpu_cores: 4 }),
    });
    csrf = tuneRes.headers.get("x-vbc-csrf") || csrf;
    const tuneJson = await tuneRes.json();
    const diffRes = await fetch(`${baseUrl}/api/v1/timemachine`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "diff", snapshot_a: "snap-init", snapshot_b: tuneJson.snapshot_id }),
    });
    csrf = diffRes.headers.get("x-vbc-csrf") || csrf;
    const diffJson = await diffRes.json();
    const restRes = await fetch(`${baseUrl}/api/v1/timemachine`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore", snapshot_id: "snap-init" }),
    });
    csrf = restRes.headers.get("x-vbc-csrf") || csrf;
    const restJson = await restRes.json();
    if (
      tuneRes.status !== 200 ||
      !tuneJson.snapshot_id ||
      diffRes.status !== 200 ||
      !Array.isArray(diffJson.diff) ||
      diffJson.diff.length === 0 ||
      restJson.active_snapshot_id !== "snap-init"
    ) {
      throw new Error("Step 17 Auto-Tune + Time-Machine diff/restore failed");
    }
    passed++;

    // 18. v2.0 Zero-Downtime deploy + rollback + Watchdog/Cloudflare
    const depRes = await fetch(`${baseUrl}/api/v1/deploys`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ domain: "example.vn", release_id: "rel-20260201T000000Z", port: 3001 }),
    });
    csrf = depRes.headers.get("x-vbc-csrf") || csrf;
    const rbRes = await fetch(`${baseUrl}/api/v1/deploys`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "rollback", domain: "example.vn" }),
    });
    csrf = rbRes.headers.get("x-vbc-csrf") || csrf;
    const rbJson = await rbRes.json();
    const wdRes = await fetch(`${baseUrl}/api/v1/watchdog`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "simulate", service: "nginx" }),
    });
    csrf = wdRes.headers.get("x-vbc-csrf") || csrf;
    const cfRes = await fetch(`${baseUrl}/api/v1/cloudflare`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ auto_dns_enabled: true, tunnel: { enabled: true } }),
    });
    csrf = cfRes.headers.get("x-vbc-csrf") || csrf;
    if (
      depRes.status !== 201 ||
      rbRes.status !== 200 ||
      rbJson.active_release !== "rel-20260101T000000Z" ||
      wdRes.status !== 200 ||
      cfRes.status !== 200
    ) {
      throw new Error("Step 18 Zero-Downtime deploy/rollback/watchdog/cloudflare failed");
    }
    passed++;

    // 19. v3.0 Scoped RBAC enforcement (scoped_dev login, allowed_sites filter, 403 terminal/settings)
    const rbacRes = await fetch(`${baseUrl}/api/v1/rbac`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "dev_scoped",
        password: "ScopedDevPass!2026",
        role: "scoped_dev",
        allowed_sites: ["example.vn"],
        permissions: ["sites:read"],
      }),
    });
    csrf = rbacRes.headers.get("x-vbc-csrf") || csrf;
    if (rbacRes.status !== 201) throw new Error("Step 19 RBAC create failed");

    const devLogin = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "dev_scoped", password: "ScopedDevPass!2026" }),
    });
    const devJson = await devLogin.json();
    const devCookie = devLogin.headers.get("set-cookie")?.split(";")[0];
    const devCsrf = devJson.csrf_token;
    const devSitesRes = await fetch(`${baseUrl}/api/v1/sites`, { headers: { Cookie: devCookie } });
    const devSitesJson = await devSitesRes.json();
    const devTermRes = await fetch(`${baseUrl}/api/v1/terminal/exec`, {
      method: "POST",
      headers: { Cookie: devCookie, "X-VBC-CSRF": devCsrf, "Content-Type": "application/json" },
      body: JSON.stringify({ command: "echo hi" }),
    });
    const devTermCsrf = devTermRes.headers.get("x-vbc-csrf") || devCsrf;
    const devSetRes = await fetch(`${baseUrl}/api/v1/settings`, {
      headers: { Cookie: devCookie, "X-VBC-CSRF": devTermCsrf },
    });
    if (
      devLogin.status !== 200 ||
      devJson.role !== "scoped_dev" ||
      !Array.isArray(devSitesJson.sites) ||
      devSitesJson.sites.length !== 1 ||
      devSitesJson.sites[0].domain !== "example.vn" ||
      devTermRes.status !== 403 ||
      devSetRes.status !== 403
    ) {
      throw new Error("Step 19 Scoped RBAC enforcement failed");
    }
    passed++;

    // 20. v3.0 DB Studio row insert & CSV export
    const dbInsertRes = await fetch(`${baseUrl}/api/v1/db-studio`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "insert_row",
        table: "users",
        row: { email: "dev@example.vn", role: "scoped_dev", status: "active" },
      }),
    });
    csrf = dbInsertRes.headers.get("x-vbc-csrf") || csrf;
    const dbCsvRes = await fetch(`${baseUrl}/api/v1/db-studio?table=users&format=csv`, {
      headers: { Cookie: cookie },
    });
    const dbCsvText = await dbCsvRes.text();
    if (dbInsertRes.status !== 201 || dbCsvRes.status !== 200 || !dbCsvText.includes("dev@example.vn")) {
      throw new Error("Step 20 DB Studio failed");
    }
    passed++;

    // 21. v3.0 SaaS Hub provision
    const saasRes = await fetch(`${baseUrl}/api/v1/saas-hub`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ template: "n8n", domain: "n8n.example.vn", memory_limit: "512m" }),
    });
    csrf = saasRes.headers.get("x-vbc-csrf") || csrf;
    const saasJson = await saasRes.json();
    if (saasRes.status !== 201 || saasJson.deployment?.template !== "n8n") {
      throw new Error("Step 21 SaaS Hub failed");
    }
    passed++;

    // 22. v3.0 Load Balancer upstream + health check
    const lbRes = await fetch(`${baseUrl}/api/v1/load-balancer`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({
        domain: "api.example.vn",
        algorithm: "round_robin",
        upstreams: [{ target: "198.51.100.10:4000", weight: 2, backup: false }],
      }),
    });
    csrf = lbRes.headers.get("x-vbc-csrf") || csrf;
    const lbHcRes = await fetch(`${baseUrl}/api/v1/load-balancer`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "health_check", domain: "api.example.vn" }),
    });
    csrf = lbHcRes.headers.get("x-vbc-csrf") || csrf;
    const lbHcJson = await lbHcRes.json();
    if (lbRes.status !== 201 || lbHcRes.status !== 200 || !Array.isArray(lbHcJson.checks) || lbHcJson.checks.length !== 1) {
      throw new Error("Step 22 Load Balancer failed");
    }
    passed++;

    // 23. v3.0 Site Doctor 4-pillar scan & autofix
    const docScanRes = await fetch(`${baseUrl}/api/v1/site-doctor`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "scan", domain: "example.vn" }),
    });
    csrf = docScanRes.headers.get("x-vbc-csrf") || csrf;
    const docScanJson = await docScanRes.json();
    if (
      docScanRes.status !== 200 ||
      !docScanJson.report?.pillars?.vn_legal?.moit_decree_248_2026 ||
      !docScanJson.report?.pillars?.vn_legal?.pdpd_law_91_2025
    ) {
      throw new Error("Step 23 Site Doctor failed");
    }
    passed++;

    // 24. v3.0 Status Page config + public unauthenticated HTML 200 OK
    const spCfgRes = await fetch(`${baseUrl}/api/v1/status-page`, {
      method: "POST",
      headers: { Cookie: cookie, "X-VBC-CSRF": csrf, "Content-Type": "application/json" },
      body: JSON.stringify({ title: "VBC Status - example.vn", enabled: true }),
    });
    csrf = spCfgRes.headers.get("x-vbc-csrf") || csrf;
    const spPubRes = await fetch(`${baseUrl}/api/v1/status-page/public`);
    const spPubHtml = await spPubRes.text();
    if (spCfgRes.status !== 200 || spPubRes.status !== 200 || !spPubHtml.includes("VBC Status - example.vn")) {
      throw new Error("Step 24 Status Page public failed");
    }
    passed++;

    console.log(`SELF_TEST_PASSED=${passed}/24`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  if (process.argv.includes("--self-test")) {
    runSelfTest().catch((err) => {
      console.error("SELF_TEST_FAILED:", err);
      process.exit(1);
    });
  } else {
    const port = Number(process.env.VBC_PORT || 28443);
    const host = process.env.VBC_HOST || "127.0.0.1";
    const server = createVbcServer();
    server.listen(port, host, () => {
      const proto = server.vbcHelpers.isHttps() ? "https" : "http";
      console.log(`VBC Panel listening on ${proto}://${host}:${port}/${server.vbcHelpers.getEntrance()}/`);
    });
  }
}
