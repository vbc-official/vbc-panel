/* VBC Panel - Zero-Dependency ES2022+ Control Panel Engine */
"use strict";

(() => {
  // =========================================================================
  // 1. I18N DICTIONARY (VI default / EN)
  // =========================================================================
  const I18N = {
    vi: {
      "demo.bannerLabel": "Chế độ Demo Tương tác Trực tiếp",
      "demo.installPrompt": "Cài đặt trên VPS Ubuntu/Debian:",
      "common.copy": "Sao chép",
      "common.copied": "Đã sao chép",
      "common.save": "Lưu thay đổi",
      "common.cancel": "Hủy",
      "common.close": "Đóng",
      "common.create": "Tạo mới",
      "common.delete": "Xóa",
      "common.edit": "Sửa",
      "common.run": "Chạy ngay",
      "common.restore": "Khôi phục",
      "common.confirm": "Xác nhận",
      "common.status": "Trạng thái",
      "common.actions": "Thao tác",
      "demo.previewOutput": "Xem mẫu kết quả cài đặt",
      "nav.collapse": "Thu gọn",
      "topbar.aiCopilot": "Trợ lý AI",
      "topbar.login2fa": "Đăng nhập 2FA",
      "ai.title": "Trợ lý Quản trị VBC AI",
      "ai.provider": "Động cơ AI",
      "ai.clear": "Xóa lịch sử",
      "ai.send": "Gửi",
      "mod.dashboard": "Tổng quan",
      "mod.websites": "Website",
      "mod.turbo": "Tăng tốc",
      "mod.enterprise": "Doanh nghiệp",
      "mod.wp": "WP Toolkit",
      "mod.ftp": "FTP",
      "mod.databases": "Cơ sở dữ liệu",
      "mod.docker": "Docker",
      "mod.monitor": "Giám sát",
      "mod.security": "Bảo mật",
      "mod.waf": "WAF",
      "mod.mail": "Mail Server",
      "mod.files": "Tệp tin",
      "mod.audit": "Nhật ký",
      "mod.domains": "Tên miền",
      "mod.ssl": "SSL",
      "mod.terminal": "Terminal",
      "mod.ai": "Trợ lý AI",
      "mod.cron": "Tác vụ Cron",
      "mod.backups": "Sao lưu",
      "mod.appstore": "Kho ứng dụng",
      "mod.settings": "Cài đặt"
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
      "demo.previewOutput": "Preview Install Output",
      "nav.collapse": "Collapse",
      "topbar.aiCopilot": "AI Copilot",
      "topbar.login2fa": "2FA Login",
      "ai.title": "VBC AI SysAdmin Copilot",
      "ai.provider": "AI Engine",
      "ai.clear": "Clear",
      "ai.send": "Send",
      "mod.dashboard": "Home",
      "mod.websites": "Website",
      "mod.turbo": "Turbo Ops",
      "mod.enterprise": "Enterprise",
      "mod.wp": "WP Toolkit",
      "mod.ftp": "FTP",
      "mod.databases": "Databases",
      "mod.docker": "Docker",
      "mod.monitor": "Monitor",
      "mod.security": "Security",
      "mod.waf": "WAF",
      "mod.mail": "Mail Server",
      "mod.files": "Files",
      "mod.audit": "Logs",
      "mod.domains": "Domains",
      "mod.ssl": "SSL",
      "mod.terminal": "Terminal",
      "mod.ai": "AI",
      "mod.cron": "Cron",
      "mod.backups": "Backups",
      "mod.appstore": "App Store",
      "mod.settings": "Settings"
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
    theme: "light",
    activeModule: "dashboard",
    sidebarFilter: "",
    sidebarRail: (typeof localStorage !== "undefined" && localStorage.getItem("vbc_sidebar_rail") === "1") || false,
    memoText: (typeof localStorage !== "undefined" && localStorage.getItem("vbc_panel_memo")) || "Ghi chú nhanh: Kiểm tra gia hạn SSL api.example.vn trước ngày 05/01.",
    authenticated: false,
    csrfToken: "",
    serverIp: "198.51.100.10",
    aiOpen: false,
    aiProvider: "builtin",
    aiMessages: [],
    deadman: {
      active: false,
      secondsLeft: 60,
      pendingRule: "",
      timerId: null
    },
    metrics: {
      loadPct: 13,
      loadAvg: 0.44,
      cpu: 24,
      ram: 41,
      ramUsedGb: 3.3,
      ramTotalGb: 8.0,
      disk: 36,
      diskUsedGb: 58,
      diskTotalGb: 160,
      netInMbps: 18.4,
      netOutMbps: 42.7,
      netHistory: [18, 22, 19, 26, 24, 31, 28, 35, 30, 38, 34, 42],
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
    websiteTab: "all",
    websiteSearch: "",
    websiteSelected: [],
    websitePage: 1,
    websites: [
      {
        id: "site-1",
        domain: "example.vn",
        type: "proxy",
        runtime: "Proxy",
        proxyTarget: "http://127.0.0.1:3080",
        user: "vbc_example",
        root: "/www/wwwroot/example.vn",
        requests: 371438,
        sparkline: [12, 18, 15, 22, 28, 25, 34, 30, 38, 42],
        note: "Frontend Reverse Proxy",
        ssl: true,
        sslExpiry: "45d",
        sslDays: 45,
        forceHttps: true,
        hsts: true,
        mtls: true,
        frozen: true,
        domains: ["example.vn", "www.example.vn"],
        rewritePreset: "proxy",
        nginxConf: "server {\n  listen 443 ssl http2;\n  server_name example.vn www.example.vn;\n  location / {\n    proxy_pass http://127.0.0.1:3080;\n    proxy_set_header Host $host;\n  }\n}",
        redirects: [],
        hotlink: false,
        limits: { rate: 60, conn: 40 },
        basicAuth: false,
        denyIps: "",
        repo: "https://github.com/vbc-official/example-vn.git",
        branch: "main",
        env: "NODE_ENV=production\nPORT=3080\nHOST=127.0.0.1"
      },
      {
        id: "site-2",
        domain: "app.example.vn",
        type: "php",
        runtime: "PHP 8.3",
        proxyTarget: "",
        user: "vbc_app",
        root: "/www/wwwroot/app.example.vn",
        requests: 842190,
        sparkline: [24, 29, 31, 27, 36, 44, 41, 49, 53, 58],
        note: "Portal Laravel / PHP 8.3",
        ssl: true,
        sslExpiry: "64d",
        sslDays: 64,
        forceHttps: true,
        hsts: true,
        mtls: false,
        frozen: false,
        domains: ["app.example.vn"],
        rewritePreset: "laravel",
        nginxConf: "server {\n  listen 443 ssl http2;\n  server_name app.example.vn;\n  root /www/wwwroot/app.example.vn/public;\n  index index.php index.html;\n}",
        redirects: [],
        hotlink: true,
        limits: { rate: 100, conn: 60 },
        basicAuth: false,
        denyIps: "",
        repo: "https://github.com/vbc-official/app-portal.git",
        branch: "main",
        env: "APP_ENV=production\nDB_HOST=127.0.0.1\nREDIS_HOST=127.0.0.1"
      },
      {
        id: "site-3",
        domain: "api.example.vn",
        type: "nodejs",
        runtime: "Node.js 22",
        proxyTarget: "http://127.0.0.1:3000",
        user: "vbc_api",
        root: "/www/wwwroot/api.example.vn",
        requests: 1995186,
        sparkline: [45, 52, 48, 61, 59, 68, 74, 71, 82, 89],
        note: "REST & WebSocket API",
        ssl: true,
        sslExpiry: "34d",
        sslDays: 34,
        forceHttps: true,
        hsts: false,
        mtls: true,
        frozen: false,
        domains: ["api.example.vn"],
        rewritePreset: "proxy",
        nginxConf: "server {\n  listen 443 ssl http2;\n  server_name api.example.vn;\n  location / {\n    proxy_pass http://127.0.0.1:3000;\n  }\n}",
        redirects: [],
        hotlink: false,
        limits: { rate: 120, conn: 80 },
        basicAuth: false,
        denyIps: "",
        repo: "https://github.com/vbc-official/api-gateway.git",
        branch: "release",
        env: "PORT=3000\nRATE_LIMIT=120"
      },
      {
        id: "site-4",
        domain: "go-worker.example.vn",
        type: "go",
        runtime: "Go 1.23",
        proxyTarget: "http://127.0.0.1:8090",
        user: "vbc_goworker",
        root: "/www/wwwroot/go-worker.example.vn",
        requests: 128400,
        sparkline: [8, 11, 14, 12, 16, 19, 17, 21, 24, 22],
        note: "Go Telemetry Worker",
        ssl: true,
        sslExpiry: "80d",
        sslDays: 80,
        forceHttps: true,
        hsts: true,
        mtls: false,
        frozen: false,
        domains: ["go-worker.example.vn"],
        rewritePreset: "proxy",
        nginxConf: "server {\n  listen 443 ssl http2;\n  server_name go-worker.example.vn;\n  location / {\n    proxy_pass http://127.0.0.1:8090;\n  }\n}",
        redirects: [],
        hotlink: false,
        limits: { rate: 80, conn: 50 },
        basicAuth: false,
        denyIps: "",
        repo: "https://github.com/vbc-official/go-worker.git",
        branch: "main",
        env: "GO_ENV=production\nLISTEN_ADDR=127.0.0.1:8090"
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
      sideOpen: true,
      sideTab: "commands",
      fullscreen: false,
      activeSession: "sess-1",
      sessions: [
        { id: "sess-1", labelVi: "Máy chủ cục bộ (198.51.100.10)", labelEn: "Localhost (198.51.100.10)", host: "198.51.100.10", user: "vbcadmin" }
      ],
      sshHosts: [
        { id: "ssh-1", name: "VPS-HN-01 (Local)", host: "198.51.100.10", port: 22, user: "vbcadmin" },
        { id: "ssh-2", name: "VPS-HCM-02 (Backup)", host: "203.0.113.45", port: 2222, user: "deploy" }
      ],
      lines: [
        { cls: "term-line-ok", text: "VBC Zero-Trust Web Terminal v1.3.0 - Connected to VPS-HN-01 (198.51.100.10)" },
        { cls: "term-line-warn", text: "Command Safety Guard: ACTIVE (destructive patterns blocked)" },
        { cls: "term-line-cmd", text: "Type a Linux command or use the Commands / AI helper on the right." }
      ]
    },
    containers: [
      { id: "c-1", name: "vbc-nginx-waf", image: "nginx:1.27-alpine", status: "running", cpu: "2.1%", ram: "112M / 512M", ports: "80, 443" },
      { id: "c-2", name: "vbc-redis-cache", image: "redis:7.4-alpine", status: "running", cpu: "0.4%", ram: "64M / 256M", ports: "127.0.0.1:6379" },
      { id: "c-3", name: "vbc-uptime-kuma", image: "louislam/uptime-kuma:1", status: "running", cpu: "1.3%", ram: "145M / 512M", ports: "127.0.0.1:3005" },
      { id: "c-4", name: "vbc-n8n-worker", image: "n8nio/n8n:latest", status: "stopped", cpu: "0.0%", ram: "0M / 1024M", ports: "127.0.0.1:5678" }
    ],
    appStoreCategory: "all",
    appStoreSearch: "",
    appStore: [
      { id: "app-nginx", name: "Nginx", cat: "web", catLabelVi: "Máy chủ Web", catLabelEn: "Web Server", ver: "1.27.3", installed: true, descVi: "Reverse proxy & L7 WAF tốc độ cao", descEn: "High-performance reverse proxy & L7 WAF" },
      { id: "app-ols", name: "OpenLiteSpeed", cat: "web", catLabelVi: "Máy chủ Web", catLabelEn: "Web Server", ver: "1.8.2", installed: false, descVi: "Web server HTTP/3 QUIC tối ưu WordPress", descEn: "HTTP/3 QUIC web server for WordPress" },
      { id: "app-node", name: "Node.js 26", cat: "lang", catLabelVi: "Ngôn ngữ", catLabelEn: "Runtime", ver: "26.0.0", installed: true, descVi: "JavaScript runtime LTS cho API & SSR", descEn: "LTS JavaScript runtime for API & SSR" },
      { id: "app-php83", name: "PHP 8.3", cat: "lang", catLabelVi: "Ngôn ngữ", catLabelEn: "Runtime", ver: "8.3.14", installed: true, descVi: "PHP-FPM 8.3 + OPcache JIT", descEn: "PHP-FPM 8.3 + OPcache JIT" },
      { id: "app-php82", name: "PHP 8.2", cat: "lang", catLabelVi: "Ngôn ngữ", catLabelEn: "Runtime", ver: "8.2.26", installed: false, descVi: "PHP-FPM 8.2 tương thích Laravel/WP", descEn: "PHP-FPM 8.2 for Laravel/WP" },
      { id: "app-php74", name: "PHP 7.4", cat: "lang", catLabelVi: "Ngôn ngữ", catLabelEn: "Runtime", ver: "7.4.33", installed: false, descVi: "PHP 7.4 cho ứng dụng legacy", descEn: "Legacy PHP 7.4 runtime" },
      { id: "app-mariadb", name: "MariaDB 11.4", cat: "db", catLabelVi: "Cơ sở dữ liệu", catLabelEn: "Database", ver: "11.4.4", installed: true, descVi: "CSDL quan hệ hiệu năng cao (127.0.0.1)", descEn: "High-speed relational DB (127.0.0.1)" },
      { id: "app-pg16", name: "PostgreSQL 16", cat: "db", catLabelVi: "Cơ sở dữ liệu", catLabelEn: "Database", ver: "16.6", installed: true, descVi: "CSDL chuẩn doanh nghiệp & JSONB", descEn: "Enterprise SQL & JSONB database" },
      { id: "app-redis", name: "Redis 7.4", cat: "db", catLabelVi: "Cơ sở dữ liệu", catLabelEn: "Database", ver: "7.4.1", installed: true, descVi: "In-memory cache & session store", descEn: "In-memory cache & session store" },
      { id: "app-memcached", name: "Memcached", cat: "db", catLabelVi: "Cơ sở dữ liệu", catLabelEn: "Database", ver: "1.6.32", installed: false, descVi: "Bộ nhớ đệm đối tượng phân tán", descEn: "Distributed object memory cache" },
      { id: "app-docker", name: "Docker 27", cat: "tools", catLabelVi: "Công cụ", catLabelEn: "Tools", ver: "27.3.1", installed: true, descVi: "Container engine & Compose v2", descEn: "Container engine & Compose v2" },
      { id: "app-pureftpd", name: "Pure-FTPd", cat: "tools", catLabelVi: "Công cụ", catLabelEn: "Tools", ver: "1.0.51", installed: true, descVi: "Máy chủ FTP nhẹ hỗ trợ chroot & TLS", descEn: "Lightweight FTP server with chroot & TLS" },
      { id: "app-postfix", name: "Postfix Mail", cat: "secmail", catLabelVi: "Bảo mật & Mail", catLabelEn: "Security & Mail", ver: "3.9.0", installed: true, descVi: "MTA gửi nhận mail chuẩn SPF/DKIM", descEn: "MTA mail server with SPF/DKIM" },
      { id: "app-pm2", name: "PM2", cat: "tools", catLabelVi: "Công cụ", catLabelEn: "Tools", ver: "5.4.3", installed: true, descVi: "Trình quản lý tiến trình Node.js", descEn: "Node.js production process manager" },
      { id: "app-f2b", name: "Fail2Ban", cat: "secmail", catLabelVi: "Bảo mật & Mail", catLabelEn: "Security & Mail", ver: "1.1.0", installed: true, descVi: "Tự động chặn IP brute-force SSH/HTTP", descEn: "Auto-ban brute-force SSH/HTTP IPs" },
      { id: "app-n8n", name: "n8n", cat: "tools", catLabelVi: "Công cụ", catLabelEn: "Tools", ver: "1.70.1", installed: true, descVi: "Tự động hóa workflow no-code", descEn: "Self-hosted workflow automation" },
      { id: "app-wp", name: "WordPress", cat: "tools", catLabelVi: "Công cụ", catLabelEn: "Tools", ver: "6.7.1", installed: false, descVi: "CMS phổ biến tích hợp WP Toolkit", descEn: "Popular CMS integrated with WP Toolkit" },
      { id: "app-kuma", name: "Uptime Kuma", cat: "secmail", catLabelVi: "Bảo mật & Mail", catLabelEn: "Security & Mail", ver: "1.23.15", installed: true, descVi: "Giám sát uptime & cảnh báo tức thì", descEn: "Self-hosted uptime monitoring & alerts" }
    ],
    security: {
      layers: [
        { id: 1, nameVi: "Lớp 1: Tường lửa UFW + Dead-Man Switch", nameEn: "Layer 1: UFW Firewall + Dead-Man Switch", active: true },
        { id: 2, nameVi: "Lớp 2: Khóa IP Gốc Cloudflare (mTLS)", nameEn: "Layer 2: Cloudflare Origin IP Lock (mTLS)", active: true },
        { id: 3, nameVi: "Lớp 3: Nginx L7 Anti-CC / SQLi / XSS WAF", nameEn: "Layer 3: Nginx L7 Anti-CC / SQLi / XSS WAF", active: true },
        { id: 4, nameVi: "Lớp 4: Cô lập User Linux & Quyền 750/640", nameEn: "Layer 4: Linux User Isolation & 750/640 Perms", active: true },
        { id: 5, nameVi: "Lớp 5: Tamper-Proof Code Freeze (chattr +i)", nameEn: "Layer 5: Tamper-Proof Code Freeze (chattr +i)", active: true },
        { id: 6, nameVi: "Lớp 6: Giám sát Webshell SHA-256 FIM", nameEn: "Layer 6: Webshell SHA-256 FIM Monitor", active: true },
        { id: 7, nameVi: "Lớp 7: Fail2Ban + SSH Key-Only + TOTP 2FA", nameEn: "Layer 7: Fail2Ban + SSH Key-Only + TOTP 2FA", active: true },
        { id: 8, nameVi: "Lớp 8: Nhật ký Audit Chuỗi Băm SHA-256", nameEn: "Layer 8: SHA-256 Hash-Chained Audit Trail", active: true }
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
        "2026-12-18 17:10:05 [SHIELD] Zero-Trust security score evaluated: 98/100"
      ]
    },
    auditChain: [],
    auditVerification: null,
    wpSites: [
      {
        id: "wp-1",
        domain: "app.example.vn",
        version: "6.7.1",
        php: "PHP 8.3",
        adminUser: "wp_admin",
        xmlrpcBlocked: true,
        loginProtected: true,
        editLocked: true,
        redisCache: true,
        autoUpdate: true,
        plugins: [
          { name: "Redis Object Cache", ver: "2.5.4", active: true, updateAvail: false },
          { name: "Wordfence Lite", ver: "8.0.1", active: true, updateAvail: false },
          { name: "Yoast SEO", ver: "23.9", active: true, updateAvail: true }
        ]
      }
    ],
    ftp: {
      port: 21,
      accounts: [
        { id: "ftp-1", user: "ftp_example", root: "/var/www/example.vn", quotaMb: 2048, usedMb: 412, status: "active" },
        { id: "ftp-2", user: "ftp_app", root: "/var/www/app.example.vn", quotaMb: 4096, usedMb: 1280, status: "active" }
      ]
    },
    monitor: {
      range: "24h",
      retentionDays: 30,
      saveHistory: true,
      cpuHistory: [18, 22, 26, 21, 30, 25, 23, 28, 24, 20, 22, 24],
      ramHistory: [38, 39, 40, 41, 42, 41, 40, 41, 42, 41, 40, 41],
      diskIoHistory: [12, 18, 14, 24, 19, 15, 22, 28, 17, 14, 16, 15],
      processes: [
        { pid: 1142, name: "nginx: worker", user: "www-data", cpu: "1.8%", ram: "112 MB" },
        { pid: 1480, name: "mariadbd", user: "mysql", cpu: "2.4%", ram: "420 MB" },
        { pid: 1622, name: "php-fpm8.3", user: "vbc_app", cpu: "1.2%", ram: "268 MB" },
        { pid: 1890, name: "node server.js", user: "vbc_example", cpu: "0.9%", ram: "145 MB" },
        { pid: 2104, name: "redis-server", user: "redis", cpu: "0.4%", ram: "64 MB" },
        { pid: 2310, name: "vbc-agent", user: "root", cpu: "0.3%", ram: "32 MB" }
      ]
    },
    waf: {
      totalReqs: 482910,
      blockedReqs: 3428,
      ccBlocked: 2190,
      sqliXssBlocked: 1238,
      rules: [
        { id: "cc", nameVi: "Chống CC Flood & Rate Limit (60 req/s)", nameEn: "Anti-CC Flood & Rate Limit (60 req/s)", enabled: true },
        { id: "sqli", nameVi: "Chặn SQL Injection (OWASP CRS)", nameEn: "Block SQL Injection (OWASP CRS)", enabled: true },
        { id: "xss", nameVi: "Chặn XSS & Header Injection", nameEn: "Block XSS & Header Injection", enabled: true },
        { id: "scanner", nameVi: "Chặn Bot Scanner & Path Traversal", nameEn: "Block Scanner Bots & Path Traversal", enabled: true }
      ],
      ipBlacklist: ["203.0.113.99", "192.0.2.201"],
      ipWhitelist: ["198.51.100.10", "198.51.100.5"],
      logs: [
        { ts: "17:13:19", ip: "203.0.113.99", domain: "example.vn", rule: "SQLI_OWASP_942", uri: "/?id=1'OR'1'='1", action: "403 BLOCKED" },
        { ts: "17:14:02", ip: "192.0.2.201", domain: "api.example.vn", rule: "CC_RATE_LIMIT", uri: "/v1/auth/login", action: "429 LIMITED" },
        { ts: "17:16:45", ip: "203.0.113.77", domain: "app.example.vn", rule: "XSS_SCRIPT_TAG", uri: "/search?q=<script>", action: "403 BLOCKED" }
      ]
    },
    mail: {
      services: { postfix: true, dovecot: true, rspamd: true },
      mailboxes: [
        { id: "mb-1", email: "admin@example.vn", quotaMb: 2048, usedMb: 340, status: "active" },
        { id: "mb-2", email: "support@example.vn", quotaMb: 2048, usedMb: 890, status: "active" },
        { id: "mb-3", email: "noreply@example.vn", quotaMb: 512, usedMb: 42, status: "active" }
      ],
      dnsRecords: {
        mx: "10 mail.example.vn",
        spf: "v=spf1 mx ip4:198.51.100.10 -all",
        dkim: "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...",
        dmarc: "v=DMARC1; p=quarantine; rua=mailto:admin@example.vn"
      }
    },
    recycleBin: [
      { id: "rb-1", name: "old-backup.sql", origPath: "/var/www/example.vn", size: "12.4 MB", deletedAt: "2026-12-18 09:15 UTC" }
    ],
    domains: {
      selectedDomain: "example.vn",
      recordsByDomain: {
        "example.vn": [
          { id: "dns-1", type: "A", name: "@", value: "198.51.100.10", ttl: 300, proxied: true },
          { id: "dns-2", type: "AAAA", name: "@", value: "2001:db8::10", ttl: 300, proxied: true },
          { id: "dns-3", type: "CNAME", name: "www", value: "example.vn", ttl: 300, proxied: true },
          { id: "dns-4", type: "MX", name: "@", value: "10 mail.example.vn", ttl: 3600, proxied: false },
          { id: "dns-5", type: "TXT", name: "@", value: "v=spf1 mx ip4:198.51.100.10 -all", ttl: 3600, proxied: false }
        ],
        "app.example.vn": [
          { id: "dns-6", type: "A", name: "@", value: "198.51.100.10", ttl: 300, proxied: true },
          { id: "dns-7", type: "CNAME", name: "cdn", value: "app.example.vn", ttl: 600, proxied: true }
        ]
      }
    },
    panelSettings: {
      alias: "VBC Panel - VPS-HN-01",
      port: 8443,
      entrance: "/vbc-9f4a2c",
      ipWhitelist: "198.51.100.0/24, 203.0.113.20",
      sessionTimeoutMin: 30,
      totpEnabled: true,
      apiKeyEnabled: false,
      apiKey: "vbc_live_99a1b2c3d4e5f60718293a4b5c6d7e8f"
    }
  };

  // =========================================================================
  // 3. WEB CRYPTO HELPERS (CSPRNG + REAL SHA-256 HASH CHAIN)
  // =========================================================================
  function sha256PureJs(str) {
    const bytes = new TextEncoder().encode(str);
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLen);
    padded.set(bytes);
    padded[bytes.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
    view.setUint32(paddedLen - 4, bitLen >>> 0, false);

    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let i = 0; i < paddedLen; i += 64) {
      for (let t = 0; t < 16; t++) {
        w[t] = view.getUint32(i + t * 4, false);
      }
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0;
        d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  async function sha256Hex(str) {
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return sha256PureJs(str);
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
    showToast(txt("Chuỗi băm SHA-256 hợp lệ 100%!", "SHA-256 Hash Chain verified 100% valid!"), "ok");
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
        state.serverIp = (typeof location !== "undefined" && location.hostname) ? location.hostname : "198.51.100.10";
        try {
          const sysRes = await fetch("/api/v1/system", { credentials: "same-origin" });
          if (sysRes.ok) {
            const sysData = await sysRes.json().catch(() => ({}));
            if (sysData && sysData.server_ip) {
              state.serverIp = sysData.server_ip;
            }
          }
        } catch (_) {
          // Fallback to location.hostname
        }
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
    const card = document.getElementById("modal-card") || root.querySelector(".modal-card");
    if (card) card.classList.remove("modal-xl");
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-footer").innerHTML = footerHtml || "";
    root.classList.remove("hidden");
  }

  function openModalXl(titleOrOpts, bodyHtml, footerHtml) {
    const opts = typeof titleOrOpts === "object" && titleOrOpts !== null
      ? titleOrOpts
      : { title: titleOrOpts, bodyHtml, footerHtml };
    openModal(opts);
    const root = document.getElementById("modal-root");
    const card = document.getElementById("modal-card") || root.querySelector(".modal-card");
    if (card) card.classList.add("modal-xl");
  }

  function closeModal() {
    const root = document.getElementById("modal-root");
    const card = document.getElementById("modal-card") || root.querySelector(".modal-card");
    if (card) card.classList.remove("modal-xl");
    root.classList.add("hidden");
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
    { id: "turbo", key: "mod.turbo", icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
    { id: "enterprise", key: "mod.enterprise", icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="12.01"/><path d="M3 12h18"/>' },
    { id: "wp", key: "mod.wp", icon: '<circle cx="12" cy="12" r="9"/><path d="M7.5 9l2.5 7 2-5 2 5 2.5-7"/>' },
    { id: "ftp", key: "mod.ftp", icon: '<path d="M4 17l6-6-6-6"/><path d="M20 7l-6 6 6 6"/><line x1="10" y1="11" x2="14" y2="13"/>' },
    { id: "databases", key: "mod.databases", icon: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>' },
    { id: "docker", key: "mod.docker", icon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>' },
    { id: "monitor", key: "mod.monitor", icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>' },
    { id: "security", key: "mod.security", icon: '<path d="M12 2L3 6v6c0 5.25 3.83 10.15 9 11 5.17-.85 9-5.75 9-11V6l-9-4z"/>' },
    { id: "waf", key: "mod.waf", icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>' },
    { id: "mail", key: "mod.mail", icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>' },
    { id: "files", key: "mod.files", icon: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>' },
    { id: "audit", key: "mod.audit", icon: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/>' },
    { id: "domains", key: "mod.domains", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M3 12h18"/><circle cx="12" cy="12" r="4"/>' },
    { id: "ssl", key: "mod.ssl", icon: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>' },
    { id: "terminal", key: "mod.terminal", icon: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>' },
    { id: "ai", key: "mod.ai", icon: '<path d="M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.4l-1.9-5.8L4 10.7l6.1-1.9L12 3z"/>' },
    { id: "cron", key: "mod.cron", icon: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>' },
    { id: "backups", key: "mod.backups", icon: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' },
    { id: "appstore", key: "mod.appstore", icon: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8M13 17h8"/>' },
    { id: "settings", key: "mod.settings", icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' }
  ];

  function hideRailTooltip() {
    const tip = document.getElementById("rail-tooltip");
    if (tip) tip.classList.add("hidden");
  }

  function renderSidebar() {
    const nav = document.getElementById("sidebar-nav");
    const sidebar = document.getElementById("sidebar");
    const q = (state.sidebarFilter || "").trim().toLowerCase();
    const allowedMods = state.rbacPreview && Array.isArray(state.rbacPreview.allowedModules)
      ? state.rbacPreview.allowedModules
      : null;
    const filtered = MODULES.filter((m) => {
      if (allowedMods && !allowedMods.includes(m.id)) return false;
      if (!q) return true;
      const label = (t(m.key) || "").toLowerCase();
      return label.includes(q) || m.id.toLowerCase().includes(q);
    });

    nav.innerHTML = filtered.length
      ? filtered.map((m) => {
          const active = state.activeModule === m.id ? "active" : "";
          let badge = "";
          if (m.id === "websites") badge = `<span class="nav-badge">${state.websites.length}</span>`;
          return `
            <button type="button" class="nav-item ${active}" data-module="${m.id}" data-label="${esc(t(m.key))}">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${m.icon}</svg>
              <span>${esc(t(m.key))}</span>
              ${badge}
            </button>
          `;
        }).join("")
      : `<div style="padding:12px;font-size:12px;color:var(--text-dim)">${txt("Không tìm thấy mục nào", "No matching modules")}</div>`;

    nav.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeModule = btn.dataset.module;
        sidebar.classList.remove("open");
        hideRailTooltip();
        renderAll();
      });
      btn.addEventListener("mouseenter", () => {
        if (!sidebar.classList.contains("rail")) return;
        const tip = document.getElementById("rail-tooltip");
        if (!tip) return;
        const rect = btn.getBoundingClientRect();
        tip.textContent = btn.dataset.label || "";
        tip.style.left = `${Math.round(rect.right + 10)}px`;
        tip.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
        tip.classList.remove("hidden");
      });
      btn.addEventListener("mouseleave", hideRailTooltip);
    });
  }

  function syncChrome() {
    document.documentElement.lang = state.lang;
    document.documentElement.setAttribute("data-theme", state.theme);
    const sidebar = document.getElementById("sidebar");
    if (sidebar) {
      sidebar.classList.toggle("rail", !!state.sidebarRail);
    }
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (I18N[state.lang][key]) el.textContent = I18N[state.lang][key];
    });

    const activeMod = MODULES.find((m) => m.id === state.activeModule);
    if (activeMod) {
      document.getElementById("page-title").textContent = t(activeMod.key);
    }

    const serverIpEl = document.getElementById("sidebar-server-ip");
    if (serverIpEl) {
      serverIpEl.textContent = state.mode === "live"
        ? (state.serverIp || (typeof location !== "undefined" && location.hostname) || "198.51.100.10")
        : "198.51.100.10";
    }
    const legacyActiveNode = document.getElementById("sidebar-active-node");
    if (legacyActiveNode) legacyActiveNode.textContent = "198.51.100.10";
    const legacySelect = document.getElementById("topbar-node-select");
    if (legacySelect) legacySelect.innerHTML = "";

    const shieldEl = document.getElementById("sidebar-shield-score");
    if (shieldEl) shieldEl.textContent = `${state.metrics.shieldScore}/100`;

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
      ? txt("Đã xác thực 2FA", "2FA Verified")
      : t("topbar.login2fa", "2FA Login");

    const modePill = document.getElementById("mode-pill");
    if (modePill) {
      modePill.textContent = state.mode === "live"
        ? txt("VPS THỰC TẾ", "LIVE VPS")
        : txt("CHẾ ĐỘ DEMO", "DEMO MODE");
    }
    const aiInput = document.getElementById("ai-input");
    if (aiInput) {
      aiInput.placeholder = txt(
        "Hỏi về cấu hình Nginx, WAF, SSL, Docker hoặc dịch câu lệnh Linux...",
        "Ask about Nginx, WAF, SSL, Docker, or Linux commands..."
      );
    }
    const sidebarSearch = document.getElementById("sidebar-search");
    if (sidebarSearch) {
      sidebarSearch.placeholder = txt("Tìm kiếm (Ctrl+K)", "Search (Ctrl+K)");
    }
    const aiKey = document.getElementById("ai-api-key");
    if (aiKey) {
      aiKey.placeholder = txt(
        "API Key (chỉ lưu trong phiên làm việc)",
        "API Key (stored in session only)"
      );
    }
    const aiSel = document.getElementById("ai-provider-select");
    if (aiSel && aiSel.options.length >= 3) {
      aiSel.options[0].textContent = txt("AI Nội bộ miễn phí (Offline)", "Built-in 0-API (Offline)");
      aiSel.options[1].textContent = txt("Google Gemini (Miễn phí AI Studio)", "Google Gemini (Free AI Studio)");
      aiSel.options[2].textContent = txt("Cổng OpenAI / Ollama tương thích", "OpenAI-Compatible Endpoint");
    }
    const aiBadge = document.getElementById("ai-provider-badge");
    if (aiBadge) {
      if (state.aiProvider === "builtin") {
        aiBadge.textContent = txt("Động cơ AI Nội bộ (0-API)", "0-API Built-in Engine");
      } else if (state.aiProvider === "gemini") {
        aiBadge.textContent = "Google Gemini API";
      } else {
        aiBadge.textContent = txt("Cổng OpenAI Tương thích", "OpenAI-Compatible API");
      }
    }
    window.VBCPanelV2?.syncPanicChrome(getViewsCtx());
    window.VBCPanelV3?.syncRbacChrome(getViewsCtx());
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
  // 8. MODULE RENDERERS (20 SINGLE-VPS MODULES)
  // =========================================================================
  function getViewsCtx() {
    return {
      state,
      txt,
      t,
      esc,
      showToast,
      openModal,
      openModalXl,
      closeModal,
      copyText,
      renderMain,
      renderAll,
      syncChrome,
      appendAuditEvent,
      apiFetch,
      navigateTo: (modId) => {
        state.activeModule = modId;
        renderAll();
      },
      genStrongPassword: generateCsprngPassword,
      renderAiMessages,
      submitAiQuery
    };
  }

  function ensureCoreStyles() {
    if (document.getElementById("vbc-core-box-styles")) return;
    const style = document.createElement("style");
    style.id = "vbc-core-box-styles";
    style.textContent = `
      .vbc-panel-box {
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        padding: 16px;
        margin-bottom: 16px;
        box-shadow: var(--shadow-sm);
      }
      .vbc-panel-box-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 12px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--border);
      }
      .vbc-sql-result {
        max-height: 220px;
        overflow: auto;
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        margin-top: 10px;
      }
    `;
    document.head.appendChild(style);
  }

  function renderMain() {
    ensureCoreStyles();
    const main = document.getElementById("main-content");
    const V = window.VBCPanelViews;
    const ctx = getViewsCtx();
    switch (state.activeModule) {
      case "dashboard": main.innerHTML = viewDashboard(); break;
      case "websites": main.innerHTML = viewWebsites(); break;
      case "turbo": main.innerHTML = window.VBCPanelV2?.viewTurboOps(ctx) || viewDashboard(); break;
      case "enterprise": main.innerHTML = window.VBCPanelV3?.viewEnterprise(ctx) || viewDashboard(); break;
      case "wp": main.innerHTML = viewWpToolkit(); break;
      case "ftp": main.innerHTML = viewFtp(); break;
      case "databases": main.innerHTML = viewDatabases(); break;
      case "docker": main.innerHTML = viewDocker(); break;
      case "monitor": main.innerHTML = viewMonitor(); break;
      case "security": main.innerHTML = (V?.viewSecurityPro || V?.viewSecurity) ? (V.viewSecurityPro || V.viewSecurity)(ctx) : viewSecurity(); break;
      case "waf": main.innerHTML = (V?.viewWafPro || V?.viewWaf) ? (V.viewWafPro || V.viewWaf)(ctx) : viewWaf(); break;
      case "mail": main.innerHTML = (V?.viewMailPro || V?.viewMail) ? (V.viewMailPro || V.viewMail)(ctx) : viewMail(); break;
      case "files": main.innerHTML = (V?.viewFilesPro || V?.viewFiles) ? (V.viewFilesPro || V.viewFiles)(ctx) : viewFiles(); break;
      case "audit": main.innerHTML = (V?.viewLogsPro || V?.viewAudit) ? (V.viewLogsPro || V.viewAudit)(ctx) : viewAudit(); break;
      case "domains": main.innerHTML = (V?.viewDomainsPro || V?.viewDomains) ? (V.viewDomainsPro || V.viewDomains)(ctx) : viewDomains(); break;
      case "ssl": main.innerHTML = viewSsl(); break;
      case "terminal": main.innerHTML = viewTerminal(); break;
      case "ai": main.innerHTML = (V?.viewAiCenterPro || V?.viewAi) ? (V.viewAiCenterPro || V.viewAi)(ctx) : viewDashboard(); break;
      case "cron": main.innerHTML = (V?.viewCronPro || V?.viewCron) ? (V.viewCronPro || V.viewCron)(ctx) : viewCron(); break;
      case "backups": main.innerHTML = viewBackups(); break;
      case "appstore": main.innerHTML = (V?.viewAppStorePro || V?.viewAppStore) ? (V.viewAppStorePro || V.viewAppStore)(ctx) : viewAppStore(); break;
      case "settings": main.innerHTML = (V?.viewSettingsPro || V?.viewSettings) ? (V.viewSettingsPro || V.viewSettings)(ctx) : viewSettings(); break;
      default: main.innerHTML = viewDashboard();
    }
    bindModuleEvents();
  }

  function aaPanelGaugeCardHtml(title, pct, subText) {
    const clamped = Math.min(100, Math.max(0, Number(pct) || 0));
    const r = 34;
    const c = 2 * Math.PI * r;
    const offset = c - (clamped / 100) * c;
    const tone = clamped >= 85 ? "danger" : clamped >= 65 ? "warn" : "ok";
    return `
      <div class="card aapanel-gauge-card">
        <div class="aapanel-ring-wrap">
          <svg class="aapanel-ring-svg" viewBox="0 0 84 84" aria-hidden="true">
            <circle class="aapanel-ring-bg" cx="42" cy="42" r="${r}"></circle>
            <circle class="aapanel-ring-fg ${tone}" cx="42" cy="42" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          </svg>
          <div class="aapanel-ring-pct">${clamped}%</div>
        </div>
        <div>
          <div class="aapanel-gauge-title">${esc(title)}</div>
          <div class="aapanel-gauge-sub">${esc(subText)}</div>
        </div>
      </div>
    `;
  }

  function renderTrafficSvgChart(values) {
    const pts = (Array.isArray(values) && values.length >= 2) ? values : [18, 22, 19, 26, 24, 31];
    const w = 360;
    const h = 132;
    const padX = 8;
    const padY = 12;
    const maxVal = Math.max(50, ...pts);
    const stepX = (w - padX * 2) / (pts.length - 1);
    const coords = pts.map((v, idx) => {
      const x = +(padX + idx * stepX).toFixed(1);
      const y = +(h - padY - ((v / maxVal) * (h - padY * 2))).toFixed(1);
      return [x, y];
    });
    const linePath = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1][0]},${h - padY} L${coords[0][0]},${h - padY} Z`;
    return `
      <svg class="traffic-chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="Network Traffic Chart">
        <defs>
          <linearGradient id="vbcTrafficGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32" />
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="var(--border)" stroke-width="1" />
        <line x1="${padX}" y1="${Math.round(h / 2)}" x2="${w - padX}" y2="${Math.round(h / 2)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1" />
        <path d="${areaPath}" fill="url(#vbcTrafficGrad)" />
        <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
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
          <h2 class="section-title">${txt("Tổng quan Máy chủ & Dịch vụ", "Server & Service Overview")}</h2>
          <p class="section-sub">Uptime: <span class="mono">${esc(m.uptime)}</span> | Kernel: <span class="mono">6.8.0-zero-trust</span></p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-go-security">${txt("Kiểm tra Bảo mật", "Security Check")}</button>
      </div>

      <div class="grid-4">
        ${aaPanelGaugeCardHtml(txt("Tải hệ thống", "System Load"), m.loadPct, txt(`Chạy mượt (Load ${m.loadAvg})`, `Smooth (Load ${m.loadAvg})`))}
        ${aaPanelGaugeCardHtml("CPU", m.cpu, txt("4 Nhân (EPYC vCPU)", "4 Cores (EPYC vCPU)"))}
        ${aaPanelGaugeCardHtml("RAM", m.ram, `${m.ramUsedGb} GB / ${m.ramTotalGb} GB`)}
        ${aaPanelGaugeCardHtml(txt("Ổ đĩa /", "Disk /"), m.disk, `${m.diskUsedGb} GB / ${m.diskTotalGb} GB`)}
      </div>

      <div class="overview-grid-5">
        <button type="button" class="card overview-tile" data-nav-module="websites">
          <div class="overview-tile-top">
            <span>${txt("Website", "Website")}</span>
            <span class="badge badge-ok">Online</span>
          </div>
          <div class="overview-tile-value">${state.websites.length} ${txt("đang chạy", "running")} | ${txt("Đã dừng: 0", "Stopped: 0")}</div>
          <div class="overview-tile-sub">${txt("Nginx + L7 WAF + Code Freeze", "Nginx + L7 WAF + Code Freeze")}</div>
        </button>

        <button type="button" class="card overview-tile" data-nav-module="ftp">
          <div class="overview-tile-top">
            <span>FTP</span>
            <span class="badge badge-ok">Port ${state.ftp.port}</span>
          </div>
          <div class="overview-tile-value">${state.ftp.accounts.length} ${txt("tài khoản", "accounts")}</div>
          <div class="overview-tile-sub">${txt("Pure-FTPd chroot TLS", "Pure-FTPd chroot TLS")}</div>
        </button>

        <button type="button" class="card overview-tile" data-nav-module="databases">
          <div class="overview-tile-top">
            <span>${txt("Cơ sở dữ liệu", "Databases")}</span>
            <span class="badge badge-ok">127.0.0.1</span>
          </div>
          <div class="overview-tile-value">${txt("Tất cả", "Total")}: ${state.databases.length}</div>
          <div class="overview-tile-sub">MariaDB 11.4 / Redis 7.4</div>
        </button>

        <button type="button" class="card overview-tile" data-nav-module="security">
          <div class="overview-tile-top">
            <span>${txt("Bảo mật", "Security")}</span>
            <span class="badge badge-ok">Zero-Trust</span>
          </div>
          <div class="overview-tile-value">${txt("Rủi ro: 0", "Risks: 0")} | ${txt("Điểm", "Score")}: ${m.shieldScore}/100</div>
          <div class="overview-tile-sub">Dead-Man's Switch / Fail2ban</div>
        </button>

        <div class="memo-card">
          <div class="memo-card-header">
            <span>${txt("Ghi chú (Memo)", "Memo")}</span>
            <span class="badge badge-accent">${txt("Tự động lưu", "Auto-save")}</span>
          </div>
          <textarea id="dashboard-memo" class="memo-textarea" placeholder="${txt("Nhập ghi chú quản trị VPS...", "Enter VPS admin notes...")}">${esc(state.memoText)}</textarea>
        </div>
      </div>

      <div class="dashboard-split-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${txt("Điều khiển Dịch vụ Hệ thống", "System Service Controls")}</h3>
            <span class="badge badge-ok">systemd + cgroups v2</span>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>${txt("Mô tả", "Description")}</th>
                  <th>${t("common.status")}</th>
                  <th>RAM</th>
                  <th>${t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>${svcRows}</tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${txt("Lưu lượng Mạng & I/O (Traffic)", "Network Traffic & I/O")}</h3>
            <span class="badge badge-accent">eth0 (1 Gbps)</span>
          </div>
          <div class="traffic-stats-grid">
            <div class="traffic-stat-box">
              <div class="traffic-stat-label">${txt("Tải lên", "Upload")}</div>
              <div class="traffic-stat-val">${m.netOutMbps} Mbps</div>
            </div>
            <div class="traffic-stat-box">
              <div class="traffic-stat-label">${txt("Tải xuống", "Download")}</div>
              <div class="traffic-stat-val">${m.netInMbps} Mbps</div>
            </div>
            <div class="traffic-stat-box">
              <div class="traffic-stat-label">${txt("Tổng đã gửi", "Total Sent")}</div>
              <div class="traffic-stat-val">1.01 TB</div>
            </div>
            <div class="traffic-stat-box">
              <div class="traffic-stat-label">${txt("Tổng đã nhận", "Total Received")}</div>
              <div class="traffic-stat-val">981.80 GB</div>
            </div>
          </div>
          <div class="traffic-chart-wrap">
            ${renderTrafficSvgChart(m.netHistory)}
          </div>
        </div>
      </div>
    `;
  }

  function renderSparklineSvg(points) {
    const pts = Array.isArray(points) && points.length ? points : [10, 14, 12, 18, 16, 22, 20, 26];
    const max = Math.max(...pts, 1);
    const min = Math.min(...pts, 0);
    const span = max - min || 1;
    const w = 92;
    const h = 24;
    const coords = pts.map((v, i) => {
      const x = ((i / Math.max(pts.length - 1, 1)) * w).toFixed(1);
      const y = (h - 3 - ((v - min) / span) * (h - 6)).toFixed(1);
      return `${x},${y}`;
    });
    const area = `0,${h} ${coords.join(" ")} ${w},${h}`;
    return `
      <svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">
        <polygon points="${area}" fill="rgba(32, 165, 58, 0.14)"></polygon>
        <polyline points="${coords.join(" ")}" fill="none" stroke="#20a53a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></polyline>
      </svg>
    `;
  }

  function viewWebsites() {
    const tabs = [
      { id: "all", label: txt("Tất cả Dự án", "All Projects") },
      { id: "php", label: txt("Dự án PHP", "PHP Project") },
      { id: "nodejs", label: txt("Dự án Node.js", "Node.js Project") },
      { id: "proxy", label: txt("Dự án Proxy", "Proxy Project") },
      { id: "go", label: txt("Dự án Go", "Go Project") },
      { id: "python", label: txt("Dự án Python", "Python Project") },
      { id: "static", label: txt("Dự án Tĩnh", "Static Project") }
    ];
    const activeTab = state.websiteTab || "all";
    const q = (state.websiteSearch || "").trim().toLowerCase();
    const allowedSites = state.rbacPreview && Array.isArray(state.rbacPreview.allowedSites)
      ? state.rbacPreview.allowedSites
      : null;
    const filtered = state.websites.filter((w) => {
      if (allowedSites && !allowedSites.includes(w.id) && !allowedSites.includes(w.domain)) return false;
      const typeMatch = activeTab === "all" || (w.type || "").toLowerCase() === activeTab;
      if (!typeMatch) return false;
      if (!q) return true;
      return (
        w.domain.toLowerCase().includes(q) ||
        (w.runtime || "").toLowerCase().includes(q) ||
        (w.note || "").toLowerCase().includes(q) ||
        (w.proxyTarget || "").toLowerCase().includes(q)
      );
    });

    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const page = Math.min(Math.max(1, state.websitePage || 1), totalPages);
    const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
    const selectedSet = new Set(state.websiteSelected || []);
    const allChecked = paged.length > 0 && paged.every((w) => selectedSet.has(w.id));

    const tabsHtml = tabs.map((tb) => `
      <button type="button" class="aa-subtab ${activeTab === tb.id ? "active" : ""}" data-website-tab="${tb.id}">${esc(tb.label)}</button>
    `).join("");

    const rows = paged.length
      ? paged.map((w) => {
          const days = typeof w.sslDays === "number" ? w.sslDays : parseInt(w.sslExpiry, 10) || 0;
          const pct = Math.min(100, Math.max(5, Math.round((days / 90) * 100)));
          const sslTone = days <= 14 ? "danger" : days <= 30 ? "warn" : "";
          const targetSub = w.proxyTarget ? `${w.proxyTarget}` : w.root;
          return `
            <tr>
              <td><input type="checkbox" data-site-select="${esc(w.id)}" ${selectedSet.has(w.id) ? "checked" : ""} aria-label="Select ${esc(w.domain)}" /></td>
              <td>
                <button type="button" class="aa-link-btn" style="font-size:13.5px;padding:0" data-site-conf="${esc(w.id)}" data-site-tab="domains"><strong>${esc(w.domain)}</strong></button>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px">
                  <button type="button" class="aa-link-btn mono" style="color:var(--text-dim);font-size:11px;padding:0" data-open-site-root="${esc(w.id)}" title="${esc(txt("Mở thư mục gốc trong Trình quản lý Tệp", "Open root directory in File Manager"))}">${esc(w.root || targetSub)}</button>
                  ${w.proxyTarget ? `<span class="badge badge-neutral" style="font-size:10px">${esc(w.proxyTarget)}</span>` : ""}
                </div>
                <div style="display:flex;align-items:center;gap:6px;margin-top:2px">
                  ${w.note ? `<span style="color:var(--text-muted);font-size:11px">${esc(w.note)}</span>` : ""}
                  <button type="button" class="aa-link-btn" style="font-size:11px;padding:0" data-edit-site-note="${esc(w.id)}">${w.note ? txt("Sửa ghi chú", "Edit note") : txt("+ Ghi chú", "+ Note")}</button>
                </div>
              </td>
              <td>
                <span class="badge badge-accent">${esc(w.runtime)}</span>
                <div style="margin-top:4px"><span class="badge ${w.frozen ? "badge-warn" : "badge-ok"}">${w.frozen ? txt("Đóng băng", "Frozen") : txt("Đang chạy", "Running")}</span></div>
              </td>
              <td>
                <div class="mono" style="font-weight:700;font-size:12px">${Number(w.requests || 0).toLocaleString()}</div>
                ${renderSparklineSvg(w.sparkline)}
              </td>
              <td>
                <button type="button" class="aa-link-btn" style="padding:0" data-site-conf="${esc(w.id)}" data-site-tab="ssl">
                  ${w.ssl ? `<span class="badge badge-ok">TLS (${esc(w.sslExpiry)})</span>` : `<span class="badge badge-warn">No SSL</span>`}
                </button>
                ${w.ssl ? `<div class="ssl-progress-bar" title="${days}d / 90d"><div class="ssl-progress-fill ${sslTone}" style="width:${pct}%"></div></div>` : ""}
              </td>
              <td>
                <label class="switch" title="Tamper-Proof Code Freeze (chattr +i)">
                  <input type="checkbox" data-freeze-site="${esc(w.id)}" ${w.frozen ? "checked" : ""} />
                  <span class="slider"></span>
                </label>
              </td>
              <td>
                <div class="aa-action-links">
                  <button type="button" class="aa-link-btn" data-site-stats="${esc(w.id)}">${txt("Thống kê", "Stats")}</button>
                  <span>|</span>
                  <button type="button" class="aa-link-btn" data-site-conf="${esc(w.id)}" data-site-tab="limits">WAF</button>
                  <span>|</span>
                  <button type="button" class="aa-link-btn" data-site-conf="${esc(w.id)}" data-site-tab="domains">${txt("Cấu hình", "Conf")}</button>
                  <span>|</span>
                  <button type="button" class="aa-link-btn" data-site-deploy="${esc(w.id)}">Deploy 0s</button>
                  <span>|</span>
                  <button type="button" class="aa-link-btn" data-site-diff="${esc(w.domain)}.conf">Diff</button>
                  <span>|</span>
                  <button type="button" class="aa-link-btn" data-site-doctor="${esc(w.id)}">${txt("Khám Web", "Site Doctor")}</button>
                  <span>|</span>
                  <button type="button" class="aa-link-btn danger" data-del-site="${esc(w.id)}">${t("common.delete")}</button>
                </div>
              </td>
            </tr>
          `;
        }).join("")
      : `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px">${txt("Không tìm thấy dự án nào phù hợp.", "No matching projects found.")}</td></tr>`;

    return `
      <div class="aa-subtabs" role="tablist">${tabsHtml}</div>
      <div class="aa-toolbar">
        <div class="aa-toolbar-left">
          <button type="button" class="btn btn-sm btn-primary" id="btn-new-site">+ ${txt("Thêm Dự án", "Add Project")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-site-stats">${txt("Thống kê", "Statistics")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-site-pm2">Supervisor / PM2</button>
          <button type="button" class="btn btn-sm btn-ghost" id="btn-site-default">${txt("Trang mặc định", "Default Page")}</button>
        </div>
        <div class="aa-toolbar-right">
          <input type="search" id="website-search-input" class="input-compact" style="width:220px" value="${esc(state.websiteSearch || "")}" placeholder="${txt("Tìm tên miền, runtime, ghi chú...", "Search domain, runtime, note...")}" />
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="width:32px"><input type="checkbox" id="site-select-all" ${allChecked ? "checked" : ""} aria-label="Select All" /></th>
              <th>${txt("Tên miền / Đích", "Domain / Target")}</th>
              <th>${txt("Nền tảng / Trạng thái", "Runtime / Status")}</th>
              <th>${txt("Lưu lượng", "Requests")}</th>
              <th>SSL</th>
              <th>${txt("Đóng băng Code", "Code Freeze")}</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="aa-pagination">
        <div style="display:flex;align-items:center;gap:8px">
          <button type="button" class="btn btn-xs btn-danger" id="btn-batch-del-sites" ${selectedSet.size === 0 ? "disabled" : ""}>${txt("Xóa đã chọn", "Batch Delete")} (${selectedSet.size})</button>
          <span>${txt("Tổng", "Total")}: <strong>${filtered.length}</strong> ${txt("dự án", "projects")}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="btn btn-xs btn-ghost" id="btn-site-prev" ${page <= 1 ? "disabled" : ""}>${txt("Trước", "Prev")}</button>
          <span>${page} / ${totalPages}</span>
          <button type="button" class="btn btn-xs btn-ghost" id="btn-site-next" ${page >= totalPages ? "disabled" : ""}>${txt("Sau", "Next")}</button>
        </div>
      </div>
    `;
  }

  function viewSsl() {
    const rows = state.websites.map((w) => `
      <tr>
        <td><strong>${esc(w.domain)}</strong></td>
        <td>${w.ssl ? `<span class="badge badge-ok">${esc(w.sslType || "Let's Encrypt")} (${esc(w.sslExpiry)})</span>` : `<span class="badge badge-danger">Unsecured</span>`}</td>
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
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-xs btn-primary" data-renew-ssl="${esc(w.id)}">${txt("Cấp / Gia hạn", "Issue / Renew")}</button>
            <button type="button" class="btn btn-xs btn-outline" data-ssl-pem="${esc(w.id)}">${txt("Chứng chỉ PEM", "Custom PEM")}</button>
          </div>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quản lý SSL & Tên miền", "SSL & Domain Security")}</h2>
          <p class="section-sub">${txt("Let's Encrypt 1-Click, chứng chỉ PEM tùy chỉnh, Force HTTPS, HSTS và Cloudflare mTLS.", "Let's Encrypt 1-Click, custom PEM certificates, Force HTTPS, HSTS, and Cloudflare mTLS.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-outline" id="btn-ssl-custom">+ ${txt("Cài SSL Tùy chỉnh (PEM)", "Install Custom PEM")}</button>
      </div>
      <div class="vbc-panel-box">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th>${txt("Chứng chỉ", "Certificate")}</th>
                <th>Force HTTPS</th>
                <th>HSTS</th>
                <th>Cloudflare mTLS</th>
                <th>${t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewDatabases() {
    const dbTabs = [
      { id: "all", label: txt("Tất cả", "All") },
      { id: "mysql", label: "MySQL / MariaDB" },
      { id: "postgres", label: "PostgreSQL" },
      { id: "redis", label: "Redis" }
    ];
    const activeTab = state.dbTab || "all";
    const filtered = state.databases.filter((db) => {
      if (activeTab === "all") return true;
      const eng = (db.engine || "").toLowerCase();
      if (activeTab === "mysql") return eng.includes("mysql") || eng.includes("mariadb");
      if (activeTab === "postgres") return eng.includes("postgres");
      if (activeTab === "redis") return eng.includes("redis");
      return true;
    });
    const tabsHtml = dbTabs.map((tb) => `
      <button type="button" class="aa-subtab ${activeTab === tb.id ? "active" : ""}" data-db-tab="${tb.id}">${esc(tb.label)}</button>
    `).join("");

    const rows = filtered.length ? filtered.map((db) => `
      <tr>
        <td class="mono"><strong>${esc(db.name)}</strong></td>
        <td><span class="badge badge-purple">${esc(db.engine)}</span></td>
        <td class="mono">${esc(db.user)}</td>
        <td class="mono">${esc(db.bind)}</td>
        <td class="mono">${esc(db.size)}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-xs btn-primary" data-db-console="${esc(db.id)}">SQL Console</button>
            <button type="button" class="btn btn-xs btn-outline" data-db-studio="${esc(db.name)}">DB Studio</button>
            <button type="button" class="btn btn-xs btn-outline" data-db-pass="${esc(db.id)}">${txt("Đổi mật khẩu", "Password")}</button>
            <button type="button" class="btn btn-xs btn-outline" data-db-privs="${esc(db.id)}">${txt("Phân quyền", "Privileges")}</button>
            <button type="button" class="btn btn-xs btn-outline" data-export-db="${esc(db.id)}">${txt("Sao lưu .sql", "Backup .sql")}</button>
            <button type="button" class="btn btn-xs btn-danger" data-del-db="${esc(db.id)}">${t("common.delete")}</button>
          </div>
        </td>
      </tr>
    `).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px">${txt("Không có cơ sở dữ liệu nào trong mục này.", "No databases in this engine tab.")}</td></tr>`;

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Cơ sở dữ liệu (127.0.0.1 Bind)", "Databases (Localhost-Bound)")}</h2>
          <p class="section-sub">${txt("Mặc định chỉ lắng nghe 127.0.0.1, SQL Console tương tác và mật khẩu CSPRNG 28 ký tự.", "Bound strictly to 127.0.0.1 with interactive SQL Console and 28-char CSPRNG passwords.")}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-outline" id="btn-db-root-pass">${txt("Đổi mật khẩu Root", "Root Password")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-db-import">+ ${txt("Nhập .sql", "Import .sql")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-new-db">+ ${txt("Tạo Database", "Create Database")}</button>
        </div>
      </div>
      <div class="vbc-panel-box">
        <div class="aa-subtabs" role="tablist" style="margin-bottom:14px">${tabsHtml}</div>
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
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${item.type === "file"
              ? `<button type="button" class="btn btn-xs btn-outline" data-edit-file="${esc(item.name)}">${isFrozen ? txt("Xem (Chỉ đọc)", "View (Read-Only)") : t("common.edit")}</button>`
              : ""}
            ${item.name.endsWith(".zip")
              ? `<button type="button" class="btn btn-xs btn-outline" data-unzip-file="${esc(item.name)}">${txt("Giải nén", "Unzip")}</button>`
              : `<button type="button" class="btn btn-xs btn-ghost" data-zip-file="${esc(item.name)}">${txt("Nén .zip", "Zip")}</button>`}
            <button type="button" class="btn btn-xs btn-danger" data-trash-file="${esc(item.name)}">${t("common.delete")}</button>
          </div>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quản lý Tệp tin", "File Manager")}</h2>
          <p class="section-sub">Path: <span class="mono">${esc(path)}</span></p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${path !== "/var/www/example.vn" ? `<button type="button" class="btn btn-sm btn-outline" id="btn-cd-up">${txt("Lên 1 cấp", "Up")}</button>` : ""}
          <button type="button" class="btn btn-sm btn-outline" id="btn-fix-perms">${txt("Sửa quyền 750/640", "Fix 750/640 Perms")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-upload-file">${txt("Tải lên", "Upload")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-recycle-bin">${txt("Thùng rác", "Recycle Bin")} (${state.recycleBin.length})</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-new-folder">+ Folder</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-new-file">+ File</button>
        </div>
      </div>

      ${isFrozen ? `
        <div class="card" style="margin-bottom:14px;border-color:rgba(245,158,11,0.45);background:var(--warn-soft)">
          <strong>Tamper-Proof Code Freeze: ACTIVE</strong> - ${txt("Thư mục đang khóa chỉ đọc (chattr +i). Tắt đóng băng ở mục Websites nếu muốn ghi tệp.", "Directory is locked read-only (chattr +i). Disable Code Freeze in Websites to allow writes.")}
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
    const sessions = state.terminal.sessions || [];
    const activeId = state.terminal.activeSession || (sessions[0] && sessions[0].id);
    const activeSess = sessions.find((s) => s.id === activeId) || sessions[0] || { host: "198.51.100.10", user: "vbcadmin" };
    const sessionTabsHtml = sessions.map((s) => {
      const label = state.lang === "vi" ? (s.labelVi || s.host) : (s.labelEn || s.host);
      return `
        <div class="term-session-tab ${s.id === activeId ? "active" : ""}" data-term-session="${esc(s.id)}">
          <span class="term-session-dot"></span>
          <span>${esc(label)}</span>
          ${sessions.length > 1 ? `<button type="button" class="term-session-close" data-term-close="${esc(s.id)}" aria-label="Close session">&times;</button>` : ""}
        </div>
      `;
    }).join("");

    const sideTab = state.terminal.sideTab || "commands";
    const sshHtml = (state.terminal.sshHosts || []).map((h) => `
      <div class="card" style="padding:8px 10px;background:#111827;border-color:rgba(148,163,184,0.2)">
        <div style="font-size:12px;font-weight:700;color:#f8fafc">${esc(h.name)}</div>
        <div class="mono" style="font-size:11px;color:#94a3b8">${esc(h.user)}@${esc(h.host)}:${h.port}</div>
        <button type="button" class="btn btn-xs btn-primary" style="margin-top:6px;width:100%" data-ssh-connect="${esc(h.id)}">${txt("Kết nối Tab mới", "Open Tab")}</button>
      </div>
    `).join("");

    const sideBodyHtml = sideTab === "ssh"
      ? sshHtml
      : `
        <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase">${txt("Lệnh nhanh", "Quick Commands")}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${chipHtml}
          <button type="button" class="chip-btn mono" style="border-color:var(--danger);color:var(--danger)" data-term-chip="rm -rf /">Test Guard: rm -rf /</button>
        </div>
        <div style="border-top:1px solid rgba(148,163,184,0.16);padding-top:10px;margin-top:4px;display:flex;flex-direction:column;gap:6px">
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase">${txt("Dịch lệnh AI (VI/EN)", "AI Command Helper")}</div>
          <textarea id="term-ai-query" rows="2" class="form-control" style="background:#090d16;color:#f8fafc;border-color:rgba(148,163,184,0.25);font-size:12px" placeholder="${txt("vd: kiểm tra cổng đang mở...", "e.g. check open ports...")}"></textarea>
          <button type="button" class="btn btn-xs btn-ai" id="btn-term-ai-translate">${txt("Dịch sang lệnh Linux", "Translate to Linux")}</button>
        </div>
      `;

    return `
      <div class="term-full-layout${state.terminal.fullscreen ? " fullscreen" : ""}">
        <div class="term-main-pane">
          <div class="term-session-bar">
            <div class="term-session-tabs">
              ${sessionTabsHtml}
              <button type="button" class="btn btn-xs btn-ghost" id="btn-term-add-session" title="${txt("Thêm phiên SSH", "New Session")}">+</button>
            </div>
            <div class="term-session-actions">
              <button type="button" class="btn btn-xs btn-ghost" id="btn-term-fullscreen">${state.terminal.fullscreen ? txt("Thu nhỏ", "Exit Full") : txt("Toàn màn hình", "Fullscreen")}</button>
              <button type="button" class="btn btn-xs btn-ghost" id="btn-term-side-toggle">${state.terminal.sideOpen ? txt("Ẩn bảng lệnh", "Hide Panel") : txt("Hiện bảng lệnh", "Show Panel")}</button>
              <button type="button" class="btn btn-xs btn-ghost" id="btn-term-clear">Clear</button>
            </div>
          </div>
          <div id="term-output" class="terminal-output">${linesHtml}</div>
          <div class="terminal-input-row">
            <span class="term-prompt">${esc(activeSess.user || "vbcadmin")}@${esc(activeSess.host || "198.51.100.10")}:~$</span>
            <input type="text" id="term-input" class="term-input" autocomplete="off" spellcheck="false" placeholder="${txt("Nhập lệnh Linux...", "Enter command...")}" />
          </div>
        </div>
        <aside class="term-side-panel${state.terminal.sideOpen ? "" : " collapsed"}" aria-label="Terminal Tools">
          <div class="term-side-tabs">
            <button type="button" class="term-side-tab ${sideTab === "commands" ? "active" : ""}" data-term-side-tab="commands">${txt("Lệnh nhanh", "Commands")}</button>
            <button type="button" class="term-side-tab ${sideTab === "ssh" ? "active" : ""}" data-term-side-tab="ssh">${txt("Danh sách SSH", "SSH List")}</button>
          </div>
          <div class="term-side-body">
            ${sideBodyHtml}
          </div>
        </aside>
      </div>
    `;
  }

  function viewDocker() {
    const dTabs = [
      { id: "containers", label: "Containers" },
      { id: "compose", label: txt("Mẫu Compose 1-Click", "1-Click Compose") },
      { id: "images", label: "Images" },
      { id: "volumes", label: txt("Volumes & Mạng", "Volumes & Networks") }
    ];
    const activeTab = state.dockerTab || "containers";
    const tabsHtml = dTabs.map((tb) => `
      <button type="button" class="aa-subtab ${activeTab === tb.id ? "active" : ""}" data-docker-tab="${tb.id}">${esc(tb.label)}</button>
    `).join("");

    let bodyHtml = "";
    if (activeTab === "containers") {
      const cRows = state.containers.map((c) => `
        <tr>
          <td class="mono"><strong>${esc(c.name)}</strong></td>
          <td class="mono">${esc(c.image)}</td>
          <td>${c.status === "running" ? `<span class="badge badge-ok">running</span>` : `<span class="badge badge-danger">stopped</span>`}</td>
          <td class="mono">${esc(c.cpu)}</td>
          <td class="mono">${esc(c.ram)}</td>
          <td class="mono">${esc(c.ports)}</td>
          <td>
            <div style="display:flex;gap:5px;flex-wrap:wrap">
              <button type="button" class="btn btn-xs btn-outline" data-c-act="start" data-cid="${esc(c.id)}">${txt("Bật", "Start")}</button>
              <button type="button" class="btn btn-xs btn-outline" data-c-act="restart" data-cid="${esc(c.id)}">${txt("Khởi động lại", "Restart")}</button>
              <button type="button" class="btn btn-xs btn-danger" data-c-act="stop" data-cid="${esc(c.id)}">${txt("Dừng", "Stop")}</button>
              <button type="button" class="btn btn-xs btn-ghost" data-c-logs="${esc(c.id)}">Logs</button>
              <button type="button" class="btn btn-xs btn-primary" data-c-exec="${esc(c.id)}">Terminal (Exec)</button>
              <button type="button" class="btn btn-xs btn-danger" data-c-act="delete" data-cid="${esc(c.id)}">${t("common.delete")}</button>
            </div>
          </td>
        </tr>
      `).join("");
      bodyHtml = `
        <div class="table-wrap">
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
      `;
    } else if (activeTab === "compose") {
      const templates = [
        { id: "tpl-n8n", name: "n8n + PostgreSQL 16", image: "n8nio/n8n:latest", ports: "127.0.0.1:5678", desc: txt("Tự động hóa workflow no-code", "No-code workflow automation stack") },
        { id: "tpl-kuma", name: "Uptime Kuma Monitor", image: "louislam/uptime-kuma:1", ports: "127.0.0.1:3005", desc: txt("Giám sát uptime & cảnh báo Telegram", "Self-hosted uptime monitoring") },
        { id: "tpl-redis", name: "Redis 7.4 Stack", image: "redis:7.4-alpine", ports: "127.0.0.1:6379", desc: txt("In-memory cache & rate-limit store", "In-memory cache & session store") },
        { id: "tpl-portainer", name: "Portainer CE Agent", image: "portainer/portainer-ce:latest", ports: "127.0.0.1:9443", desc: txt("Quản trị Docker GUI qua đường hầm bảo mật", "Secure-tunnel Docker GUI") }
      ];
      bodyHtml = `
        <div class="grid-2">
          ${templates.map((tpl) => `
            <div class="card" style="background:var(--bg-elevated)">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
                <div>
                  <div style="font-weight:700;font-size:14px">${esc(tpl.name)}</div>
                  <div class="mono" style="font-size:11.5px;color:var(--text-dim);margin-top:2px">${esc(tpl.image)} (${esc(tpl.ports)})</div>
                  <div style="font-size:12.5px;color:var(--text-muted);margin-top:6px">${esc(tpl.desc)}</div>
                </div>
                <button type="button" class="btn btn-xs btn-primary" data-deploy-tpl="${esc(tpl.id)}">${txt("Triển khai", "Deploy")}</button>
              </div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (activeTab === "images") {
      const images = [
        { repo: "nginx", tag: "1.27-alpine", size: "44.2 MB", used: true },
        { repo: "redis", tag: "7.4-alpine", size: "38.6 MB", used: true },
        { repo: "louislam/uptime-kuma", tag: "1", size: "412 MB", used: true },
        { repo: "n8nio/n8n", tag: "latest", size: "890 MB", used: false }
      ];
      bodyHtml = `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Repository</th><th>Tag</th><th>Size</th><th>${t("common.status")}</th><th>${t("common.actions")}</th></tr></thead>
            <tbody>
              ${images.map((im) => `
                <tr>
                  <td class="mono"><strong>${esc(im.repo)}</strong></td>
                  <td class="mono">${esc(im.tag)}</td>
                  <td class="mono">${esc(im.size)}</td>
                  <td>${im.used ? `<span class="badge badge-ok">In Use</span>` : `<span class="badge badge-neutral">Unused</span>`}</td>
                  <td><button type="button" class="btn btn-xs btn-outline" data-docker-pull="${esc(im.repo)}:${esc(im.tag)}">${txt("Cập nhật (Pull)", "Pull Latest")}</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else {
      const vols = [
        { name: "vbc_nginx_conf", driver: "local", mount: "/var/lib/docker/volumes/vbc_nginx_conf/_data", net: "vbc_bridge (172.20.0.0/16)" },
        { name: "vbc_redis_data", driver: "local", mount: "/var/lib/docker/volumes/vbc_redis_data/_data", net: "vbc_bridge (172.20.0.0/16)" },
        { name: "vbc_kuma_data", driver: "local", mount: "/var/lib/docker/volumes/vbc_kuma_data/_data", net: "vbc_internal (isolated)" }
      ];
      bodyHtml = `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Volume</th><th>Driver</th><th>Mountpoint</th><th>Network</th></tr></thead>
            <tbody>
              ${vols.map((v) => `
                <tr>
                  <td class="mono"><strong>${esc(v.name)}</strong></td>
                  <td class="mono">${esc(v.driver)}</td>
                  <td class="mono" style="font-size:11.5px">${esc(v.mount)}</td>
                  <td class="mono">${esc(v.net)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quản lý Docker Containers", "Docker Container Manager")}</h2>
          <p class="section-sub">${txt("Giới hạn CPU/RAM từng container, Terminal Exec trực tiếp và Compose v2 1-Click.", "Per-container CPU/RAM limits, live Terminal Exec, and Compose v2 1-Click.")}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-outline" id="btn-docker-compose">+ ${txt("Triển khai Compose", "Deploy Compose")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-docker-new">+ ${txt("Tạo Container", "Create Container")}</button>
        </div>
      </div>
      <div class="vbc-panel-box">
        <div class="aa-subtabs" role="tablist" style="margin-bottom:14px">${tabsHtml}</div>
        ${bodyHtml}
      </div>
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
            <strong>${txt("DEAD-MAN'S SWITCH ĐANG ĐẾM NGƯỢC!", "DEAD-MAN'S SWITCH COUNTDOWN ACTIVE!")}</strong>
            <div style="font-size:12.5px;margin-top:2px">${txt("Luật tường lửa đang áp dụng:", "Pending rule:")} <span class="mono">${esc(dm.pendingRule)}</span></div>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span id="deadman-countdown" class="deadman-timer">${dm.secondsLeft}s</span>
            <button type="button" class="btn btn-sm btn-ok" id="btn-deadman-confirm">${txt("Xác nhận Kết nối An toàn", "Confirm Safe Connection")}</button>
            <button type="button" class="btn btn-sm btn-danger" id="btn-deadman-rollback">${txt("Hoàn tác ngay", "Rollback Now")}</button>
          </div>
        </div>
      `
      : `
        <div class="card" style="margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <strong>${txt("Dead-Man's Switch Tự động Khôi phục (60s)", "60-Second Dead-Man's Switch Auto-Rollback")}</strong>
            <div style="font-size:12.5px;color:var(--text-muted)">${txt("Tự động khôi phục UFW sau 60s nếu mất kết nối SSH/Panel.", "Automatically reverts UFW rules after 60s if management connection drops.")}</div>
          </div>
          <button type="button" class="btn btn-sm btn-warn" id="btn-deadman-start">${txt("Áp dụng Luật Tường lửa (60s)", "Apply Firewall Rule (60s)")}</button>
        </div>
      `;

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Các lớp Bảo vệ Hệ thống", "System Security Controls")}</h2>
          <p class="section-sub">${txt("Bảo vệ đa tầng từ Tường lửa UFW, Cloudflare mTLS đến Webshell SHA-256 FIM.", "Defense-in-depth from UFW and Cloudflare mTLS to SHA-256 Webshell FIM.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-fim-scan">${txt("Quét Webshell SHA-256 FIM", "Run SHA-256 FIM Scan")}</button>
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
        <strong>${txt("Kết quả quét FIM gần nhất:", "Latest FIM Scan:")}</strong>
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
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-xs btn-primary" data-restore-bk="${esc(b.id)}">${txt("Khôi phục chọn lọc", "Selective Restore")}</button>
          </div>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Sao lưu 3-2-1 (Mã hóa AES-256)", "Backup 3-2-1 (AES-256 Encrypted)")}</h2>
          <p class="section-sub">${txt("Đích lưu trữ:", "Target:")} <strong>${esc(state.backupTarget.provider)}</strong> (${esc(state.backupTarget.bucket)}) - ${txt("Lưu giữ", "Retention")} ${state.backupTarget.retentionDays}d</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-outline" id="btn-bk-config">${txt("Cấu hình Cloud Storage", "Cloud Storage Config")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-bk-create">+ ${txt("Tạo Snapshot AES-256", "Create AES-256 Snapshot")}</button>
        </div>
      </div>
      <div class="vbc-panel-box">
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
          <h2 class="section-title">${txt("Lịch trình Tự động (Cron Jobs)", "Scheduled Cron Jobs")}</h2>
          <p class="section-sub">${txt("Sao lưu đêm, gia hạn SSL, quét mã độc FIM và dọn nhật ký.", "Nightly backups, SSL renewal, FIM malware scans, and log rotation.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-new-cron">+ ${txt("Thêm Cron Job", "Add Cron Job")}</button>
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
          <h2 class="section-title">${txt("Nhật ký Hệ thống & Chuỗi Audit SHA-256", "System Logs & SHA-256 Hash-Chained Audit Trail")}</h2>
          <p class="section-sub">${txt("Chống sửa đổi lịch sử thao tác bằng chuỗi băm SHA-256 liên kết.", "Tamper-evident operation log protected by cryptographic SHA-256 hash chaining.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-verify-audit">${txt("Kiểm tra Chuỗi Băm SHA-256", "Verify SHA-256 Hash Chain")}</button>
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
          <h3 class="card-title">${txt("Trình xem Nhật ký", "Live Log Viewer")}</h3>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-xs ${state.logsTab === "nginx" ? "btn-primary" : "btn-outline"}" data-log-tab="nginx">${txt("Website Access/Error", "Website Access/Error")}</button>
            <button type="button" class="btn btn-xs ${state.logsTab === "ssh" ? "btn-primary" : "btn-outline"}" data-log-tab="ssh">${txt("Nhật ký SSH Auth", "SSH Auth Logs")}</button>
            <button type="button" class="btn btn-xs ${state.logsTab === "panel" ? "btn-primary" : "btn-outline"}" data-log-tab="panel">${txt("Nhật ký Panel", "Panel Logs")}</button>
          </div>
        </div>
        <div class="terminal-output" style="height:170px;background:#090d16;border-radius:var(--radius-sm);color:#cbd5e1">${logLines}</div>
      </div>
    `;
  }

  function viewWpToolkit() {
    const sitesHtml = state.wpSites.map((wp) => {
      const secItems = [
        { key: "xmlrpcBlocked", label: txt("Chặn xmlrpc.php", "Block xmlrpc.php") },
        { key: "loginProtected", label: txt("Giới hạn wp-login.php", "Protect wp-login.php") },
        { key: "editLocked", label: txt("Khóa sửa Plugin/Theme", "Plugin/Theme Edit Lock") },
        { key: "redisCache", label: txt("Bộ nhớ đệm Redis Object Cache", "Redis Object Cache") },
        { key: "autoUpdate", label: txt("Tự động cập nhật bảo mật", "Auto Security Updates") }
      ];
      const pluginRows = wp.plugins.map((p, idx) => `
        <tr>
          <td><strong>${esc(p.name)}</strong></td>
          <td class="mono">${esc(p.ver)}</td>
          <td>${p.active ? `<span class="badge badge-ok">Active</span>` : `<span class="badge badge-neutral">Inactive</span>`}</td>
          <td>
            <div style="display:flex;gap:6px">
              ${p.updateAvail ? `<button type="button" class="btn btn-xs btn-primary" data-wp-upd-plugin="${esc(wp.id)}:${idx}">${txt("Cập nhật", "Update")}</button>` : ""}
              <button type="button" class="btn btn-xs btn-outline" data-wp-tog-plugin="${esc(wp.id)}:${idx}">${p.active ? txt("Tắt", "Disable") : txt("Bật", "Enable")}</button>
            </div>
          </td>
        </tr>
      `).join("");

      return `
        <div class="vbc-panel-box">
          <div class="vbc-panel-box-head">
            <div>
              <h3 class="card-title">${esc(wp.domain)} <span class="badge badge-ok">WP ${esc(wp.version)}</span> <span class="badge badge-accent">${esc(wp.php)}</span></h3>
              <div style="font-size:12px;color:var(--text-muted);margin-top:2px">Admin: <span class="mono">${esc(wp.adminUser)}</span></div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-xs btn-outline" data-wp-plugins="${esc(wp.id)}">${txt("Plugin & Giao diện", "Plugins & Themes")}</button>
              <button type="button" class="btn btn-xs btn-outline" data-wp-pass="${esc(wp.id)}">${txt("Đổi mật khẩu WP-Admin", "WP-Admin Password")}</button>
              <button type="button" class="btn btn-xs btn-outline" data-wp-backup="${esc(wp.id)}">${txt("Sao lưu / Nhân bản WP", "Backup / Clone WP")}</button>
              <button type="button" class="btn btn-xs btn-primary" data-wp-sso="${esc(wp.domain)}">${txt("Đăng nhập WP-Admin (1-Click SSO)", "1-Click WP-Admin SSO")}</button>
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:14px">
            <div class="card" style="background:var(--bg-elevated)">
              <h4 style="margin:0 0 10px;font-size:13.5px">${txt("Bảo mật & Tăng tốc WordPress", "WordPress Hardening & Cache")}</h4>
              <div style="display:flex;flex-direction:column;gap:8px">
                ${secItems.map((it) => `
                  <label style="display:flex;align-items:center;justify-content:space-between;font-size:13px">
                    <span>${esc(it.label)}</span>
                    <label class="switch">
                      <input type="checkbox" data-wp-sec="${esc(wp.id)}:${it.key}" ${wp[it.key] ? "checked" : ""} />
                      <span class="slider"></span>
                    </label>
                  </label>
                `).join("")}
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Plugin / Theme</th>
                    <th>Version</th>
                    <th>${t("common.status")}</th>
                    <th>${t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody>${pluginRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("WordPress Toolkit 1-Click", "WordPress Toolkit 1-Click")}</h2>
          <p class="section-sub">${txt("Cài đặt WordPress nhanh, SSO 1-Click vào wp-admin và bảo mật chuyên sâu.", "1-Click WordPress deployment, SSO wp-admin login, and hardening.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-wp-install">+ ${txt("Cài WordPress 1-Click", "1-Click WP Install")}</button>
      </div>
      ${sitesHtml}
    `;
  }

  function viewFtp() {
    const rows = state.ftp.accounts.map((acc) => {
      const pct = Math.min(100, Math.round((acc.usedMb / acc.quotaMb) * 100));
      const fillCls = pct >= 85 ? "danger" : pct >= 65 ? "warn" : "";
      return `
        <tr>
          <td class="mono"><strong>${esc(acc.user)}</strong></td>
          <td class="mono">${esc(acc.root)}</td>
          <td>
            <div class="quota-bar"><div class="quota-bar-fill ${fillCls}" style="width:${pct}%"></div></div>
            <span class="mono" style="font-size:11.5px;margin-left:6px">${acc.usedMb} / ${acc.quotaMb} MB</span>
          </td>
          <td>
            <label class="switch" title="${esc(txt("Bật / Tắt tài khoản FTP", "Toggle FTP account status"))}">
              <input type="checkbox" data-ftp-tog="${esc(acc.id)}" ${acc.status === "active" ? "checked" : ""} />
              <span class="slider"></span>
            </label>
            <span class="badge ${acc.status === "active" ? "badge-ok" : "badge-danger"}" style="margin-left:6px">${esc(acc.status)}</span>
          </td>
          <td>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-xs btn-outline" data-ftp-pass="${esc(acc.id)}">${txt("Đổi mật khẩu", "Password")}</button>
              <button type="button" class="btn btn-xs btn-outline" data-ftp-edit="${esc(acc.id)}">${txt("Sửa Quota & Thư mục", "Quota & Path")}</button>
              <button type="button" class="btn btn-xs btn-primary" data-ftp-client="${esc(acc.id)}">${txt("Thông tin FileZilla", "FileZilla Info")}</button>
              <button type="button" class="btn btn-xs btn-danger" data-ftp-del="${esc(acc.id)}">${t("common.delete")}</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quản lý Tài khoản FTP (Pure-FTPd)", "FTP Account Manager (Pure-FTPd)")}</h2>
          <p class="section-sub">${txt("Cô lập thư mục gốc chroot từng user, giới hạn quota và cấu hình nhanh FileZilla TLS.", "Per-user chroot directory isolation, disk quota enforcement, and FileZilla TLS config.")}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label style="font-size:12.5px;color:var(--text-muted)">${txt("Cổng FTP:", "FTP Port:")}</label>
          <input type="number" id="ftp-port-input" class="input-compact mono" style="width:84px" value="${state.ftp.port}" />
          <button type="button" class="btn btn-sm btn-outline" id="btn-ftp-save-port">${t("common.save")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-ftp-new">+ ${txt("Tạo tài khoản FTP", "Create FTP Account")}</button>
        </div>
      </div>
      <div class="vbc-panel-box">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Chroot Path</th>
                <th>Quota</th>
                <th>${t("common.status")}</th>
                <th>${t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewMonitor() {
    const mon = state.monitor;
    const ranges = [
      { id: "1h", label: txt("1 Giờ", "1 Hour") },
      { id: "24h", label: txt("24 Giờ", "24 Hours") },
      { id: "7d", label: txt("7 Ngày", "7 Days") },
      { id: "30d", label: txt("30 Ngày", "30 Days") }
    ];
    const procRows = mon.processes.map((p) => `
      <tr>
        <td class="mono">${p.pid}</td>
        <td class="mono"><strong>${esc(p.name)}</strong></td>
        <td class="mono">${esc(p.user)}</td>
        <td class="mono">${esc(p.cpu)}</td>
        <td class="mono">${esc(p.ram)}</td>
        <td>
          <button type="button" class="btn btn-xs btn-danger" data-kill-pid="${p.pid}">${txt("Kết thúc", "Kill")}</button>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Giám sát Tài nguyên & Tiến trình", "Resource Monitor & Process Manager")}</h2>
          <p class="section-sub">${txt("Theo dõi CPU, RAM, Disk I/O, Network và quản lý tiến trình trực tiếp.", "Track CPU, RAM, Disk I/O, Network and manage live OS processes.")}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <div style="display:flex;gap:4px">
            ${ranges.map((r) => `<button type="button" class="btn btn-xs ${mon.range === r.id ? "btn-primary" : "btn-outline"}" data-mon-range="${r.id}">${esc(r.label)}</button>`).join("")}
          </div>
          <label style="display:flex;align-items:center;gap:6px;font-size:12.5px">
            <span>${txt("Lưu lịch sử 30 ngày", "30d Retention")}</span>
            <label class="switch">
              <input type="checkbox" id="tog-mon-retention" ${mon.saveHistory ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </label>
        </div>
      </div>

      <div class="vbc-panel-box">
        <div class="monitor-grid-2">
          <div class="card">
            <div class="card-header"><h3 class="card-title">CPU (%)</h3><span class="badge badge-ok">${state.metrics.cpu}%</span></div>
            <div class="traffic-chart-wrap">${renderTrafficSvgChart(mon.cpuHistory)}</div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">RAM (%)</h3><span class="badge badge-accent">${state.metrics.ram}%</span></div>
            <div class="traffic-chart-wrap">${renderTrafficSvgChart(mon.ramHistory)}</div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Disk I/O (MB/s)</h3><span class="badge badge-ok">NVMe</span></div>
            <div class="traffic-chart-wrap">${renderTrafficSvgChart(mon.diskIoHistory)}</div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">${txt("Mạng (Mbps)", "Network (Mbps)")}</h3><span class="badge badge-accent">${state.metrics.netOutMbps} Mbps</span></div>
            <div class="traffic-chart-wrap">${renderTrafficSvgChart(state.metrics.netHistory)}</div>
          </div>
        </div>
      </div>

      <div class="vbc-panel-box">
        <div class="card-header">
          <h3 class="card-title">${txt("Trình quản lý Tiến trình (Process Manager)", "Process Manager")}</h3>
          <span class="badge badge-neutral">${mon.processes.length} ${txt("tiến trình", "processes")}</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PID</th>
                <th>${txt("Tiến trình", "Process")}</th>
                <th>${txt("Người dùng", "User")}</th>
                <th>% CPU</th>
                <th>RAM</th>
                <th>${t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>${procRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewWaf() {
    const w = state.waf;
    const ruleRows = w.rules.map((r) => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
        <span style="font-size:13px">${esc(txt(r.nameVi, r.nameEn))}</span>
        <label class="switch">
          <input type="checkbox" data-waf-rule="${esc(r.id)}" ${r.enabled ? "checked" : ""} />
          <span class="slider"></span>
        </label>
      </div>
    `).join("");

    const logRows = w.logs.map((l) => `
      <tr>
        <td class="mono">${esc(l.ts)}</td>
        <td class="mono">${esc(l.ip)}</td>
        <td>${esc(l.domain)}</td>
        <td><span class="badge badge-warn">${esc(l.rule)}</span></td>
        <td class="mono" style="font-size:12px">${esc(l.uri)}</td>
        <td><span class="badge badge-danger">${esc(l.action)}</span></td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Tường lửa Ứng dụng Web (Nginx L7 WAF)", "Web Application Firewall (Nginx L7 WAF)")}</h2>
          <p class="section-sub">${txt("Chống CC Flood, SQLi, XSS, Scanner và khóa IP gốc Cloudflare.", "Anti-CC Flood, SQLi, XSS, Scanner protection, and Cloudflare Origin Lock.")}</p>
        </div>
      </div>

      <div class="waf-stats-4">
        <div class="waf-stat-card">
          <div class="waf-stat-label">${txt("Tổng yêu cầu", "Total Requests")}</div>
          <div class="waf-stat-num">${w.totalReqs.toLocaleString()}</div>
        </div>
        <div class="waf-stat-card">
          <div class="waf-stat-label">${txt("Đã chặn", "Blocked")}</div>
          <div class="waf-stat-num" style="color:var(--danger)">${w.blockedReqs.toLocaleString()}</div>
        </div>
        <div class="waf-stat-card">
          <div class="waf-stat-label">${txt("Chống CC Flood", "CC Flood Blocked")}</div>
          <div class="waf-stat-num" style="color:var(--warn)">${w.ccBlocked.toLocaleString()}</div>
        </div>
        <div class="waf-stat-card">
          <div class="waf-stat-label">SQLi / XSS / Scanner</div>
          <div class="waf-stat-num" style="color:var(--accent)">${w.sqliXssBlocked.toLocaleString()}</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:16px">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${txt("Bộ lọc L7 WAF", "L7 WAF Rules")}</h3>
            <span class="badge badge-ok">OWASP CRS</span>
          </div>
          ${ruleRows}
          <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px">
            <span style="font-size:13px">${txt("Khóa IP gốc Cloudflare Origin Lock", "Cloudflare Origin Lock")}</span>
            <label class="switch">
              <input type="checkbox" id="tog-waf-cflock" ${state.security.cfOriginLock ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${txt("Danh sách Đen / Trắng IP", "IP Blacklist / Whitelist")}</h3>
          </div>
          <div style="display:flex;gap:8px;margin-bottom:10px">
            <input type="text" id="waf-ip-input" class="input-compact mono" style="flex:1" placeholder="203.0.113.50" />
            <button type="button" class="btn btn-xs btn-danger" id="btn-waf-ban-ip">+ ${txt("Chặn IP", "Ban IP")}</button>
            <button type="button" class="btn btn-xs btn-outline" id="btn-waf-allow-ip">+ ${txt("Cho phép", "Allow")}</button>
          </div>
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:4px">Blacklist:</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${w.ipBlacklist.map((ip) => `<span class="badge badge-danger mono">${esc(ip)} <button type="button" class="btn-ghost" style="border:none;cursor:pointer;padding:0 3px;color:inherit" data-waf-del-ban="${esc(ip)}">x</button></span>`).join("")}
          </div>
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:4px">Whitelist:</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${w.ipWhitelist.map((ip) => `<span class="badge badge-ok mono">${esc(ip)} <button type="button" class="btn-ghost" style="border:none;cursor:pointer;padding:0 3px;color:inherit" data-waf-del-allow="${esc(ip)}">x</button></span>`).join("")}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">${txt("Nhật ký Yêu cầu Bị chặn", "Blocked Request Log")}</h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>IP</th>
                <th>Domain</th>
                <th>Rule</th>
                <th>URI</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${logRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function viewMail() {
    const ml = state.mail;
    const rows = ml.mailboxes.map((mb) => {
      const pct = Math.min(100, Math.round((mb.usedMb / mb.quotaMb) * 100));
      const fillCls = pct >= 85 ? "danger" : pct >= 65 ? "warn" : "";
      return `
        <tr>
          <td class="mono"><strong>${esc(mb.email)}</strong></td>
          <td>
            <div class="quota-bar"><div class="quota-bar-fill ${fillCls}" style="width:${pct}%"></div></div>
            <span class="mono" style="font-size:11.5px;margin-left:6px">${mb.usedMb} / ${mb.quotaMb} MB</span>
          </td>
          <td><span class="badge badge-ok">${esc(mb.status)}</span></td>
          <td>
            <button type="button" class="btn btn-xs btn-danger" data-del-mailbox="${esc(mb.id)}">${t("common.delete")}</button>
          </td>
        </tr>
      `;
    }).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Máy chủ Mail (Postfix + Dovecot + Rspamd)", "Mail Server (Postfix + Dovecot + Rspamd)")}</h2>
          <p class="section-sub">${txt("Quản lý hộp thư tên miền riêng và bản ghi xác thực MX / SPF / DKIM / DMARC.", "Manage domain mailboxes and MX / SPF / DKIM / DMARC authentication records.")}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-sm btn-outline" id="btn-mail-dns">${txt("Kiểm tra & Xem MX / SPF / DKIM / DMARC", "Inspect MX / SPF / DKIM / DMARC")}</button>
          <button type="button" class="btn btn-sm btn-outline" id="btn-mail-test">${txt("Gửi Email kiểm thử", "Send Test Email")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-mail-new">+ ${txt("Tạo Hộp thư", "Create Mailbox")}</button>
        </div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px">
        <span class="badge badge-ok">Postfix: ${ml.services.postfix ? "Running" : "Stopped"}</span>
        <span class="badge badge-ok">Dovecot IMAP/POP3: ${ml.services.dovecot ? "Running" : "Stopped"}</span>
        <span class="badge badge-ok">Rspamd Anti-Spam: ${ml.services.rspamd ? "Running" : "Stopped"}</span>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Quota</th>
              <th>${t("common.status")}</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewDomains() {
    const domKeys = Object.keys(state.domains.recordsByDomain);
    const current = state.domains.selectedDomain;
    const recs = state.domains.recordsByDomain[current] || [];
    const rows = recs.map((r) => `
      <tr>
        <td><span class="dns-badge">${esc(r.type)}</span></td>
        <td class="mono"><strong>${esc(r.name)}</strong></td>
        <td class="mono">${esc(r.value)}</td>
        <td class="mono">${r.ttl}s</td>
        <td>
          <label class="switch">
            <input type="checkbox" data-dns-proxy="${esc(r.id)}" ${r.proxied ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
        <td>
          <button type="button" class="btn btn-xs btn-danger" data-dns-del="${esc(r.id)}">${t("common.delete")}</button>
        </td>
      </tr>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Quản lý Tên miền & Bản ghi DNS", "Domain & DNS Record Manager")}</h2>
          <p class="section-sub">${txt("Quản lý A, AAAA, CNAME, MX, TXT và trạng thái Cloudflare Proxy.", "Manage A, AAAA, CNAME, MX, TXT records and Cloudflare Proxy state.")}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <select id="dns-domain-select" class="select-compact">
            ${domKeys.map((d) => `<option value="${esc(d)}" ${d === current ? "selected" : ""}>${esc(d)}</option>`).join("")}
          </select>
          <button type="button" class="btn btn-sm btn-primary" id="btn-dns-add">+ ${txt("Thêm bản ghi DNS", "Add DNS Record")}</button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Name</th>
              <th>Value</th>
              <th>TTL</th>
              <th>CF Proxy</th>
              <th>${t("common.actions")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function viewAppStore() {
    const cats = [
      { id: "all", label: txt("Tất cả", "All") },
      { id: "web", label: txt("Máy chủ Web", "Web Server") },
      { id: "lang", label: txt("Ngôn ngữ", "Languages") },
      { id: "db", label: txt("Cơ sở dữ liệu", "Databases") },
      { id: "secmail", label: txt("Bảo mật & Mail", "Security & Mail") },
      { id: "tools", label: txt("Công cụ", "Tools") }
    ];
    const q = (state.appStoreSearch || "").trim().toLowerCase();
    const list = state.appStore.filter((a) => {
      const catMatch = state.appStoreCategory === "all" || a.cat === state.appStoreCategory;
      const textMatch = !q || a.name.toLowerCase().includes(q) || a.descVi.toLowerCase().includes(q) || a.descEn.toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    const cards = list.map((a) => `
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <strong>${esc(a.name)}</strong>
            <span class="badge ${a.installed ? "badge-ok" : "badge-neutral"}">${a.installed ? txt("Đã cài", "Installed") : txt("Sẵn sàng", "Available")}</span>
          </div>
          <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px">${esc(txt(a.catLabelVi, a.catLabelEn))} - v${esc(a.ver)}</div>
          <div style="font-size:12px;color:var(--text-dim);margin-top:6px">${esc(txt(a.descVi, a.descEn))}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${a.installed
            ? `<button type="button" class="btn btn-xs btn-outline" style="flex:1" data-app-config="${esc(a.id)}">${txt("Cấu hình", "Configure")}</button>
               <button type="button" class="btn btn-xs btn-danger" data-app-uninstall="${esc(a.id)}">${txt("Gỡ cài đặt", "Uninstall")}</button>`
            : `<button type="button" class="btn btn-xs btn-primary" style="flex:1" data-install-app="${esc(a.id)}">${txt("Cài đặt 1-Click", "1-Click Install")}</button>`}
        </div>
      </div>
    `).join("");

    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Kho Ứng dụng Hệ thống (App Store)", "System App Store")}</h2>
          <p class="section-sub">${txt("Cài đặt 1-Click các gói máy chủ Web, PHP/Node, CSDL, Bảo mật và Docker.", "1-Click deployment for Web servers, PHP/Node runtimes, Databases, Security, and Docker.")}</p>
        </div>
        <input type="search" id="appstore-search" class="input-compact" style="width:220px" placeholder="${txt("Tìm gói ứng dụng...", "Search packages...")}" value="${esc(state.appStoreSearch)}" />
      </div>

      <div class="app-cat-tabs">
        ${cats.map((c) => `<button type="button" class="app-cat-tab ${state.appStoreCategory === c.id ? "active" : ""}" data-app-cat="${c.id}">${esc(c.label)}</button>`).join("")}
      </div>

      <div class="grid-4">${cards}</div>
    `;
  }

  function viewSettings() {
    const s = state.panelSettings;
    const a = state.alerts;
    return `
      <div class="section-header">
        <div>
          <h2 class="section-title">${txt("Cài đặt Bảng điều khiển (Panel Settings)", "Panel Settings")}</h2>
          <p class="section-sub">${txt("Cấu hình cổng truy cập, đường dẫn ẩn (Stealth Entrance), TOTP 2FA và Open API.", "Configure panel port, Stealth Entrance path, TOTP 2FA, and Open API.")}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="btn-save-settings">${t("common.save")}</button>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3 class="card-title">${txt("Cấu hình Chung & Bảo mật Truy cập", "General & Access Security")}</h3></div>
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="form-group">
              <label class="form-label">${txt("Tên hiển thị Panel (Alias)", "Panel Alias / Title")}</label>
              <input type="text" id="set-alias" class="form-control" value="${esc(s.alias)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${txt("Cổng Panel (Port)", "Panel Port")}</label>
              <input type="number" id="set-port" class="form-control mono" value="${s.port}" />
            </div>
            <div class="form-group">
              <label class="form-label">${txt("Đường dẫn Ẩn (Stealth Entrance Path)", "Stealth Entrance Path")}</label>
              <div style="display:flex;gap:8px">
                <input type="text" id="set-entrance" class="form-control mono" value="${esc(s.entrance)}" />
                <button type="button" class="btn btn-sm btn-outline" id="btn-rotate-entrance">${txt("Xoay vòng 1-Click", "1-Click Rotate")}</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">${txt("IP Whitelist Truy cập Panel", "Panel IP Whitelist")}</label>
              <input type="text" id="set-ip-whitelist" class="form-control mono" value="${esc(s.ipWhitelist)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${txt("Thời gian hết phiên (phút)", "Session Timeout (minutes)")}</label>
              <input type="number" id="set-timeout" class="form-control mono" value="${s.sessionTimeoutMin}" />
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3 class="card-title">${txt("Xác thực 2FA, Mật khẩu & Open API", "2FA Auth, Password & Open API")}</h3></div>
          <div style="display:flex;flex-direction:column;gap:14px">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <div>
                <strong>${txt("Xác thực 2 lớp TOTP 2FA", "TOTP 2FA Authentication")}</strong>
                <div style="font-size:12px;color:var(--text-muted)">${txt("Yêu cầu mã 6 số khi đăng nhập", "Require 6-digit code on login")}</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="tog-set-totp" ${s.totpEnabled ? "checked" : ""} />
                <span class="slider"></span>
              </label>
            </div>

            ${s.totpEnabled ? `
              <div style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--bg-elevated);border:1px solid var(--border);font-size:12px">
                <div style="font-weight:600;margin-bottom:4px">${txt("TOTP Setup Preview (RFC 6238)", "TOTP Setup Preview (RFC 6238)")}</div>
                <div class="mono">otpauth://totp/VBC-Panel:vbcadmin?secret=JBSWY3DPEHPK3PXP&issuer=VBC</div>
              </div>
            ` : ""}

            <div>
              <button type="button" class="btn btn-sm btn-outline" id="btn-change-admin-pass">${txt("Đổi mật khẩu Admin", "Change Admin Password")}</button>
            </div>

            <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;align-items:center;justify-content:space-between">
              <div>
                <strong>${txt("Open API Key", "Open API Key")}</strong>
                <div style="font-size:12px;color:var(--text-muted)">${txt("Cho phép tự động hóa qua REST API", "Allow automation via REST API")}</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="tog-set-api" ${s.apiKeyEnabled ? "checked" : ""} />
                <span class="slider"></span>
              </label>
            </div>

            ${s.apiKeyEnabled ? `
              <div style="display:flex;gap:8px;align-items:center">
                <input type="text" class="form-control mono" readonly value="${esc(s.apiKey)}" />
                <button type="button" class="btn btn-xs btn-outline" id="btn-copy-apikey">${t("common.copy")}</button>
              </div>
            ` : ""}
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-header">
          <div>
            <h3 class="card-title">${txt("Cảnh báo Tức thì (Instant Alerts)", "Instant Alert Channels")}</h3>
            <div style="font-size:12px;color:var(--text-muted)">${txt("Nhận thông báo sự cố bảo mật, WAF, SSH và Dead-Man's Switch qua Telegram, Zalo ZNS, Discord, Email.", "Receive instant security, WAF, SSH, and Dead-Man's Switch alerts via Telegram, Zalo ZNS, Discord, and Email.")}</div>
          </div>
          <button type="button" class="btn btn-sm btn-ok" id="btn-send-test-alert">${txt("Gửi tin nhắn thử", "Send Test Message")}</button>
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
            <strong>Email</strong>
            <label class="switch"><input type="checkbox" data-alert-ch="emailEnabled" ${a.emailEnabled ? "checked" : ""} /><span class="slider"></span></label>
          </div>
        </div>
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
    if (q.includes("cổng") || q.includes("cong") || q.includes("port") || q.includes("listen")) return "ss -tulnp";
    if (q.includes("nginx")) return "nginx -t";
    if (q.includes("ổ cứng") || q.includes("o cung") || q.includes("disk") || q.includes("dung lượng") || q.includes("dung luong")) return "df -h";
    if (q.includes("ram") || q.includes("memory") || q.includes("bộ nhớ") || q.includes("bo nho")) return "free -m";
    if (q.includes("tường lửa") || q.includes("tuong lua") || q.includes("firewall") || q.includes("ufw")) return "ufw status verbose";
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
      showToast(txt("Đã chặn lệnh nguy hiểm!", "Destructive command blocked!"), "danger");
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
      "vbc info": "VBC Panel v2.6 | Security: 98/100 (Zero-Trust Active) | Node: VPS-HN-01 (198.51.100.10)"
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
    showToast(txt("Đã xác nhận kết nối an toàn! Luật tường lửa được giữ lại.", "Safe connection confirmed! Firewall rule committed."), "ok");
  }

  async function triggerDeadmanRollback(auto = false) {
    if (state.deadman.timerId) clearInterval(state.deadman.timerId);
    state.deadman.active = false;
    await appendAuditEvent("system-deadman", "UFW_AUTO_ROLLBACK", state.deadman.pendingRule);
    renderMain();
    showToast(
      auto
        ? txt("Hết 60s! Dead-Man's Switch đã tự động Rollback tường lửa.", "60s elapsed! Dead-Man's Switch auto-rolled back firewall.")
        : txt("Đã Rollback luật tường lửa về trạng thái an toàn.", "Firewall rule rolled back safely."),
      "warn"
    );
  }

  // =========================================================================
  // 11. MODALS (2FA LOGIN, CREATE SITE, GIT/ENV, CREATE DB, CODE EDITOR, NODE)
  // =========================================================================
  function openLoginModal() {
    openModal({
      title: txt("Đăng nhập Zero-Trust + TOTP 2FA", "Zero-Trust Login + 6-Digit TOTP 2FA"),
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
        <button type="button" class="btn btn-sm btn-primary" id="btn-do-login">${txt("Xác thực", "Authenticate")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-do-login").onclick = async () => {
      const username = document.getElementById("login-user").value.trim();
      const password = document.getElementById("login-pass").value;
      const totp = document.getElementById("login-totp").value.trim();
      if (!/^\d{6}$/.test(totp)) {
        showToast(txt("Mã TOTP phải gồm đúng 6 chữ số.", "TOTP code must be 6 digits."), "warn");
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
          showToast(txt("Đăng nhập thành công!", "Authenticated!"), "ok");
        } catch (err) {
          showToast(err.message, "danger");
        }
      } else {
        state.authenticated = true;
        await appendAuditEvent(username || "vbcadmin", "AUTH_2FA_LOGIN", "Demo TOTP verified");
        closeModal();
        syncChrome();
        showToast(txt("Đã xác thực 2FA (Demo Mode).", "2FA Verified (Demo Mode)."), "ok");
      }
    };
  }

  function openInstallOutputModal() {
    const outText = [
      "==================================================================",
      "Congratulations! Installed successfully!",
      "==================================================================",
      "VBC Panel Internet IPv4 Address: https://198.51.100.10:10627/7dd4079a",
      "VBC Panel Internal Address: https://10.0.0.10:10627/7dd4079a",
      "username: vbcadmin",
      "password: Vbc#941f2907DemoPass",
      "If you cannot access the panel, please release port 10627 in your firewall/security group.",
      "Run `vbc default` in SSH to view or reset your panel login URL and credentials."
    ].join("\n");

    openModal({
      title: txt("Mẫu kết quả sau khi cài đặt VBC Panel", "VBC Panel Post-Install Output Preview"),
      bodyHtml: `
        <p style="font-size:12.5px;color:var(--text-muted);margin:0 0 10px">
          ${txt("Sau khi chạy lệnh cài đặt trên Ubuntu/Debian VPS, terminal sẽ hiển thị URL truy cập bảo mật (Stealth Entrance) cùng thông tin đăng nhập mặc định:", "After running the installer on Ubuntu/Debian VPS, the terminal prints your Stealth Entrance URL and default credentials:")}
        </p>
        <pre class="mono" style="background:#0b1120;color:#e2e8f0;padding:14px;border-radius:8px;border:1px solid #1e293b;font-size:12px;line-height:1.55;overflow-x:auto;white-space:pre-wrap;margin:0">${esc(outText)}</pre>
      `,
      footerHtml: `
        <button type="button" class="btn btn-sm btn-outline" id="btn-copy-install-preview">${t("common.copy")}</button>
        <button type="button" class="btn btn-sm btn-primary" id="btn-modal-close-preview">${t("common.close")}</button>
      `
    });
    const copyBtn = document.getElementById("btn-copy-install-preview");
    if (copyBtn) copyBtn.onclick = () => copyText(outText);
    const closeBtn = document.getElementById("btn-modal-close-preview");
    if (closeBtn) closeBtn.onclick = closeModal;
  }

  function openCreateSiteModal() {
    openModal({
      title: txt("Tạo Website Mới (Cô lập User Linux)", "Create Website (Isolated Linux User)"),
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
      if (!domain) return showToast(txt("Vui lòng nhập tên miền.", "Please enter a domain."), "warn");
      state.websites.push({
        id: `site-${Date.now()}`,
        domain,
        type: runtime.toLowerCase().includes("php") || runtime === "WordPress" ? "php" : runtime.toLowerCase().includes("node") ? "nodejs" : runtime.toLowerCase().includes("static") ? "static" : "proxy",
        runtime,
        proxyTarget: runtime.toLowerCase().includes("node") ? "http://127.0.0.1:3002" : "",
        user,
        root: `/www/wwwroot/${domain}`,
        requests: 0,
        sparkline: [2, 4, 3, 6, 5, 8, 7, 10, 9, 12],
        note: `${runtime} project`,
        ssl: false,
        sslExpiry: "N/A",
        sslDays: 0,
        forceHttps: true,
        hsts: false,
        mtls: false,
        frozen: false,
        domains: [domain],
        rewritePreset: "default",
        nginxConf: `server {\n  listen 80;\n  server_name ${domain};\n  root /www/wwwroot/${domain};\n}`,
        redirects: [],
        hotlink: false,
        limits: { rate: 60, conn: 40 },
        basicAuth: false,
        denyIps: "",
        repo: "",
        branch: "main",
        env: "NODE_ENV=production\nPORT=3002"
      });
      await appendAuditEvent("vbcadmin", "SITE_CREATE", `${domain} (${runtime}, ${user})`);
      closeModal();
      renderAll();
      showToast(`${txt("Đã tạo site", "Created site")}: ${domain}`, "ok");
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
        <button type="button" class="btn btn-sm btn-ok" id="btn-trigger-deploy">${txt("Lưu & Deploy Ngay", "Save & Deploy Now")}</button>
      `
    });
    document.getElementById("btn-modal-cancel").onclick = closeModal;
    document.getElementById("btn-trigger-deploy").onclick = async () => {
      site.repo = document.getElementById("dep-repo").value.trim();
      site.branch = document.getElementById("dep-branch").value.trim() || "main";
      site.env = document.getElementById("dep-env").value;
      await appendAuditEvent("vbcadmin", "GIT_DEPLOY", `${site.domain} (${site.branch})`);
      closeModal();
      showToast(`${txt("Đã cập nhật .env và kích hoạt deploy", "Updated .env and triggered deploy")}: ${site.domain}`, "ok");
    };
  }

  function openCreateDbModal() {
    const initialPass = generateCsprngPassword(28);
    openModal({
      title: txt("Tạo Cơ sở dữ liệu (127.0.0.1)", "Create Localhost-Bound Database"),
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
      if (!name) return showToast(txt("Nhập tên Database.", "Enter database name."), "warn");
      const bind = engine.includes("PostgreSQL") ? "127.0.0.1:5432" : "127.0.0.1:3306";
      state.databases.push({ id: `db-${Date.now()}`, name, engine, user, bind, size: "12 MB" });
      await appendAuditEvent("vbcadmin", "DB_CREATE", `${name} (${bind})`);
      closeModal();
      renderMain();
      showToast(`${txt("Đã tạo DB", "Created DB")}: ${name}`, "ok");
    };
  }

  // =========================================================================
  // 12. MODULE EVENT BINDINGS
  // =========================================================================
  function bindModuleEvents() {
    if (state.activeModule === "turbo") {
      window.VBCPanelV2?.bindTurboOps(getViewsCtx());
      return;
    }
    if (state.activeModule === "enterprise") {
      window.VBCPanelV3?.bindEnterprise(getViewsCtx());
      return;
    }
    const V = window.VBCPanelViews;
    if (V) {
      const ctx = getViewsCtx();
      const proBinders = {
        security: V.bindSecurityPro || V.bindSecurity,
        waf: V.bindWafPro || V.bindWaf,
        mail: V.bindMailPro || V.bindMail,
        files: V.bindFilesPro || V.bindFiles,
        audit: V.bindLogsPro || V.bindAudit,
        domains: V.bindDomainsPro || V.bindDomains,
        ai: V.bindAiCenterPro || V.bindAi,
        cron: V.bindCronPro || V.bindCron,
        appstore: V.bindAppStorePro || V.bindAppStore,
        settings: V.bindSettingsPro || V.bindSettings
      };
      const binder = proBinders[state.activeModule];
      if (typeof binder === "function") {
        binder(ctx);
        return;
      }
    }

    const goSec = document.getElementById("btn-go-security");
    if (goSec) goSec.onclick = () => { state.activeModule = "security"; renderAll(); };

    document.querySelectorAll("[data-nav-module]").forEach((btn) => {
      btn.onclick = () => {
        state.activeModule = btn.dataset.navModule;
        renderAll();
      };
    });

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

    document.querySelectorAll("[data-website-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.websiteTab = btn.dataset.websiteTab;
        state.websitePage = 1;
        renderMain();
      };
    });

    const siteSearch = document.getElementById("website-search-input");
    if (siteSearch) {
      siteSearch.oninput = () => {
        state.websiteSearch = siteSearch.value;
        state.websitePage = 1;
        renderMain();
        const nextInp = document.getElementById("website-search-input");
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      };
    }

    const siteSelectAll = document.getElementById("site-select-all");
    if (siteSelectAll) {
      siteSelectAll.onchange = () => {
        const visibleIds = Array.from(document.querySelectorAll("[data-site-select]")).map((el) => el.dataset.siteSelect);
        if (siteSelectAll.checked) {
          state.websiteSelected = Array.from(new Set([...(state.websiteSelected || []), ...visibleIds]));
        } else {
          state.websiteSelected = (state.websiteSelected || []).filter((id) => !visibleIds.includes(id));
        }
        renderMain();
      };
    }

    document.querySelectorAll("[data-site-select]").forEach((chk) => {
      chk.onchange = () => {
        const id = chk.dataset.siteSelect;
        const set = new Set(state.websiteSelected || []);
        if (chk.checked) set.add(id);
        else set.delete(id);
        state.websiteSelected = Array.from(set);
        renderMain();
      };
    });

    const btnBatchDelSites = document.getElementById("btn-batch-del-sites");
    if (btnBatchDelSites) {
      btnBatchDelSites.onclick = async () => {
        const sel = new Set(state.websiteSelected || []);
        if (!sel.size) return;
        state.websites = state.websites.filter((w) => !sel.has(w.id));
        state.websiteSelected = [];
        await appendAuditEvent("vbcadmin", "SITE_BATCH_DELETE", `${sel.size} sites`);
        renderAll();
        showToast(txt(`Đã xóa ${sel.size} dự án`, `Deleted ${sel.size} projects`), "warn");
      };
    }

    const btnSitePrev = document.getElementById("btn-site-prev");
    if (btnSitePrev) btnSitePrev.onclick = () => { state.websitePage = Math.max(1, (state.websitePage || 1) - 1); renderMain(); };
    const btnSiteNext = document.getElementById("btn-site-next");
    if (btnSiteNext) btnSiteNext.onclick = () => { state.websitePage = (state.websitePage || 1) + 1; renderMain(); };

    function openSiteTrafficModal(site) {
      const targetDomain = site ? site.domain : txt("Tất cả Dự án (24h)", "All Projects (24h)");
      const totalReqs = site ? Number(site.requests || 0) : state.websites.reduce((sum, w) => sum + Number(w.requests || 0), 0);
      const bwGb = ((totalReqs * 24) / 1024 / 1024).toFixed(2);
      const c2xx = Math.round(totalReqs * 0.942);
      const c3xx = Math.round(totalReqs * 0.038);
      const c4xx = Math.round(totalReqs * 0.017);
      const c5xx = Math.max(0, totalReqs - c2xx - c3xx - c4xx);
      openModalXl({
        title: `${txt("Thống kê lưu lượng", "Traffic Analytics")} - ${targetDomain}`,
        bodyHtml: `
          <div class="waf-stats-4" style="margin-bottom:16px">
            <div class="waf-stat-card"><div class="waf-stat-label">${txt("Tổng Requests (24h)", "Total Requests (24h)")}</div><div class="waf-stat-num">${totalReqs.toLocaleString()}</div></div>
            <div class="waf-stat-card"><div class="waf-stat-label">${txt("Băng thông", "Bandwidth")}</div><div class="waf-stat-num">${bwGb} GB</div></div>
            <div class="waf-stat-card"><div class="waf-stat-label">HTTP 2xx / 3xx</div><div class="waf-stat-num" style="color:var(--ok)">${c2xx.toLocaleString()} / ${c3xx.toLocaleString()}</div></div>
            <div class="waf-stat-card"><div class="waf-stat-label">HTTP 4xx / 5xx</div><div class="waf-stat-num" style="color:var(--warn)">${c4xx.toLocaleString()} / ${c5xx.toLocaleString()}</div></div>
          </div>
          <div class="grid-2">
            <div class="vbc-panel-box" style="margin-bottom:0">
              <div class="card-title" style="margin-bottom:8px">${txt("Top URIs truy cập nhiều nhất", "Top Requested URIs")}</div>
              <div class="table-wrap"><table><thead><tr><th>URI</th><th>Hits</th><th>Avg</th></tr></thead><tbody>
                <tr><td class="mono">/</td><td class="mono">${Math.round(totalReqs * 0.34).toLocaleString()}</td><td class="mono">12ms</td></tr>
                <tr><td class="mono">/api/v1/health</td><td class="mono">${Math.round(totalReqs * 0.18).toLocaleString()}</td><td class="mono">4ms</td></tr>
                <tr><td class="mono">/assets/app.js</td><td class="mono">${Math.round(totalReqs * 0.14).toLocaleString()}</td><td class="mono">6ms</td></tr>
                <tr><td class="mono">/wp-json/wp/v2/posts</td><td class="mono">${Math.round(totalReqs * 0.09).toLocaleString()}</td><td class="mono">22ms</td></tr>
              </tbody></table></div>
            </div>
            <div class="vbc-panel-box" style="margin-bottom:0">
              <div class="card-title" style="margin-bottom:8px">${txt("Top Client IPs", "Top Client IPs")}</div>
              <div class="table-wrap"><table><thead><tr><th>IP Address</th><th>Requests</th><th>Status</th></tr></thead><tbody>
                <tr><td class="mono">198.51.100.88</td><td class="mono">${Math.round(totalReqs * 0.12).toLocaleString()}</td><td><span class="badge badge-ok">200 OK</span></td></tr>
                <tr><td class="mono">203.0.113.45</td><td class="mono">${Math.round(totalReqs * 0.08).toLocaleString()}</td><td><span class="badge badge-ok">200 OK</span></td></tr>
                <tr><td class="mono">192.0.2.15</td><td class="mono">${Math.round(totalReqs * 0.05).toLocaleString()}</td><td><span class="badge badge-ok">200 OK</span></td></tr>
                <tr><td class="mono">203.0.113.99</td><td class="mono">${Math.round(totalReqs * 0.02).toLocaleString()}</td><td><span class="badge badge-danger">403 WAF</span></td></tr>
              </tbody></table></div>
            </div>
          </div>
        `,
        footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
      });
      document.getElementById("btn-modal-cancel").onclick = closeModal;
    }

    function openDaemonManagerModal() {
      if (!state.daemons) {
        state.daemons = [
          { id: "dm-1", name: "example-node-ssr", cmd: "node /var/www/example.vn/server.js", user: "vbc_example", status: "running", pid: 1890, uptime: "14d 06h", log: "[2026-12-18 17:10:01] Server listening on 127.0.0.1:3001\n[2026-12-18 17:15:42] GET /health 200 2ms" },
          { id: "dm-2", name: "go-worker-queue", cmd: "/var/www/go-worker.example.vn/bin/worker", user: "vbc_go", status: "running", pid: 2241, uptime: "9d 18h", log: "[2026-12-18 17:12:19] Processed 128 jobs in 410ms\n[2026-12-18 17:16:00] Queue idle, waiting for tasks" },
          { id: "dm-3", name: "python-celery", cmd: "celery -A app worker --loglevel=info", user: "vbc_py", status: "stopped", pid: 0, uptime: "-", log: "[2026-12-18 15:02:10] Worker stopped gracefully by vbcadmin" }
        ];
      }
      function renderDaemonModal() {
        const rows = state.daemons.map((d) => `
          <tr>
            <td class="mono"><strong>${esc(d.name)}</strong><div style="font-size:11px;color:var(--text-dim)">${esc(d.cmd)}</div></td>
            <td class="mono">${esc(d.user)}</td>
            <td>${d.status === "running" ? `<span class="badge badge-ok">running (PID ${d.pid})</span>` : `<span class="badge badge-danger">stopped</span>`}</td>
            <td class="mono">${esc(d.uptime)}</td>
            <td>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                <button type="button" class="btn btn-xs btn-outline" data-dm-act="start" data-dm-id="${esc(d.id)}">${txt("Bật", "Start")}</button>
                <button type="button" class="btn btn-xs btn-outline" data-dm-act="restart" data-dm-id="${esc(d.id)}">${txt("Khởi động lại", "Restart")}</button>
                <button type="button" class="btn btn-xs btn-danger" data-dm-act="stop" data-dm-id="${esc(d.id)}">${txt("Dừng", "Stop")}</button>
                <button type="button" class="btn btn-xs btn-ghost" data-dm-log="${esc(d.id)}">Stdout Log</button>
              </div>
            </td>
          </tr>
        `).join("");
        openModalXl({
          title: txt("Trình quản lý Tiến trình Supervisor / PM2", "Supervisor / PM2 Daemon Manager"),
          bodyHtml: `
            <div class="vbc-panel-box" style="margin-bottom:12px">
              <div class="grid-3" style="align-items:end">
                <div class="form-group" style="margin-bottom:0"><label class="form-label">${txt("Tên Daemon", "Daemon Name")}</label><input id="dm-new-name" class="form-control mono" placeholder="api-worker" /></div>
                <div class="form-group" style="margin-bottom:0"><label class="form-label">${txt("Lệnh khởi chạy", "Start Command")}</label><input id="dm-new-cmd" class="form-control mono" placeholder="node /var/www/app.example.vn/index.js" /></div>
                <div style="display:flex;gap:8px"><button type="button" id="btn-dm-add" class="btn btn-sm btn-primary">+ ${txt("Thêm Daemon", "Add Daemon")}</button></div>
              </div>
            </div>
            <div class="table-wrap"><table><thead><tr><th>Daemon / Command</th><th>User</th><th>${t("common.status")}</th><th>Uptime</th><th>${t("common.actions")}</th></tr></thead><tbody>${rows}</tbody></table></div>
            <div id="dm-log-box" class="hidden" style="margin-top:12px"><pre id="dm-log-pre" class="terminal-output" style="height:130px;background:#090d16;border-radius:6px"></pre></div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-dm-add").onclick = () => {
          const name = (document.getElementById("dm-new-name").value || "").trim();
          const cmd = (document.getElementById("dm-new-cmd").value || "").trim();
          if (!name || !cmd) return;
          state.daemons.push({ id: `dm-${Date.now()}`, name, cmd, user: "vbc_app", status: "running", pid: Math.floor(3000 + Math.random() * 5000), uptime: "0m", log: `[${new Date().toISOString().slice(0, 19).replace("T", " ")}] Started ${name}` });
          renderDaemonModal();
          showToast(`${txt("Đã thêm daemon:", "Added daemon:")} ${name}`, "ok");
        };
        document.querySelectorAll("[data-dm-act]").forEach((b) => {
          b.onclick = () => {
            const d = state.daemons.find((x) => x.id === b.dataset.dmId);
            if (!d) return;
            const act = b.dataset.dmAct;
            if (act === "stop") { d.status = "stopped"; d.pid = 0; d.uptime = "-"; }
            else { d.status = "running"; d.pid = d.pid || Math.floor(3000 + Math.random() * 4000); d.uptime = "0m"; }
            renderDaemonModal();
            showToast(`${d.name}: ${act}`, act === "stop" ? "warn" : "ok");
          };
        });
        document.querySelectorAll("[data-dm-log]").forEach((b) => {
          b.onclick = () => {
            const d = state.daemons.find((x) => x.id === b.dataset.dmLog);
            if (!d) return;
            const box = document.getElementById("dm-log-box");
            const pre = document.getElementById("dm-log-pre");
            box.classList.remove("hidden");
            pre.textContent = d.log;
          };
        });
      }
      renderDaemonModal();
    }

    const btnSiteStats = document.getElementById("btn-site-stats");
    if (btnSiteStats) btnSiteStats.onclick = () => openSiteTrafficModal(null);
    const btnSitePm2 = document.getElementById("btn-site-pm2");
    if (btnSitePm2) btnSitePm2.onclick = openDaemonManagerModal;
    const btnSiteDefault = document.getElementById("btn-site-default");
    if (btnSiteDefault) {
      btnSiteDefault.onclick = () => {
        if (!state.defaultPages) {
          state.defaultPages = {
            default: "<!doctype html><html><head><title>VBC Zero-Trust Origin</title></head><body><h1>444 Connection Closed - Zero-Trust Origin</h1></body></html>",
            notFound: "<!doctype html><html><head><title>404 Not Found</title></head><body><h1>404 - Page Not Found</h1><p>Protected by VBC Panel</p></body></html>",
            stopped: "<!doctype html><html><head><title>Site Stopped</title></head><body><h1>503 - Website Temporarily Stopped</h1><p>Contact administrator.</p></body></html>"
          };
        }
        let tplKey = "default";
        function renderDefaultPagesModal() {
          openModalXl({
            title: txt("Mẫu Trang mặc định (Default / 404 / Stopped)", "Default Server Page Templates"),
            bodyHtml: `
              <div class="aa-subtabs" style="margin-bottom:12px">
                <button type="button" class="aa-subtab ${tplKey === "default" ? "active" : ""}" data-def-tpl="default">${txt("Trang mặc định (IP)", "Default Site Page")}</button>
                <button type="button" class="aa-subtab ${tplKey === "notFound" ? "active" : ""}" data-def-tpl="notFound">${txt("Trang lỗi 404", "404 Not Found Page")}</button>
                <button type="button" class="aa-subtab ${tplKey === "stopped" ? "active" : ""}" data-def-tpl="stopped">${txt("Trang tạm dừng (503)", "Site Stopped Page")}</button>
              </div>
              <textarea id="def-tpl-editor" class="form-control mono" rows="10">${esc(state.defaultPages[tplKey])}</textarea>
            `,
            footerHtml: `
              <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.close")}</button>
              <button type="button" class="btn btn-sm btn-primary" id="btn-save-def-tpl">${t("common.save")}</button>
            `
          });
          document.getElementById("btn-modal-cancel").onclick = closeModal;
          document.querySelectorAll("[data-def-tpl]").forEach((b) => {
            b.onclick = () => {
              state.defaultPages[tplKey] = document.getElementById("def-tpl-editor").value;
              tplKey = b.dataset.defTpl;
              renderDefaultPagesModal();
            };
          });
          document.getElementById("btn-save-def-tpl").onclick = () => {
            state.defaultPages[tplKey] = document.getElementById("def-tpl-editor").value;
            closeModal();
            showToast(txt("Đã lưu mẫu HTML trang mặc định!", "Default page HTML template saved!"), "ok");
          };
        }
        renderDefaultPagesModal();
      };
    }

    document.querySelectorAll("[data-open-site-root]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.websites.find((w) => w.id === btn.dataset.openSiteRoot);
        if (!site || !site.root) return;
        state.fileSystem.currentPath = site.root;
        if (!state.fileSystem.entries[site.root]) {
          state.fileSystem.entries[site.root] = [
            { name: "index.html", type: "file", perms: "0640", owner: "vbc_site", size: "2.1 KB", content: `<h1>${site.domain}</h1>` },
            { name: ".env", type: "file", perms: "0600", owner: "vbc_site", size: "128 B", content: "NODE_ENV=production\n" }
          ];
        }
        state.pro = state.pro || {};
        state.pro.fileTabs = state.pro.fileTabs || ["/var/www/example.vn", "/var/www"];
        if (!state.pro.fileTabs.includes(site.root)) state.pro.fileTabs.push(site.root);
        state.pro.fileActiveTab = site.root;
        state.activeModule = "files";
        renderAll();
      };
    });

    document.querySelectorAll("[data-edit-site-note]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.websites.find((w) => w.id === btn.dataset.editSiteNote);
        if (!site) return;
        openModal({
          title: `${txt("Ghi chú dự án", "Project Note")} - ${site.domain}`,
          bodyHtml: `<div class="form-group"><label class="form-label">${txt("Nội dung ghi chú", "Note")}</label><input type="text" id="site-note-inp" class="form-control" value="${esc(site.note || "")}" placeholder="${esc(txt("VD: Production API v2", "e.g. Production API v2"))}" /></div>`,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-save-site-note">${t("common.save")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-save-site-note").onclick = () => {
          site.note = (document.getElementById("site-note-inp").value || "").trim();
          closeModal();
          renderMain();
          showToast(txt("Đã cập nhật ghi chú dự án!", "Project note updated!"), "ok");
        };
      };
    });

    document.querySelectorAll("[data-site-stats]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.websites.find((w) => w.id === btn.dataset.siteStats);
        if (!site) return;
        openSiteTrafficModal(site);
      };
    });

    document.querySelectorAll("[data-site-conf]").forEach((btn) => {
      btn.onclick = () => {
        const siteId = btn.dataset.siteConf;
        const initialTab = btn.dataset.siteTab || "domains";
        if (window.VBCPanelViews && typeof window.VBCPanelViews.openSiteSettingsModal === "function") {
          window.VBCPanelViews.openSiteSettingsModal(getViewsCtx(), siteId, initialTab);
        } else {
          openSiteDeployModal(siteId);
        }
      };
    });

    document.querySelectorAll("[data-site-deploy]").forEach((btn) => {
      btn.onclick = () => {
        window.VBCPanelV2?.openZeroDowntimeModal(getViewsCtx(), btn.dataset.siteDeploy);
      };
    });

    document.querySelectorAll("[data-site-diff]").forEach((btn) => {
      btn.onclick = () => {
        window.VBCPanelV2?.openTimeMachineModal(getViewsCtx(), btn.dataset.siteDiff);
      };
    });

    document.querySelectorAll("[data-site-doctor]").forEach((btn) => {
      btn.onclick = () => {
        window.VBCPanelV3?.openSiteDoctorModal(getViewsCtx(), btn.dataset.siteDoctor);
      };
    });

    document.querySelectorAll("[data-del-site]").forEach((btn) => {
      btn.onclick = async () => {
        const site = state.websites.find((w) => w.id === btn.dataset.delSite);
        if (!site) return;
        state.websites = state.websites.filter((w) => w.id !== site.id);
        state.websiteSelected = (state.websiteSelected || []).filter((id) => id !== site.id);
        await appendAuditEvent("vbcadmin", "SITE_DELETE", site.domain);
        renderAll();
        showToast(`${txt("Đã xóa", "Deleted")}: ${site.domain}`, "warn");
      };
    });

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
        showToast(`${txt("Đã tạo bản sao Staging", "Cloned to Staging")}: ${stagingDomain}`, "ok");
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
        site.sslType = "Let's Encrypt";
        site.sslExpiry = "90d";
        await appendAuditEvent("vbcadmin", "SSL_RENEW", site.domain);
        renderMain();
        showToast(`Let's Encrypt SSL: ${site.domain} (90d)`, "ok");
      };
    });

    function openCustomPemModal(site) {
      const targetSite = site || state.websites[0];
      if (!targetSite) return;
      const sampleCert = targetSite.customCert || `-----BEGIN CERTIFICATE-----\nMIIFazCCA1OgAwIBAgIRAIIQz7DSQONZRGPgu2OCiwAwDQYJKoZIhvcNAQELBQAw\n# Subject: CN=${targetSite.domain}\n# Issuer: VBC Zero-Trust Origin CA\n-----END CERTIFICATE-----`;
      const sampleKey = targetSite.customKey || `-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC7...\n-----END PRIVATE KEY-----`;
      openModalXl({
        title: `${txt("Chứng chỉ SSL Tùy chỉnh (PEM)", "Custom SSL Certificate (PEM)")} - ${targetSite.domain}`,
        bodyHtml: `
          <div class="grid-2">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Certificate (fullchain.pem)</label>
              <textarea id="ssl-pem-cert" class="form-control mono" rows="8">${esc(sampleCert)}</textarea>
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Private Key (privkey.pem)</label>
              <textarea id="ssl-pem-key" class="form-control mono" rows="8">${esc(sampleKey)}</textarea>
            </div>
          </div>
        `,
        footerHtml: `
          <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-save-ssl-pem">${txt("Lưu & Áp dụng PEM", "Save & Apply PEM")}</button>
        `
      });
      document.getElementById("btn-modal-cancel").onclick = closeModal;
      document.getElementById("btn-save-ssl-pem").onclick = async () => {
        targetSite.customCert = document.getElementById("ssl-pem-cert").value;
        targetSite.customKey = document.getElementById("ssl-pem-key").value;
        targetSite.ssl = true;
        targetSite.sslType = "Custom PEM";
        targetSite.sslExpiry = "365d";
        await appendAuditEvent("vbcadmin", "SSL_CUSTOM_PEM", targetSite.domain);
        closeModal();
        renderMain();
        showToast(`${targetSite.domain}: ${txt("Đã áp dụng chứng chỉ PEM!", "Custom PEM certificate applied!")}`, "ok");
      };
    }

    const btnSslCustom = document.getElementById("btn-ssl-custom");
    if (btnSslCustom) btnSslCustom.onclick = () => openCustomPemModal(state.websites[0]);
    document.querySelectorAll("[data-ssl-pem]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.websites.find((w) => w.id === btn.dataset.sslPem);
        if (site) openCustomPemModal(site);
      };
    });

    // Databases
    document.querySelectorAll("[data-db-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.dbTab = btn.dataset.dbTab;
        renderMain();
      };
    });
    const btnNewDb = document.getElementById("btn-new-db");
    if (btnNewDb) btnNewDb.onclick = openCreateDbModal;

    const btnDbRootPass = document.getElementById("btn-db-root-pass");
    if (btnDbRootPass) {
      btnDbRootPass.onclick = () => {
        openModal({
          title: txt("Đổi mật khẩu Root Database", "Change Database Root Password"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Engine</label>
              <select id="db-root-eng" class="form-control"><option>MariaDB 11 (root)</option><option>PostgreSQL 16 (postgres)</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">${txt("Mật khẩu mới (CSPRNG 28 ký tự)", "New Password (28-char CSPRNG)")}</label>
              <div style="display:flex;gap:8px">
                <input type="text" id="db-root-pass-inp" class="form-control mono" value="${esc(generateCsprngPassword(28))}" />
                <button type="button" class="btn btn-xs btn-outline" id="btn-copy-root-pass">${t("common.copy")}</button>
              </div>
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-save-root-pass">${t("common.save")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-copy-root-pass").onclick = () => copyText(document.getElementById("db-root-pass-inp").value);
        document.getElementById("btn-save-root-pass").onclick = async () => {
          const eng = document.getElementById("db-root-eng").value;
          await appendAuditEvent("vbcadmin", "DB_ROOT_PASS_ROTATE", eng);
          closeModal();
          showToast(`${eng}: ${txt("Đã cập nhật mật khẩu Root!", "Root password rotated!")}`, "ok");
        };
      };
    }

    const btnDbImport = document.getElementById("btn-db-import");
    if (btnDbImport) {
      btnDbImport.onclick = () => {
        const opts = state.databases.map((d) => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.engine)})</option>`).join("");
        openModal({
          title: txt("Nhập dữ liệu .sql vào Database", "Import .sql Dump into Database"),
          bodyHtml: `
            <div class="form-group"><label class="form-label">${txt("Chọn Database đích", "Target Database")}</label><select id="db-imp-target" class="form-control">${opts}</select></div>
            <div class="form-group"><label class="form-label">${txt("Đường dẫn tệp .sql trên VPS", "SQL File Path on VPS")}</label><input type="text" id="db-imp-path" class="form-control mono" value="/var/www/backup/dump_2026.sql" /></div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-db-imp">${txt("Bắt đầu Nhập", "Import Now")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-db-imp").onclick = async () => {
          const dbId = document.getElementById("db-imp-target").value;
          const db = state.databases.find((d) => d.id === dbId);
          const path = document.getElementById("db-imp-path").value.trim();
          if (!db || !path) return;
          await appendAuditEvent("vbcadmin", "DB_IMPORT_SQL", `${db.name} <- ${path}`);
          closeModal();
          showToast(`${txt("Đã nhập thành công vào", "Successfully imported into")} ${db.name}`, "ok");
        };
      };
    }

    document.querySelectorAll("[data-db-studio]").forEach((btn) => {
      btn.onclick = () => {
        window.VBCPanelV3?.openDbStudioModal(getViewsCtx(), btn.dataset.dbStudio);
      };
    });

    document.querySelectorAll("[data-db-console]").forEach((btn) => {
      btn.onclick = () => {
        const db = state.databases.find((d) => d.id === btn.dataset.dbConsole);
        if (!db) return;
        function runSqlPreview(query) {
          const q = (query || "").trim().toUpperCase();
          if (q.startsWith("SHOW DATABASES")) {
            return `<table><thead><tr><th>Database</th><th>Engine</th></tr></thead><tbody>${state.databases.map((d) => `<tr><td class="mono">${esc(d.name)}</td><td class="mono">${esc(d.engine)}</td></tr>`).join("")}</tbody></table>`;
          }
          if (q.startsWith("SHOW TABLES")) {
            return `<table><thead><tr><th>Tables_in_${esc(db.name)}</th><th>Rows</th><th>Engine</th></tr></thead><tbody><tr><td class="mono">users</td><td class="mono">1,420</td><td class="mono">InnoDB</td></tr><tr><td class="mono">sessions</td><td class="mono">3,812</td><td class="mono">InnoDB</td></tr><tr><td class="mono">audit_logs</td><td class="mono">24,105</td><td class="mono">InnoDB</td></tr><tr><td class="mono">settings</td><td class="mono">48</td><td class="mono">InnoDB</td></tr></tbody></table>`;
          }
          if (q.startsWith("SELECT")) {
            return `<table><thead><tr><th>id</th><th>username</th><th>role</th><th>created_at</th></tr></thead><tbody><tr><td class="mono">1</td><td class="mono">vbcadmin</td><td class="mono">superadmin</td><td class="mono">2026-12-01 08:00:00</td></tr><tr><td class="mono">2</td><td class="mono">deploy_ci</td><td class="mono">operator</td><td class="mono">2026-12-10 14:22:10</td></tr><tr><td class="mono">3</td><td class="mono">viewer_01</td><td class="mono">auditor</td><td class="mono">2026-12-15 09:45:00</td></tr></tbody></table>`;
          }
          return `<div style="padding:10px;color:var(--ok)" class="mono">Query OK, 0 rows affected (0.004 sec) - Executed on ${esc(db.name)}</div>`;
        }
        openModalXl({
          title: `SQL Console - ${db.name} (${db.engine})`,
          bodyHtml: `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <button type="button" class="btn btn-xs btn-outline" data-sql-chip="SHOW TABLES;">SHOW TABLES;</button>
              <button type="button" class="btn btn-xs btn-outline" data-sql-chip="SELECT id, username, role, created_at FROM users LIMIT 10;">SELECT * FROM users</button>
              <button type="button" class="btn btn-xs btn-outline" data-sql-chip="SHOW DATABASES;">SHOW DATABASES;</button>
            </div>
            <textarea id="sql-console-inp" class="form-control mono" rows="4">SHOW TABLES;</textarea>
            <div style="margin-top:8px;display:flex;justify-content:flex-end">
              <button type="button" id="btn-run-sql" class="btn btn-sm btn-primary">${txt("Thực thi SQL", "Run Query")}</button>
            </div>
            <div id="sql-console-out" class="vbc-sql-result">${runSqlPreview("SHOW TABLES;")}</div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.querySelectorAll("[data-sql-chip]").forEach((c) => {
          c.onclick = () => {
            document.getElementById("sql-console-inp").value = c.dataset.sqlChip;
            document.getElementById("sql-console-out").innerHTML = runSqlPreview(c.dataset.sqlChip);
          };
        });
        document.getElementById("btn-run-sql").onclick = () => {
          const sql = document.getElementById("sql-console-inp").value;
          document.getElementById("sql-console-out").innerHTML = runSqlPreview(sql);
        };
      };
    });

    document.querySelectorAll("[data-db-pass]").forEach((btn) => {
      btn.onclick = () => {
        const db = state.databases.find((d) => d.id === btn.dataset.dbPass);
        if (!db) return;
        openModal({
          title: `${txt("Đổi mật khẩu Database", "Change DB Password")} - ${db.name}`,
          bodyHtml: `
            <div class="form-group"><label class="form-label">User</label><input class="form-control mono" readonly value="${esc(db.user)}" /></div>
            <div class="form-group">
              <label class="form-label">${txt("Mật khẩu mới (CSPRNG)", "New Password (CSPRNG)")}</label>
              <div style="display:flex;gap:8px">
                <input type="text" id="db-user-pass-inp" class="form-control mono" value="${esc(generateCsprngPassword(28))}" />
                <button type="button" class="btn btn-xs btn-outline" id="btn-copy-db-pass">${t("common.copy")}</button>
              </div>
            </div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-save-db-pass">${t("common.save")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-copy-db-pass").onclick = () => copyText(document.getElementById("db-user-pass-inp").value);
        document.getElementById("btn-save-db-pass").onclick = async () => {
          await appendAuditEvent("vbcadmin", "DB_PASS_CHANGE", db.name);
          closeModal();
          showToast(`${db.user}: ${txt("Đã đổi mật khẩu!", "Password updated!")}`, "ok");
        };
      };
    });

    document.querySelectorAll("[data-db-privs]").forEach((btn) => {
      btn.onclick = () => {
        const db = state.databases.find((d) => d.id === btn.dataset.dbPrivs);
        if (!db) return;
        openModal({
          title: `${txt("Phân quyền truy cập", "Database Privileges")} - ${db.name}`,
          bodyHtml: `
            <div class="form-group"><label class="form-label">${txt("Cho phép Host", "Allowed Host")}</label><select id="db-priv-host" class="form-control mono"><option value="127.0.0.1">127.0.0.1 (Localhost Only - Recommended)</option><option value="198.51.100.0/24">198.51.100.0/24 (Private Subnet)</option><option value="%">% (Any Host - Not Recommended)</option></select></div>
            <div class="form-group"><label class="form-label">${txt("Quyền hạn", "Privileges")}</label><select id="db-priv-grant" class="form-control mono"><option value="ALL PRIVILEGES">ALL PRIVILEGES</option><option value="SELECT, INSERT, UPDATE, DELETE">SELECT, INSERT, UPDATE, DELETE</option><option value="SELECT">SELECT (Read-Only)</option></select></div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-save-db-privs">${t("common.save")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-save-db-privs").onclick = async () => {
          const host = document.getElementById("db-priv-host").value;
          const grant = document.getElementById("db-priv-grant").value;
          await appendAuditEvent("vbcadmin", "DB_PRIVS_UPDATE", `${db.name} (${grant} @ ${host})`);
          closeModal();
          showToast(`${db.name}: ${grant} @ ${host}`, "ok");
        };
      };
    });

    document.querySelectorAll("[data-del-db]").forEach((btn) => {
      btn.onclick = async () => {
        const db = state.databases.find((d) => d.id === btn.dataset.delDb);
        if (!db) return;
        state.databases = state.databases.filter((d) => d.id !== db.id);
        await appendAuditEvent("vbcadmin", "DB_DELETE", db.name);
        renderMain();
        showToast(`${txt("Đã xóa database:", "Deleted database:")} ${db.name}`, "warn");
      };
    });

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
        showToast(`${txt("Đã xuất", "Exported")} ${db.name}.sql`, "ok");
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
        showToast(txt("Đã chuẩn hóa quyền 750/640!", "Normalized permissions to 750/640!"), "ok");
      };
    }
    const btnNewFile = document.getElementById("btn-new-file");
    if (btnNewFile) {
      btnNewFile.onclick = () => {
        const name = prompt(txt("Tên tệp mới:", "New file name:"), "health.txt");
        if (!name) return;
        const list = state.fileSystem.entries[state.fileSystem.currentPath];
        list.push({ name: name.trim(), type: "file", perms: "0640", owner: "vbc_example", size: "0 B", content: "" });
        renderMain();
      };
    }
    const btnNewFolder = document.getElementById("btn-new-folder");
    if (btnNewFolder) {
      btnNewFolder.onclick = () => {
        const name = prompt(txt("Tên thư mục mới:", "New folder name:"), "uploads");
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
            showToast(`${txt("Đã lưu", "Saved")} ${file.name}`, "ok");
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
    const btnTermFullscreen = document.getElementById("btn-term-fullscreen");
    if (btnTermFullscreen) {
      btnTermFullscreen.onclick = () => {
        state.terminal.fullscreen = !state.terminal.fullscreen;
        renderMain();
      };
    }
    const btnTermSideToggle = document.getElementById("btn-term-side-toggle");
    if (btnTermSideToggle) {
      btnTermSideToggle.onclick = () => {
        state.terminal.sideOpen = !state.terminal.sideOpen;
        renderMain();
      };
    }
    document.querySelectorAll("[data-term-side-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.terminal.sideTab = btn.dataset.termSideTab;
        renderMain();
      };
    });
    document.querySelectorAll("[data-term-session]").forEach((tab) => {
      tab.onclick = (e) => {
        if (e.target && e.target.dataset && e.target.dataset.termClose) return;
        state.terminal.activeSession = tab.dataset.termSession;
        renderMain();
      };
    });
    document.querySelectorAll("[data-term-close]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.termClose;
        state.terminal.sessions = (state.terminal.sessions || []).filter((s) => s.id !== id);
        if (state.terminal.activeSession === id && state.terminal.sessions.length) {
          state.terminal.activeSession = state.terminal.sessions[0].id;
        }
        renderMain();
      };
    });
    const btnTermAddSession = document.getElementById("btn-term-add-session");
    if (btnTermAddSession) {
      btnTermAddSession.onclick = () => {
        const idx = (state.terminal.sessions || []).length + 1;
        const id = `sess-${Date.now()}`;
        state.terminal.sessions.push({
          id,
          labelVi: `Phiên cục bộ #${idx} (198.51.100.10)`,
          labelEn: `Local Session #${idx} (198.51.100.10)`,
          host: "198.51.100.10",
          user: "vbcadmin"
        });
        state.terminal.activeSession = id;
        renderMain();
      };
    }
    document.querySelectorAll("[data-ssh-connect]").forEach((btn) => {
      btn.onclick = () => {
        const host = (state.terminal.sshHosts || []).find((h) => h.id === btn.dataset.sshConnect);
        if (!host) return;
        const id = `sess-${Date.now()}`;
        state.terminal.sessions.push({
          id,
          labelVi: `${host.name} (${host.host})`,
          labelEn: `${host.name} (${host.host})`,
          host: host.host,
          user: host.user
        });
        state.terminal.activeSession = id;
        state.terminal.lines.push({ cls: "term-line-ok", text: `SSH connected to ${host.user}@${host.host}:${host.port}` });
        renderMain();
      };
    });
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
    document.querySelectorAll("[data-docker-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.dockerTab = btn.dataset.dockerTab;
        renderMain();
      };
    });
    const btnDockerNew = document.getElementById("btn-docker-new");
    if (btnDockerNew) {
      btnDockerNew.onclick = () => {
        openModal({
          title: txt("Tạo Docker Container mới", "Create New Container"),
          bodyHtml: `
            <div class="form-group"><label class="form-label">${txt("Tên Container", "Container Name")}</label><input type="text" id="dk-new-name" class="form-control mono" value="vbc-worker-01" /></div>
            <div class="form-group"><label class="form-label">Image</label><input type="text" id="dk-new-img" class="form-control mono" value="alpine:3.20" /></div>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Ports</label><input type="text" id="dk-new-ports" class="form-control mono" value="127.0.0.1:8085:80" /></div>
              <div class="form-group"><label class="form-label">RAM Limit</label><input type="text" id="dk-new-ram" class="form-control mono" value="256M" /></div>
            </div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-do-dk-new">${t("common.create")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-dk-new").onclick = async () => {
          const name = (document.getElementById("dk-new-name").value || "").trim();
          const image = (document.getElementById("dk-new-img").value || "").trim();
          const ports = (document.getElementById("dk-new-ports").value || "127.0.0.1:8085").trim();
          const ram = (document.getElementById("dk-new-ram").value || "256M").trim();
          if (!name || !image) return;
          state.containers.push({ id: `c-${Date.now()}`, name, image, status: "running", cpu: "0.2%", ram: `32M / ${ram}`, ports });
          await appendAuditEvent("vbcadmin", "DOCKER_CREATE", `${name} (${image})`);
          closeModal();
          state.dockerTab = "containers";
          renderMain();
          showToast(`${txt("Đã tạo container:", "Created container:")} ${name}`, "ok");
        };
      };
    }
    const btnDockerCompose = document.getElementById("btn-docker-compose");
    if (btnDockerCompose) {
      btnDockerCompose.onclick = () => {
        const sampleYaml = `services:\n  app:\n    image: node:22-alpine\n    restart: unless-stopped\n    ports:\n      - "127.0.0.1:3010:3000"\n    deploy:\n      resources:\n        limits:\n          memory: 512M`;
        openModalXl({
          title: txt("Triển khai Docker Compose v2 (YAML)", "Deploy Docker Compose v2 (YAML)"),
          bodyHtml: `
            <div class="form-group"><label class="form-label">${txt("Tên Stack", "Stack Name")}</label><input type="text" id="dk-comp-name" class="form-control mono" value="vbc-custom-stack" /></div>
            <div class="form-group"><label class="form-label">docker-compose.yml</label><textarea id="dk-comp-yaml" class="form-control mono" rows="10">${esc(sampleYaml)}</textarea></div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-do-dk-compose">${txt("Triển khai Stack", "Deploy Stack")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-dk-compose").onclick = async () => {
          const stack = (document.getElementById("dk-comp-name").value || "vbc-stack").trim();
          state.containers.push({ id: `c-${Date.now()}`, name: `${stack}-app-1`, image: "node:22-alpine", status: "running", cpu: "0.5%", ram: "64M / 512M", ports: "127.0.0.1:3010" });
          await appendAuditEvent("vbcadmin", "DOCKER_COMPOSE_UP", stack);
          closeModal();
          state.dockerTab = "containers";
          renderMain();
          showToast(`${txt("Đã triển khai Compose stack:", "Deployed Compose stack:")} ${stack}`, "ok");
        };
      };
    }
    document.querySelectorAll("[data-deploy-tpl]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.deployTpl;
        const map = {
          "tpl-n8n": { name: "vbc-n8n-stack", image: "n8nio/n8n:latest", ports: "127.0.0.1:5678", ram: "120M / 1024M" },
          "tpl-kuma": { name: "vbc-kuma-1click", image: "louislam/uptime-kuma:1", ports: "127.0.0.1:3005", ram: "96M / 512M" },
          "tpl-redis": { name: "vbc-redis-stack", image: "redis:7.4-alpine", ports: "127.0.0.1:6379", ram: "48M / 256M" },
          "tpl-portainer": { name: "vbc-portainer-ce", image: "portainer/portainer-ce:latest", ports: "127.0.0.1:9443", ram: "88M / 512M" }
        };
        const item = map[id];
        if (!item) return;
        state.containers.push({ id: `c-${Date.now()}`, ...item, status: "running", cpu: "0.4%" });
        await appendAuditEvent("vbcadmin", "DOCKER_TEMPLATE_DEPLOY", item.name);
        state.dockerTab = "containers";
        renderMain();
        showToast(`${txt("Đã triển khai", "Deployed")}: ${item.name}`, "ok");
      };
    });
    document.querySelectorAll("[data-docker-pull]").forEach((btn) => {
      btn.onclick = () => showToast(`${txt("Đã kéo image mới nhất:", "Pulled latest image:")} ${btn.dataset.dockerPull}`, "ok");
    });

    document.querySelectorAll("[data-c-act]").forEach((btn) => {
      btn.onclick = async () => {
        const c = state.containers.find((x) => x.id === btn.dataset.cid);
        if (!c) return;
        const act = btn.dataset.cAct;
        if (act === "delete") {
          state.containers = state.containers.filter((x) => x.id !== c.id);
          await appendAuditEvent("vbcadmin", "DOCKER_DELETE", c.name);
          renderMain();
          showToast(`${txt("Đã xóa container:", "Deleted container:")} ${c.name}`, "warn");
          return;
        }
        c.status = act === "stop" ? "stopped" : "running";
        renderMain();
        showToast(`${c.name}: ${act}`, act === "stop" ? "warn" : "ok");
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
    document.querySelectorAll("[data-c-exec]").forEach((btn) => {
      btn.onclick = () => {
        const c = state.containers.find((x) => x.id === btn.dataset.cExec);
        if (!c) return;
        const history = [`docker exec -it ${c.name} /bin/sh`, `root@${c.name}:/# id`, `uid=0(root) gid=0(root) groups=0(root)`];
        openModalXl({
          title: `Terminal (Exec) - ${c.name}`,
          bodyHtml: `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <button type="button" class="btn btn-xs btn-outline" data-exec-chip="ps aux">ps aux</button>
              <button type="button" class="btn btn-xs btn-outline" data-exec-chip="ls -la /app">ls -la /app</button>
              <button type="button" class="btn btn-xs btn-outline" data-exec-chip="env | sort">env | sort</button>
            </div>
            <pre id="dk-exec-out" class="terminal-output" style="height:200px;background:#090d16;border-radius:6px;margin-bottom:8px">${esc(history.join("\n"))}</pre>
            <div style="display:flex;gap:8px">
              <input type="text" id="dk-exec-inp" class="form-control mono" placeholder="${esc(txt("Nhập lệnh trong container...", "Enter container command..."))}" />
              <button type="button" id="btn-dk-exec-run" class="btn btn-sm btn-primary">${txt("Chạy", "Run")}</button>
            </div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        function runExec(cmd) {
          const clean = (cmd || "").trim();
          if (!clean) return;
          history.push(`root@${c.name}:/# ${clean}`);
          if (clean === "ps aux") history.push("PID   USER     COMMAND\n    1 root     /sbin/docker-init\n   14 app      node server.js");
          else if (clean === "ls -la /app") history.push("drwxr-xr-x 1 root root 4096 Dec 18 17:00 .\n-rw-r--r-- 1 root root  420 Dec 18 17:00 package.json");
          else if (clean.startsWith("env")) history.push(`HOSTNAME=${c.name}\nNODE_ENV=production\nTZ=Asia/Ho_Chi_Minh`);
          else history.push(`[exec] ${clean}: OK (exit 0)`);
          const out = document.getElementById("dk-exec-out");
          out.textContent = history.join("\n");
          out.scrollTop = out.scrollHeight;
        }
        document.querySelectorAll("[data-exec-chip]").forEach((ch) => {
          ch.onclick = () => runExec(ch.dataset.execChip);
        });
        document.getElementById("btn-dk-exec-run").onclick = () => {
          const inp = document.getElementById("dk-exec-inp");
          runExec(inp.value);
          inp.value = "";
        };
      };
    });
    document.querySelectorAll("[data-install-app]").forEach((btn) => {
      btn.onclick = async () => {
        const app = state.appStore.find((a) => a.id === btn.dataset.installApp);
        if (!app) return;
        app.installed = true;
        await appendAuditEvent("vbcadmin", "APP_STORE_DEPLOY", `${app.name} v${app.ver}`);
        renderMain();
        showToast(`${app.name} ${txt("đã sẵn sàng!", "is ready!")}`, "ok");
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
        showToast(txt("Quét FIM hoàn tất: 0 mã độc!", "FIM Scan complete: 0 threats!"), "ok");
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
        showToast(txt("Đã tạo bản sao lưu AES-256!", "AES-256 snapshot created!"), "ok");
      };
    }
    const btnBkConfig = document.getElementById("btn-bk-config");
    if (btnBkConfig) {
      btnBkConfig.onclick = () => {
        openModal({
          title: txt("Cấu hình Cloud Storage 3-2-1", "Configure 3-2-1 Cloud Storage"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Provider</label>
              <select id="bk-prov" class="form-control">
                <option value="Cloudflare R2" ${state.backupTarget.provider === "Cloudflare R2" ? "selected" : ""}>Cloudflare R2</option>
                <option value="Google Drive" ${state.backupTarget.provider === "Google Drive" ? "selected" : ""}>Google Drive</option>
                <option value="AWS S3" ${state.backupTarget.provider === "AWS S3" ? "selected" : ""}>AWS S3</option>
                <option value="SFTP" ${state.backupTarget.provider === "SFTP" ? "selected" : ""}>Remote SFTP</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Bucket / Path</label>
              <input type="text" id="bk-bucket" class="form-control mono" value="${esc(state.backupTarget.bucket)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${txt("Thời gian lưu giữ (ngày)", "Retention Days")}</label>
              <input type="number" id="bk-ret" class="form-control mono" value="${state.backupTarget.retentionDays}" />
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
          state.backupTarget.retentionDays = Number(document.getElementById("bk-ret").value) || 30;
          closeModal();
          renderMain();
          showToast(txt("Đã lưu cấu hình Cloud Storage!", "Saved Cloud Storage config!"), "ok");
        };
      };
    }
    document.querySelectorAll("[data-restore-bk]").forEach((btn) => {
      btn.onclick = () => {
        const bk = state.backups.find((b) => b.id === btn.dataset.restoreBk);
        if (!bk) return;
        openModal({
          title: `${txt("Khôi phục chọn lọc", "Selective Restore")} - ${bk.label}`,
          bodyHtml: `
            <p style="font-size:13px;color:var(--text-muted);margin-bottom:10px">${txt("Chọn thành phần cần giải mã AES-256-GCM và khôi phục:", "Select components to decrypt (AES-256-GCM) and restore:")}</p>
            <div style="display:flex;flex-direction:column;gap:8px">
              <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="rs-web" checked /> <span>${txt("Mã nguồn Web (/var/www)", "Web Root Files (/var/www)")}</span></label>
              <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="rs-db" checked /> <span>${txt("Cơ sở dữ liệu (.sql dump)", "Database Dump (.sql)")}</span></label>
              <label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="rs-cfg" /> <span>${txt("Cấu hình Nginx & SSL", "Nginx & SSL Configs")}</span></label>
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-restore">${txt("Khôi phục ngay", "Restore Selected")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-restore").onclick = async () => {
          const parts = [];
          if (document.getElementById("rs-web").checked) parts.push("Web");
          if (document.getElementById("rs-db").checked) parts.push("DB");
          if (document.getElementById("rs-cfg").checked) parts.push("Nginx");
          await appendAuditEvent("vbcadmin", "BACKUP_RESTORE", `${bk.label} [${parts.join("+") || "Web"}]`);
          closeModal();
          showToast(`${txt("Đã khôi phục", "Restored")}: ${bk.label} (${parts.join(" + ") || "Web"})`, "ok");
        };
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
        showToast(`${txt("Đã chạy", "Executed")}: ${job.name}`, "ok");
      };
    });
    const btnNewCron = document.getElementById("btn-new-cron");
    if (btnNewCron) {
      btnNewCron.onclick = () => {
        const name = prompt(txt("Tên Cron Job:", "Cron Job Name:"), "Cache Warmup");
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

    // Instant Alerts (in Settings)
    document.querySelectorAll("[data-alert-ch]").forEach((chk) => {
      chk.onchange = () => {
        state.alerts[chk.dataset.alertCh] = chk.checked;
      };
    });
    const btnTestAlert = document.getElementById("btn-send-test-alert");
    if (btnTestAlert) {
      btnTestAlert.onclick = async () => {
        await appendAuditEvent("vbcadmin", "ALERT_TEST_SENT", "Telegram / Zalo ZNS");
        showToast(txt("Đã gửi cảnh báo thử nghiệm tới các kênh đang bật!", "Test alert dispatched to enabled channels!"), "ok");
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

    // Dashboard Memo (auto-save to localStorage)
    const memoEl = document.getElementById("dashboard-memo");
    if (memoEl) {
      memoEl.addEventListener("input", (e) => {
        state.memoText = e.target.value;
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("vbc_panel_memo", state.memoText);
        }
      });
    }

    // Files: Upload, Zip/Unzip, Recycle Bin
    const btnUploadFile = document.getElementById("btn-upload-file");
    if (btnUploadFile) {
      btnUploadFile.onclick = () => {
        openModal({
          title: txt("Tải tệp lên thư mục hiện tại", "Upload File to Current Path"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">${txt("Tên tệp", "File Name")}</label>
              <input type="text" id="up-file-name" class="form-control mono" value="app-bundle.tar.gz" />
            </div>
            <div class="form-group">
              <label class="form-label">${txt("Dung lượng giả lập", "Simulated Size")}</label>
              <input type="text" id="up-file-size" class="form-control mono" value="2.4 MB" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-upload">${txt("Tải lên ngay", "Upload Now")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-upload").onclick = async () => {
          const name = (document.getElementById("up-file-name").value || "").trim();
          const size = (document.getElementById("up-file-size").value || "1.0 KB").trim();
          if (!name) return;
          const list = state.fileSystem.entries[state.fileSystem.currentPath];
          list.push({ name, type: "file", perms: "0640", owner: "vbc_example", size, content: "" });
          await appendAuditEvent("vbcadmin", "FILE_UPLOAD", `${state.fileSystem.currentPath}/${name}`);
          closeModal();
          renderMain();
          showToast(`${txt("Đã tải lên", "Uploaded")}: ${name}`, "ok");
        };
      };
    }
    const btnRecycleBin = document.getElementById("btn-recycle-bin");
    if (btnRecycleBin) {
      btnRecycleBin.onclick = () => {
        const rows = state.recycleBin.length
          ? state.recycleBin.map((r) => `
              <tr>
                <td class="mono"><strong>${esc(r.name)}</strong></td>
                <td class="mono">${esc(r.origPath)}</td>
                <td class="mono">${esc(r.size)}</td>
                <td><button type="button" class="btn btn-xs btn-outline" data-restore-rb="${esc(r.id)}">${t("common.restore")}</button></td>
              </tr>
            `).join("")
          : `<tr><td colspan="4" style="text-align:center;color:var(--text-dim)">${txt("Thùng rác trống", "Recycle Bin is empty")}</td></tr>`;
        openModal({
          title: txt("Thùng rác (Recycle Bin)", "Recycle Bin"),
          bodyHtml: `<div class="table-wrap"><table><thead><tr><th>File</th><th>Path</th><th>Size</th><th>${t("common.actions")}</th></tr></thead><tbody>${rows}</tbody></table></div>`,
          footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.querySelectorAll("[data-restore-rb]").forEach((b) => {
          b.onclick = () => {
            const idx = state.recycleBin.findIndex((x) => x.id === b.dataset.restoreRb);
            if (idx >= 0) {
              const item = state.recycleBin.splice(idx, 1)[0];
              const targetList = state.fileSystem.entries[item.origPath] || state.fileSystem.entries["/var/www/example.vn"];
              targetList.push({ name: item.name, type: "file", perms: "0640", owner: "vbc_example", size: item.size, content: "" });
              closeModal();
              renderMain();
              showToast(`${txt("Đã khôi phục", "Restored")}: ${item.name}`, "ok");
            }
          };
        });
      };
    }
    document.querySelectorAll("[data-zip-file]").forEach((btn) => {
      btn.onclick = () => {
        const list = state.fileSystem.entries[state.fileSystem.currentPath];
        const zipName = `${btn.dataset.zipFile}.zip`;
        list.push({ name: zipName, type: "file", perms: "0640", owner: "vbc_example", size: "18.2 KB", content: "" });
        renderMain();
        showToast(`${txt("Đã nén", "Compressed")}: ${zipName}`, "ok");
      };
    });
    document.querySelectorAll("[data-unzip-file]").forEach((btn) => {
      btn.onclick = () => {
        const list = state.fileSystem.entries[state.fileSystem.currentPath];
        const base = btn.dataset.unzipFile.replace(/\.zip$/i, "");
        list.push({ name: base, type: "dir", perms: "0750", owner: "vbc_example", size: "4.0 KB" });
        state.fileSystem.entries[`${state.fileSystem.currentPath}/${base}`] = [];
        renderMain();
        showToast(`${txt("Đã giải nén", "Extracted")}: ${base}/`, "ok");
      };
    });
    document.querySelectorAll("[data-trash-file]").forEach((btn) => {
      btn.onclick = () => {
        const list = state.fileSystem.entries[state.fileSystem.currentPath];
        const idx = list.findIndex((f) => f.name === btn.dataset.trashFile);
        if (idx >= 0) {
          const removed = list.splice(idx, 1)[0];
          state.recycleBin.unshift({
            id: `rb-${Date.now()}`,
            name: removed.name,
            origPath: state.fileSystem.currentPath,
            size: removed.size || "4.0 KB",
            deletedAt: new Date().toISOString().slice(0, 16) + " UTC"
          });
          renderMain();
          showToast(`${txt("Đã chuyển vào Thùng rác", "Moved to Recycle Bin")}: ${removed.name}`, "warn");
        }
      };
    });

    // WP Toolkit
    const btnWpInstall = document.getElementById("btn-wp-install");
    if (btnWpInstall) {
      btnWpInstall.onclick = () => {
        openModal({
          title: txt("Cài đặt WordPress 1-Click", "1-Click WordPress Install"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">${txt("Tên miền", "Domain")}</label>
              <input type="text" id="wp-new-domain" class="form-control" value="blog.example.vn" />
            </div>
            <div class="form-group">
              <label class="form-label">PHP Runtime</label>
              <select id="wp-new-php" class="form-control"><option>PHP 8.3</option><option>PHP 8.2</option></select>
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-wp-install">${txt("Cài đặt ngay", "Install Now")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-wp-install").onclick = async () => {
          const domain = (document.getElementById("wp-new-domain").value || "").trim();
          const php = document.getElementById("wp-new-php").value;
          if (!domain) return;
          state.wpSites.push({
            id: `wp-${Date.now()}`,
            domain,
            version: "6.7.1",
            php,
            adminUser: "wp_admin",
            xmlrpcBlocked: true,
            loginProtected: true,
            editLocked: true,
            redisCache: true,
            autoUpdate: true,
            plugins: [{ name: "Redis Object Cache", ver: "2.5.4", active: true, updateAvail: false }]
          });
          await appendAuditEvent("vbcadmin", "WP_1CLICK_INSTALL", domain);
          closeModal();
          renderMain();
          showToast(`WordPress 6.7.1: ${domain} ${txt("đã cài xong!", "installed!")}`, "ok");
        };
      };
    }
    document.querySelectorAll("[data-wp-sso]").forEach((btn) => {
      btn.onclick = () => showToast(`${txt("Đã tạo phiên SSO wp-admin cho", "WP-Admin SSO token issued for")} ${btn.dataset.wpSso}`, "ok");
    });
    document.querySelectorAll("[data-wp-sec]").forEach((chk) => {
      chk.onchange = () => {
        const [id, key] = chk.dataset.wpSec.split(":");
        const site = state.wpSites.find((s) => s.id === id);
        if (site) {
          site[key] = chk.checked;
          showToast(`${site.domain}: ${key} = ${chk.checked}`, "ok");
        }
      };
    });
    document.querySelectorAll("[data-wp-upd-plugin]").forEach((btn) => {
      btn.onclick = () => {
        const [id, idx] = btn.dataset.wpUpdPlugin.split(":");
        const site = state.wpSites.find((s) => s.id === id);
        if (site && site.plugins[idx]) {
          site.plugins[idx].updateAvail = false;
          site.plugins[idx].ver = "24.0";
          renderMain();
          showToast(`${site.plugins[idx].name}: ${txt("Đã cập nhật!", "Updated!")}`, "ok");
        }
      };
    });
    document.querySelectorAll("[data-wp-tog-plugin]").forEach((btn) => {
      btn.onclick = () => {
        const [id, idx] = btn.dataset.wpTogPlugin.split(":");
        const site = state.wpSites.find((s) => s.id === id);
        if (site && site.plugins[idx]) {
          site.plugins[idx].active = !site.plugins[idx].active;
          renderMain();
        }
      };
    });

    document.querySelectorAll("[data-wp-plugins]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.wpSites.find((s) => s.id === btn.dataset.wpPlugins);
        if (!site) return;
        if (!site.themes) site.themes = [{ name: "GeneratePress", ver: "3.5.1", active: true }, { name: "Twenty Twenty-Five", ver: "1.0", active: false }];
        function renderWpPkgModal() {
          const pRows = site.plugins.map((p, i) => `
            <tr>
              <td><strong>${esc(p.name)}</strong></td>
              <td class="mono">${esc(p.ver)}</td>
              <td>${p.active ? `<span class="badge badge-ok">Active</span>` : `<span class="badge badge-neutral">Inactive</span>`}</td>
              <td><div style="display:flex;gap:6px">
                ${p.updateAvail ? `<button type="button" class="btn btn-xs btn-primary" data-wpm-upd="${i}">${txt("Cập nhật", "Update")}</button>` : ""}
                <button type="button" class="btn btn-xs btn-outline" data-wpm-tog="${i}">${p.active ? txt("Tắt", "Disable") : txt("Bật", "Enable")}</button>
              </div></td>
            </tr>
          `).join("");
          const tRows = site.themes.map((th, i) => `
            <tr>
              <td><strong>${esc(th.name)}</strong></td>
              <td class="mono">${esc(th.ver)}</td>
              <td>${th.active ? `<span class="badge badge-ok">Active</span>` : `<span class="badge badge-neutral">Inactive</span>`}</td>
              <td><button type="button" class="btn btn-xs btn-outline" data-wpt-act="${i}">${th.active ? txt("Đang dùng", "Active") : txt("Kích hoạt", "Activate")}</button></td>
            </tr>
          `).join("");
          openModalXl({
            title: `${txt("Quản lý Plugin & Giao diện", "Plugins & Themes Manager")} - ${site.domain}`,
            bodyHtml: `
              <div style="display:flex;gap:8px;margin-bottom:12px">
                <input type="text" id="wpm-new-slug" class="form-control" placeholder="${esc(txt("Tên plugin cần cài (VD: litespeed-cache)", "Plugin slug to install (e.g. litespeed-cache)"))}" />
                <button type="button" id="btn-wpm-install" class="btn btn-sm btn-primary">${txt("Cài Plugin", "Install Plugin")}</button>
              </div>
              <div class="grid-2">
                <div class="table-wrap"><table><thead><tr><th>Plugin</th><th>Ver</th><th>${t("common.status")}</th><th>${t("common.actions")}</th></tr></thead><tbody>${pRows}</tbody></table></div>
                <div class="table-wrap"><table><thead><tr><th>Theme</th><th>Ver</th><th>${t("common.status")}</th><th>${t("common.actions")}</th></tr></thead><tbody>${tRows}</tbody></table></div>
              </div>
            `,
            footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
          });
          document.getElementById("btn-modal-cancel").onclick = () => { closeModal(); renderMain(); };
          document.getElementById("btn-wpm-install").onclick = () => {
            const slug = (document.getElementById("wpm-new-slug").value || "").trim();
            if (!slug) return;
            site.plugins.push({ name: slug, ver: "1.0.0", active: true, updateAvail: false });
            renderWpPkgModal();
            showToast(`${txt("Đã cài plugin:", "Installed plugin:")} ${slug}`, "ok");
          };
          document.querySelectorAll("[data-wpm-tog]").forEach((b) => {
            b.onclick = () => { const p = site.plugins[b.dataset.wpmTog]; if (p) { p.active = !p.active; renderWpPkgModal(); } };
          });
          document.querySelectorAll("[data-wpm-upd]").forEach((b) => {
            b.onclick = () => { const p = site.plugins[b.dataset.wpmUpd]; if (p) { p.updateAvail = false; p.ver = "24.0"; renderWpPkgModal(); } };
          });
          document.querySelectorAll("[data-wpt-act]").forEach((b) => {
            b.onclick = () => {
              const idx = Number(b.dataset.wptAct);
              site.themes.forEach((th, i) => { th.active = i === idx; });
              renderWpPkgModal();
            };
          });
        }
        renderWpPkgModal();
      };
    });

    document.querySelectorAll("[data-wp-pass]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.wpSites.find((s) => s.id === btn.dataset.wpPass);
        if (!site) return;
        openModal({
          title: `${txt("Đổi mật khẩu WP-Admin", "Reset WP-Admin Password")} - ${site.domain}`,
          bodyHtml: `
            <div class="form-group"><label class="form-label">Admin Username</label><input class="form-control mono" readonly value="${esc(site.adminUser)}" /></div>
            <div class="form-group"><label class="form-label">${txt("Mật khẩu mới (CSPRNG)", "New Password (CSPRNG)")}</label><div style="display:flex;gap:8px"><input type="text" id="wp-pass-inp" class="form-control mono" value="${esc(generateCsprngPassword(24))}" /><button type="button" class="btn btn-xs btn-outline" id="btn-copy-wp-pass">${t("common.copy")}</button></div></div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-save-wp-pass">${t("common.save")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-copy-wp-pass").onclick = () => copyText(document.getElementById("wp-pass-inp").value);
        document.getElementById("btn-save-wp-pass").onclick = async () => {
          await appendAuditEvent("vbcadmin", "WP_ADMIN_PASS_RESET", site.domain);
          closeModal();
          showToast(`${site.domain}: ${txt("Đã cập nhật mật khẩu WP-Admin!", "WP-Admin password updated!")}`, "ok");
        };
      };
    });

    document.querySelectorAll("[data-wp-backup]").forEach((btn) => {
      btn.onclick = () => {
        const site = state.wpSites.find((s) => s.id === btn.dataset.wpBackup);
        if (!site) return;
        openModal({
          title: `${txt("Sao lưu / Nhân bản WordPress", "Backup / Clone WordPress")} - ${site.domain}`,
          bodyHtml: `
            <div class="form-group"><label class="form-label">${txt("Tên miền Staging khi nhân bản", "Staging Domain for Clone")}</label><input type="text" id="wp-clone-dom" class="form-control mono" value="staging.${esc(site.domain)}" /></div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-outline" id="btn-do-wp-bk">${txt("Tạo Backup WP", "Create WP Backup")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-wp-clone">${txt("Nhân bản Staging", "Clone to Staging")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-wp-bk").onclick = async () => {
          state.backups.unshift({ id: `bk-${Date.now()}`, label: `${site.domain} (WP Full)`, target: state.backupTarget.provider, encryption: "AES-256-GCM", size: "285 MB", createdAt: new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC" });
          await appendAuditEvent("vbcadmin", "WP_BACKUP", site.domain);
          closeModal();
          showToast(`${txt("Đã sao lưu WordPress:", "WordPress backed up:")} ${site.domain}`, "ok");
        };
        document.getElementById("btn-do-wp-clone").onclick = async () => {
          const dom = (document.getElementById("wp-clone-dom").value || "").trim();
          if (!dom) return;
          state.wpSites.push({ ...site, id: `wp-${Date.now()}`, domain: dom, plugins: site.plugins.map((p) => ({ ...p })) });
          await appendAuditEvent("vbcadmin", "WP_CLONE_STAGING", dom);
          closeModal();
          renderMain();
          showToast(`${txt("Đã nhân bản sang:", "Cloned to:")} ${dom}`, "ok");
        };
      };
    });

    // FTP
    const btnFtpSavePort = document.getElementById("btn-ftp-save-port");
    if (btnFtpSavePort) {
      btnFtpSavePort.onclick = () => {
        const p = Number(document.getElementById("ftp-port-input").value) || 21;
        state.ftp.port = p;
        showToast(`${txt("Đã lưu cổng FTP:", "Saved FTP Port:")} ${p}`, "ok");
      };
    }
    const btnFtpNew = document.getElementById("btn-ftp-new");
    if (btnFtpNew) {
      btnFtpNew.onclick = () => {
        openModal({
          title: txt("Tạo tài khoản FTP mới", "Create FTP Account"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Username</label>
              <input type="text" id="ftp-new-user" class="form-control mono" value="ftp_media" />
            </div>
            <div class="form-group">
              <label class="form-label">Chroot Path</label>
              <input type="text" id="ftp-new-root" class="form-control mono" value="/var/www/example.vn/public" />
            </div>
            <div class="form-group">
              <label class="form-label">Quota (MB)</label>
              <input type="number" id="ftp-new-quota" class="form-control mono" value="1024" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-ftp-new">${t("common.create")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-ftp-new").onclick = async () => {
          const user = (document.getElementById("ftp-new-user").value || "").trim();
          const root = (document.getElementById("ftp-new-root").value || "").trim();
          const quotaMb = Number(document.getElementById("ftp-new-quota").value) || 1024;
          if (!user) return;
          state.ftp.accounts.push({ id: `ftp-${Date.now()}`, user, root, quotaMb, usedMb: 0, status: "active" });
          await appendAuditEvent("vbcadmin", "FTP_CREATE", user);
          closeModal();
          renderMain();
          showToast(`${txt("Đã tạo FTP:", "Created FTP:")} ${user}`, "ok");
        };
      };
    }
    document.querySelectorAll("[data-ftp-tog]").forEach((chk) => {
      chk.onchange = () => {
        const acc = state.ftp.accounts.find((a) => a.id === chk.dataset.ftpTog);
        if (!acc) return;
        acc.status = chk.checked ? "active" : "disabled";
        renderMain();
        showToast(`${acc.user}: ${acc.status}`, acc.status === "active" ? "ok" : "warn");
      };
    });
    document.querySelectorAll("[data-ftp-pass]").forEach((btn) => {
      btn.onclick = () => {
        const acc = state.ftp.accounts.find((a) => a.id === btn.dataset.ftpPass);
        if (!acc) return;
        openModal({
          title: `${txt("Đổi mật khẩu FTP", "Change FTP Password")}: ${acc.user}`,
          bodyHtml: `<div class="form-group"><label class="form-label">${txt("Mật khẩu mới (CSPRNG)", "New Password (CSPRNG)")}</label><div style="display:flex;gap:8px"><input type="text" id="ftp-pass-inp" class="form-control mono" value="${esc(generateCsprngPassword(20))}" /><button type="button" class="btn btn-xs btn-outline" id="btn-copy-ftp-pass">${t("common.copy")}</button></div></div>`,
          footerHtml: `<button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-save-ftp-pass">${t("common.save")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-copy-ftp-pass").onclick = () => copyText(document.getElementById("ftp-pass-inp").value);
        document.getElementById("btn-save-ftp-pass").onclick = () => { closeModal(); showToast(`${acc.user}: ${txt("Đã đổi mật khẩu FTP!", "FTP password updated!")}`, "ok"); };
      };
    });
    document.querySelectorAll("[data-ftp-edit]").forEach((btn) => {
      btn.onclick = () => {
        const acc = state.ftp.accounts.find((a) => a.id === btn.dataset.ftpEdit);
        if (!acc) return;
        openModal({
          title: `${txt("Sửa Quota & Thư mục", "Edit Quota & Path")}: ${acc.user}`,
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Chroot Path</label>
              <input type="text" id="ftp-edit-root" class="form-control mono" value="${esc(acc.root)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Quota (MB)</label>
              <input type="number" id="ftp-edit-quota" class="form-control mono" value="${acc.quotaMb}" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-ftp-edit">${t("common.save")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-ftp-edit").onclick = () => {
          acc.root = (document.getElementById("ftp-edit-root").value || "").trim() || acc.root;
          acc.quotaMb = Number(document.getElementById("ftp-edit-quota").value) || acc.quotaMb;
          closeModal();
          renderMain();
          showToast(`${acc.user}: ${txt("Đã cập nhật thư mục & quota!", "Path & quota updated!")}`, "ok");
        };
      };
    });
    document.querySelectorAll("[data-ftp-client]").forEach((btn) => {
      btn.onclick = () => {
        const acc = state.ftp.accounts.find((a) => a.id === btn.dataset.ftpClient);
        if (!acc) return;
        openModal({
          title: `${txt("Thông tin kết nối FileZilla", "FileZilla Connection Info")} - ${acc.user}`,
          bodyHtml: `
            <div class="vbc-panel-box" style="margin-bottom:0">
              <div style="display:grid;gap:8px;font-size:13px">
                <div><strong>Host:</strong> <span class="mono">198.51.100.10</span></div>
                <div><strong>Port:</strong> <span class="mono">${state.ftp.port}</span></div>
                <div><strong>Protocol:</strong> <span class="mono">FTP - Explicit TLS (FTPES)</span></div>
                <div><strong>Username:</strong> <span class="mono">${esc(acc.user)}</span></div>
                <div><strong>Chroot Path:</strong> <span class="mono">${esc(acc.root)}</span></div>
              </div>
            </div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-outline" id="btn-copy-fz">${t("common.copy")}</button><button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-copy-fz").onclick = () => copyText(`ftpes://${acc.user}@198.51.100.10:${state.ftp.port}${acc.root}`);
      };
    });
    document.querySelectorAll("[data-ftp-del]").forEach((btn) => {
      btn.onclick = () => {
        state.ftp.accounts = state.ftp.accounts.filter((a) => a.id !== btn.dataset.ftpDel);
        renderMain();
        showToast(txt("Đã xóa tài khoản FTP!", "FTP account deleted!"), "warn");
      };
    });

    // Monitor
    document.querySelectorAll("[data-mon-range]").forEach((btn) => {
      btn.onclick = () => {
        state.monitor.range = btn.dataset.monRange;
        renderMain();
      };
    });
    const togMonRet = document.getElementById("tog-mon-retention");
    if (togMonRet) {
      togMonRet.onchange = () => {
        state.monitor.saveHistory = togMonRet.checked;
        showToast(txt("Đã cập nhật cấu hình lưu lịch sử!", "Updated monitoring retention!"), "ok");
      };
    }
    document.querySelectorAll("[data-kill-pid]").forEach((btn) => {
      btn.onclick = () => {
        const pid = Number(btn.dataset.killPid);
        state.monitor.processes = state.monitor.processes.filter((p) => p.pid !== pid);
        renderMain();
        showToast(`PID ${pid}: ${txt("Đã kết thúc tiến trình", "Process terminated")}`, "warn");
      };
    });

    // WAF
    document.querySelectorAll("[data-waf-rule]").forEach((chk) => {
      chk.onchange = () => {
        const r = state.waf.rules.find((x) => x.id === chk.dataset.wafRule);
        if (r) r.enabled = chk.checked;
      };
    });
    const togWafCf = document.getElementById("tog-waf-cflock");
    if (togWafCf) {
      togWafCf.onchange = () => { state.security.cfOriginLock = togWafCf.checked; };
    }
    const btnBanIp = document.getElementById("btn-waf-ban-ip");
    if (btnBanIp) {
      btnBanIp.onclick = () => {
        const ip = (document.getElementById("waf-ip-input").value || "").trim();
        if (!ip) return;
        if (!state.waf.ipBlacklist.includes(ip)) state.waf.ipBlacklist.push(ip);
        renderMain();
        showToast(`${txt("Đã chặn IP:", "Banned IP:")} ${ip}`, "warn");
      };
    }
    const btnAllowIp = document.getElementById("btn-waf-allow-ip");
    if (btnAllowIp) {
      btnAllowIp.onclick = () => {
        const ip = (document.getElementById("waf-ip-input").value || "").trim();
        if (!ip) return;
        if (!state.waf.ipWhitelist.includes(ip)) state.waf.ipWhitelist.push(ip);
        renderMain();
        showToast(`${txt("Đã thêm Whitelist:", "Whitelisted IP:")} ${ip}`, "ok");
      };
    }
    document.querySelectorAll("[data-waf-del-ban]").forEach((btn) => {
      btn.onclick = () => {
        state.waf.ipBlacklist = state.waf.ipBlacklist.filter((x) => x !== btn.dataset.wafDelBan);
        renderMain();
      };
    });
    document.querySelectorAll("[data-waf-del-allow]").forEach((btn) => {
      btn.onclick = () => {
        state.waf.ipWhitelist = state.waf.ipWhitelist.filter((x) => x !== btn.dataset.wafDelAllow);
        renderMain();
      };
    });

    // Mail Server
    const btnMailNew = document.getElementById("btn-mail-new");
    if (btnMailNew) {
      btnMailNew.onclick = () => {
        openModal({
          title: txt("Tạo Hộp thư Email mới", "Create New Mailbox"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="text" id="mail-new-addr" class="form-control mono" value="sales@example.vn" />
            </div>
            <div class="form-group">
              <label class="form-label">Quota (MB)</label>
              <input type="number" id="mail-new-quota" class="form-control mono" value="2048" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-mail-new">${t("common.create")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-mail-new").onclick = async () => {
          const email = (document.getElementById("mail-new-addr").value || "").trim();
          const quotaMb = Number(document.getElementById("mail-new-quota").value) || 1024;
          if (!email) return;
          state.mail.mailboxes.push({ id: `mb-${Date.now()}`, email, quotaMb, usedMb: 0, status: "active" });
          await appendAuditEvent("vbcadmin", "MAILBOX_CREATE", email);
          closeModal();
          renderMain();
          showToast(`${txt("Đã tạo hộp thư:", "Created mailbox:")} ${email}`, "ok");
        };
      };
    }
    const btnMailDns = document.getElementById("btn-mail-dns");
    if (btnMailDns) {
      btnMailDns.onclick = () => {
        const d = state.mail.dnsRecords;
        openModal({
          title: txt("Kiểm tra & Xem MX / SPF / DKIM / DMARC", "Inspect MX / SPF / DKIM / DMARC"),
          bodyHtml: `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${[["MX", d.mx], ["SPF", d.spf], ["DKIM", d.dkim], ["DMARC", d.dmarc]].map(([k, val]) => `
                <div class="card" style="padding:10px 12px">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                    <span class="dns-badge">${k}</span>
                    <button type="button" class="btn btn-xs btn-outline" data-copy-val="${esc(val)}">${t("common.copy")}</button>
                  </div>
                  <div class="mono" style="font-size:11.5px;word-break:break-all">${esc(val)}</div>
                </div>
              `).join("")}
            </div>
          `,
          footerHtml: `<button type="button" class="btn btn-sm btn-primary" id="btn-modal-cancel">${t("common.close")}</button>`
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.querySelectorAll("[data-copy-val]").forEach((b) => {
          b.onclick = () => copyText(b.dataset.copyVal);
        });
      };
    }
    const btnMailTest = document.getElementById("btn-mail-test");
    if (btnMailTest) {
      btnMailTest.onclick = () => showToast(txt("Đã gửi email kiểm thử qua Postfix (TLS + DKIM)!", "Test email dispatched via Postfix (TLS + DKIM)!"), "ok");
    }
    document.querySelectorAll("[data-del-mailbox]").forEach((btn) => {
      btn.onclick = () => {
        state.mail.mailboxes = state.mail.mailboxes.filter((m) => m.id !== btn.dataset.delMailbox);
        renderMain();
        showToast(txt("Đã xóa hộp thư!", "Mailbox deleted!"), "warn");
      };
    });

    // Domains & DNS
    const dnsDomSel = document.getElementById("dns-domain-select");
    if (dnsDomSel) {
      dnsDomSel.onchange = (e) => {
        state.domains.selectedDomain = e.target.value;
        renderMain();
      };
    }
    const btnDnsAdd = document.getElementById("btn-dns-add");
    if (btnDnsAdd) {
      btnDnsAdd.onclick = () => {
        openModal({
          title: `${txt("Thêm bản ghi DNS", "Add DNS Record")} (${state.domains.selectedDomain})`,
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">Type</label>
              <select id="dns-new-type" class="form-control"><option>A</option><option>AAAA</option><option>CNAME</option><option>MX</option><option>TXT</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Name</label>
              <input type="text" id="dns-new-name" class="form-control mono" value="api" />
            </div>
            <div class="form-group">
              <label class="form-label">Value</label>
              <input type="text" id="dns-new-val" class="form-control mono" value="198.51.100.10" />
            </div>
            <div class="form-group">
              <label class="form-label">TTL</label>
              <input type="number" id="dns-new-ttl" class="form-control mono" value="300" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-dns-add">${t("common.create")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-dns-add").onclick = () => {
          const type = document.getElementById("dns-new-type").value;
          const name = (document.getElementById("dns-new-name").value || "@").trim();
          const value = (document.getElementById("dns-new-val").value || "").trim();
          const ttl = Number(document.getElementById("dns-new-ttl").value) || 300;
          if (!value) return;
          const list = state.domains.recordsByDomain[state.domains.selectedDomain];
          list.push({ id: `dns-${Date.now()}`, type, name, value, ttl, proxied: type === "A" || type === "CNAME" });
          closeModal();
          renderMain();
          showToast(`${txt("Đã thêm bản ghi", "Added DNS record")}: ${type} ${name}`, "ok");
        };
      };
    }
    document.querySelectorAll("[data-dns-proxy]").forEach((chk) => {
      chk.onchange = () => {
        const list = state.domains.recordsByDomain[state.domains.selectedDomain] || [];
        const rec = list.find((r) => r.id === chk.dataset.dnsProxy);
        if (rec) rec.proxied = chk.checked;
      };
    });
    document.querySelectorAll("[data-dns-del]").forEach((btn) => {
      btn.onclick = () => {
        const dom = state.domains.selectedDomain;
        state.domains.recordsByDomain[dom] = state.domains.recordsByDomain[dom].filter((r) => r.id !== btn.dataset.dnsDel);
        renderMain();
      };
    });

    // App Store
    const appSearch = document.getElementById("appstore-search");
    if (appSearch) {
      appSearch.oninput = (e) => {
        state.appStoreSearch = e.target.value;
        renderMain();
        const nextInp = document.getElementById("appstore-search");
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      };
    }
    document.querySelectorAll("[data-app-cat]").forEach((btn) => {
      btn.onclick = () => {
        state.appStoreCategory = btn.dataset.appCat;
        renderMain();
      };
    });
    document.querySelectorAll("[data-app-config]").forEach((btn) => {
      btn.onclick = () => {
        const app = state.appStore.find((a) => a.id === btn.dataset.appConfig);
        if (app) showToast(`${app.name} v${app.ver}: ${txt("Cấu hình mặc định đang hoạt động tối ưu.", "Default hardened config active.")}`, "ok");
      };
    });
    document.querySelectorAll("[data-app-uninstall]").forEach((btn) => {
      btn.onclick = async () => {
        const app = state.appStore.find((a) => a.id === btn.dataset.appUninstall);
        if (!app) return;
        app.installed = false;
        await appendAuditEvent("vbcadmin", "APP_UNINSTALL", app.name);
        renderMain();
        showToast(`${app.name}: ${txt("Đã gỡ cài đặt", "Uninstalled")}`, "warn");
      };
    });

    // Panel Settings
    const btnSaveSet = document.getElementById("btn-save-settings");
    if (btnSaveSet) {
      btnSaveSet.onclick = async () => {
        state.panelSettings.alias = document.getElementById("set-alias").value.trim() || state.panelSettings.alias;
        state.panelSettings.port = Number(document.getElementById("set-port").value) || 8443;
        state.panelSettings.entrance = document.getElementById("set-entrance").value.trim() || "/vbc-9f4a2c";
        state.panelSettings.ipWhitelist = document.getElementById("set-ip-whitelist").value.trim();
        state.panelSettings.sessionTimeoutMin = Number(document.getElementById("set-timeout").value) || 30;
        await appendAuditEvent("vbcadmin", "SETTINGS_UPDATE", `port:${state.panelSettings.port}`);
        showToast(txt("Đã lưu cài đặt Panel!", "Panel settings saved!"), "ok");
      };
    }
    const btnRotateEnt = document.getElementById("btn-rotate-entrance");
    if (btnRotateEnt) {
      btnRotateEnt.onclick = () => {
        const rand = Math.random().toString(16).slice(2, 8);
        state.panelSettings.entrance = `/vbc-${rand}`;
        renderMain();
        showToast(`${txt("Đã xoay vòng đường dẫn ẩn:", "Rotated Stealth Entrance:")} ${state.panelSettings.entrance}`, "ok");
      };
    }
    const togSetTotp = document.getElementById("tog-set-totp");
    if (togSetTotp) {
      togSetTotp.onchange = () => {
        state.panelSettings.totpEnabled = togSetTotp.checked;
        renderMain();
      };
    }
    const togSetApi = document.getElementById("tog-set-api");
    if (togSetApi) {
      togSetApi.onchange = () => {
        state.panelSettings.apiKeyEnabled = togSetApi.checked;
        renderMain();
      };
    }
    const btnCopyApiKey = document.getElementById("btn-copy-apikey");
    if (btnCopyApiKey) {
      btnCopyApiKey.onclick = () => copyText(state.panelSettings.apiKey);
    }
    const btnChgPass = document.getElementById("btn-change-admin-pass");
    if (btnChgPass) {
      btnChgPass.onclick = () => {
        openModal({
          title: txt("Đổi mật khẩu Admin", "Change Admin Password"),
          bodyHtml: `
            <div class="form-group">
              <label class="form-label">${txt("Mật khẩu mới (CSPRNG)", "New Password (CSPRNG)")}</label>
              <input type="text" id="set-new-pass" class="form-control mono" value="${esc(generateCsprngPassword(24))}" />
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-sm btn-ghost" id="btn-modal-cancel">${t("common.cancel")}</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-do-chg-pass">${t("common.save")}</button>
          `
        });
        document.getElementById("btn-modal-cancel").onclick = closeModal;
        document.getElementById("btn-do-chg-pass").onclick = () => {
          closeModal();
          showToast(txt("Đã cập nhật mật khẩu Admin!", "Admin password updated!"), "ok");
        };
      };
    }
  }

  // =========================================================================
  // 13. VBC AI SYSADMIN COPILOT DRAWER (0-API BUILT-IN + GEMINI + OPENAI)
  // =========================================================================
  function renderAiQuickPrompts() {
    const prompts = state.lang === "vi"
      ? [
          { label: "Tạo Nginx WAF Config", q: "Tạo cấu hình Nginx Reverse Proxy + L7 WAF cho Node.js port 3001" },
          { label: "Xử lý CPU/RAM cao", q: "Hướng dẫn kiểm tra và xử lý khi CPU hoặc RAM VPS tăng cao" },
          { label: "Bật Cloudflare mTLS", q: "Cách khóa IP gốc VPS chỉ cho phép Cloudflare qua mTLS" }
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
          "Xin chào! Tôi là VBC AI SysAdmin Copilot. Bạn có thể hỏi về Nginx, WAF, SSL mTLS, Docker hoặc nhập API Key Gemini/OpenAI ở trên.",
          "Hello! I am VBC AI SysAdmin Copilot. Ask me about Nginx, WAF, SSL mTLS, Docker, or connect your Gemini/OpenAI API key above."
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
        txt("Cấu hình Nginx Reverse Proxy + L7 Rate-Limit đề xuất:", "Recommended Nginx Reverse Proxy + L7 Rate-Limit config:"),
        "limit_req_zone $binary_remote_addr zone=vbc_cc:10m rate=20r/s;",
        "server {",
        "  listen 443 ssl http2;",
        "  server_name example.vn;",
        "  limit_req zone=vbc_cc burst=40 nodelay;",
        "  location / { proxy_pass http://127.0.0.1:3001; }",
        "}",
        txt("Chạy `nginx -t && systemctl reload nginx` để áp dụng.", "Run `nginx -t && systemctl reload nginx` to apply.")
      ].join("\n");
    }
    if (p.includes("cpu") || p.includes("ram") || p.includes("memory")) {
      return [
        txt("Quy trình kiểm tra nhanh CPU/RAM cao:", "Quick high CPU/RAM triage commands:"),
        "1. ps aux --sort=-%cpu | head -n 10",
        "2. free -m && vmstat 1 5",
        "3. ss -s (kiểm tra kết nối mạng / SYN flood)",
        "4. docker stats --no-stream"
      ].join("\n");
    }
    if (p.includes("cloudflare") || p.includes("mtls") || p.includes("origin")) {
      return [
        txt("Khóa IP gốc Cloudflare (Lớp 2):", "Cloudflare Origin IP Lock (Layer 2):"),
        "1. Bật Authenticated Origin Pulls trên Cloudflare Dashboard.",
        "2. Thêm `ssl_verify_client on;` trong Nginx với origin-pull-ca.pem.",
        "3. Chỉ cho phép dải IP Cloudflare truy cập cổng 80/443 trong UFW."
      ].join("\n");
    }
    return txt(
      `[0-API Copilot] Gợi ý cho "${prompt}":\n- Kiểm tra trạng thái: vbc info\n- Kiểm tra cổng: ss -tulnp\n- Kiểm tra nhật ký: journalctl -u nginx -n 50`,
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
        ? txt("Chưa nhập API Key. Đang dùng 0-API Built-in Engine:\n\n", "No API Key provided. Using 0-API Built-in Engine:\n\n") + builtinAiAnswer(q)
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
    const btnCopyInst = document.getElementById("btn-copy-installer");
    if (btnCopyInst) {
      btnCopyInst.onclick = () => {
        copyText(document.getElementById("installer-cmd").textContent);
      };
    }
    const btnPreviewInstall = document.getElementById("btn-preview-install-output");
    if (btnPreviewInstall) btnPreviewInstall.onclick = openInstallOutputModal;
    const legacyConnectTop = document.getElementById("btn-open-connect-top");
    if (legacyConnectTop) legacyConnectTop.onclick = openInstallOutputModal;
    const legacyConnectNode = document.getElementById("btn-connect-node");
    if (legacyConnectNode) legacyConnectNode.onclick = openInstallOutputModal;
    const legacyNodeSelect = document.getElementById("topbar-node-select");
    if (legacyNodeSelect) legacyNodeSelect.onchange = () => {};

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

    const toggleSidebarRail = () => {
      state.sidebarRail = !state.sidebarRail;
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("vbc_sidebar_rail", state.sidebarRail ? "1" : "0");
      }
      hideRailTooltip();
      syncChrome();
    };
    const btnCollapseSidebar = document.getElementById("btn-collapse-sidebar");
    if (btnCollapseSidebar) btnCollapseSidebar.onclick = toggleSidebarRail;
    const btnRailBottom = document.getElementById("btn-rail-bottom");
    if (btnRailBottom) btnRailBottom.onclick = toggleSidebarRail;

    const btnRailSearch = document.getElementById("btn-rail-search");
    if (btnRailSearch) {
      btnRailSearch.onclick = () => {
        state.sidebarRail = false;
        if (typeof localStorage !== "undefined") {
          localStorage.setItem("vbc_sidebar_rail", "0");
        }
        hideRailTooltip();
        syncChrome();
        const inp = document.getElementById("sidebar-search");
        if (inp) {
          inp.focus();
          inp.select();
        }
      };
    }

    const sidebarSearch = document.getElementById("sidebar-search");
    if (sidebarSearch) {
      sidebarSearch.addEventListener("input", (e) => {
        state.sidebarFilter = e.target.value;
        renderSidebar();
      });
    }
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.VBCPanelV2?.openCommandPalette) {
          window.VBCPanelV2.openCommandPalette(getViewsCtx());
        } else {
          const inp = document.getElementById("sidebar-search");
          if (inp) {
            document.getElementById("sidebar").classList.add("open");
            inp.focus();
            inp.select();
          }
        }
      }
    });

    const btnCmdPalette = document.getElementById("btn-cmd-palette");
    if (btnCmdPalette) {
      btnCmdPalette.onclick = () => {
        if (window.VBCPanelV2?.openCommandPalette) {
          window.VBCPanelV2.openCommandPalette(getViewsCtx());
        } else {
          const inp = document.getElementById("sidebar-search");
          if (inp) {
            document.getElementById("sidebar").classList.add("open");
            inp.focus();
            inp.select();
          }
        }
      };
    }

    const btnPanicMode = document.getElementById("btn-panic-mode");
    if (btnPanicMode) {
      btnPanicMode.onclick = () => {
        window.VBCPanelV2?.togglePanicMode(getViewsCtx());
      };
    }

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
        badge.textContent = txt("Động cơ AI Nội bộ (0-API)", "0-API Built-in Engine");
      } else {
        ext.classList.remove("hidden");
        if (state.aiProvider === "gemini") {
          ep.classList.add("hidden");
          mdl.value = "gemini-2.0-flash";
          badge.textContent = "Google Gemini API";
        } else {
          ep.classList.remove("hidden");
          mdl.value = "gpt-4o-mini";
          badge.textContent = txt("Cổng OpenAI Tương thích", "OpenAI-Compatible API");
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
      if (Array.isArray(state.metrics.netHistory)) {
        state.metrics.netHistory.push(Math.round(state.metrics.netOutMbps));
        if (state.metrics.netHistory.length > 12) state.metrics.netHistory.shift();
      }
      if (state.activeModule === "dashboard") {
        const activeEl = document.activeElement;
        if (!activeEl || activeEl.id !== "dashboard-memo") {
          renderMain();
        }
      }
    }, 3500);
  }

  // =========================================================================
  // 15. BOOTSTRAP
  // =========================================================================
  async function init() {
    try {
      await initDemoAuditChain();
    } catch (_) {
      state.auditChain = [];
    }
    await detectMode();
    wireGlobalEvents();
    renderAll();
    startDemoTelemetryTick();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
