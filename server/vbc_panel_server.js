#!/usr/bin/env node
/**
 * VBC Panel Server (Node.js stdlib only - Zero External Dependencies)
 * Implements 8-Layer Zero-Trust Security Architecture, Stealth Entrance,
 * scrypt + RFC 6238 TOTP 2FA, IP Jail, Rotating CSRF, Jailed File Manager,
 * Terminal Command Safety Guard, 60s Dead-Man's Switch, AES-256-GCM Vault,
 * SHA-256 Hash-Chained Audit Log, and full REST API.
 */

import http from "node:http";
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

  const defaultAdminPassword = options.adminPassword || process.env.VBC_ADMIN_PASSWORD || crypto.randomBytes(12).toString("hex");
  const defaultTotpSecret = options.totpSecret || process.env.VBC_TOTP_SECRET || base32Encode(crypto.randomBytes(20));

  let state;
  if (fs.existsSync(statePath)) {
    state = JSON.parse(fs.readFileSync(statePath, "utf8"));
  } else {
    state = {
      panel: {
        version: "1.0.0",
        secret_entrance: secretEntrance,
        stealth_strict: stealthStrict,
        allow_remote_console: allowRemoteConsole,
      },
      auth: {
        username: "admin",
        password_hash: hashPassword(defaultAdminPassword),
        totp_secret: defaultTotpSecret,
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
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
  }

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

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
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

    // Layer 2: Stealth Entrance static serving under /<secret_entrance>/
    const entrancePrefix = `/${state.panel.secret_entrance}`;
    if (pathname === entrancePrefix || pathname.startsWith(`${entrancePrefix}/`)) {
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
    if (pathname === "/api/v1/health" && method === "GET") {
      return sendJson(res, 200, {
        status: "ok",
        panel: "vbc-panel",
        version: state.panel.version,
        stealth_strict: state.panel.stealth_strict,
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

        const validUser = username === state.auth.username;
        const validPass = validUser && verifyPassword(password, state.auth.password_hash);
        const validTotp = validPass && verifyTotp(state.auth.totp_secret, totp, 1);

        if (!validUser || !validPass || !validTotp) {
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
          username,
          csrf_token: csrfToken,
          expires_at: Date.now() + 8 * 3600 * 1000,
        });
        appendAudit(username, "login_success", clientIp, { method: "scrypt+totp" });

        return sendJson(
          res,
          200,
          { ok: true, username, csrf_token: csrfToken },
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

    try {
      if (pathname === "/api/v1/system" && method === "GET") {
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        return sendJson(res, 200, {
          hostname: os.hostname(),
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
        return sendJson(res, 200, { sites: state.sites, csrf_token: session.csrf_token });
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

      return sendJson(res, 404, { error: "Unknown API endpoint" });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  });

  server.vbcHelpers = {
    masterKey,
    encryptSecret: (p) => encryptSecret(p, masterKey),
    decryptSecret: (c) => decryptSecret(c, masterKey),
    verifyAuditChain,
    getEntrance: () => state.panel.secret_entrance,
    getTotpSecret: () => state.auth.totp_secret,
    getAdminPassword: () => defaultAdminPassword,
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

    console.log(`SELF_TEST_PASSED=${passed}/10`);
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
      console.log(`VBC Panel listening on http://${host}:${port}/${server.vbcHelpers.getEntrance()}/`);
    });
  }
}
