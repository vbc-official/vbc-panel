/* VBC Panel - Zero-Dependency ES2022+ Control Panel Engine */
"use strict";

(() => {
  // =========================================================================
  // 1. I18N DICTIONARY (VI default / EN)
  // =========================================================================
  const I18N = {
    vi: {
      "demo.bannerLabel": "Che do Demo Tuong tac Truc tiep",
      "demo.installPrompt": "Cai dat tren VPS Ubuntu/Debian:",
      "common.copy": "Sao chep",
      "common.copied": "Da sao chep",
      "common.save": "Luu thay doi",
      "common.cancel": "Huy",
      "common.close": "Dong",
      "common.create": "Tao moi",
      "common.delete": "Xoa",
      "common.edit": "Sua",
      "common.run": "Chay ngay",
      "common.restore": "Khoi phuc",
      "common.confirm": "Xac nhan",
      "common.status": "Trang thai",
      "common.actions": "Thao tac",
      "nav.connectNode": "+ Ket noi VPS tu xa",
      "topbar.addNode": "+ Node",
      "topbar.aiCopilot": "AI Copilot",
      "topbar.login2fa": "Dang nhap 2FA",
      "sidebar.shield": "La chan 8 Lop",
      "ai.title": "VBC AI SysAdmin Copilot",
      "ai.provider": "Dong co AI",
      "ai.clear": "Xoa lich su",
      "ai.send": "Gui",
      "mod.dashboard": "Tong quan",
      "mod.websites": "Websites & Git Deploy",
      "mod.ssl": "SSL & Ten mien",
      "mod.databases": "Co so du lieu",
      "mod.files": "Quan ly Tep tin",
      "mod.terminal": "Web Terminal + AI",
      "mod.docker": "Docker & App Store",
      "mod.security": "Bao mat 8 Lop & WAF",
      "mod.backups": "Sao luu 3-2-1 (AES-256)",
      "mod.cron": "Lich trinh Cron Jobs",
      "mod.nodes": "Multi-VPS Hub & Canh bao",
      "mod.audit": "Nhat ky & Hash Audit"
    },
    en: {
      "demo.bannerLabel": "Interactive Live Demo Mode",
      "demo.installPrompt": "Install on Ubuntu/Debian VPS:",
      "common.copy": "Copy",
      "common.copied": "Copied",
      "common.save": "Save Changes",
      "common.cancel": "Cancel",
      "common.close": "Close",
      "common.create": "Create",
      "common.delete": "Delete",
      "common.edit": "Edit",
      "common.run": "Run Now",
      "common.restore": "Restore",
      "common.confirm": "Confirm",
      "common.status": "Status",
      "common.actions": "Actions",
      "nav.connectNode": "+ Connect Remote VPS",
      "topbar.addNode": "+ Node",
      "topbar.aiCopilot": "AI Copilot",
      "topbar.login2fa": "2FA Login",
      "sidebar.shield": "8-Layer Shield",
      "ai.title": "VBC AI SysAdmin Copilot",
      "ai.provider": "AI Engine",
      "ai.clear": "Clear",
      "ai.send": "Send",
      "mod.dashboard": "Dashboard",
      "mod.websites": "Websites & Git Deploy",
      "mod.ssl": "SSL & Domains",
      "mod.databases": "Databases",
      "mod.files": "File Manager",
      "mod.terminal": "Web Terminal + AI",
      "mod.docker": "Docker & App Store",
      "mod.security": "8-Layer Security & WAF",
      "mod.backups": "Backup 3-2-1 (AES-256)",
      "mod.cron": "Cron Jobs",
      "mod.nodes": "Multi-VPS Hub & Alerts",
      "mod.audit": "Logs & Hash Audit"
    }
  };

  function t(key, enFallback) {
    const lang = state.lang;
    return (I18N[lang] && I18N[lang][key]) || enFallback || key;
  }

  function txt(viStr, enStr) {
    return state.lang === "vi" ? viStr : enStr;
  }

  // =========================================================================
  // 2. APPLICATION STATE (RFC 5737 IPs & Synthetic Domains Only)
  // =========================================================================
  const state = {
    mode: "demo", // "demo" | "live"
    lang: "vi",
    theme: "dark",
    activeModule: "dashboard",
    authenticated: false,
    csrfToken: "",
    activeNodeId: "node-1",
    aiOpen: true,
    aiProvider: "builtin",
    aiMessages: [],
    deadman: {
      active: false,
      secondsLeft: 60,
      pendingRule: "",
      timerId: null
    },
    metrics: {
      cpu: 24,
      ram: 41,
      ramUsedGb: 3.3,
      ramTotalGb: 8.0,
      disk: 36,
      diskUsedGb: 58,
      diskTotalGb: 160,
      netInMbps: 18.4,
      netOutMbps: 42.7,
      uptime: "42d 11h 18m",
      shieldScore: 98
    },
    services: [
      { id: "nginx", name: "nginx", desc: "Reverse Proxy + L7 WAF", status: "running", mem: "112 MB" },
      { id: "mariadb", name: "mariadb", desc: "MariaDB 11.4 (127.0.0.1)", status: "running", mem: "420 MB" },
      { id: "php-fpm", name: "php-fpm", desc: "PHP 8.3-FPM Pool", status: "running", mem: "268 MB" },
      { id: "redis", name: "redis", desc: "Redis 7.4 Object Cache", status: "running", mem: "64 MB" },
      { id: "docker", name: "docker", desc: "Docker Engine 27.x", status: "running", mem: "310 MB" },
      { id: "fail2ban", name: "fail2ban", desc: "SSH/HTTP Intrusion Guard", status: "running", mem: "28 MB" },
      { id: "sshd", name: "sshd", desc: "OpenSSH (Key-Only Auth)", status: "running", mem: "14 MB" }
    ],
    websites: [
      {
        id: "site-1",
        domain: "example.vn",
        runtime: "Node.js 22",
        user: "vbc_example",
        root: "/var/www/example.vn/public",
        ssl: true,
        sslExpiry: "82d",
        forceHttps: true,
        hsts: true,
        mtls: true,
        frozen: true,
        repo: "https://github.com/vbc-official/example-vn.git",
        branch: "main",
        env: "NODE_ENV=production\nPORT=3001\nHOST=127.0.0.1"
      },
      {
        id: "site-2",
        domain: "app.example.vn",
        runtime: "PHP 8.3",
        user: "vbc_app",
        root: "/var/www/app.example.vn/public",
        ssl: true,
        sslExpiry: "64d",
        forceHttps: true,
        hsts: true,
        mtls: false,
        frozen: false,
        repo: "https://github.com/vbc-official/app-portal.git",
        branch: "main",
        env: "APP_ENV=production\nDB_HOST=127.0.0.1\nREDIS_HOST=127.0.0.1"
      },
      {
        id: "site-3",
        domain: "api.example.vn",
        runtime: "Node.js 22",
        user: "vbc_api",
        root: "/var/www/api.example.vn/dist",
        ssl: true,
        sslExpiry: "19d",
        forceHttps: true,
        hsts: false,
        mtls: true,
        frozen: false,
        repo: "https://github.com/vbc-official/api-gateway.git",
        branch: "release",
        env: "PORT=4000\nRATE_LIMIT=120"
      }
    ],
    databases: [
      { id: "db-1", name: "vbc_example_prod", engine: "MariaDB 11", user: "db_example", bind: "127.0.0.1:3306", size: "148 MB" },
      { id: "db-2", name: "vbc_app_core", engine: "PostgreSQL 16", user: "pg_appcore", bind: "127.0.0.1:5432", size: "312 MB" },
      { id: "db-3", name: "vbc_analytics", engine: "MariaDB 11", user: "db_metrics", bind: "127.0.0.1:3306", size: "94 MB" }
    ],
    fileSystem: {
      currentPath: "/var/www/example.vn",
      entries: {
        "/var/www/example.vn": [
          { name: "public", type: "dir", perms: "0750", owner: "vbc_example", size: "4.0 KB" },
          { name: "server.js", type: "file", perms: "0640", owner: "vbc_example", size: "6.4 KB", content: "import http from 'node:http';\nconst server = http.createServer((req, res) => {\n  res.writeHead(200, { 'Content-Type': 'application/json' });\n  res.end(JSON.stringify({ status: 'ok', service: 'example.vn' }));\n});\nserver.listen(3001, '127.0.0.1');\n" },
          { name: "package.json", type: "file", perms: "0640", owner: "vbc_example", size: "420 B", content: "{\n  \"name\": \"example-vn\",\n  \"version\": \"2.1.0\",\n  \"type\": \"module\",\n  \"scripts\": { \"start\": \"node server.js\" }\n}\n" },
          { name: ".env", type: "file", perms: "0600", owner: "vbc_example", size: "128 B", content: "NODE_ENV=production\nPORT=3001\nHOST=127.0.0.1\n" }
        ],
        "/var/www/example.vn/public": [
          { name: "index.html", type: "file", perms: "0640", owner: "vbc_example", size: "1.8 KB", content: "<!doctype html>\n<html>\n<head><title>example.vn</title></head>\n<body><h1>VBC Zero-Trust Site Ready</h1></body>\n</html>\n" },
          { name: "robots.txt", type: "file", perms: "0640", owner: "vbc_example", size: "48 B", content: "User-agent: *\nDisallow: /admin\n" }
        ]
      }
    },
    terminal: {
      history: ["vbc info", "nginx -t", "ss -tulnp"],
      historyIdx: -1,
      lines: [
        { cls: "term-line-ok", text: "VBC Zero-Trust Web Terminal v2.6 - Connected to VPS-HN-01 (198.51.100.10)" },
        { cls: "term-line-warn", text: "Command Safety Guard: ACTIVE (destructive patterns blocked)" },
        { cls: "term-line-cmd", text: "Type a Linux command or use the VI/EN AI Command Translator above." }
      ]
    },
    containers: [
      { id: "c-1", name: "vbc-nginx-waf", image: "nginx:1.27-alpine", status: "running", cpu: "2.1%", ram: "112M / 512M", ports: "80, 443" },
      { id: "c-2", name: "vbc-redis-cache", image: "redis:7.4-alpine", status: "running", cpu: "0.4%", ram: "64M / 256M", ports: "127.0.0.1:6379" },
      { id: "c-3", name: "vbc-uptime-kuma", image: "louislam/uptime-kuma:1", status: "running", cpu: "1.3%", ram: "145M / 512M", ports: "127.0.0.1:3005" },
      { id: "c-4", name: "vbc-n8n-worker", image: "n8nio/n8n:latest", status: "stopped", cpu: "0.0%", ram: "0M / 1024M", ports: "127.0.0.1:5678" }
    ],
    appStore: [
      { id: "app-nginx", name: "Nginx", cat: "Web Server", ver: "1.27", installed: true },
      { id: "app-node", name: "Node.js 26", cat: "Runtime", ver: "26.0.0", installed: true },
      { id: "app-php", name: "PHP 8.3", cat: "Runtime", ver: "8.3.14", installed: true },
      { id: "app-mariadb", name: "MariaDB 11", cat: "Database", ver: "11.4", installed: true },
      { id: "app-redis", name: "Redis 7", cat: "Cache", ver: "7.4", installed: true },
      { id: "app-docker", name: "Docker", cat: "Container", ver: "27.3", installed: true },
      { id: "app-n8n", name: "n8n", cat: "Automation", ver: "1.70", installed: true },
      { id: "app-wp", name: "WordPress", cat: "CMS", ver: "6.7", installed: false },
      { id: "app-kuma", name: "Uptime Kuma", cat: "Monitoring", ver: "1.23", installed: true },
      { id: "app-f2b", name: "Fail2Ban", cat: "Security", ver: "1.1", installed: true }
    ],
    security: {
      layers: [
        { id: 1, nameVi: "Lop 1: Tuong lua UFW + Dead-Man Switch", nameEn: "Layer 1: UFW Firewall + Dead-Man Switch", active: true },
        { id: 2, nameVi: "Lop 2: Khoa IP Goc Cloudflare (mTLS)", nameEn: "Layer 2: Cloudflare Origin IP Lock (mTLS)", active: true },
        { id: 3, nameVi: "Lop 3: Nginx L7 Anti-CC / SQLi / XSS WAF", nameEn: "Layer 3: Nginx L7 Anti-CC / SQLi / XSS WAF", active: true },
        { id: 4, nameVi: "Lop 4: Co lap User Linux & Quyen 750/640", nameEn: "Layer 4: Linux User Isolation & 750/640 Perms", active: true },
        { id: 5, nameVi: "Lop 5: Tamper-Proof Code Freeze (chattr +i)", nameEn: "Layer 5: Tamper-Proof Code Freeze (chattr +i)", active: true },
        { id: 6, nameVi: "Lop 6: Giam sat Webshell SHA-256 FIM", nameEn: "Layer 6: Webshell SHA-256 FIM Monitor", active: true },
        { id: 7, nameVi: "Lop 7: Fail2Ban + SSH Key-Only + TOTP 2FA", nameEn: "Layer 7: Fail2Ban + SSH Key-Only + TOTP 2FA", active: true },
        { id: 8, nameVi: "Lop 8: Nhat ky Audit Chuoi Bam SHA-256", nameEn: "Layer 8: SHA-256 Hash-Chained Audit Trail", active: true }
      ],
      wafAntiCC: true,
      wafSqliXss: true,
      cfOriginLock: true,
      lastFimScan: "2026-12-18 16:40:00 UTC - 0 threats in 14,820 files"
    },
    backups: [
      { id: "bk-1", label: "example.vn + MariaDB Full", target: "Cloudflare R2", encryption: "AES-256-GCM", size: "412 MB", createdAt: "2026-12-18 02:00 UTC" },
      { id: "bk-2", label: "app.example.vn + PostgreSQL", target: "Google Drive", encryption: "AES-256-GCM", size: "628 MB", createdAt: "2026-12-17 02:00 UTC" }
    ],
    backupTarget: {
      provider: "Cloudflare R2",
      bucket: "vbc-vault-321",
      retentionDays: 30
    },
    cronJobs: [
      { id: "cr-1", name: "Nightly Backup 3-2-1 (AES-256)", schedule: "0 2 * * *", cmd: "/usr/local/bin/vbc-backup --all", enabled: true, lastRun: "OK (02:00 UTC)" },
      { id: "cr-2", name: "Let's Encrypt SSL Auto-Renew", schedule: "30 3 * * *", cmd: "certbot renew --quiet --deploy-hook 'systemctl reload nginx'", enabled: true, lastRun: "OK (03:30 UTC)" },
      { id: "cr-3", name: "FIM Webshell SHA-256 Scan", schedule: "*/30 * * * *", cmd: "/usr/local/bin/vbc-fim-scan /var/www", enabled: true, lastRun: "Clean (16:30 UTC)" },
      { id: "cr-4", name: "Nginx & Systemd Log Rotation", schedule: "0 4 * * 0", cmd: "/usr/sbin/logrotate /etc/logrotate.conf", enabled: false, lastRun: "Skipped" }
    ],
    nodes: [
      { id: "node-1", name: "VPS-HN-01", ip: "198.51.100.10", region: "Hanoi, VN", endpoint: "https://198.51.100.10:8443", status: "online", cpu: 24, ram: 41 },
      { id: "node-2", name: "VPS-SG-02", ip: "203.0.113.45", region: "Singapore", endpoint: "https://203.0.113.45:8443", status: "online", cpu: 18, ram: 34 }
    ],
    alerts: {
      telegramEnabled: true,
      zaloZnsEnabled: true,
      discordEnabled: false,
      emailEnabled: true,
      webhookHint: "Configured via encrypted vault on VPS"
    },
    logsTab: "nginx",
    logs: {
      nginx: [
        "2026-12-18 17:12:04 [INFO] 198.51.100.88 -> GET https://example.vn/ 200 (11ms) [WAF:PASS]",
        "2026-12-18 17:13:19 [WARN] 203.0.113.99 -> GET https://example.vn/?id=1'OR'1'='1 403 [WAF:SQLI_BLOCKED]",
        "2026-12-18 17:15:42 [INFO] 192.0.2.15 -> POST https://api.example.vn/v1/health 200 (4ms)"
      ],
      ssh: [
        "2026-12-18 16:50:11 sshd[4412]: Accepted publickey for vbcadmin from 198.51.100.5 port 54120",
        "2026-12-18 17:02:33 fail2ban.actions: Ban 192.0.2.201 (ssh-bruteforce, 5 attempts)"
      ],
      panel: [
        "2026-12-18 17:00:00 [AUDIT] Tamper-Proof Code Freeze verified on example.vn",
        "2026-12-18 17:10:05 [SHIELD] 8-Layer Zero-Trust score evaluated: 98/100"
      ]
    },
    auditChain: [],
    auditVerification: null
  };

  // =========================================================================
  // 3. WEB CRYPTO HELPERS (CSPRNG + REAL SHA-256 HASH CHAIN)
  // =========================================================================
  async function sha256Hex(str) {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const data = new TextEncoder().encode(str);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Fallback deterministic non-crypto hex only if SubtleCrypto is unavailable
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(64, "0");
  }

  function generateCsprngPassword(len = 28) {
    const charset = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_+=";
    const bytes = new Uint32Array(len);
    crypto.getRandomValues(bytes);
    let out = "";
    for (let i = 0; i < len; i++) {
      out += charset[bytes[i] % charset.length];
    }
    return out;
  }

  async function initDemoAuditChain() {
    const seedEvents = [
      { seq: 1, ts: "2026-12-18T14:00:00Z", actor: "vbcadmin", action: "SITE_CREATE", target: "example.vn (Node.js 22)" },
      { seq: 2, ts: "2026-12-18T14:05:12Z", actor: "vbcadmin", action: "SSL_ISSUE", target: "example.vn (Let's Encrypt)" },
      { seq: 3, ts: "2026-12-18T14:09:44Z", actor: "vbcadmin", action: "CODE_FREEZE_ON", target: "/var/www/example.vn (chattr +i)" },
      { seq: 4, ts: "2026-12-18T16:40:00Z", actor: "system-fim", action: "FIM_SCAN_CLEAN", target: "14,820 files verified" }
    ];
    let prevHash = "0".repeat(64);
    const chain = [];
    for (const ev of seedEvents) {
      const payload = `${ev.seq}|${ev.ts}|${ev.actor}|${ev.action}|${ev.target}|${prevHash}`;
      const hash = await sha256Hex(payload);
      chain.push({ ...ev, prevHash, hash });
      prevHash = hash;
    }
    state.auditChain = chain;
  }

  async function appendAuditEvent(actor, action, target) {
    const seq = state.auditChain.length + 1;
    const ts = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    const prevHash = state.auditChain.length
      ? state.auditChain[state.auditChain.length - 1].hash
      : "0".repeat(64);
    const payload = `${seq}|${ts}|${actor}|${action}|${target}|${prevHash}`;
    const hash = await sha256Hex(payload);
    state.auditChain.push({ seq, ts, actor, action, target, prevHash, hash });
    state.auditVerification = null;
  }

  async function verifyAuditChain() {
    if (state.mode === "live") {
      try {
        const res = await apiFetch("/api/v1/audit/verify", { method: "POST" });
        state.auditVerification = res;
        renderMain();
        return;
      } catch (err) {
        showToast(err.message, "danger");
        return;
      }
    }
    let prevHash = "0".repeat(64);
    for (let i = 0; i < state.auditChain.length; i++) {
      const row = state.auditChain[i];
      if (row.prevHash !== prevHash) {
        state.auditVerification = { valid: false, brokenAt: row.seq, count: state.auditChain.length };
        renderMain();
        return;
      }
      const expected = await sha256Hex(`${row.seq}|${row.ts}|${row.actor}|${row.action}|${row.target}|${row.prevHash}`);
      if (expected !== row.hash) {
        state.auditVerification = { valid: false, brokenAt: row.seq, count: state.auditChain.length };
        renderMain();
        return;
      }
      prevHash = row.hash;
    }
    state.auditVerification = { valid: true, count: state.auditChain.length, headHash: prevHash };
    renderMain();
    showToast(txt("Chuoi bam SHA-256 hop le 100%!", "SHA-256 Hash Chain verified 100% valid!"), "ok");
  }

  // =========================================================================
  // 4. DUAL-MODE API CLIENT (LIVE VPS vs INTERACTIVE DEMO)
  // =========================================================================
  async function detectMode() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 1400);
      const res = await fetch("/api/v1/health", { signal: ctrl.signal, credentials: "same-origin" });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        state.mode = "live";
        if (data.csrfToken) state.csrfToken = data.csrfToken;
        if (data.authenticated) state.authenticated = true;
        document.body.classList.add("live-mode");
        const bar = document.getElementById("demo-installer-bar");
        if (bar) bar.classList.add("hidden");
        const pill = document.getElementById("mode-pill");
        if (pill) {
          pill.textContent = "LIVE VPS";
          pill.classList.remove("mode-demo");
          pill.classList.add("mode-live");
        }
        if (!state.authenticated) {
          openLoginModal();
        }
        return;
      }
    } catch {
      // Expected on GitHub Pages / static file://
    }
    state.mode = "demo";
  }

  async function apiFetch(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (!headers.has("Content-Type") && options.body) {
      headers.set("Content-Type", "application/json");
    }
    if (state.csrfToken) {
      headers.set("X-CSRF-Token", state.csrfToken);
    }
    const res = await fetch(path, {
      ...options,
      headers,
      credentials: "same-origin"
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  // =========================================================================
  // 5. DOM HELPERS, ESCAPING, TOASTS & MODALS
  // =========================================================================
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, level = "ok") {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = `toast ${level}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  function openModal({ title, bodyHtml, footerHtml }) {
    const root = document.getElementById("modal-root");
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-footer").innerHTML = footerHtml || "";
    root.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-root").classList.add("hidden");
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(() => {
        showToast(t("common.copied", "Copied"), "ok");
      }).catch(() => fallbackCopy(value));
    } else {
      fallbackCopy(value);
    }
  }

  function fallbackCopy(value) {
    const ta = document.createElement("textarea");
    ta.value = value;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(t("common.copied", "Copied"), "ok");
  }

  // =========================================================================
  // 6. SIDEBAR NAVIGATION & TOPBAR SYNC
  // =========================================================================
  const MODULES = [
    { id: "dashboard", key: "mod.dashboard", icon: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>' },
    { id: "websites", key: "mod.websites", icon: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>' },
    { id: "ssl", key: "mod.ssl", icon: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' },
    { id: "databases", key: "mod.databases", icon: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>' },
    { id: "files", key: "mod.files", icon: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>' },
    { id: "terminal", key: "mod.terminal", icon: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>' },
    { id: "docker", key: "mod.docker", icon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>' },
    { id: "security", key: "mod.security", icon: '<path d="M12 2L3 6v6c0 5.25 3.83 10.15 9 11 5.17-.85 9-5.75 9-11V6l-9-4z"/>' },
    { id: "backups", key: "mod.backups", icon: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' },
    { id: "cron", key: "mod.cron", icon: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>' },
    { id: "nodes", key: "mod.nodes", icon: '<rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/><circle cx="6" cy="6.5" r="1"/><circle cx="6" cy="17.5" r="1"/>' },
    { id: "audit", key: "mod.audit", icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/>' }
  ];

  function renderSidebar() {
    const nav = document.getElementById("sidebar-nav");
    nav.innerHTML = MODULES.map((m) => {
      const active = state.activeModule === m.id ? "active" : "";
      let badge = "";
      if (m.id === "websites") badge = `<span class="nav-badge">${state.websites.length}</span>`;
      if (m.id === "security") badge = `<span class="nav-badge">8L</span>`;
      if (m.id === "nodes") badge = `<span class="nav-badge">${state.nodes.length}</span>`;
      return `
        <button type="button" class="nav-item ${active}" data-module="${m.id}">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${m.icon}</svg>
          <span>${esc(t(m.key))}</span>
          ${badge}
        </button>
      `;
    }).join("");

    nav.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeModule = btn.dataset.module;
        document.getElementById("sidebar").classList.remove("open");
        renderAll();
      });
    });
  }

  function syncChrome() {
    document.documentElement.lang = state.lang;
    document.documentElement.setAttribute("data-theme", state.theme);
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (I18N[state.lang][key]) el.textContent = I18N[state.lang][key];
    });

    const activeMod = MODULES.find((m) => m.id === state.activeModule);
    if (activeMod) {
      document.getElementById("page-title").textContent = t(activeMod.key);
    }

    const activeNode = state.nodes.find((n) => n.id === state.activeNodeId) || state.nodes[0];
    if (activeNode) {
      document.getElementById("sidebar-active-node").textContent = `${activeNode.name} (${activeNode.ip})`;
    }
    const select = document.getElementById("topbar-node-select");
    select.innerHTML = state.nodes
      .map((n) => `<option value="${esc(n.id)}" ${n.id === state.activeNodeId ? "selected" : ""}>${esc(n.name)} (${esc(n.ip)})</option>`)
      .join("");

    document.getElementById("sidebar-shield-score").textContent = `${state.metrics.shieldScore}/100`;

    const sun = document.getElementById("icon-theme-sun");
    const moon = document.getElementById("icon-theme-moon");
    if (state.theme === "dark") {
      sun.classList.remove("hidden");
      moon.classList.add("hidden");
    } else {
      sun.classList.add("hidden");
      moon.classList.remove("hidden");
    }

    const authBtn = document.getElementById("btn-auth-action");
    authBtn.textContent = state.authenticated
      ? txt("Da xac thuc 2FA", "2FA Verified")
      : t("topbar.login2fa", "2FA Login");
  }

  // =========================================================================
  // 7. SVG GAUGE COMPONENT
  // =========================================================================
  function gaugeCardHtml(label, pct, subText) {
    const r = 25;
    const c = 2 * Math.PI * r;
    const offset = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
    const tone = pct >= 85 ? "danger" : pct >= 65 ? "warn" : "ok";
    return `
      <div class="card gauge-card">
        <svg class="gauge-svg" viewBox="0 0 64 64" aria-hidden="true">
          <circle class="gauge-bg" cx="32" cy="32" r="${r}"></circle>
          <circle class="gauge-fg ${tone}" cx="32" cy="32" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
        </svg>
        <div class="gauge-info">
          <div class="gauge-label">${esc(label)}</div>
          <div class="gauge-value">${pct}%</div>
          <div class="gauge-sub">${esc(subText)}</div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 8. MODULE RENDERERS (12 MODULES)
  // =========================================================================
  function renderMain() {
    const main = document.getElementById("main-content");
    switch (state.activeModule) {
      case "dashboard": main.innerHTML = viewDashboard(); break;
      case "websites": main.innerHTML = viewWebsites(); break;
      case "ssl": main.innerHTML = viewSsl(); break;
      case "databases": main.innerHTML = viewDatabases(); break;
      case "files": main.innerHTML = viewFiles(); break;
      case "terminal": main.innerHTML = viewTerminal(); break;
      case "docker": main.innerHTML = viewDocker(); break;
      case "security": main.innerHTML = viewSecurity(); break;
      case "backups": main.innerHTML = viewBackups(); break;
      case "cron": main.innerHTML = viewCron(); break;
      case "nodes": main.innerHTML = viewNodes(); break;
      case "audit": main.innerHTML = viewAudit(); break;
      default: main.innerHTML = viewDashboard();
    }
    bindModuleEvents();
  }

  function viewDashboard() {
    const m = state.metrics;
    const svcRows = state.services.map((s) => {
      const badge = s.status === "running"
        ? `<span class="badge badge-ok">running</span>`
        : `<span class="badge badge-danger">stopped</span>`;
      return `
        <tr>
          <td class="mono"><strong>${esc(s.name)}</strong></td>
          <td>${esc(s.desc)}</td>
          <td>${badge}</td>
          <td class="mono">${esc(s.mem)}</td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-xs btn-outline" data-svc-act="start" data-svc="${esc(s.id)}">Start</button>
              <button type="button" class="btn btn-xs btn-outline" data-svc-act="restart" data-svc="${esc(s.id)}">Restart</button>
              <button type="button" class="btn btn-xs btn-danger" data-svc-act="stop" data-svc="${esc(s.id)}">Stop</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Tong quan May chu & Dich vu", "Server & Service Overview")}</h2>
          <p class="section-sub">Uptime: <span class="mono">${esc(m.uptime)}</span> | Kernel: <span class="mono">6.8.0-zero-trust</span></p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-go-security">${txt("Kiem tra 8 Lop Bao mat", "Inspect 8-Layer Shield")}</button>
      </div>

      <div class="grid-4">
        ${gaugeCardHtml("CPU Load", m.cpu, "4 vCPU / EPYC")}
        ${gaugeCardHtml("RAM Usage", m.ram, `${m.ramUsedGb} / ${m.ramTotalGb} GB`)}
        ${gaugeCardHtml("NVMe Disk", m.disk, `${m.diskUsedGb} / ${m.diskTotalGb} GB`)}
        <div class="card gauge-card">
          <div style="width:64px;height:64px;border-radius:50%;background:var(--ok-soft);color:var(--ok);display:grid;place-items:center;font-weight:800;font-size:18px;font-family:var(--font-mono);flex-shrink:0">
            ${m.shieldScore}
          </div>
          <div class="gauge-info">
            <div class="gauge-label">${txt("Diem Zero-Trust 8 Lop", "8-Layer Shield Score")}</div>
            <div class="gauge-value">${m.shieldScore}/100</div>
            <div class="gauge-sub">IN ${m.netInMbps} Mbps / OUT ${m.netOutMbps} Mbps</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${txt("Dieu khien Dich vu He thong", "System Service Controls")}</h3>
          <span class="badge badge-ok">systemd + cgroups v2</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>${txt("Mo ta", "Description")}</th>
                <th>${t("common.status")}</th>
                <th>RAM</th>
                <th>${t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>${svcRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewWebsites() {
    const rows = state.websites.map((w) => `
      <tr>
        <td>
          <strong>${esc(w.domain)}</strong>
          <div class="mono" style="color:var(--text-dim);font-size:11px">${esc(w.root)}</div>
        </td>
        <td><span class="badge badge-accent">${esc(w.runtime)}</span></td>
        <td class="mono">${esc(w.user)}</td>
        <td>${w.ssl ? `<span class="badge badge-ok">TLS (${esc(w.sslExpiry)})</span>` : `<span class="badge badge-warn">No SSL</span>`}</td>
        <td>
          <label class="switch" title="Tamper-Proof Code Freeze (chattr +i)">
            <input type="checkbox" data-freeze-site="${esc(w.id)}" ${w.frozen ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-xs btn-outline" data-clone-site="${esc(w.id)}">${txt("Clone Staging", "1-Click Staging")}</button>
            <button type="button" class="btn btn-xs btn-outline" data-deploy-site="${esc(w.id)}">Git & .env</button>
          </div>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Websites & GitHub Auto-Deploy", "Websites & GitHub Auto-Deploy")}</h2>
          <p class="section-sub">${txt("Co lap user Linux rieng biet, 1-Click Staging va Tamper-Proof Code Freeze.", "Isolated Linux user per site, 1-Click Staging Clone, and Tamper-Proof Code Freeze.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-new-site">+ ${txt("Tao Website", "Create Website")}</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Domain</th>
              <th>Runtime</th>
              <th>Linux User</th>
              <th>SSL</th>
              <th>${txt("Dong bang Code", "Code Freeze")}</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewSsl() {
    const rows = state.websites.map((w) => `
      <tr>
        <td><strong>${esc(w.domain)}</strong></td>
        <td>${w.ssl ? `<span class="badge badge-ok">Let's Encrypt (${esc(w.sslExpiry)})</span>` : `<span class="badge badge-danger">Unsecured</span>`}</td>
        <td>
          <label class="switch">
            <input type="checkbox" data-ssl-prop="forceHttps" data-site="${esc(w.id)}" ${w.forceHttps ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
        <td>
          <label class="switch">
            <input type="checkbox" data-ssl-prop="hsts" data-site="${esc(w.id)}" ${w.hsts ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
        <td>
          <label class="switch">
            <input type="checkbox" data-ssl-prop="mtls" data-site="${esc(w.id)}" ${w.mtls ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
        <td>
          <button type="button" class="btn btn-xs btn-primary" data-renew-ssl="${esc(w.id)}">${txt("Cap / Gia han SSL", "Issue / Renew")}</button>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quan ly SSL & Ten mien", "SSL & Domain Security")}</h2>
          <p class="section-sub">${txt("Let's Encrypt 1-Click, Force HTTPS, HSTS va Cloudflare Authenticated Origin Pulls (mTLS).", "Let's Encrypt 1-Click, Force HTTPS, HSTS, and Cloudflare Authenticated Origin Pulls (mTLS).")}</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Domain</th>
              <th>${txt("Chung chi", "Certificate")}</th>
              <th>Force HTTPS</th>
              <th>HSTS</th>
              <th>Cloudflare mTLS</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewDatabases() {
    const rows = state.databases.map((db) => `
      <tr>
        <td class="mono"><strong>${esc(db.name)}</strong></td>
        <td><span class="badge badge-purple">${esc(db.engine)}</span></td>
        <td class="mono">${esc(db.user)}</td>
        <td class="mono">${esc(db.bind)}</td>
        <td class="mono">${esc(db.size)}</td>
        <td>
          <button type="button" class="btn btn-xs btn-outline" data-export-db="${esc(db.id)}">${txt("Xuat Backup .sql", "1-Click Export")}</button>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Co so du lieu (127.0.0.1 Bind)", "Databases (Localhost-Bound)")}</h2>
          <p class="section-sub">${txt("Mac dinh chi lang nghe 127.0.0.1 va tao mat khau CSPRNG 28 ky tu.", "Bound strictly to 127.0.0.1 with 28-char CSPRNG password generation.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-new-db">+ ${txt("Tao Database", "Create Database")}</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Database</th>
              <th>Engine</th>
              <th>User</th>
              <th>Bind Address</th>
              <th>Size</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewFiles() {
    const path = state.fileSystem.currentPath;
    const list = state.fileSystem.entries[path] || [];
    const exampleSite = state.websites[0];
    const isFrozen = exampleSite ? exampleSite.frozen : false;

    const rows = list.map((item) => `
      <tr>
        <td class="mono">
          ${item.type === "dir"
            ? `<button type="button" class="btn btn-xs btn-ghost" data-cd="${esc(path + "/" + item.name)}">[DIR] ${esc(item.name)}</button>`
            : `<span>${esc(item.name)}</span>`}
        </td>
        <td class="mono">${esc(item.perms)}</td>
        <td class="mono">${esc(item.owner)}</td>
        <td class="mono">${esc(item.size)}</td>
        <td>
          ${item.type === "file"
            ? `<button type="button" class="btn btn-xs btn-outline" data-edit-file="${esc(item.name)}">${isFrozen ? txt("Xem (Chi doc)", "View (Read-Only)") : t("common.edit")}</button>`
            : ""}
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quan ly Tep tin", "File Manager")}</h2>
          <p class="section-sub">Path: <span class="mono">${esc(path)}</span></p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${path !== "/var/www/example.vn" ? `<button type="button" class="btn btn-sm btn-outline" id="btn-cd-up">${txt("Len 1 cap", "Up")}</button>` : ""}
          <button type="button" class="btn btn-sm btn-outline" id="btn-fix-perms">${txt("Sua quyen 750/640", "Fix 750/640 Perms")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-new-folder">+ Folder</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-new-file">+ File</button>
        </div>
      </div>

      ${isFrozen ? `
        <div class="card" style="margin-bottom:14px;border-color:rgba(245,158,11,0.45);background:var(--warn-soft)">
          <strong>Tamper-Proof Code Freeze: ACTIVE</strong> - ${txt("Thu muc dang khoa chi doc (chattr +i). Tat dong bang o muc Websites neu muon ghi tep.", "Directory is locked read-only (chattr +i). Disable Code Freeze in Websites to allow writes.")}
        </div>
      ` : ""}

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Perms</th>
              <th>Owner</th>
              <th>Size</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewTerminal() {
    const chips = ["nginx -t", "ss -tulnp", "df -h", "free -m", "ufw status", "docker ps", "vbc info"];
    const chipHtml = chips.map((c) => `<button type="button" class="chip-btn mono" data-term-chip="${esc(c)}">${esc(c)}</button>`).join("");
    const linesHtml = state.terminal.lines
      .map((l) => `<div class="${esc(l.cls)}">${esc(l.text)}</div>`)
      .join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Web Terminal + Dich lenh AI & La chan An toan", "Web Terminal + AI Translator & Safety Guard")}</h2>
          <p class="section-sub">${txt("Ho tro lich su ArrowUp/ArrowDown, dich ngon ngu tu nhien VI/EN va chan lenh pha hoai.", "Supports ArrowUp/ArrowDown history, VI/EN natural language translation, and destructive command blocking.")}</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:12px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <input type="text" id="term-ai-query" class="form-control" style="flex:1;min-width:220px" placeholder="${txt("Nhap yeu cau (vd: kiem tra cong dang mo, test nginx config)...", "Describe task (e.g. check open ports, test nginx config)...")}" />
          <button type="button" class="btn btn-sm btn-ai" id="btn-term-ai-translate">${txt("Dich sang lenh Linux", "Translate to Linux")}</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <span style="font-size:11.5px;color:var(--text-muted)">Quick:</span>
          ${chipHtml}
          <button type="button" class="chip-btn mono" style="border-color:var(--danger);color:var(--danger)" data-term-chip="rm -rf /">Test Guard: rm -rf /</button>
        </div>
      </div>

      <div class="terminal-shell">
        <div class="terminal-bar">
          <div class="term-dots"><span class="term-dot red"></span><span class="term-dot yellow"></span><span class="term-dot green"></span></div>
          <span>root@vps-hn-01:~ (Zero-Trust Shell)</span>
          <button type="button" class="btn btn-xs btn-ghost" id="btn-term-clear">Clear</button>
        </div>
        <div id="term-output" class="terminal-output">${linesHtml}</div>
        <div class="terminal-input-row">
          <span class="term-prompt">vbcadmin@vps-hn-01:~$</span>
          <input type="text" id="term-input" class="term-input" autocomplete="off" spellcheck="false" placeholder="Enter command..." />
        </div>
      </div>
    `;
  }

  function viewDocker() {
    const cRows = state.containers.map((c) => `
      <tr>
        <td class="mono"><strong>${esc(c.name)}</strong></td>
        <td class="mono">${esc(c.image)}</td>
        <td>${c.status === "running" ? `<span class="badge badge-ok">running</span>` : `<span class="badge badge-danger">stopped</span>`}</td>
        <td class="mono">${esc(c.cpu)}</td>
        <td class="mono">${esc(c.ram)}</td>
        <td class="mono">${esc(c.ports)}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-xs btn-outline" data-c-act="start" data-cid="${esc(c.id)}">Start</button>
            <button type="button" class="btn btn-xs btn-outline" data-c-act="restart" data-cid="${esc(c.id)}">Restart</button>
            <button type="button" class="btn btn-xs btn-danger" data-c-act="stop" data-cid="${esc(c.id)}">Stop</button>
            <button type="button" class="btn btn-xs btn-ghost" data-c-logs="${esc(c.id)}">Logs</button>
          </div>
        </td>
      </tr>
    `).join("");

    const storeCards = state.appStore.map((a) => `
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong>${esc(a.name)}</strong>
            <span class="badge ${a.installed ? "badge-ok" : "badge-neutral"}">${a.installed ? "Installed" : "Available"}</span>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:4px">${esc(a.cat)} - v${esc(a.ver)}</div>
        </div>
        <button type="button" class="btn btn-xs ${a.installed ? "btn-outline" : "btn-primary"}" data-install-app="${esc(a.id)}">
          ${a.installed ? txt("Cap nhat / Cau hinh", "Reconfigure") : txt("Cai dat 1-Click", "1-Click Install")}
        </button>
      </div>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Docker Containers & Kho Ung dung 1-Click", "Docker Containers & 1-Click App Store")}</h2>
          <p class="section-sub">${txt("Gioi han CPU/RAM tung container va cai dat nhanh stack pho bien.", "Per-container CPU/RAM limits and 1-Click deployment stack.")}</p>
        </div>
      </div>

      <div class="table-wrap" style="margin-bottom:20px">
        <table>
          <thead>
            <tr>
              <th>Container</th>
              <th>Image</th>
              <th>${t("common.status")}</th>
              <th>CPU</th>
              <th>RAM Limit</th>
              <th>Ports</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${cRows}</tbody>
        </table>
      </div>

      <h3 style="margin:0 0 12px;font-size:15px">${txt("Kho Ung dung 1-Click", "1-Click App Store")}</h3>
      <div class="grid-4">${storeCards}</div>
    `;
  }

  function viewSecurity() {
    const layersHtml = state.security.layers.map((l) => `
      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div>
          <div style="font-weight:600;font-size:13px">${esc(state.lang === "vi" ? l.nameVi : l.nameEn)}</div>
          <div style="font-size:11.5px;color:var(--ok);margin-top:2px">ACTIVE / ENFORCED</div>
        </div>
        <span class="badge badge-ok">L${l.id}</span>
      </div>
    `).join("");

    const dm = state.deadman;
    const deadmanHtml = dm.active
      ? `
        <div class="deadman-box" style="margin-bottom:16px">
          <div>
            <strong>${txt("DEAD-MAN'S SWITCH DANG DEM NGUOC!", "DEAD-MAN'S SWITCH COUNTDOWN ACTIVE!")}</strong>
            <div style="font-size:12.5px;margin-top:2px">${txt("Luat tuong lua dang ap dung:", "Pending rule:")} <span class="mono">${esc(dm.pendingRule)}</span></div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span id="deadman-countdown" class="deadman-timer">${dm.secondsLeft}s</span>
            <button type="button" class="btn btn-sm btn-ok" id="btn-deadman-confirm">${txt("Xac nhan Ket noi An toan", "Confirm Safe Connection")}</button>
            <button type="button" class="btn btn-sm btn-danger" id="btn-deadman-rollback">${txt("Rollback Ngay", "Rollback Now")}</button>
          </div>
        </div>
      `
      : `
        <div class="card" style="margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <strong>${txt("60-Second Dead-Man's Switch Auto-Rollback", "60-Second Dead-Man's Switch Auto-Rollback")}</strong>
            <div style="font-size:12.5px;color:var(--text-muted)">${txt("Tu dong khoi phuc UFW sau 60s neu mat ket noi SSH/Panel.", "Automatically reverts UFW rules after 60s if management connection drops.")}</div>
          </div>
          <button type="button" class="btn btn-sm btn-warn" id="btn-deadman-start">${txt("Ap dung Luat Tuong lua (60s)", "Apply Firewall Rule (60s)")}</button>
        </div>
      `;

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Bao mat 8 Lop Zero-Trust & WAF", "8-Layer Zero-Trust Security & WAF")}</h2>
          <p class="section-sub">${txt("Bao ve da tang tu Firewall, Cloudflare mTLS den Webshell SHA-256 FIM.", "Defense-in-depth from UFW and Cloudflare mTLS to SHA-256 Webshell FIM.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-fim-scan">${txt("Quet Webshell SHA-256 FIM", "Run SHA-256 FIM Scan")}</button>
      </div>

      ${deadmanHtml}

      <div class="grid-3" style="margin-bottom:16px">
        <div class="card" style="display:flex;align-items:center;justify-content:space-between">
          <div><strong>Nginx L7 Anti-CC</strong><div style="font-size:12px;color:var(--text-muted)">Rate-limit & Burst Guard</div></div>
          <label class="switch"><input type="checkbox" id="tog-waf-cc" ${state.security.wafAntiCC ? "checked" : ""} /><span class="slider"></span></label>
        </div>
        <div class="card" style="display:flex;align-items:center;justify-content:space-between">
          <div><strong>SQLi / XSS WAF</strong><div style="font-size:12px;color:var(--text-muted)">L7 Payload Inspection</div></div>
          <label class="switch"><input type="checkbox" id="tog-waf-sqli" ${state.security.wafSqliXss ? "checked" : ""} /><span class="slider"></span></label>
        </div>
        <div class="card" style="display:flex;align-items:center;justify-content:space-between">
          <div><strong>Cloudflare Origin Lock</strong><div style="font-size:12px;color:var(--text-muted)">Drop non-CF IPs on 80/443</div></div>
          <label class="switch"><input type="checkbox" id="tog-cf-lock" ${state.security.cfOriginLock ? "checked" : ""} /><span class="slider"></span></label>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px">
        <strong>${txt("Ket qua quet FIM gan nhat:", "Latest FIM Scan:")}</strong>
        <span class="mono" style="margin-left:8px;color:var(--ok)">${esc(state.security.lastFimScan)}</span>
      </div>

      <div class="grid-2">${layersHtml}</div>
    `;
  }

  function viewBackups() {
    const rows = state.backups.map((b) => `
      <tr>
        <td><strong>${esc(b.label)}</strong></td>
        <td><span class="badge badge-accent">${esc(b.target)}</span></td>
        <td class="mono">${esc(b.encryption)}</td>
        <td class="mono">${esc(b.size)}</td>
        <td class="mono">${esc(b.createdAt)}</td>
        <td><button type="button" class="btn btn-xs btn-outline" data-restore-bk="${esc(b.id)}">${t("common.restore")}</button></td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Sao luu 3-2-1 (Ma hoa AES-256)", "Backup 3-2-1 (AES-256 Encrypted)")}</h2>
          <p class="section-sub">Target: <strong>${esc(state.backupTarget.provider)}</strong> (${esc(state.backupTarget.bucket)}) - Retention ${state.backupTarget.retentionDays}d</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-outline" id="btn-bk-config">${txt("Cau hinh Cloud Target", "Configure Cloud Target")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-bk-create">+ ${txt("Tao Snapshot AES-256", "Create AES-256 Snapshot")}</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Snapshot</th>
              <th>Cloud Target</th>
              <th>Encryption</th>
              <th>Size</th>
              <th>Created</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewCron() {
    const rows = state.cronJobs.map((c) => `
      <tr>
        <td><strong>${esc(c.name)}</strong></td>
        <td class="mono">${esc(c.schedule)}</td>
        <td class="mono" style="font-size:11.5px">${esc(c.cmd)}</td>
        <td>
          <label class="switch">
            <input type="checkbox" data-cron-tog="${esc(c.id)}" ${c.enabled ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
        <td class="mono">${esc(c.lastRun)}</td>
        <td><button type="button" class="btn btn-xs btn-outline" data-cron-run="${esc(c.id)}">${t("common.run")}</button></td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Lich trinh Tu dong (Cron Jobs)", "Scheduled Cron Jobs")}</h2>
          <p class="section-sub">${txt("Sao luu dem, gia han SSL, quet ma doc FIM va don nhat ky.", "Nightly backups, SSL renewal, FIM malware scans, and log rotation.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-new-cron">+ ${txt("Them Cron Job", "Add Cron Job")}</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Job</th>
              <th>Schedule</th>
              <th>Command</th>
              <th>Enabled</th>
              <th>Last Run</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewNodes() {
    const nodeCards = state.nodes.map((n) => `
      <div class="card">
        <div class="card-header">
          <div>
            <strong>${esc(n.name)}</strong>
            <div class="mono" style="font-size:12px;color:var(--text-muted)">${esc(n.ip)} - ${esc(n.region)}</div>
          </div>
          <span class="badge badge-ok">${esc(n.status)}</span>
        </div>
        <div style="font-size:12px;margin-bottom:10px">CPU: <strong class="mono">${n.cpu}%</strong> | RAM: <strong class="mono">${n.ram}%</strong></div>
        <button type="button" class="btn btn-xs ${n.id === state.activeNodeId ? "btn-ok" : "btn-outline"}" data-switch-node="${esc(n.id)}">
          ${n.id === state.activeNodeId ? txt("Dang chon", "Active Node") : txt("Chuyen sang Node nay", "Switch to Node")}
        </button>
      </div>
    `).join("");

    const a = state.alerts;
    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Multi-VPS Hub & Canh bao Tuc thi", "Multi-VPS Hub & Instant Alerts")}</h2>
          <p class="section-sub">${txt("Quan ly tap trung nhieu VPS va gui canh bao qua Telegram, Zalo ZNS, Discord, Email.", "Centralized multi-VPS node switching and instant Telegram, Zalo ZNS, Discord, and Email alerts.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-hub-add-node">+ ${txt("Ket noi Remote VPS", "Connect Remote VPS")}</button>
      </div>

      <div class="grid-3">${nodeCards}</div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${txt("Kenh Canh bao Tuc thi", "Instant Alert Channels")}</h3>
          <button type="button" class="btn btn-sm btn-ok" id="btn-send-test-alert">${txt("Gui Canh bao Thu nghiem", "Send Test Alert")}</button>
        </div>
        <div class="grid-4" style="margin-bottom:0">
          <div class="card" style="display:flex;justify-content:space-between;align-items:center">
            <strong>Telegram Bot</strong>
            <label class="switch"><input type="checkbox" data-alert-ch="telegramEnabled" ${a.telegramEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="card" style="display:flex;justify-content:space-between;align-items:center">
            <strong>Zalo ZNS</strong>
            <label class="switch"><input type="checkbox" data-alert-ch="zaloZnsEnabled" ${a.zaloZnsEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="card" style="display:flex;justify-content:space-between;align-items:center">
            <strong>Discord</strong>
            <label class="switch"><input type="checkbox" data-alert-ch="discordEnabled" ${a.discordEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
          <div class="card" style="display:flex;justify-content:space-between;align-items:center">
            <strong>Email SMTP</strong>
            <label class="switch"><input type="checkbox" data-alert-ch="emailEnabled" ${a.emailEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
        </div>
      </div>
    `;
  }

  function viewAudit() {
    const logLines = (state.logs[state.logsTab] || []).map((l) => `<div>${esc(l)}</div>`).join("");
    const v = state.auditVerification;
    const verifyBanner = v
      ? v.valid
        ? `<div class="card" style="margin-bottom:14px;border-color:rgba(16,185,129,0.45);background:var(--ok-soft)">
            <strong>SHA-256 Chain Verified: VALID (${v.count} blocks)</strong>
            <div class="mono" style="font-size:11.5px;margin-top:4px">Head Hash: ${esc(v.headHash || "verified")}</div>
          </div>`
        : `<div class="card" style="margin-bottom:14px;border-color:rgba(239,68,68,0.45);background:var(--danger-soft)">
            <strong>TAMPER DETECTED at sequence #${v.brokenAt}!</strong>
          </div>`
      : "";

    const chainRows = state.auditChain.slice().reverse().map((r) => `
      <tr>
        <td class="mono">#${r.seq}</td>
        <td class="mono" style="font-size:11.5px">${esc(r.ts)}</td>
        <td class="mono">${esc(r.actor)}</td>
        <td><span class="badge badge-accent">${esc(r.action)}</span></td>
        <td>${esc(r.target)}</td>
        <td class="mono" style="font-size:11px" title="${esc(r.hash)}">${esc(r.hash.slice(0, 16))}...</td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Nhat ky He thong & Chuoi Audit SHA-256", "System Logs & SHA-256 Hash-Chained Audit Trail")}</h2>
          <p class="section-sub">${txt("Chong sua doi lich su thao tac bang chuoi bam SHA-256 lien ket.", "Tamper-evident operation log protected by cryptographic SHA-256 hash chaining.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-verify-audit">${txt("Kiem tra Chuoi Bam SHA-256", "Verify SHA-256 Hash Chain")}</button>
      </div>

      ${verifyBanner}

      <div class="table-wrap" style="margin-bottom:18px">
        <table>
          <thead>
            <tr>
              <th>Seq</th>
              <th>Timestamp</th>
              <th>Actor</th>
              <th>Action</th>
              <th>Target</th>
              <th>SHA-256 Hash</th>
            </tr>
          </thead>
          <tbody>${chainRows}</tbody>
        </table>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${txt("Trinh xem Nhat ky", "Live Log Viewer")}</h3>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-xs ${state.logsTab === "nginx" ? "btn-primary" : "btn-outline"}" data-log-tab="nginx">Nginx/WAF</button>
            <button type="button" class="btn btn-xs ${state.logsTab === "ssh" ? "btn-primary" : "btn-outline"}" data-log-tab="ssh">SSH/Fail2Ban</button>
            <button type="button" class="btn btn-xs ${state.logsTab === "panel" ? "btn-primary" : "btn-outline"}" data-log-tab="panel">Panel</button>
          </div>
        </div>
        <div class="terminal-output" style="height:170px;background:#090d16;border-radius:var(--radius-sm);color:#cbd5e1">${logLines}</div>
      </div>
    `;
  }

  // =========================================================================
  // 9. TERMINAL EXECUTION, AI TRANSLATOR & COMMAND SAFETY GUARD
  // =========================================================================
  const DANGEROUS_PATTERNS = [
    /rm\s+-rf\s+\/(\s|$|\*)/i,
    /mkfs\./i,
    /:\(\)\{\s*:\|:&\s*\};:/,
    /dd\s+if=\/dev\/zero\s+of=\/dev\/sd/i,
    />\s*\/dev\/sd[a-z]/i
  ];

  function translateNaturalToLinux(query) {
    const q = query.toLowerCase();
    if (q.includes("cong") || q.includes("port") || q.includes("listen")) return "ss -tulnp";
    if (q.includes("nginx")) return "nginx -t";
    if (q.includes("o cung") || q.includes("disk") || q.includes("dung luong")) return "df -h";
    if (q.includes("ram") || q.includes("memory") || q.includes("bo nho")) return "free -m";
    if (q.includes("tuong lua") || q.includes("firewall") || q.includes("ufw")) return "ufw status verbose";
    if (q.includes("docker") || q.includes("container")) return "docker ps";
    if (q.includes("ssl") || q.includes("cert")) return "certbot certificates";
    return "vbc info";
  }

  async function runTerminalCommand(rawCmd) {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    state.terminal.history.push(cmd);
    state.terminal.historyIdx = state.terminal.history.length;
    state.terminal.lines.push({ cls: "term-line-cmd", text: `vbcadmin@vps-hn-01:~$ ${cmd}` });

    if (DANGEROUS_PATTERNS.some((rx) => rx.test(cmd))) {
      state.terminal.lines.push({
        cls: "term-line-err",
        text: "[ZERO-TRUST SAFETY GUARD] BLOCKED: Destructive command pattern detected. Execution denied."
      });
      await appendAuditEvent("vbcadmin", "TERMINAL_BLOCKED", cmd);
      renderMain();
      showToast(txt("Da chan lenh nguy hiem!", "Destructive command blocked!"), "danger");
      return;
    }

    if (state.mode === "live") {
      try {
        const res = await apiFetch("/api/v1/terminal/exec", {
          method: "POST",
          body: JSON.stringify({ command: cmd })
        });
        state.terminal.lines.push({ cls: "term-line-ok", text: res.output || "(ok)" });
      } catch (err) {
        state.terminal.lines.push({ cls: "term-line-err", text: `Error: ${err.message}` });
      }
      renderMain();
      return;
    }

    const demoOutputs = {
      "nginx -t": "nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful",
      "ss -tulnp": "Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\ntcp   LISTEN 0      511    0.0.0.0:80          0.0.0.0:*         users:((\"nginx\",pid=1024))\ntcp   LISTEN 0      511    0.0.0.0:443         0.0.0.0:*         users:((\"nginx\",pid=1024))\ntcp   LISTEN 0      128    127.0.0.1:3306      0.0.0.0:*         users:((\"mariadbd\",pid=1188))",
      "df -h": "Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1  160G   58G  102G  36% /",
      "free -m": "               total        used        free      shared  buff/cache   available\nMem:            8192        3380        1420         128        3392        4480",
      "ufw status": "Status: active\n22/tcp (OpenSSH)           ALLOW IN    198.51.100.5\n80,443/tcp                 ALLOW IN    Cloudflare-Edge-Only",
      "ufw status verbose": "Status: active\nLogging: on (low)\nDefault: deny (incoming), allow (outgoing)",
      "docker ps": "CONTAINER ID   IMAGE                    STATUS         NAMES\na1b2c3d4e5f6   nginx:1.27-alpine        Up 42 days     vbc-nginx-waf\nb2c3d4e5f6a1   redis:7.4-alpine         Up 42 days     vbc-redis-cache",
      "vbc info": "VBC Panel v2.6 | Shield: 98/100 (8 Layers Active) | Node: VPS-HN-01 (198.51.100.10)"
    };
    const out = demoOutputs[cmd] || `[demo-shell] Executed '${cmd}' (exit code 0)`;
    state.terminal.lines.push({ cls: "term-line-ok", text: out });
    renderMain();
    const termOut = document.getElementById("term-output");
    if (termOut) termOut.scrollTop = termOut.scrollHeight;
  }

  // =========================================================================
  // 10. DEAD-MAN'S SWITCH 60s COUNTDOWN
  // =========================================================================
  function startDeadmanSwitch(ruleText) {
    if (state.deadman.timerId) clearInterval(state.deadman.timerId);
    state.deadman.active = true;
    state.deadman.secondsLeft = 60;
    state.deadman.pendingRule = ruleText || "ufw allow 8443/tcp from 198.51.100.0/24";
    renderMain();

    state.deadman.timerId = setInterval(async () => {
      state.deadman.secondsLeft -= 1;
      const el = document.getElementById("deadman-countdown");
      if (el) el.textContent = `${state.deadman.secondsLeft}s`;
      if (state.deadman.secondsLeft <= 0) {
        await triggerDeadmanRollback(true);
      }
    }, 1000);
  }

  async function confirmDeadmanSafe() {
    if (state.deadman.timerId) clearInterval(state.deadman.timerId);
    state.deadman.active = false;
    await appendAuditEvent("vbcadmin", "UFW_RULE_CONFIRMED", state.deadman.pendingRule);
    renderMain();
    showToast(txt("Da xac nhan ket noi an toan! Luat tuong lua duoc giu lai.", "Safe connection confirmed! Firewall rule committed."), "ok");
  }

  async function triggerDeadmanRollback(auto = false) {
    if (state.deadman.timerId) clearInterval(state.deadman.timerId);
    state.deadman.active = false;
    await appendAuditEvent("system-deadman", "UFW_AUTO_ROLLBACK", state.deadman.pendingRule);
    renderMain();
    showToast(
      auto
        ? txt("Het 60s! Dead-Man's Switch da tu dong Rollback tuong lua.", "60s elapsed! Dead-Man's Switch auto-rolled back firewall.")
        : txt("Da Rollback luat tuong lua ve trang thai an toan.", "Firewall rule rolled back safely."),
      "warn"
    );
  }

  // =========================================================================
  // 11. MODALS (2FA LOGIN, CREATE SITE, GIT/ENV, CREATE DB, CODE EDITOR, NODE)
  // =========================================================================
  function openLoginModal() {
    openModal({
      title: txt("Dang nhap Zero-Trust + TOTP 2FA", "Zero-Trust Login + 6-Digit TOTP 2FA"),
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">Username</label>
          <input type="text" id="login-user" class="form-control" value="vbcadmin" />
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" id="login-pass" class="form-control" placeholder="********" />
        </div>
        <div class="form-group">
          <label class="form-label">6-Digit TOTP 2FA Code</label>
          <input type="text" id="login-totp" class="form-control mono" maxlength="6" placeholder="123456" />
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-do-login">${txt("Xac thuc", "Authenticate")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-do-login").onclick = async () => {
      const username = document.getElementById("login-user").value.trim();
      const password = document.getElementById("login-pass").value;
      const totp = document.getElementById("login-totp").value.trim();
      if (!/^\d{6}$/.test(totp)) {
        showToast(txt("Ma TOTP phai gom dung 6 chu so.", "TOTP code must be 6 digits."), "warn");
        return;
      }
      if (state.mode === "live") {
        try {
          const res = await apiFetch("/api/v1/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password, totp })
          });
          state.authenticated = true;
          if (res.csrfToken) state.csrfToken = res.csrfToken;
          closeModal();
          syncChrome();
          showToast(txt("Dang nhap thanh cong!", "Authenticated!"), "ok");
        } catch (err) {
          showToast(err.message, "danger");
        }
      } else {
        state.authenticated = true;
        await appendAuditEvent(username || "vbcadmin", "AUTH_2FA_LOGIN", "Demo TOTP verified");
        closeModal();
        syncChrome();
        showToast(txt("Da xac thuc 2FA (Demo Mode).", "2FA Verified (Demo Mode)."), "ok");
      }
    };
  }

  function openConnectNodeModal() {
    openModal({
      title: txt("Ket noi Remote VPS Node", "Connect Remote VPS Node"),
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">${txt("Ten Node", "Node Label")}</label>
          <input type="text" id="node-name" class="form-control" placeholder="VPS-US-03" />
        </div>
        <div class="form-group">
          <label class="form-label">${txt("Dia chi IP (RFC 5737 hoac IP that)", "IP Address")}</label>
          <input type="text" id="node-ip" class="form-control mono" placeholder="192.0.2.88" />
        </div>
        <div class="form-group">
          <label class="form-label">${txt("Khu vuc", "Region")}</label>
          <input type="text" id="node-region" class="form-control" placeholder="Tokyo / Singapore" />
        </div>
        <div class="form-group">
          <label class="form-label">API Endpoint</label>
          <input type="text" id="node-endpoint" class="form-control mono" placeholder="https://192.0.2.88:8443" />
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-node">${txt("Ket noi Node", "Connect Node")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-save-node").onclick = async () => {
      const name = document.getElementById("node-name").value.trim() || "VPS-NEW-03";
      const ip = document.getElementById("node-ip").value.trim() || "192.0.2.88";
      const region = document.getElementById("node-region").value.trim() || "Edge";
      const endpoint = document.getElementById("node-endpoint").value.trim() || `https://${ip}:8443`;
      const id = `node-${Date.now()}`;
      state.nodes.push({ id, name, ip, region, endpoint, status: "online", cpu: 12, ram: 29 });
      state.activeNodeId = id;
      await appendAuditEvent("vbcadmin", "NODE_CONNECTED", `${name} (${ip})`);
      closeModal();
      renderAll();
      showToast(`${txt("Da ket noi", "Connected")}: ${name}`, "ok");
    };
  }

  function openCreateSiteModal() {
    openModal({
      title: txt("Tao Website Moi (Co lap User Linux)", "Create Website (Isolated Linux User)"),
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">Domain</label>
          <input type="text" id="site-domain" class="form-control" placeholder="shop.example.vn" />
        </div>
        <div class="form-group">
          <label class="form-label">Runtime Stack</label>
          <select id="site-runtime" class="form-control">
            <option value="Node.js 22">Node.js 22</option>
            <option value="PHP 8.3">PHP 8.3</option>
            <option value="WordPress">WordPress (PHP 8.3 + Redis)</option>
            <option value="Static">Static HTML/SPA</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Isolated Linux User</label>
          <input type="text" id="site-user" class="form-control mono" value="vbc_site_${state.websites.length + 1}" />
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-create-site-go">${t("common.create")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-create-site-go").onclick = async () => {
      const domain = document.getElementById("site-domain").value.trim();
      const runtime = document.getElementById("site-runtime").value;
      const user = document.getElementById("site-user").value.trim() || "vbc_site";
      if (!domain) return showToast(txt("Vui long nhap ten mien.", "Please enter a domain."), "warn");
      state.websites.push({
        id: `site-${Date.now()}`,
        domain,
        runtime,
        user,
        root: `/var/www/${domain}/public`,
        ssl: false,
        sslExpiry: "N/A",
        forceHttps: true,
        hsts: false,
        mtls: false,
        frozen: false,
        repo: "",
        branch: "main",
        env: "NODE_ENV=production\nPORT=3002"
      });
      await appendAuditEvent("vbcadmin", "SITE_CREATE", `${domain} (${runtime}, ${user})`);
      closeModal();
      renderAll();
      showToast(`${txt("Da tao site", "Created site")}: ${domain}`, "ok");
    };
  }

  function openSiteDeployModal(siteId) {
    const site = state.websites.find((w) => w.id === siteId);
    if (!site) return;
    openModal({
      title: `GitHub Auto-Deploy & .env - ${site.domain}`,
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">Git Repository URL</label>
          <input type="text" id="dep-repo" class="form-control mono" value="${esc(site.repo)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Branch</label>
          <input type="text" id="dep-branch" class="form-control mono" value="${esc(site.branch)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Webhook URL (HMAC-SHA256)</label>
          <input type="text" class="form-control mono" readonly value="https://198.51.100.10:8443/api/v1/webhooks/git/${esc(site.id)}" />
        </div>
        <div class="form-group">
          <label class="form-label">.env Secrets</label>
          <textarea id="dep-env" rows="5" class="form-control mono">${esc(site.env)}</textarea>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
        <button type="button" class="btn btn-sm btn-ok" id="btn-trigger-deploy">${txt("Luu & Deploy Ngay", "Save & Deploy Now")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-trigger-deploy").onclick = async () => {
      site.repo = document.getElementById("dep-repo").value.trim();
      site.branch = document.getElementById("dep-branch").value.trim() || "main";
      site.env = document.getElementById("dep-env").value;
      await appendAuditEvent("vbcadmin", "GIT_DEPLOY", `${site.domain} (${site.branch})`);
      closeModal();
      showToast(`${txt("Da cap nhat .env va kich hoat deploy", "Updated .env and triggered deploy")}: ${site.domain}`, "ok");
    };
  }

  function openCreateDbModal() {
    const initialPass = generateCsprngPassword(28);
    openModal({
      title: txt("Tao Co so du lieu (127.0.0.1)", "Create Localhost-Bound Database"),
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">Engine</label>
          <select id="db-engine" class="form-control">
            <option value="MariaDB 11">MariaDB 11 (127.0.0.1:3306)</option>
            <option value="PostgreSQL 16">PostgreSQL 16 (127.0.0.1:5432)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Database Name</label>
          <input type="text" id="db-name" class="form-control mono" placeholder="vbc_app_db" />
        </div>
        <div class="form-group">
          <label class="form-label">Database User</label>
          <input type="text" id="db-user" class="form-control mono" placeholder="db_user_01" />
        </div>
        <div class="form-group">
          <label class="form-label">28-Char CSPRNG Password</label>
          <div style="display:flex;gap:6px">
            <input type="text" id="db-pass" class="form-control mono" value="${esc(initialPass)}" />
            <button type="button" class="btn btn-sm btn-outline" id="btn-regen-pass">CSPRNG</button>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-create-db-go">${t("common.create")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-regen-pass").onclick = () => {
      document.getElementById("db-pass").value = generateCsprngPassword(28);
    };
    document.getElementById("btn-create-db-go").onclick = async () => {
      const engine = document.getElementById("db-engine").value;
      const name = document.getElementById("db-name").value.trim();
      const user = document.getElementById("db-user").value.trim() || "vbc_dbuser";
      if (!name) return showToast(txt("Nhap ten Database.", "Enter database name."), "warn");
      const bind = engine.includes("PostgreSQL") ? "127.0.0.1:5432" : "127.0.0.1:3306";
      state.databases.push({ id: `db-${Date.now()}`, name, engine, user, bind, size: "12 MB" });
      await appendAuditEvent("vbcadmin", "DB_CREATE", `${name} (${bind})`);
      closeModal();
      renderMain();
      showToast(`${txt("Da tao DB", "Created DB")}: ${name}`, "ok");
    };
  }

  // =========================================================================
  // 12. MODULE EVENT BINDINGS
  // =========================================================================
  function bindModuleEvents() {
    const goSec = document.getElementById("btn-go-security");
    if (goSec) goSec.onclick = () => { state.activeModule = "security"; renderAll(); };

    // Services
    document.querySelectorAll("[data-svc-act]").forEach((btn) => {
      btn.onclick = async () => {
        const svc = state.services.find((s) => s.id === btn.dataset.svc);
        if (!svc) return;
        const act = btn.dataset.svcAct;
        svc.status = act === "stop" ? "stopped" : "running";
        await appendAuditEvent("vbcadmin", `SERVICE_${act.toUpperCase()}`, svc.name);
        renderMain();
        showToast(`${svc.name}: ${act}`, act === "stop" ? "warn" : "ok");
      };
    });

    // Websites
    const btnNewSite = document.getElementById("btn-new-site");
    if (btnNewSite) btnNewSite.onclick = openCreateSiteModal;

    document.querySelectorAll("[data-freeze-site]").forEach((chk) => {
      chk.onchange = async () => {
        const site = state.websites.find((w) => w.id === chk.dataset.freezeSite);
        if (!site) return;
        site.frozen = chk.checked;
        await appendAuditEvent("vbcadmin", site.frozen ? "CODE_FREEZE_ON" : "CODE_FREEZE_OFF", site.domain);
        showToast(`${site.domain}: Code Freeze ${site.frozen ? "ON (chattr +i)" : "OFF"}`, site.frozen ? "ok" : "warn");
      };
    });

    document.querySelectorAll("[data-clone-site]").forEach((btn) => {
      btn.onclick = async () => {
        const site = state.websites.find((w) => w.id === btn.dataset.cloneSite);
        if (!site) return;
        const stagingDomain = site.domain.startsWith("staging.") ? site.domain : `staging.${site.domain}`;
        if (!state.websites.some((w) => w.domain === stagingDomain)) {
          state.websites.push({
            ...site,
            id: `site-${Date.now()}`,
            domain: stagingDomain,
            root: `/var/www/${stagingDomain}/public`,
            frozen: false
          });
        }
        await appendAuditEvent("vbcadmin", "STAGING_CLONE", stagingDomain);
        renderAll();
        showToast(`${txt("Da tao ban sao Staging", "Cloned to Staging")}: ${stagingDomain}`, "ok");
      };
    });

    document.querySelectorAll("[data-deploy-site]").forEach((btn) => {
      btn.onclick = () => openSiteDeployModal(btn.dataset.deploySite);
    });

    // SSL
    document.querySelectorAll("[data-ssl-prop]").forEach((chk) => {
      chk.onchange = () => {
        const site = state.websites.find((w) => w.id === chk.dataset.site);
        if (site) {
          site[chk.dataset.sslProp] = chk.checked;
          showToast(`${site.domain}: ${chk.dataset.sslProp} = ${chk.checked}`, "ok");
        }
      };
    });

    document.querySelectorAll("[data-renew-ssl]").forEach((btn) => {
      btn.onclick = async () => {
        const site = state.websites.find((w) => w.id === btn.dataset.renewSsl);
        if (!site) return;
        site.ssl = true;
        site.sslExpiry = "90d";
        await appendAuditEvent("vbcadmin", "SSL_RENEW", site.domain);
        renderMain();
        showToast(`Let's Encrypt SSL: ${site.domain} (90d)`, "ok");
      };
    });

    // Databases
    const btnNewDb = document.getElementById("btn-new-db");
    if (btnNewDb) btnNewDb.onclick = openCreateDbModal;

    document.querySelectorAll("[data-export-db]").forEach((btn) => {
      btn.onclick = () => {
        const db = state.databases.find((d) => d.id === btn.dataset.exportDb);
        if (!db) return;
        const sql = `-- VBC Panel Backup Export\n-- Database: ${db.name} (${db.engine})\n-- Timestamp: ${new Date().toISOString()}\n`;
        const blob = new Blob([sql], { type: "application/sql" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${db.name}.sql`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`${txt("Da xuat", "Exported")} ${db.name}.sql`, "ok");
      };
    });

    // File Manager
    document.querySelectorAll("[data-cd]").forEach((btn) => {
      btn.onclick = () => {
        const target = btn.dataset.cd;
        if (state.fileSystem.entries[target]) {
          state.fileSystem.currentPath = target;
          renderMain();
        }
      };
    });
    const btnCdUp = document.getElementById("btn-cd-up");
    if (btnCdUp) {
      btnCdUp.onclick = () => {
        state.fileSystem.currentPath = "/var/www/example.vn";
        renderMain();
      };
    }
    const btnFixPerms = document.getElementById("btn-fix-perms");
    if (btnFixPerms) {
      btnFixPerms.onclick = async () => {
        const entries = state.fileSystem.entries[state.fileSystem.currentPath] || [];
        entries.forEach((e) => {
          e.perms = e.type === "dir" ? "0750" : "0640";
        });
        await appendAuditEvent("vbcadmin", "PERMS_FIX_750_640", state.fileSystem.currentPath);
        renderMain();
        showToast(txt("Da chuan hoa quyen 750/640!", "Normalized permissions to 750/640!"), "ok");
      };
    }
    const btnNewFile = document.getElementById("btn-new-file");
    if (btnNewFile) {
      btnNewFile.onclick = () => {
        const name = prompt(txt("Ten tep moi:", "New file name:"), "health.txt");
        if (!name) return;
        const list = state.fileSystem.entries[state.fileSystem.currentPath];
        list.push({ name: name.trim(), type: "file", perms: "0640", owner: "vbc_example", size: "0 B", content: "" });
        renderMain();
      };
    }
    const btnNewFolder = document.getElementById("btn-new-folder");
    if (btnNewFolder) {
      btnNewFolder.onclick = () => {
        const name = prompt(txt("Ten thu muc moi:", "New folder name:"), "uploads");
        if (!name) return;
        const full = `${state.fileSystem.currentPath}/${name.trim()}`;
        state.fileSystem.entries[state.fileSystem.currentPath].push({ name: name.trim(), type: "dir", perms: "0750", owner: "vbc_example", size: "4.0 KB" });
        state.fileSystem.entries[full] = [];
        renderMain();
      };
    }
    document.querySelectorAll("[data-edit-file]").forEach((btn) => {
      btn.onclick = () => {
        const list = state.fileSystem.entries[state.fileSystem.currentPath] || [];
        const file = list.find((f) => f.name === btn.dataset.editFile);
        if (!file) return;
        const frozen = state.websites[0] && state.websites[0].frozen;
        openModal({
          title: `${file.name} (${frozen ? "Read-Only / Code Freeze" : "Editor"})`,
          bodyHtml: `<textarea id="code-editor-area" rows="12" class="form-control mono" ${frozen ? "readonly" : ""}>${esc(file.content || "")}</textarea>`,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.close")}</button>
            ${frozen ? "" : `<button type="button" class="btn btn-sm btn-primary" id="btn-save-file">${t("common.save")}</button>`}
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        const saveBtn = document.getElementById("btn-save-file");
        if (saveBtn) {
          saveBtn.onclick = () => {
            file.content = document.getElementById("code-editor-area").value;
            closeModal();
            showToast(`${txt("Da luu", "Saved")} ${file.name}`, "ok");
          };
        }
      };
    });

    // Terminal
    const termInput = document.getElementById("term-input");
    if (termInput) {
      termInput.focus();
      termInput.onkeydown = (e) => {
        if (e.key === "Enter") {
          const val = termInput.value;
          termInput.value = "";
          runTerminalCommand(val);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (state.terminal.historyIdx < 0) state.terminal.historyIdx = state.terminal.history.length;
          if (state.terminal.historyIdx > 0) {
            state.terminal.historyIdx -= 1;
            termInput.value = state.terminal.history[state.terminal.historyIdx] || "";
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (state.terminal.historyIdx < state.terminal.history.length - 1) {
            state.terminal.historyIdx += 1;
            termInput.value = state.terminal.history[state.terminal.historyIdx] || "";
          } else {
            state.terminal.historyIdx = state.terminal.history.length;
            termInput.value = "";
          }
        }
      };
    }
    document.querySelectorAll("[data-term-chip]").forEach((btn) => {
      btn.onclick = () => runTerminalCommand(btn.dataset.termChip);
    });
    const btnTermClear = document.getElementById("btn-term-clear");
    if (btnTermClear) {
      btnTermClear.onclick = () => {
        state.terminal.lines = [];
        renderMain();
      };
    }
    const btnTermTranslate = document.getElementById("btn-term-ai-translate");
    if (btnTermTranslate) {
      btnTermTranslate.onclick = () => {
        const q = document.getElementById("term-ai-query").value.trim();
        if (!q) return;
        const cmd = translateNaturalToLinux(q);
        const inp = document.getElementById("term-input");
        if (inp) {
          inp.value = cmd;
          inp.focus();
        }
        showToast(`AI -> ${cmd}`, "ok");
      };
    }

    // Docker & App Store
    document.querySelectorAll("[data-c-act]").forEach((btn) => {
      btn.onclick = () => {
        const c = state.containers.find((x) => x.id === btn.dataset.cid);
        if (!c) return;
        c.status = btn.dataset.cAct === "stop" ? "stopped" : "running";
        renderMain();
        showToast(`${c.name}: ${btn.dataset.cAct}`, "ok");
      };
    });
    document.querySelectorAll("[data-c-logs]").forEach((btn) => {
      btn.onclick = () => {
        const c = state.containers.find((x) => x.id === btn.dataset.cLogs);
        if (!c) return;
        openModal({
          title: `Logs: ${c.name}`,
          bodyHtml: `<pre class="terminal-output" style="height:200px;background:#090d16;border-radius:6px">[2026-12-18 17:20:01] ${esc(c.name)} healthy\n[2026-12-18 17:21:15] Listening on ${esc(c.ports)}</pre>`,
          footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
      };
    });
    document.querySelectorAll("[data-install-app]").forEach((btn) => {
      btn.onclick = async () => {
        const app = state.appStore.find((a) => a.id === btn.dataset.installApp);
        if (!app) return;
        app.installed = true;
        await appendAuditEvent("vbcadmin", "APP_STORE_DEPLOY", `${app.name} v${app.ver}`);
        renderMain();
        showToast(`${app.name} ${txt("da san sang!", "is ready!")}`, "ok");
      };
    });

    // Security & Dead-Man's Switch
    const dmStart = document.getElementById("btn-deadman-start");
    if (dmStart) dmStart.onclick = () => startDeadmanSwitch("ufw allow 8443/tcp from 198.51.100.0/24");
    const dmConfirm = document.getElementById("btn-deadman-confirm");
    if (dmConfirm) dmConfirm.onclick = confirmDeadmanSafe;
    const dmRollback = document.getElementById("btn-deadman-rollback");
    if (dmRollback) dmRollback.onclick = () => triggerDeadmanRollback(false);

    const btnFim = document.getElementById("btn-fim-scan");
    if (btnFim) {
      btnFim.onclick = async () => {
        const ts = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
        state.security.lastFimScan = `${ts} - 0 webshells in 14,820 files`;
        await appendAuditEvent("vbcadmin", "FIM_SCAN", "0 threats detected");
        renderMain();
        showToast(txt("Quet FIM hoan tat: 0 ma doc!", "FIM Scan complete: 0 threats!"), "ok");
      };
    }

    const wafCC = document.getElementById("tog-waf-cc");
    if (wafCC) wafCC.onchange = () => { state.security.wafAntiCC = wafCC.checked; };
    const wafSqli = document.getElementById("tog-waf-sqli");
    if (wafSqli) wafSqli.onchange = () => { state.security.wafSqliXss = wafSqli.checked; };
    const cfLock = document.getElementById("tog-cf-lock");
    if (cfLock) cfLock.onchange = () => { state.security.cfOriginLock = cfLock.checked; };

    // Backups
    const btnBkCreate = document.getElementById("btn-bk-create");
    if (btnBkCreate) {
      btnBkCreate.onclick = async () => {
        const ts = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";
        state.backups.unshift({
          id: `bk-${Date.now()}`,
          label: "Full Web + DB Snapshot",
          target: state.backupTarget.provider,
          encryption: "AES-256-GCM",
          size: "438 MB",
          createdAt: ts
        });
        await appendAuditEvent("vbcadmin", "BACKUP_CREATE", state.backupTarget.provider);
        renderMain();
        showToast(txt("Da tao ban sao luu AES-256!", "AES-256 snapshot created!"), "ok");
      };
    }
    const btnBkConfig = document.getElementById("btn-bk-config");
    if (btnBkConfig) {
      btnBkConfig.onclick = () => {
        openModal({
          title: txt("Cau hinh Cloud Target 3-2-1", "Configure 3-2-1 Cloud Target"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Provider</label>
              <select id="bk-prov" class="form-control">
                <option value="Cloudflare R2">Cloudflare R2</option>
                <option value="Google Drive">Google Drive</option>
                <option value="AWS S3">AWS S3</option>
                <option value="SFTP">Remote SFTP</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Bucket / Path</label>
              <input type="text" id="bk-bucket" class="form-control mono" value="${esc(state.backupTarget.bucket)}" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-save-bk">${t("common.save")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-save-bk").onclick = () => {
          state.backupTarget.provider = document.getElementById("bk-prov").value;
          state.backupTarget.bucket = document.getElementById("bk-bucket").value.trim() || "vbc-vault-321";
          closeModal();
          renderMain();
          showToast(txt("Da luu cau hinh Cloud Backup!", "Saved Cloud Backup target!"), "ok");
        };
      };
    }
    document.querySelectorAll("[data-restore-bk]").forEach((btn) => {
      btn.onclick = async () => {
        const bk = state.backups.find((b) => b.id === btn.dataset.restoreBk);
        if (!bk) return;
        await appendAuditEvent("vbcadmin", "BACKUP_RESTORE", bk.label);
        showToast(`${txt("Da khoi phuc", "Restored")}: ${bk.label}`, "ok");
      };
    });

    // Cron Jobs
    document.querySelectorAll("[data-cron-tog]").forEach((chk) => {
      chk.onchange = () => {
        const job = state.cronJobs.find((j) => j.id === chk.dataset.cronTog);
        if (job) job.enabled = chk.checked;
      };
    });
    document.querySelectorAll("[data-cron-run]").forEach((btn) => {
      btn.onclick = async () => {
        const job = state.cronJobs.find((j) => j.id === btn.dataset.cronRun);
        if (!job) return;
        job.lastRun = `OK (${new Date().toISOString().slice(11, 16)} UTC)`;
        await appendAuditEvent("vbcadmin", "CRON_MANUAL_RUN", job.name);
        renderMain();
        showToast(`${txt("Da chay", "Executed")}: ${job.name}`, "ok");
      };
    });
    const btnNewCron = document.getElementById("btn-new-cron");
    if (btnNewCron) {
      btnNewCron.onclick = () => {
        const name = prompt(txt("Ten Cron Job:", "Cron Job Name:"), "Cache Warmup");
        if (!name) return;
        state.cronJobs.push({
          id: `cr-${Date.now()}`,
          name: name.trim(),
          schedule: "0 * * * *",
          cmd: "/usr/local/bin/vbc-warmup",
          enabled: true,
          lastRun: "Pending"
        });
        renderMain();
      };
    }

    // Multi-VPS Hub & Alerts
    const btnHubAdd = document.getElementById("btn-hub-add-node");
    if (btnHubAdd) btnHubAdd.onclick = openConnectNodeModal;
    document.querySelectorAll("[data-switch-node]").forEach((btn) => {
      btn.onclick = () => {
        state.activeNodeId = btn.dataset.switchNode;
        renderAll();
        showToast(txt("Da chuyen Node VPS!", "Switched active VPS node!"), "ok");
      };
    });
    document.querySelectorAll("[data-alert-ch]").forEach((chk) => {
      chk.onchange = () => {
        state.alerts[chk.dataset.alertCh] = chk.checked;
      };
    });
    const btnTestAlert = document.getElementById("btn-send-test-alert");
    if (btnTestAlert) {
      btnTestAlert.onclick = async () => {
        await appendAuditEvent("vbcadmin", "ALERT_TEST_SENT", "Telegram / Zalo ZNS");
        showToast(txt("Da gui canh bao thu nghiem toi cac kenh dang bat!", "Test alert dispatched to enabled channels!"), "ok");
      };
    }

    // Audit & Logs
    const btnVerifyAudit = document.getElementById("btn-verify-audit");
    if (btnVerifyAudit) btnVerifyAudit.onclick = verifyAuditChain;
    document.querySelectorAll("[data-log-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.logsTab = btn.dataset.logTab;
        renderMain();
      };
    });
  }

  // =========================================================================
  // 13. VBC AI SYSADMIN COPILOT DRAWER (0-API BUILT-IN + GEMINI + OPENAI)
  // =========================================================================
  function renderAiQuickPrompts() {
    const prompts = state.lang === "vi"
      ? [
          { label: "Tao Nginx WAF Config", q: "Tao cau hinh Nginx Reverse Proxy + L7 WAF cho Node.js port 3001" },
          { label: "Xu ly CPU/RAM cao", q: "Huong dan kiem tra va xu ly khi CPU hoac RAM VPS tang cao" },
          { label: "Bat Cloudflare mTLS", q: "Cach khoa IP goc VPS chi cho phep Cloudflare qua mTLS" }
        ]
      : [
          { label: "Nginx + WAF Config", q: "Generate Nginx Reverse Proxy + L7 WAF config for Node.js port 3001" },
          { label: "High CPU/RAM Triage", q: "How to diagnose and fix high CPU or RAM usage on Ubuntu VPS" },
          { label: "Cloudflare mTLS Lock", q: "How to lock origin VPS ports 80/443 to Cloudflare only with mTLS" }
        ];

    const wrap = document.getElementById("ai-quick-prompts");
    wrap.innerHTML = prompts
      .map((p) => `<button type="button" class="chip-btn" data-ai-q="${esc(p.q)}">${esc(p.label)}</button>`)
      .join("");
    wrap.querySelectorAll("[data-ai-q]").forEach((btn) => {
      btn.onclick = () => submitAiQuery(btn.dataset.aiQ);
    });
  }

  function renderAiMessages() {
    const box = document.getElementById("ai-messages");
    if (state.aiMessages.length === 0) {
      state.aiMessages.push({
        role: "bot",
        text: txt(
          "Xin chao! Toi la VBC AI SysAdmin Copilot. Ban co the hoi ve Nginx, WAF 8 lop, SSL mTLS, Docker hoac nhap API Key Gemini/OpenAI o tren.",
          "Hello! I am VBC AI SysAdmin Copilot. Ask me about Nginx, 8-Layer WAF, SSL mTLS, Docker, or connect your Gemini/OpenAI API key above."
        )
      });
    }
    box.innerHTML = state.aiMessages
      .map((m) => `<div class="ai-msg ${m.role === "user" ? "ai-msg-user" : "ai-msg-bot"}">${esc(m.text)}</div>`)
      .join("");
    box.scrollTop = box.scrollHeight;
  }

  function builtinAiAnswer(prompt) {
    const p = prompt.toLowerCase();
    if (p.includes("nginx") || p.includes("proxy") || p.includes("waf")) {
      return [
        txt("Cau hinh Nginx Reverse Proxy + L7 Rate-Limit de xuat:", "Recommended Nginx Reverse Proxy + L7 Rate-Limit config:"),
        "limit_req_zone $binary_remote_addr zone=vbc_cc:10m rate=20r/s;",
        "server {",
        "  listen 443 ssl http2;",
        "  server_name example.vn;",
        "  limit_req zone=vbc_cc burst=40 nodelay;",
        "  location / { proxy_pass http://127.0.0.1:3001; }",
        "}",
        txt("Chay `nginx -t && systemctl reload nginx` de ap dung.", "Run `nginx -t && systemctl reload nginx` to apply.")
      ].join("\n");
    }
    if (p.includes("cpu") || p.includes("ram") || p.includes("memory")) {
      return [
        txt("Quy trinh kiem tra nhanh CPU/RAM cao:", "Quick high CPU/RAM triage commands:"),
        "1. ps aux --sort=-%cpu | head -n 10",
        "2. free -m && vmstat 1 5",
        "3. ss -s (kiem tra ket noi mang / SYN flood)",
        "4. docker stats --no-stream"
      ].join("\n");
    }
    if (p.includes("cloudflare") || p.includes("mtls") || p.includes("origin")) {
      return [
        txt("Khoa IP goc Cloudflare (Lop 2):", "Cloudflare Origin IP Lock (Layer 2):"),
        "1. Bat Authenticated Origin Pulls tren Cloudflare Dashboard.",
        "2. Them `ssl_verify_client on;` trong Nginx voi origin-pull-ca.pem.",
        "3. Chi cho phep dai IP Cloudflare truy cap cong 80/443 trong UFW."
      ].join("\n");
    }
    return txt(
      `[0-API Copilot] Goi y cho "${prompt}":\n- Kiem tra trang thai: vbc info\n- Kiem tra cong: ss -tulnp\n- Kiem tra nhat ky: journalctl -u nginx -n 50`,
      `[0-API Copilot] Suggested steps for "${prompt}":\n- Check panel status: vbc info\n- Inspect sockets: ss -tulnp\n- Tail logs: journalctl -u nginx -n 50`
    );
  }

  async function submitAiQuery(text) {
    const q = text.trim();
    if (!q) return;
    state.aiMessages.push({ role: "user", text: q });
    renderAiMessages();

    const provider = state.aiProvider;
    const apiKey = (document.getElementById("ai-api-key").value || "").trim();

    if (provider === "builtin" || !apiKey) {
      const reply = provider !== "builtin" && !apiKey
        ? txt("Chua nhap API Key. Dang dung 0-API Built-in Engine:\n\n", "No API Key provided. Using 0-API Built-in Engine:\n\n") + builtinAiAnswer(q)
        : builtinAiAnswer(q);
      state.aiMessages.push({ role: "bot", text: reply });
      renderAiMessages();
      return;
    }

    try {
      let replyText = "";
      if (provider === "gemini") {
        const model = (document.getElementById("ai-model-name").value || "gemini-2.0-flash").trim();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: `You are VBC Panel Linux SysAdmin Copilot. Concise answer:\n${q}` }] }] })
        });
        const data = await res.json();
        replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(data);
      } else {
        const endpoint = (document.getElementById("ai-endpoint-url").value || "https://api.openai.com/v1/chat/completions").trim();
        const model = (document.getElementById("ai-model-name").value || "gpt-4o-mini").trim();
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: "You are VBC Panel Linux SysAdmin Copilot." },
              { role: "user", content: q }
            ]
          })
        });
        const data = await res.json();
        replyText = data?.choices?.[0]?.message?.content || JSON.stringify(data);
      }
      state.aiMessages.push({ role: "bot", text: replyText });
    } catch (err) {
      state.aiMessages.push({ role: "bot", text: `AI Request Error: ${err.message}` });
    }
    renderAiMessages();
  }

  // =========================================================================
  // 14. GLOBAL EVENT WIRING & LIVE TELEMETRY TICK
  // =========================================================================
  function renderAll() {
    renderSidebar();
    syncChrome();
    renderMain();
    renderAiQuickPrompts();
    renderAiMessages();
  }

  function wireGlobalEvents() {
    document.getElementById("btn-copy-installer").onclick = () => {
      copyText(document.getElementById("installer-cmd").textContent);
    };
    document.getElementById("btn-open-connect-top").onclick = openConnectNodeModal;
    document.getElementById("btn-connect-node").onclick = openConnectNodeModal;

    document.getElementById("topbar-node-select").onchange = (e) => {
      state.activeNodeId = e.target.value;
      renderAll();
    };

    document.getElementById("btn-lang-toggle").onclick = () => {
      state.lang = state.lang === "vi" ? "en" : "vi";
      renderAll();
    };

    document.getElementById("btn-theme-toggle").onclick = () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      syncChrome();
    };

    document.getElementById("btn-auth-action").onclick = openLoginModal;
    document.getElementById("btn-modal-close").onclick = closeModal;

    document.getElementById("btn-open-sidebar").onclick = () => {
      document.getElementById("sidebar").classList.add("open");
    };
    document.getElementById("btn-close-sidebar").onclick = () => {
      document.getElementById("sidebar").classList.remove("open");
    };

    const drawer = document.getElementById("ai-drawer");
    document.getElementById("btn-ai-toggle").onclick = () => {
      drawer.classList.toggle("collapsed");
    };
    document.getElementById("btn-ai-close").onclick = () => {
      drawer.classList.add("collapsed");
    };

    document.getElementById("ai-provider-select").onchange = (e) => {
      state.aiProvider = e.target.value;
      const ext = document.getElementById("ai-external-fields");
      const ep = document.getElementById("ai-endpoint-url");
      const mdl = document.getElementById("ai-model-name");
      const badge = document.getElementById("ai-provider-badge");
      if (state.aiProvider === "builtin") {
        ext.classList.add("hidden");
        badge.textContent = "0-API Built-in Engine";
      } else {
        ext.classList.remove("hidden");
        if (state.aiProvider === "gemini") {
          ep.classList.add("hidden");
          mdl.value = "gemini-2.0-flash";
          badge.textContent = "Google Gemini API";
        } else {
          ep.classList.remove("hidden");
          mdl.value = "gpt-4o-mini";
          badge.textContent = "OpenAI-Compatible API";
        }
      }
    };

    document.getElementById("btn-ai-clear").onclick = () => {
      state.aiMessages = [];
      renderAiMessages();
    };

    document.getElementById("ai-form").onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("ai-input");
      const val = inp.value;
      inp.value = "";
      submitAiQuery(val);
    };
  }

  function startDemoTelemetryTick() {
    setInterval(() => {
      if (state.mode !== "demo") return;
      const deltaCpu = Math.floor(Math.random() * 5) - 2;
      state.metrics.cpu = Math.min(82, Math.max(12, state.metrics.cpu + deltaCpu));
      state.metrics.netInMbps = +(15 + Math.random() * 8).toFixed(1);
      state.metrics.netOutMbps = +(38 + Math.random() * 11).toFixed(1);
      if (state.activeModule === "dashboard") {
        renderMain();
      }
    }, 3500);
  }

  // =========================================================================
  // 15. BOOTSTRAP
  // =========================================================================
  async function init() {
    await initDemoAuditChain();
    await detectMode();
    wireGlobalEvents();
    renderAll();
    startDemoTelemetryTick();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
