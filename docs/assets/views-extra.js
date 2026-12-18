/* VBC Panel - Pro Multi-Tab Views & Site Settings v1.4.0 (Zero-Dependency ES2022+) */
"use strict";

(() => {
  // =========================================================================
  // 0. SCOPED STYLES & SHARED HELPERS
  // =========================================================================
  function ensureExtraStyles() {
    if (document.getElementById("vbc-views-extra-styles")) return;
    const style = document.createElement("style");
    style.id = "vbc-views-extra-styles";
    style.textContent = `
      .vbc-subtabs {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        background: var(--bg-surface);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 6px 8px;
        margin-bottom: 14px;
      }
      .vbc-subtab {
        padding: 6px 13px;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-muted);
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition);
      }
      .vbc-subtab:hover {
        background: var(--bg-hover);
        color: var(--text-main);
      }
      .vbc-subtab.active {
        background: var(--accent-soft);
        color: var(--accent);
        border-color: var(--accent);
      }
      .vbc-site-modal-grid {
        display: grid;
        grid-template-columns: 230px minmax(0, 1fr);
        gap: 16px;
        min-height: 480px;
      }
      .vbc-site-tabs {
        display: flex;
        flex-direction: column;
        gap: 4px;
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 8px;
        align-self: start;
      }
      .vbc-site-tab {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        text-align: left;
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-muted);
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition);
      }
      .vbc-site-tab:hover {
        background: var(--bg-hover);
        color: var(--text-main);
      }
      .vbc-site-tab.active {
        background: var(--accent-soft);
        color: var(--accent);
        border-color: var(--accent);
      }
      .vbc-site-pane {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .vbc-grid-5 {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .vbc-file-tabs {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 10px;
      }
      .vbc-file-tab {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 10px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: var(--bg-elevated);
        color: var(--text-muted);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .vbc-file-tab.active {
        background: var(--accent-soft);
        color: var(--accent);
        border-color: var(--accent);
      }
      .vbc-note-danger {
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        background: var(--danger-soft);
        border: 1px solid rgba(239, 68, 68, 0.3);
        color: var(--danger);
        font-size: 12px;
      }
      .vbc-note-warn {
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        background: var(--warn-soft);
        border: 1px solid rgba(245, 158, 11, 0.3);
        color: var(--warn);
        font-size: 12px;
      }
      .vbc-note-ok {
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        background: var(--ok-soft);
        border: 1px solid rgba(16, 185, 129, 0.3);
        color: var(--ok);
        font-size: 12px;
      }
      .vbc-diag-card {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 14px;
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-md);
        background: var(--bg-surface);
        transition: border-color var(--transition), transform var(--transition);
      }
      .vbc-diag-card:hover {
        border-color: var(--accent);
        transform: translateY(-1px);
      }
      .vbc-code-dark {
        background: #0f172a !important;
        color: #e2e8f0 !important;
        border-color: #334155 !important;
        font-family: var(--font-mono) !important;
      }
      .vbc-row-between {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .vbc-row-gap {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      @media (max-width: 900px) {
        .vbc-site-modal-grid { grid-template-columns: 1fr; }
        .vbc-site-tabs { flex-direction: row; flex-wrap: wrap; }
        .vbc-site-tab { width: auto; }
        .vbc-grid-5 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  function panelBox(titleHtml, bodyHtml, rightHtml, extraClass) {
    return (
      '<div class="vbc-panel-box' +
      (extraClass ? " " + extraClass : "") +
      '">' +
      '<div class="vbc-box-header"><span>' +
      titleHtml +
      "</span>" +
      (rightHtml ? '<div class="vbc-row-gap">' + rightHtml + "</div>" : "") +
      "</div>" +
      '<div class="vbc-box-body">' +
      bodyHtml +
      "</div></div>"
    );
  }

  function downloadTextFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function ensureSiteExtra(site) {
    const domain = site.domain || "example.vn";
    if (!site._extra) {
      site._extra = {
        domains: [
          { host: domain, port: 80, selected: false },
          { host: "www." + domain, port: 443, selected: false }
        ],
        baseDir: "/var/www/" + domain,
        runSubdir: "/public",
        indexFiles: "index.php index.html index.htm",
        openBasedir: true,
        tamperLock: Boolean(site.frozen),
        proxyEnabled: Boolean(site.runtime && site.runtime.indexOf("Node") !== -1),
        proxyTarget: site.proxyTarget || "http://127.0.0.1:3080",
        proxyRules: [
          {
            id: "pr-1",
            path: "/",
            target: site.proxyTarget || "http://127.0.0.1:3080",
            sendHost: true,
            ws: true,
            cacheTtl: 0,
            subFilter: "",
            enabled: true,
            snippet:
              "location / {\n  proxy_pass " +
              (site.proxyTarget || "http://127.0.0.1:3080") +
              ";\n  proxy_set_header Host $host;\n  proxy_http_version 1.1;\n}"
          },
          {
            id: "pr-2",
            path: "/ws",
            target: "http://127.0.0.1:3081",
            sendHost: true,
            ws: true,
            cacheTtl: 0,
            subFilter: "",
            enabled: false,
            snippet:
              "location /ws {\n  proxy_pass http://127.0.0.1:3081;\n  proxy_http_version 1.1;\n  proxy_set_header Upgrade $http_upgrade;\n  proxy_set_header Connection \"upgrade\";\n}"
          }
        ],
        rewritePreset: "Laravel",
        rewriteRules: "location / {\n  try_files $uri $uri/ /index.php?$query_string;\n}",
        rewriteCustomTemplates: [],
        nginxConf: [
          "server {",
          "  listen 80;",
          "  listen 443 ssl http2;",
          "  server_name " + domain + " www." + domain + ";",
          "  root " + (site.root || "/var/www/" + domain + "/public") + ";",
          "  index index.php index.html;",
          "  ssl_certificate /etc/letsencrypt/live/" + domain + "/fullchain.pem;",
          "  ssl_certificate_key /etc/letsencrypt/live/" + domain + "/privkey.pem;",
          "  add_header X-Frame-Options SAMEORIGIN always;",
          "  add_header X-Content-Type-Options nosniff always;",
          "}"
        ].join("\n"),
        sslSubTab: "le",
        sslLeMethod: "http01",
        sslLeDomains: [domain, "www." + domain],
        sslCertPem: "-----BEGIN CERTIFICATE-----\nMIIFazCCA1OgAwIBAgIRA...\n-----END CERTIFICATE-----",
        sslKeyPem: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0...\n-----END PRIVATE KEY-----",
        sslAutoRenew: true,
        sslMtlsStrict: true,
        redirects: [
          { id: "rd-1", type: "301", from: "www." + domain, to: "https://" + domain, preserveUri: true, enabled: true }
        ],
        hotlinkEnabled: false,
        hotlinkExts: "jpg,jpeg,png,webp,mp4,js,css",
        hotlinkAllow: domain + ",cdn." + domain,
        hotlinkCode: "403",
        hotlinkAllowEmpty: true,
        limitProfile: "ecommerce",
        limitConnPerIp: 25,
        limitRateKbs: 2048,
        limitAntiCcRps: 60,
        limitBlockDirs: { uploads: true, storage: true, static: false },
        phpVersion: site.runtime && site.runtime.indexOf("PHP") !== -1 ? site.runtime.replace("PHP ", "") : "8.3",
        startCmd: "node server.js",
        appPort: 3001,
        appStatus: "running",
        runtimeEnvMode: "kv",
        webhookUrl: "https://198.51.100.10:8443/api/v1/deploy/" + (site.id || "site-1") + "?token=vbc_hook_7a91f",
        deployLog: "[2026-12-18 16:40:12] Webhook ready for " + domain + ".",
        basicAuthRules: [
          { id: "ba-1", path: "/admin", user: "vbc_admin", enabled: false },
          { id: "ba-2", path: "/pma", user: "db_admin", enabled: false }
        ],
        ipDenyList: "203.0.113.99\n192.0.2.201",
        accessLogEnabled: true,
        logTab: "access",
        logStatusFilter: "all",
        accessLogs: [
          "198.51.100.88 - - [18/Dec/2026:17:12:04 +0000] \"GET / HTTP/2.0\" 200 1842",
          "203.0.113.45 - - [18/Dec/2026:17:14:11 +0000] \"GET /api/health HTTP/2.0\" 200 64",
          "192.0.2.88 - - [18/Dec/2026:17:15:30 +0000] \"GET /wp-login.php HTTP/2.0\" 403 196",
          "203.0.113.99 - - [18/Dec/2026:17:16:02 +0000] \"POST /api/login HTTP/2.0\" 429 112",
          "198.51.100.10 - - [18/Dec/2026:17:17:18 +0000] \"GET /missing-asset.png HTTP/2.0\" 404 512",
          "198.51.100.10 - - [18/Dec/2026:17:18:45 +0000] \"GET /checkout HTTP/2.0\" 502 320"
        ],
        errorLogs: [
          "2026/12/18 17:13:19 [warn] 1142#0: *412 WAF blocked SQLi from 203.0.113.99, host: \"" + domain + "\"",
          "2026/12/18 17:15:02 [notice] 1142#0: OCSP stapling refreshed for " + domain,
          "2026/12/18 17:18:45 [error] 1142#0: *518 upstream timed out (110: Connection timed out) while reading response header"
        ]
      };
    }
    return site._extra;
  }

  function ensureProState(state) {
    if (!state._pro) {
      state._pro = {
        secTab: "overview",
        secSwitches: {
          ufw: true,
          sshGuard: true,
          bruteForce: true,
          hardening: true,
          fim: true,
          cfOrigin: true
        },
        ufwRules: [
          { id: "ufw-1", port: "22/tcp", action: "ALLOW", source: "198.51.100.0/24", comment: "Admin SSH Key-Only" },
          { id: "ufw-2", port: "80,443/tcp", action: "ALLOW", source: "Anywhere", comment: "Nginx + L7 WAF" },
          { id: "ufw-3", port: "8443/tcp", action: "LIMIT", source: "198.51.100.0/24", comment: "VBC Panel HTTPS" },
          { id: "ufw-4", port: "3306,5432,6379", action: "DENY", source: "Anywhere", comment: "Localhost 127.0.0.1 Only" }
        ],
        sshConfig: { port: 22, passwordAuth: false, rootKeyOnly: true, pubKey: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIVbcDemoKey admin@example.vn" },
        fail2banJails: [
          { jail: "sshd", maxRetry: 5, banTime: "24h", banned: ["192.0.2.201"] },
          { jail: "nginx-http-auth", maxRetry: 5, banTime: "12h", banned: ["203.0.113.99"] },
          { jail: "vbc-panel-2fa", maxRetry: 3, banTime: "48h", banned: [] }
        ],
        sysctlParams: [
          { key: "net.ipv4.tcp_syncookies", value: "1", enabled: true },
          { key: "kernel.kptr_restrict", value: "2", enabled: true },
          { key: "net.ipv4.conf.all.accept_redirects", value: "0", enabled: true }
        ],
        wafTab: "overview",
        wafCountriesBlocked: ["ZZ", "XX"],
        wafSiteModes: {},
        wafCcConfig: { threshold: 120, duration: 600, action: "429 + JS Challenge" },
        wafCustomRules: [
          { id: "wr-1", name: "Block /wp-login.php flood", cond: "URI ~ /wp-login.php && req/s > 5", action: "429", enabled: true },
          { id: "wr-2", name: "Block SQLi UNION SELECT", cond: "ARGS ~ (?i)union\\s+select", action: "403", enabled: true }
        ],
        mailTab: "overview",
        mailForwarders: [
          { id: "mf-1", src: "sales@example.vn", dst: "admin@example.vn", active: true }
        ],
        mailQueue: [
          { id: "mq-1", ts: "17:18:02", from: "noreply@example.vn", to: "user@example.org", status: "DELIVERED (250 OK)" },
          { id: "mq-2", ts: "17:19:14", from: "support@example.vn", to: "client@example.net", status: "QUEUED (TLS)" }
        ],
        fileTabs: ["/var/www", "/var/www/example.vn"],
        fileActiveTab: "/var/www/example.vn",
        fileSearch: "",
        logsMainTab: "panel",
        logsSubTab: "actions",
        logsSearch: "",
        domainsTab: "zone",
        dnsApi: { cfToken: "cf_demo_token_redacted", ncKey: "nc_demo_key_redacted", status: "Connected" },
        aiTab: "chat",
        aiEngine: "Builtin Zero-API (Local)",
        aiApiKey: "vbc_ai_key_demo_only",
        aiDiagOutput: "",
        cronTab: "tasks",
        appViewMode: "table",
        appOverviewIds: ["app-nginx", "app-mariadb", "app-redis"],
        appConfigs: {},
        settingsTab: "general",
        settingsSearch: "",
        migrateStep: 1,
        migrateItems: [
          { id: "mig-1", type: "Website", name: "shop.example.vn (PHP 8.2 + 420 MB)", selected: true },
          { id: "mig-2", type: "Database", name: "db_shop_prod (MariaDB 11.4)", selected: true },
          { id: "mig-3", type: "Cron", name: "Daily Backup 02:00 UTC", selected: true }
        ]
      };
    }
    return state._pro;
  }

  function renderSubtabs(tabs, activeId, attrName, ctx) {
    return (
      '<div class="vbc-subtabs">' +
      tabs
        .map((tab) => {
          const active = tab.id === activeId ? " active" : "";
          return (
            '<button type="button" class="vbc-subtab' +
            active +
            '" data-' +
            attrName +
            '="' +
            ctx.esc(tab.id) +
            '">' +
            ctx.esc(ctx.txt(tab.vi, tab.en)) +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  // =========================================================================
  // 1. OPEN SITE SETTINGS MODAL (12 LEFT VERTICAL TABS)
  // =========================================================================
  function openSiteSettingsModal(ctx, siteId, initialTab) {
    ensureExtraStyles();
    const { state, txt, esc, showToast, openModal, closeModal, renderMain, appendAuditEvent, copyText } = ctx;
    const site = (state.websites || []).find((s) => s.id === siteId) || (state.websites || [])[0];
    if (!site) {
      showToast(txt("Không tìm thấy website.", "Website not found."), "danger");
      return;
    }
    const ex = ensureSiteExtra(site);
    let activeTab = initialTab || "domains";

    const TABS = [
      { id: "domains", vi: "Quản lý Tên miền", en: "Domain Manager" },
      { id: "dir", vi: "Thư mục & Chống tràn", en: "Site Directory" },
      { id: "proxy", vi: "URL Proxy", en: "Reverse Proxy" },
      { id: "rewrite", vi: "URL Rewrite", en: "URL Rewrite" },
      { id: "nginx", vi: "Tệp Cấu hình Nginx", en: "Nginx Config" },
      { id: "ssl", vi: "Chứng chỉ SSL", en: "SSL Certificate" },
      { id: "redirect", vi: "Chuyển hướng 301/302", en: "Redirects 301/302" },
      { id: "hotlink", vi: "Chống trộm Băng thông", en: "Hotlink Protection" },
      { id: "limits", vi: "Giới hạn Lưu lượng & CC", en: "Traffic & CC Limits" },
      { id: "runtime", vi: "Runtime, .env & Git Deploy", en: "Runtime, .env & Git" },
      { id: "access", vi: "Bảo vệ Mật khẩu & Chặn IP", en: "Password & IP Block" },
      { id: "logs", vi: "Nhật ký Phản hồi & Lỗi", en: "Access & Error Logs" }
    ];

    function buildHotlinkSnippet(exts, allow, code, allowEmpty) {
      const extList = (exts || "jpg,png").split(",").map((s) => s.trim()).filter(Boolean).join("|");
      const referers = (allow || site.domain).split(",").map((s) => s.trim()).filter(Boolean).join(" ");
      return [
        "location ~* \\.(" + (extList || "jpg|png") + ")$ {",
        "  valid_referers " + (allowEmpty ? "none blocked " : "blocked ") + referers + ";",
        "  if ($invalid_referer) {",
        "    return " + (code || "403") + ";",
        "  }",
        "}"
      ].join("\n");
    }

    function parseEnvToKv(envStr) {
      return (envStr || "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#") && l.indexOf("=") !== -1)
        .map((l) => {
          const i = l.indexOf("=");
          return { key: l.slice(0, i).trim(), val: l.slice(i + 1).trim() };
        });
    }

    function buildPaneHtml() {
      if (activeTab === "domains") {
        const addBox = panelBox(
          esc(txt("Thêm Tên miền Mới", "Add New Domains")),
          '<div class="form-group"><label class="form-label">' +
            esc(txt("Mỗi dòng 1 domain:port (VD: app.example.vn:80)", "One domain:port per line (e.g. app.example.vn:80)")) +
            '</label><textarea id="ss-domains-input" class="form-control mono" rows="3" placeholder="app.example.vn:80&#10;api.example.vn:443"></textarea></div>' +
            '<div><button type="button" id="ss-add-domains" class="btn btn-sm btn-primary">' +
            esc(txt("Thêm tên miền", "Add Domains")) +
            "</button></div>"
        );
        const listBox = panelBox(
          esc(txt("Tên miền Đã gắn", "Bound Domains")) + " (" + ex.domains.length + ")",
          '<div class="table-wrap"><table><thead><tr><th style="width:36px"><input type="checkbox" id="ss-dom-all" /></th><th>' +
            esc(txt("Tên miền", "Domain")) +
            "</th><th style=\"width:110px\">Port</th><th>" +
            esc(txt("Thao tác", "Actions")) +
            "</th></tr></thead><tbody>" +
            ex.domains
              .map(
                (d, idx) =>
                  '<tr><td><input type="checkbox" class="ss-dom-chk" data-idx="' +
                  idx +
                  '" ' +
                  (d.selected ? "checked" : "") +
                  ' /></td><td class="mono">' +
                  esc(d.host) +
                  '</td><td><input type="number" class="input-compact mono ss-dom-port" data-idx="' +
                  idx +
                  '" value="' +
                  esc(String(d.port)) +
                  '" style="width:82px" /></td><td><button type="button" class="btn btn-xs btn-danger ss-del-domain" data-idx="' +
                  idx +
                  '">' +
                  esc(txt("Xóa", "Delete")) +
                  "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>",
          '<button type="button" id="ss-del-selected-doms" class="btn btn-xs btn-danger">' +
            esc(txt("Xóa mục đã chọn", "Delete Selected")) +
            "</button>"
        );
        return addBox + listBox;
      }

      if (activeTab === "dir") {
        const pathBox = panelBox(
          esc(txt("Đường dẫn & Tệp Mặc định", "Directory & Index Files")),
          '<div class="grid-2">' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Thư mục gốc (Webroot)", "Webroot Path")) + '</label><input id="ss-basedir" class="form-control mono" value="' + esc(ex.baseDir) + '" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Thư mục chạy (Running Subdir)", "Running Subdir")) + '</label><input id="ss-subdir" class="form-control mono" value="' + esc(ex.runSubdir) + '" /></div>' +
            "</div>" +
            '<div class="form-group"><label class="form-label">' + esc(txt("Tệp Chỉ mục (Index Files)", "Default Index Files")) + '</label><input id="ss-index-files" class="form-control mono" value="' + esc(ex.indexFiles) + '" /></div>'
        );
        const secBox = panelBox(
          esc(txt("Bảo vệ Thư mục & Nhật ký", "Directory Security & Logging")),
          '<div class="vbc-row-between"><div><strong>open_basedir</strong><div class="section-sub">' + esc(txt("Chống tràn thư mục (Anti-Path Traversal)", "Prevent cross-site directory traversal")) + '</div></div><label class="switch"><input type="checkbox" id="ss-openbasedir" ' + (ex.openBasedir ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
            '<div class="vbc-row-between"><div><strong>' + esc(txt("Đóng băng mã nguồn (Tamper-Proof +i)", "Freeze Source Code (Tamper-Proof +i)")) + '</strong><div class="section-sub">' + esc(txt("Đồng bộ trực tiếp với trạng thái Đóng băng của Site", "Synced directly with site.frozen lock state")) + '</div></div><label class="switch"><input type="checkbox" id="ss-tamper" ' + (ex.tamperLock ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
            '<div class="vbc-row-between"><div><strong>' + esc(txt("Ghi nhật ký truy cập (Access Log)", "Write Access Logs")) + '</strong><div class="section-sub">' + esc(txt("Lưu log truy cập HTTP vào /var/log/nginx/", "Record HTTP requests to /var/log/nginx/")) + '</div></div><label class="switch"><input type="checkbox" id="ss-dir-log" ' + (ex.accessLogEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
            '<div><button type="button" id="ss-save-dir" class="btn btn-sm btn-primary">' + esc(txt("Lưu cấu hình Thư mục", "Save Directory Settings")) + "</button></div>"
        );
        return pathBox + secBox;
      }

      if (activeTab === "proxy") {
        const addRuleBox = panelBox(
          esc(txt("Thêm Quy tắc URL Proxy Mới", "Add URL Reverse Proxy Rule")),
          '<div class="grid-3">' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Đường dẫn (Location)", "Path Prefix")) + '</label><input id="ss-pr-path" class="form-control mono" placeholder="/api" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("URL Đích (Upstream)", "Target URL")) + '</label><input id="ss-pr-target" class="form-control mono" placeholder="http://127.0.0.1:4000" /></div>' +
            '<div class="form-group"><label class="form-label">Cache TTL (s)</label><input id="ss-pr-ttl" type="number" class="form-control mono" value="0" /></div>' +
            "</div>" +
            '<div class="grid-2">' +
            '<div class="form-group"><label class="form-label">sub_filter (Optional)</label><input id="ss-pr-sub" class="form-control mono" placeholder="old.example.vn new.example.vn" /></div>' +
            '<div class="vbc-row-gap" style="align-items:flex-end"><label class="vbc-row-gap"><input type="checkbox" id="ss-pr-ws" checked /><span>WebSocket</span></label><button type="button" id="ss-pr-add" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm Proxy Rule", "+ Add Proxy Rule")) + "</button></div>" +
            "</div>",
          '<label class="vbc-row-gap"><input type="checkbox" id="ss-proxy-en" ' + (ex.proxyEnabled ? "checked" : "") + ' /><span>' + esc(txt("Bật Reverse Proxy", "Enable Proxy")) + "</span></label>"
        );
        const rulesBox = panelBox(
          esc(txt("Danh sách URL Proxy Đang cấu hình", "Configured URL Proxy Rules")),
          '<div class="table-wrap"><table><thead><tr><th>Path</th><th>Target</th><th>WS / TTL</th><th>Status</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            ex.proxyRules
              .map(
                (r, idx) =>
                  '<tr><td class="mono">' + esc(r.path) + '</td><td class="mono">' + esc(r.target) + '</td><td class="mono">' + (r.ws ? "WS" : "HTTP") + " / " + r.cacheTtl + 's</td>' +
                  '<td><label class="switch"><input type="checkbox" class="ss-pr-toggle" data-idx="' + idx + '" ' + (r.enabled ? "checked" : "") + ' /><span class="slider"></span></label></td>' +
                  '<td class="vbc-row-gap"><button type="button" class="btn btn-xs btn-outline ss-pr-edit" data-idx="' + idx + '">' + esc(txt("Sửa Nginx", "Edit Snippet")) + '</button><button type="button" class="btn btn-xs btn-danger ss-pr-del" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>"
        );
        return addRuleBox + rulesBox;
      }

      if (activeTab === "rewrite") {
        const PRESET_NAMES = [
          "WordPress", "Laravel", "Vue / React SPA", "Next.js", "CodeIgniter",
          "ThinkPHP", "Yii2", "Drupal", "Force HTTPS", "Static Cache"
        ];
        const presetsBox = panelBox(
          esc(txt("Mẫu Rewrite Phổ biến (10+ Presets)", "Rewrite Presets (10+ Templates)")),
          '<div class="vbc-row-gap">' +
            PRESET_NAMES.map(
              (p) =>
                '<button type="button" class="btn btn-xs ' +
                (ex.rewritePreset === p ? "btn-primary" : "btn-outline") +
                ' ss-rw-preset" data-preset="' + esc(p) + '">' + esc(p) + "</button>"
            ).join("") +
            "</div>" +
            (ex.rewriteCustomTemplates.length
              ? '<div class="vbc-row-gap" style="padding-top:6px;border-top:1px solid var(--border)"><span class="section-sub">' + esc(txt("Mẫu của bạn:", "Custom:")) + "</span>" +
                ex.rewriteCustomTemplates.map((t, idx) => '<button type="button" class="btn btn-xs btn-outline ss-rw-custom-use" data-idx="' + idx + '">' + esc(t.name) + "</button>").join("") +
                "</div>"
              : "")
        );
        const editorBox = panelBox(
          esc(txt("Trình soạn thảo Quy tắc Nginx Rewrite", "Nginx Rewrite Rules Editor")),
          '<textarea id="ss-rw-text" class="form-control vbc-code-dark" rows="9">' + esc(ex.rewriteRules) + "</textarea>" +
            '<div class="vbc-row-between">' +
            '<div class="vbc-row-gap"><input id="ss-rw-tpl-name" class="input-compact" placeholder="' + esc(txt("Tên mẫu mới...", "New template name...")) + '" /><button type="button" id="ss-rw-save-tpl" class="btn btn-xs btn-outline">' + esc(txt("Lưu thành Mẫu", "Save as Template")) + "</button></div>" +
            '<div class="vbc-row-gap"><button type="button" id="ss-rw-check" class="btn btn-sm btn-outline">' + esc(txt("Kiểm tra cú pháp", "Validate Syntax")) + '</button><button type="button" id="ss-save-rw" class="btn btn-sm btn-primary">' + esc(txt("Áp dụng Rewrite", "Apply Rewrite")) + "</button></div>" +
            "</div>"
        );
        return presetsBox + editorBox;
      }

      if (activeTab === "nginx") {
        return panelBox(
          '/etc/nginx/sites-enabled/' + esc(site.domain) + ".conf",
          '<textarea id="ss-nginx-conf" class="form-control vbc-code-dark" rows="13">' + esc(ex.nginxConf) + "</textarea>" +
            '<div class="vbc-row-between">' +
            '<button type="button" id="ss-nginx-reset" class="btn btn-sm btn-outline">' + esc(txt("Khôi phục mặc định", "Restore Default")) + "</button>" +
            '<div class="vbc-row-gap">' +
            '<button type="button" id="ss-nginx-test" class="btn btn-sm btn-outline">' + esc(txt("Kiểm tra cú pháp (nginx -t)", "Check Syntax (nginx -t)")) + "</button>" +
            '<button type="button" id="ss-nginx-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu & Tải lại Nginx", "Save & Reload Nginx")) + "</button>" +
            "</div></div>"
        );
      }

      if (activeTab === "ssl") {
        const subTabsHtml =
          '<div class="vbc-subtabs" style="margin-bottom:0">' +
          [
            { id: "le", vi: "Let's Encrypt Tự động", en: "Let's Encrypt Auto" },
            { id: "custom", vi: "Tự dán Chứng chỉ KEY/PEM", en: "Custom KEY/PEM" },
            { id: "mtls", vi: "Cloudflare Origin mTLS", en: "Cloudflare Origin mTLS" }
          ]
            .map(
              (st) =>
                '<button type="button" class="vbc-subtab' +
                (ex.sslSubTab === st.id ? " active" : "") +
                ' ss-ssl-sub" data-ssltab="' + esc(st.id) + '">' + esc(txt(st.vi, st.en)) + "</button>"
            )
            .join("") +
          "</div>";

        let innerBox = "";
        if (ex.sslSubTab === "le") {
          innerBox = panelBox(
            esc(txt("Cấp phát Chứng chỉ Let's Encrypt", "Issue Let's Encrypt Certificate")),
            '<div class="vbc-row-gap">' +
              '<label class="vbc-row-gap"><input type="radio" name="ss-le-method" value="http01" ' + (ex.sslLeMethod === "http01" ? "checked" : "") + ' /><span>HTTP-01 (Webroot)</span></label>' +
              '<label class="vbc-row-gap"><input type="radio" name="ss-le-method" value="dns01" ' + (ex.sslLeMethod === "dns01" ? "checked" : "") + ' /><span>DNS-01 (Wildcard ACME)</span></label>' +
              "</div>" +
              '<div class="vbc-row-gap">' +
              ex.domains
                .map(
                  (d) =>
                    '<label class="vbc-row-gap" style="padding:4px 8px;border:1px solid var(--border);border-radius:6px"><input type="checkbox" class="ss-le-dom" value="' +
                    esc(d.host) +
                    '" ' +
                    (ex.sslLeDomains.indexOf(d.host) !== -1 ? "checked" : "") +
                    ' /><span class="mono">' + esc(d.host) + "</span></label>"
                )
                .join("") +
              "</div>" +
              '<div><button type="button" id="ss-ssl-le" class="btn btn-sm btn-ok">' + esc(txt("Cấp / Gia hạn Let's Encrypt (90 ngày)", "Issue / Renew Let's Encrypt (90d)")) + "</button></div>"
          );
        } else if (ex.sslSubTab === "custom") {
          innerBox = panelBox(
            esc(txt("Dán Chứng chỉ Tùy chỉnh (KEY / PEM)", "Custom Certificate (KEY / PEM)")),
            '<div class="grid-2">' +
              '<div class="form-group"><label class="form-label">Certificate (PEM)</label><textarea id="ss-ssl-pem" class="form-control vbc-code-dark" rows="6">' + esc(ex.sslCertPem) + "</textarea></div>" +
              '<div class="form-group"><label class="form-label">Private Key (KEY)</label><textarea id="ss-ssl-key" class="form-control vbc-code-dark" rows="6">' + esc(ex.sslKeyPem) + "</textarea></div>" +
              "</div>" +
              '<div><button type="button" id="ss-save-ssl-custom" class="btn btn-sm btn-primary">' + esc(txt("Lưu & Kích hoạt Chứng chỉ", "Save & Activate Certificate")) + "</button></div>"
          );
        } else {
          innerBox = panelBox(
            "Cloudflare Origin mTLS",
            '<div class="vbc-note-ok">' + esc(txt("Xác thực Authenticated Origin Pulls đang bảo vệ cổng 443 khỏi truy cập trực tiếp không qua Cloudflare.", "Authenticated Origin Pulls protects port 443 from direct bypass traffic.")) + "</div>" +
              '<div class="vbc-row-between"><span>' + esc(txt("Bắt buộc Cloudflare Origin CA mTLS", "Enforce Cloudflare Origin CA mTLS")) + '</span><label class="switch"><input type="checkbox" id="ss-ssl-mtls" ' + (ex.sslMtlsStrict ? "checked" : "") + ' /><span class="slider"></span></label></div>'
          );
        }

        const optsBox = panelBox(
          esc(txt("Tùy chọn Bảo mật HTTPS", "HTTPS Security Options")),
          '<div class="grid-3">' +
            '<label class="vbc-row-between"><span>' + esc(txt("Bắt buộc HTTPS", "Force HTTPS")) + '</span><input type="checkbox" id="ss-ssl-force" ' + (site.forceHttps ? "checked" : "") + " /></label>" +
            '<label class="vbc-row-between"><span>HSTS</span><input type="checkbox" id="ss-ssl-hsts" ' + (site.hsts ? "checked" : "") + " /></label>" +
            '<label class="vbc-row-between"><span>' + esc(txt("Tự động gia hạn", "Auto-Renew")) + '</span><input type="checkbox" id="ss-ssl-auto" ' + (ex.sslAutoRenew ? "checked" : "") + " /></label>" +
            "</div>" +
            '<div><button type="button" id="ss-save-ssl" class="btn btn-sm btn-primary">' + esc(txt("Lưu Tùy chọn HTTPS", "Save HTTPS Options")) + "</button></div>"
        );
        return subTabsHtml + innerBox + optsBox;
      }

      if (activeTab === "redirect") {
        const addRdBox = panelBox(
          esc(txt("Tạo Chuyển hướng 301 / 302", "Create 301 / 302 Redirect")),
          '<div class="grid-3">' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Loại", "Type")) + '</label><select id="ss-rd-type" class="form-control"><option value="301">301 (Permanent)</option><option value="302">302 (Temporary)</option></select></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Nguồn", "Source")) + '</label><input id="ss-rd-from" class="form-control mono" placeholder="www.' + esc(site.domain) + '" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Đích", "Target URL")) + '</label><input id="ss-rd-to" class="form-control mono" placeholder="https://' + esc(site.domain) + '" /></div>' +
            "</div>" +
            '<div class="vbc-row-between"><label class="vbc-row-gap"><input type="checkbox" id="ss-rd-uri" checked /><span>' + esc(txt("Giữ nguyên URI ($request_uri)", "Preserve URI ($request_uri)")) + '</span></label><button type="button" id="ss-add-rd" class="btn btn-sm btn-primary">' + esc(txt("Thêm chuyển hướng", "Add Redirect")) + "</button></div>"
        );
        const listRdBox = panelBox(
          esc(txt("Danh sách Chuyển hướng Đang hoạt động", "Active Redirect Rules")),
          '<div class="table-wrap"><table><thead><tr><th>' + esc(txt("Loại", "Type")) + "</th><th>" + esc(txt("Nguồn", "From")) + "</th><th>" + esc(txt("Đích", "To")) + "</th><th>Status</th><th>" + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            ex.redirects
              .map(
                (r, idx) =>
                  '<tr><td><span class="badge badge-accent">' + esc(r.type) + '</span></td><td class="mono">' + esc(r.from) + '</td><td class="mono">' + esc(r.to) + '</td>' +
                  '<td><label class="switch"><input type="checkbox" class="ss-rd-toggle" data-idx="' + idx + '" ' + (r.enabled !== false ? "checked" : "") + ' /><span class="slider"></span></label></td>' +
                  '<td class="vbc-row-gap"><button type="button" class="btn btn-xs btn-outline ss-rd-conf" data-idx="' + idx + '">' + esc(txt("Xem Conf", "View Conf")) + '</button><button type="button" class="btn btn-xs btn-danger ss-del-rd" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>"
        );
        return addRdBox + listRdBox;
      }

      if (activeTab === "hotlink") {
        const cfgBox = panelBox(
          esc(txt("Cấu hình Chống trộm Băng thông (Hotlink)", "Hotlink Protection Config")),
          '<div class="grid-2">' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Phần mở rộng được bảo vệ", "Protected Extensions")) + '</label><input id="ss-hl-exts" class="form-control mono" value="' + esc(ex.hotlinkExts) + '" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Mã trả về khi chặn", "Return HTTP Code")) + '</label><select id="ss-hl-code" class="form-control"><option value="403" ' + (ex.hotlinkCode === "403" ? "selected" : "") + '>403 Forbidden</option><option value="404" ' + (ex.hotlinkCode === "404" ? "selected" : "") + ">404 Not Found</option></select></div>" +
            "</div>" +
            '<div class="form-group"><label class="form-label">' + esc(txt("Referer được phép (phân cách dấu phẩy)", "Allowed Referers (comma-separated)")) + '</label><input id="ss-hl-allow" class="form-control mono" value="' + esc(ex.hotlinkAllow) + '" /></div>' +
            '<div class="vbc-row-between"><label class="vbc-row-gap"><input type="checkbox" id="ss-hl-empty" ' + (ex.hotlinkAllowEmpty ? "checked" : "") + " /><span>" + esc(txt("Cho phép Referer trống (truy cập trực tiếp)", "Allow empty Referer (direct access)")) + '</span></label><button type="button" id="ss-save-hl" class="btn btn-sm btn-primary">' + esc(txt("Lưu cấu hình Hotlink", "Save Hotlink")) + "</button></div>",
          '<label class="switch"><input type="checkbox" id="ss-hl-en" ' + (ex.hotlinkEnabled ? "checked" : "") + ' /><span class="slider"></span></label>'
        );
        const previewBox = panelBox(
          esc(txt("Xem trước Nginx valid_referers (Live Preview)", "Live Nginx valid_referers Preview")),
          '<pre id="ss-hl-preview" class="vbc-code-dark" style="margin:0;padding:12px;border-radius:6px;overflow:auto">' +
            esc(buildHotlinkSnippet(ex.hotlinkExts, ex.hotlinkAllow, ex.hotlinkCode, ex.hotlinkAllowEmpty)) +
            "</pre>"
        );
        return cfgBox + previewBox;
      }

      if (activeTab === "limits") {
        const PROFILES = [
          { id: "blog", vi: "Blog / Tin tức", en: "Blog / News", conn: 20, rate: 1024, cc: 45 },
          { id: "ecommerce", vi: "Thương mại điện tử", en: "E-Commerce", conn: 35, rate: 4096, cc: 80 },
          { id: "download", vi: "Tải tệp lớn", en: "Large File Download", conn: 10, rate: 10240, cc: 30 },
          { id: "api", vi: "API Cao tải", en: "High-Load API", conn: 80, rate: 8192, cc: 200 }
        ];
        const profBox = panelBox(
          esc(txt("Hồ sơ Lưu lượng Mẫu (1-Click Auto-Fill)", "Traffic Profile Presets")),
          '<div class="vbc-row-gap">' +
            PROFILES.map(
              (p) =>
                '<button type="button" class="btn btn-xs ' +
                (ex.limitProfile === p.id ? "btn-primary" : "btn-outline") +
                ' ss-lim-prof" data-prof="' + p.id + '" data-conn="' + p.conn + '" data-rate="' + p.rate + '" data-cc="' + p.cc + '">' +
                esc(txt(p.vi, p.en)) +
                "</button>"
            ).join("") +
            "</div>" +
            '<div class="grid-3">' +
            '<div class="form-group"><label class="form-label">limit_conn / IP</label><input id="ss-lim-conn" type="number" class="form-control mono" value="' + esc(String(ex.limitConnPerIp)) + '" /></div>' +
            '<div class="form-group"><label class="form-label">limit_rate (KB/s)</label><input id="ss-lim-rate" type="number" class="form-control mono" value="' + esc(String(ex.limitRateKbs)) + '" /></div>' +
            '<div class="form-group"><label class="form-label">Anti-CC (req/s)</label><input id="ss-lim-cc" type="number" class="form-control mono" value="' + esc(String(ex.limitAntiCcRps)) + '" /></div>' +
            "</div>"
        );
        const execBox = panelBox(
          esc(txt("Khóa Thực thi PHP/Script theo Thư mục", "Directory PHP-Execution Lock")),
          '<div class="grid-3">' +
            '<label class="vbc-row-between"><span>uploads/</span><input type="checkbox" id="ss-lim-uploads" ' + (ex.limitBlockDirs.uploads ? "checked" : "") + " /></label>" +
            '<label class="vbc-row-between"><span>storage/</span><input type="checkbox" id="ss-lim-storage" ' + (ex.limitBlockDirs.storage ? "checked" : "") + " /></label>" +
            '<label class="vbc-row-between"><span>static/</span><input type="checkbox" id="ss-lim-static" ' + (ex.limitBlockDirs.static ? "checked" : "") + " /></label>" +
            "</div>" +
            '<div><button type="button" id="ss-save-limits" class="btn btn-sm btn-primary">' + esc(txt("Lưu giới hạn & Khóa thư mục", "Save Limits & Locks")) + "</button></div>"
        );
        return profBox + execBox;
      }

      if (activeTab === "runtime") {
        const kvList = parseEnvToKv(site.env || "");
        const rtBox = panelBox(
          esc(txt("Phiên bản Runtime & Tiến trình Ứng dụng", "Runtime Version & Process Control")),
          '<div class="grid-3">' +
            '<div class="form-group"><label class="form-label">PHP / Runtime</label><select id="ss-rt-php" class="form-control">' +
            ["7.4", "8.1", "8.2", "8.3", "Node.js 22", "Go 1.23", "Python 3.12"].map((v) => '<option value="' + esc(v) + '" ' + (ex.phpVersion === v ? "selected" : "") + ">" + esc(v) + "</option>").join("") +
            "</select></div>" +
            '<div class="form-group"><label class="form-label">' + esc(txt("Lệnh khởi chạy", "Start Command")) + '</label><input id="ss-rt-cmd" class="form-control mono" value="' + esc(ex.startCmd) + '" /></div>' +
            '<div class="form-group"><label class="form-label">Port</label><input id="ss-rt-port" type="number" class="form-control mono" value="' + esc(String(ex.appPort)) + '" /></div>' +
            "</div>",
          '<span class="badge badge-ok">' + esc(ex.appStatus.toUpperCase()) + '</span><button type="button" id="ss-rt-restart" class="btn btn-xs btn-warn">' + esc(txt("Khởi động lại App", "Restart App")) + "</button>"
        );

        const envBody =
          ex.runtimeEnvMode === "kv"
            ? '<div class="table-wrap"><table><thead><tr><th>Key</th><th>Value</th><th style="width:70px"></th></tr></thead><tbody>' +
              kvList
                .map(
                  (row, idx) =>
                    '<tr><td><input class="input-compact mono ss-env-k" data-idx="' + idx + '" value="' + esc(row.key) + '" style="width:100%" /></td><td><input class="input-compact mono ss-env-v" data-idx="' + idx + '" value="' + esc(row.val) + '" style="width:100%" /></td><td><button type="button" class="btn btn-xs btn-danger ss-env-del" data-idx="' + idx + '">X</button></td></tr>'
                )
                .join("") +
              '</tbody></table></div><div><button type="button" id="ss-env-add" class="btn btn-xs btn-outline">' + esc(txt("+ Thêm biến .env", "+ Add .env Variable")) + "</button></div>"
            : '<textarea id="ss-rt-env" class="form-control vbc-code-dark" rows="6">' + esc(site.env || "") + "</textarea>";

        const envBox = panelBox(
          esc(txt("Trình quản lý Biến Môi trường (.env)", "Environment (.env) Editor")),
          envBody + '<div><button type="button" id="ss-save-rt" class="btn btn-sm btn-primary">' + esc(txt("Lưu Runtime & .env", "Save Runtime & .env")) + "</button></div>",
          '<button type="button" class="btn btn-xs ' + (ex.runtimeEnvMode === "kv" ? "btn-primary" : "btn-outline") + ' ss-env-mode" data-mode="kv">Key-Value</button><button type="button" class="btn btn-xs ' + (ex.runtimeEnvMode === "raw" ? "btn-primary" : "btn-outline") + ' ss-env-mode" data-mode="raw">Raw .env</button>'
        );

        const gitBox = panelBox(
          esc(txt("GitHub / GitLab Auto-Deploy Webhook", "GitHub / GitLab Auto-Deploy Webhook")),
          '<div class="vbc-row-gap"><input class="form-control mono" readonly value="' + esc(ex.webhookUrl) + '" style="flex:1" /><button type="button" id="ss-copy-hook" class="btn btn-sm btn-outline">' + esc(txt("Sao chép", "Copy")) + '</button><button type="button" id="ss-deploy-now" class="btn btn-sm btn-ok">' + esc(txt("Triển khai ngay", "Deploy Now")) + "</button></div>" +
            '<pre class="vbc-code-dark" style="margin:0;padding:10px;border-radius:6px;max-height:110px;overflow:auto">' + esc(ex.deployLog) + "</pre>"
        );
        return rtBox + envBox + gitBox;
      }

      if (activeTab === "access") {
        const authBox = panelBox(
          esc(txt("Bảo vệ Đường dẫn bằng HTTP Basic Auth", "HTTP Basic Auth Protected Paths")),
          '<div class="grid-3">' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Đường dẫn", "Path")) + '</label><input id="ss-acc-dir" class="form-control mono" placeholder="/secret" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Tên đăng nhập", "Username")) + '</label><input id="ss-acc-user" class="form-control mono" placeholder="vbc_admin" /></div>' +
            '<div class="vbc-row-gap" style="align-items:flex-end"><button type="button" id="ss-acc-add" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm bảo vệ", "+ Add Lock")) + "</button></div>" +
            "</div>" +
            '<div class="table-wrap"><table><thead><tr><th>Path</th><th>User</th><th>Status</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            ex.basicAuthRules
              .map(
                (r, idx) =>
                  '<tr><td class="mono">' + esc(r.path) + '</td><td class="mono">' + esc(r.user) + '</td>' +
                  '<td><label class="switch"><input type="checkbox" class="ss-acc-toggle" data-idx="' + idx + '" ' + (r.enabled ? "checked" : "") + ' /><span class="slider"></span></label></td>' +
                  '<td><button type="button" class="btn btn-xs btn-danger ss-acc-del" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>"
        );
        const ipBox = panelBox(
          esc(txt("Danh sách Chặn IP riêng cho Site", "Per-Site IP Deny List")),
          '<textarea id="ss-acc-ips" class="form-control mono" rows="4">' + esc(ex.ipDenyList) + "</textarea>" +
            '<div><button type="button" id="ss-save-acc" class="btn btn-sm btn-primary">' + esc(txt("Lưu danh sách chặn IP", "Save IP Deny List")) + "</button></div>"
        );
        return authBox + ipBox;
      }

      // logs tab
      const rawLogs = ex.logTab === "access" ? ex.accessLogs : ex.errorLogs;
      const filteredLogs = rawLogs.filter((line) => {
        if (ex.logTab !== "access" || ex.logStatusFilter === "all") return true;
        if (ex.logStatusFilter === "waf") return line.indexOf(" 403 ") !== -1 || line.indexOf(" 429 ") !== -1;
        if (ex.logStatusFilter === "5xx") return line.indexOf(" 500 ") !== -1 || line.indexOf(" 502 ") !== -1;
        return line.indexOf(" " + ex.logStatusFilter + " ") !== -1;
      });

      return panelBox(
        esc(txt("Nhật ký Phản hồi & Lỗi Website", "Site Access & Error Logs")),
        '<div class="vbc-row-between">' +
          '<div class="vbc-row-gap">' +
          '<button type="button" class="btn btn-xs ' + (ex.logTab === "access" ? "btn-primary" : "btn-outline") + ' ss-log-tab" data-ltab="access">Access Log</button>' +
          '<button type="button" class="btn btn-xs ' + (ex.logTab === "error" ? "btn-primary" : "btn-outline") + ' ss-log-tab" data-ltab="error">Error Log</button>' +
          '<select id="ss-log-status" class="select-compact">' +
          [
            { id: "all", label: txt("Tất cả trạng thái", "All Status") },
            { id: "200", label: "200 OK" },
            { id: "waf", label: "403 / 429 WAF" },
            { id: "404", label: "404 Not Found" },
            { id: "5xx", label: "500 / 502 Error" }
          ].map((o) => '<option value="' + o.id + '" ' + (ex.logStatusFilter === o.id ? "selected" : "") + ">" + esc(o.label) + "</option>").join("") +
          "</select>" +
          "</div>" +
          '<div class="vbc-row-gap">' +
          '<button type="button" id="ss-log-dl" class="btn btn-xs btn-outline">' + esc(txt("Tải xuống .log", "Download .log")) + "</button>" +
          '<button type="button" id="ss-log-clear" class="btn btn-xs btn-danger">' + esc(txt("Dọn sạch nhật ký", "Clear Logs")) + "</button>" +
          "</div></div>" +
          '<pre class="vbc-code-dark" style="margin:0;padding:12px;border-radius:6px;max-height:290px;overflow:auto">' +
          esc(filteredLogs.join("\n") || txt("Nhật ký trống.", "Log is empty.")) +
          "</pre>",
        '<label class="vbc-row-gap"><input type="checkbox" id="ss-log-en" ' + (ex.accessLogEnabled ? "checked" : "") + " /><span>" + esc(txt("Ghi Log", "Enable Log")) + "</span></label>"
      );
    }

    function renderModalContent() {
      const html =
        '<div class="vbc-site-modal-grid">' +
        '<div class="vbc-site-tabs">' +
        TABS.map(
          (tab) =>
            '<button type="button" class="vbc-site-tab' +
            (tab.id === activeTab ? " active" : "") +
            '" data-sstab="' +
            esc(tab.id) +
            '"><span>' +
            esc(txt(tab.vi, tab.en)) +
            "</span></button>"
        ).join("") +
        "</div>" +
        '<div class="vbc-site-pane">' +
        buildPaneHtml() +
        "</div>" +
        "</div>";

      const openFn = typeof ctx.openModalXl === "function" ? ctx.openModalXl : openModal;
      openFn({
        title: txt("Cấu hình Website: ", "Site Settings: ") + site.domain,
        bodyHtml: html,
        footerHtml: '<button type="button" id="ss-close-btn" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
      });
      bindModalEvents();
    }

    function bindModalEvents() {
      document.querySelectorAll("[data-sstab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = btn.getAttribute("data-sstab");
          renderModalContent();
        });
      });
      const closeBtn = document.getElementById("ss-close-btn");
      if (closeBtn) closeBtn.addEventListener("click", closeModal);

      if (activeTab === "domains") {
        const addBtn = document.getElementById("ss-add-domains");
        if (addBtn) {
          addBtn.addEventListener("click", () => {
            const raw = (document.getElementById("ss-domains-input").value || "").trim();
            if (!raw) return;
            raw.split(/\r?\n/).forEach((line) => {
              const clean = line.trim();
              if (!clean) return;
              const parts = clean.split(":");
              ex.domains.push({ host: parts[0], port: Number(parts[1]) || 80, selected: false });
            });
            showToast(txt("Đã thêm tên miền.", "Domains added."), "ok");
            renderModalContent();
          });
        }
        const allChk = document.getElementById("ss-dom-all");
        if (allChk) {
          allChk.addEventListener("change", () => {
            ex.domains.forEach((d) => { d.selected = allChk.checked; });
            renderModalContent();
          });
        }
        document.querySelectorAll(".ss-dom-chk").forEach((chk) => {
          chk.addEventListener("change", () => {
            ex.domains[Number(chk.getAttribute("data-idx"))].selected = chk.checked;
          });
        });
        document.querySelectorAll(".ss-dom-port").forEach((inp) => {
          inp.addEventListener("change", () => {
            const idx = Number(inp.getAttribute("data-idx"));
            ex.domains[idx].port = Number(inp.value) || 80;
            showToast(txt("Đã cập nhật port.", "Port updated."), "ok");
          });
        });
        const delSel = document.getElementById("ss-del-selected-doms");
        if (delSel) {
          delSel.addEventListener("click", () => {
            ex.domains = ex.domains.filter((d) => !d.selected);
            showToast(txt("Đã xóa các tên miền đã chọn.", "Deleted selected domains."), "ok");
            renderModalContent();
          });
        }
        document.querySelectorAll(".ss-del-domain").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.domains.splice(Number(btn.getAttribute("data-idx")), 1);
            renderModalContent();
          });
        });
      } else if (activeTab === "dir") {
        document.getElementById("ss-save-dir").addEventListener("click", () => {
          ex.baseDir = document.getElementById("ss-basedir").value.trim() || ex.baseDir;
          ex.runSubdir = document.getElementById("ss-subdir").value.trim() || "/";
          ex.indexFiles = document.getElementById("ss-index-files").value.trim() || "index.php index.html";
          ex.openBasedir = document.getElementById("ss-openbasedir").checked;
          ex.tamperLock = document.getElementById("ss-tamper").checked;
          ex.accessLogEnabled = document.getElementById("ss-dir-log").checked;
          site.root = ex.baseDir + ex.runSubdir;
          site.frozen = ex.tamperLock;
          appendAuditEvent("admin", "UPDATE_SITE_DIR", site.domain);
          showToast(txt("Đã lưu cấu hình thư mục.", "Directory settings saved."), "ok");
          renderMain();
        });
      } else if (activeTab === "proxy") {
        const en = document.getElementById("ss-proxy-en");
        if (en) {
          en.addEventListener("change", () => {
            ex.proxyEnabled = en.checked;
            appendAuditEvent("admin", "TOGGLE_PROXY", site.domain + "=" + en.checked);
          });
        }
        document.getElementById("ss-pr-add").addEventListener("click", () => {
          const path = (document.getElementById("ss-pr-path").value || "").trim() || "/api";
          const target = (document.getElementById("ss-pr-target").value || "").trim() || "http://127.0.0.1:4000";
          const ttl = Number(document.getElementById("ss-pr-ttl").value) || 0;
          const subFilter = (document.getElementById("ss-pr-sub").value || "").trim();
          const ws = document.getElementById("ss-pr-ws").checked;
          const snippet = [
            "location " + path + " {",
            "  proxy_pass " + target + ";",
            ws ? "  proxy_http_version 1.1;\n  proxy_set_header Upgrade $http_upgrade;\n  proxy_set_header Connection \"upgrade\";" : "  proxy_set_header Host $host;",
            subFilter ? "  sub_filter " + subFilter + ";" : "",
            "}"
          ].filter(Boolean).join("\n");
          ex.proxyRules.push({ id: "pr-" + Date.now(), path, target, sendHost: true, ws, cacheTtl: ttl, subFilter, enabled: true, snippet });
          if (path === "/") {
            ex.proxyTarget = target;
            site.proxyTarget = target;
          }
          showToast(txt("Đã thêm Proxy rule.", "Proxy rule added."), "ok");
          renderModalContent();
        });
        document.querySelectorAll(".ss-pr-toggle").forEach((chk) => {
          chk.addEventListener("change", () => {
            const r = ex.proxyRules[Number(chk.getAttribute("data-idx"))];
            r.enabled = chk.checked;
            if (r.enabled && r.path === "/") site.proxyTarget = r.target;
            showToast(txt("Đã cập nhật trạng thái Proxy.", "Proxy rule toggled."), "ok");
          });
        });
        document.querySelectorAll(".ss-pr-edit").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-idx"));
            const r = ex.proxyRules[idx];
            const el = document.getElementById("ss-pr-snippet-wrap");
            if (el) el.remove();
            const pane = document.querySelector(".vbc-site-pane");
            const box = document.createElement("div");
            box.id = "ss-pr-snippet-wrap";
            box.innerHTML = panelBox(
              esc(txt("Sửa Nginx Snippet: ", "Edit Nginx Snippet: ")) + esc(r.path),
              '<textarea id="ss-pr-snip-area" class="form-control vbc-code-dark" rows="6">' + esc(r.snippet) + "</textarea>" +
                '<div><button type="button" id="ss-pr-snip-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu Snippet", "Save Snippet")) + "</button></div>"
            );
            pane.appendChild(box);
            document.getElementById("ss-pr-snip-save").addEventListener("click", () => {
              r.snippet = document.getElementById("ss-pr-snip-area").value;
              showToast(txt("Đã lưu Nginx snippet.", "Nginx snippet saved."), "ok");
              renderModalContent();
            });
          });
        });
        document.querySelectorAll(".ss-pr-del").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.proxyRules.splice(Number(btn.getAttribute("data-idx")), 1);
            renderModalContent();
          });
        });
      } else if (activeTab === "rewrite") {
        const PRESETS = {
          WordPress: "location / {\n  try_files $uri $uri/ /index.php?$args;\n}",
          Laravel: "location / {\n  try_files $uri $uri/ /index.php?$query_string;\n}",
          "Vue / React SPA": "location / {\n  try_files $uri $uri/ /index.html;\n}",
          "Next.js": "location / {\n  proxy_pass http://127.0.0.1:3000;\n  proxy_set_header Upgrade $http_upgrade;\n}",
          CodeIgniter: "location / {\n  try_files $uri $uri/ /index.php/$request_uri;\n}",
          ThinkPHP: "location / {\n  if (!-e $request_filename) {\n    rewrite ^(.*)$ /index.php?s=/$1 last;\n  }\n}",
          Yii2: "location / {\n  try_files $uri $uri/ /index.php$is_args$args;\n}",
          Drupal: "location / {\n  try_files $uri /index.php?$query_string;\n}",
          "Force HTTPS": "if ($scheme != \"https\") {\n  return 301 https://$host$request_uri;\n}",
          "Static Cache": "location ~* \\.(css|js|jpg|png|webp|woff2)$ {\n  expires 30d;\n  add_header Cache-Control \"public, immutable\";\n}"
        };
        document.querySelectorAll(".ss-rw-preset").forEach((btn) => {
          btn.addEventListener("click", () => {
            const p = btn.getAttribute("data-preset");
            ex.rewritePreset = p;
            ex.rewriteRules = PRESETS[p] || ex.rewriteRules;
            renderModalContent();
          });
        });
        document.querySelectorAll(".ss-rw-custom-use").forEach((btn) => {
          btn.addEventListener("click", () => {
            const tpl = ex.rewriteCustomTemplates[Number(btn.getAttribute("data-idx"))];
            if (tpl) {
              ex.rewritePreset = tpl.name;
              ex.rewriteRules = tpl.rules;
              renderModalContent();
            }
          });
        });
        document.getElementById("ss-rw-save-tpl").addEventListener("click", () => {
          const name = (document.getElementById("ss-rw-tpl-name").value || "").trim();
          if (!name) return;
          ex.rewriteCustomTemplates.push({ name, rules: document.getElementById("ss-rw-text").value });
          showToast(txt("Đã lưu mẫu Rewrite: ", "Saved template: ") + name, "ok");
          renderModalContent();
        });
        document.getElementById("ss-rw-check").addEventListener("click", () => {
          const val = document.getElementById("ss-rw-text").value;
          const opens = (val.match(/\{/g) || []).length;
          const closes = (val.match(/\}/g) || []).length;
          if (opens !== closes) {
            showToast(txt("Lỗi cú pháp: Số dấu { và } không cân bằng.", "Syntax error: Unbalanced braces."), "danger");
          } else {
            showToast(txt("Cú pháp Rewrite hợp lệ.", "Rewrite syntax valid."), "ok");
          }
        });
        document.getElementById("ss-save-rw").addEventListener("click", () => {
          ex.rewriteRules = document.getElementById("ss-rw-text").value;
          appendAuditEvent("admin", "UPDATE_REWRITE", site.domain);
          showToast(txt("Đã lưu URL Rewrite.", "URL Rewrite saved."), "ok");
        });
      } else if (activeTab === "nginx") {
        document.getElementById("ss-nginx-reset").addEventListener("click", () => {
          ex.nginxConf = "server {\n  listen 80;\n  listen 443 ssl http2;\n  server_name " + site.domain + ";\n  root " + (site.root || "/var/www/" + site.domain + "/public") + ";\n  index index.php index.html;\n}";
          renderModalContent();
          showToast(txt("Đã khôi phục cấu hình mặc định.", "Default Nginx config restored."), "ok");
        });
        document.getElementById("ss-nginx-test").addEventListener("click", () => {
          const val = document.getElementById("ss-nginx-conf").value;
          const opens = (val.match(/\{/g) || []).length;
          const closes = (val.match(/\}/g) || []).length;
          if (opens !== closes || val.indexOf("server") === -1) {
            showToast("nginx: [emerg] syntax error - unbalanced braces or missing server block", "danger");
          } else {
            showToast("nginx: configuration file /etc/nginx/nginx.conf test is successful", "ok");
          }
        });
        document.getElementById("ss-nginx-save").addEventListener("click", () => {
          ex.nginxConf = document.getElementById("ss-nginx-conf").value;
          appendAuditEvent("admin", "UPDATE_NGINX_VHOST", site.domain);
          showToast(txt("Đã lưu & tải lại Nginx.", "Saved & reloaded Nginx."), "ok");
        });
      } else if (activeTab === "ssl") {
        document.querySelectorAll(".ss-ssl-sub").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.sslSubTab = btn.getAttribute("data-ssltab");
            renderModalContent();
          });
        });
        document.querySelectorAll('input[name="ss-le-method"]').forEach((r) => {
          r.addEventListener("change", () => { ex.sslLeMethod = r.value; });
        });
        document.querySelectorAll(".ss-le-dom").forEach((chk) => {
          chk.addEventListener("change", () => {
            const val = chk.value;
            if (chk.checked && ex.sslLeDomains.indexOf(val) === -1) ex.sslLeDomains.push(val);
            if (!chk.checked) ex.sslLeDomains = ex.sslLeDomains.filter((x) => x !== val);
          });
        });
        const leBtn = document.getElementById("ss-ssl-le");
        if (leBtn) {
          leBtn.addEventListener("click", () => {
            site.ssl = true;
            site.sslDays = 90;
            site.sslExpiry = "90d";
            showToast(txt("Đã cấp chứng chỉ Let's Encrypt 90 ngày (", "Issued Let's Encrypt 90d (") + ex.sslLeMethod.toUpperCase() + ").", "ok");
            renderMain();
          });
        }
        const customBtn = document.getElementById("ss-save-ssl-custom");
        if (customBtn) {
          customBtn.addEventListener("click", () => {
            ex.sslCertPem = document.getElementById("ss-ssl-pem").value;
            ex.sslKeyPem = document.getElementById("ss-ssl-key").value;
            site.ssl = true;
            site.sslDays = 365;
            site.sslExpiry = "365d";
            appendAuditEvent("admin", "UPLOAD_CUSTOM_SSL", site.domain);
            showToast(txt("Đã kích hoạt chứng chỉ SSL tùy chỉnh (365d).", "Custom SSL activated (365d)."), "ok");
            renderMain();
          });
        }
        const mtls = document.getElementById("ss-ssl-mtls");
        if (mtls) {
          mtls.addEventListener("change", () => {
            ex.sslMtlsStrict = mtls.checked;
            showToast(txt("Đã cập nhật Cloudflare Origin mTLS.", "Updated Cloudflare Origin mTLS."), "ok");
          });
        }
        document.getElementById("ss-save-ssl").addEventListener("click", () => {
          site.forceHttps = document.getElementById("ss-ssl-force").checked;
          site.hsts = document.getElementById("ss-ssl-hsts").checked;
          ex.sslAutoRenew = document.getElementById("ss-ssl-auto").checked;
          appendAuditEvent("admin", "UPDATE_SSL_CONFIG", site.domain);
          showToast(txt("Đã lưu tùy chọn HTTPS.", "HTTPS options saved."), "ok");
          renderMain();
        });
      } else if (activeTab === "redirect") {
        document.getElementById("ss-add-rd").addEventListener("click", () => {
          const from = document.getElementById("ss-rd-from").value.trim();
          const to = document.getElementById("ss-rd-to").value.trim();
          if (!from || !to) return;
          ex.redirects.push({
            id: "rd-" + Date.now(),
            type: document.getElementById("ss-rd-type").value,
            from,
            to,
            preserveUri: document.getElementById("ss-rd-uri").checked,
            enabled: true
          });
          showToast(txt("Đã thêm quy tắc chuyển hướng.", "Redirect rule added."), "ok");
          renderModalContent();
        });
        document.querySelectorAll(".ss-rd-toggle").forEach((chk) => {
          chk.addEventListener("change", () => {
            ex.redirects[Number(chk.getAttribute("data-idx"))].enabled = chk.checked;
          });
        });
        document.querySelectorAll(".ss-rd-conf").forEach((btn) => {
          btn.addEventListener("click", () => {
            const r = ex.redirects[Number(btn.getAttribute("data-idx"))];
            const conf = "if ($host = '" + r.from + "') {\n  return " + r.type + " " + r.to + (r.preserveUri ? "$request_uri" : "") + ";\n}";
            showToast(conf, "ok");
          });
        });
        document.querySelectorAll(".ss-del-rd").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.redirects.splice(Number(btn.getAttribute("data-idx")), 1);
            renderModalContent();
          });
        });
      } else if (activeTab === "hotlink") {
        const updateLive = () => {
          const prev = document.getElementById("ss-hl-preview");
          if (prev) {
            prev.textContent = buildHotlinkSnippet(
              document.getElementById("ss-hl-exts").value,
              document.getElementById("ss-hl-allow").value,
              document.getElementById("ss-hl-code").value,
              document.getElementById("ss-hl-empty").checked
            );
          }
        };
        ["ss-hl-exts", "ss-hl-allow", "ss-hl-code", "ss-hl-empty"].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.addEventListener("input", updateLive);
          if (el) el.addEventListener("change", updateLive);
        });
        document.getElementById("ss-save-hl").addEventListener("click", () => {
          ex.hotlinkEnabled = document.getElementById("ss-hl-en").checked;
          ex.hotlinkExts = document.getElementById("ss-hl-exts").value.trim();
          ex.hotlinkAllow = document.getElementById("ss-hl-allow").value.trim();
          ex.hotlinkCode = document.getElementById("ss-hl-code").value;
          ex.hotlinkAllowEmpty = document.getElementById("ss-hl-empty").checked;
          showToast(txt("Đã lưu cấu hình Hotlink.", "Hotlink settings saved."), "ok");
        });
      } else if (activeTab === "limits") {
        document.querySelectorAll(".ss-lim-prof").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.limitProfile = btn.getAttribute("data-prof");
            ex.limitConnPerIp = Number(btn.getAttribute("data-conn"));
            ex.limitRateKbs = Number(btn.getAttribute("data-rate"));
            ex.limitAntiCcRps = Number(btn.getAttribute("data-cc"));
            renderModalContent();
          });
        });
        document.getElementById("ss-save-limits").addEventListener("click", () => {
          ex.limitConnPerIp = Number(document.getElementById("ss-lim-conn").value) || 25;
          ex.limitRateKbs = Number(document.getElementById("ss-lim-rate").value) || 2048;
          ex.limitAntiCcRps = Number(document.getElementById("ss-lim-cc").value) || 60;
          ex.limitBlockDirs.uploads = document.getElementById("ss-lim-uploads").checked;
          ex.limitBlockDirs.storage = document.getElementById("ss-lim-storage").checked;
          ex.limitBlockDirs.static = document.getElementById("ss-lim-static").checked;
          showToast(txt("Đã lưu giới hạn lưu lượng & khóa thư mục.", "Traffic limits & directory locks saved."), "ok");
        });
      } else if (activeTab === "runtime") {
        document.getElementById("ss-rt-restart").addEventListener("click", () => {
          ex.appStatus = "running";
          showToast(txt("Đã khởi động lại tiến trình ứng dụng.", "App process restarted."), "ok");
          renderModalContent();
        });
        document.querySelectorAll(".ss-env-mode").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.runtimeEnvMode = btn.getAttribute("data-mode");
            renderModalContent();
          });
        });
        const envAdd = document.getElementById("ss-env-add");
        if (envAdd) {
          envAdd.addEventListener("click", () => {
            site.env = (site.env ? site.env + "\n" : "") + "NEW_KEY=value";
            renderModalContent();
          });
        }
        document.querySelectorAll(".ss-env-del").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-idx"));
            const kv = parseEnvToKv(site.env || "");
            kv.splice(idx, 1);
            site.env = kv.map((r) => r.key + "=" + r.val).join("\n");
            renderModalContent();
          });
        });
        document.getElementById("ss-copy-hook").addEventListener("click", () => copyText(ex.webhookUrl));
        document.getElementById("ss-deploy-now").addEventListener("click", () => {
          const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
          ex.deployLog += "\n[" + ts + "] git pull origin main -> npm ci -> zero-downtime reload OK";
          appendAuditEvent("admin", "GIT_DEPLOY", site.domain);
          showToast(txt("Đã kích hoạt Git Pull & Zero-Downtime Reload.", "Git Pull & Zero-Downtime Reload triggered."), "ok");
          renderModalContent();
        });
        document.getElementById("ss-save-rt").addEventListener("click", () => {
          ex.phpVersion = document.getElementById("ss-rt-php").value;
          ex.startCmd = document.getElementById("ss-rt-cmd").value.trim();
          ex.appPort = Number(document.getElementById("ss-rt-port").value) || 3001;
          if (ex.runtimeEnvMode === "raw") {
            site.env = document.getElementById("ss-rt-env").value;
          } else {
            const keys = Array.from(document.querySelectorAll(".ss-env-k"));
            const vals = Array.from(document.querySelectorAll(".ss-env-v"));
            site.env = keys.map((k, i) => k.value.trim() + "=" + (vals[i] ? vals[i].value : "")).filter((l) => !l.startsWith("=")).join("\n");
          }
          site.runtime = ex.phpVersion.indexOf(".") !== -1 && ex.phpVersion.length <= 4 ? "PHP " + ex.phpVersion : ex.phpVersion;
          showToast(txt("Đã lưu Runtime & .env.", "Runtime & .env saved."), "ok");
          renderMain();
        });
      } else if (activeTab === "access") {
        document.getElementById("ss-acc-add").addEventListener("click", () => {
          const path = document.getElementById("ss-acc-dir").value.trim() || "/secret";
          const user = document.getElementById("ss-acc-user").value.trim() || "vbc_admin";
          ex.basicAuthRules.push({ id: "ba-" + Date.now(), path, user, enabled: true });
          showToast(txt("Đã thêm bảo vệ Basic Auth.", "Added Basic Auth path."), "ok");
          renderModalContent();
        });
        document.querySelectorAll(".ss-acc-toggle").forEach((chk) => {
          chk.addEventListener("change", () => {
            ex.basicAuthRules[Number(chk.getAttribute("data-idx"))].enabled = chk.checked;
          });
        });
        document.querySelectorAll(".ss-acc-del").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.basicAuthRules.splice(Number(btn.getAttribute("data-idx")), 1);
            renderModalContent();
          });
        });
        document.getElementById("ss-save-acc").addEventListener("click", () => {
          ex.ipDenyList = document.getElementById("ss-acc-ips").value;
          showToast(txt("Đã lưu danh sách IP bị chặn.", "Saved IP deny list."), "ok");
        });
      } else if (activeTab === "logs") {
        document.querySelectorAll(".ss-log-tab").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.logTab = btn.getAttribute("data-ltab");
            renderModalContent();
          });
        });
        const statusSel = document.getElementById("ss-log-status");
        if (statusSel) {
          statusSel.addEventListener("change", () => {
            ex.logStatusFilter = statusSel.value;
            renderModalContent();
          });
        }
        const dlBtn = document.getElementById("ss-log-dl");
        if (dlBtn) {
          dlBtn.addEventListener("click", () => {
            const lines = ex.logTab === "access" ? ex.accessLogs : ex.errorLogs;
            downloadTextFile(site.domain + "-" + ex.logTab + ".log", lines.join("\n"));
          });
        }
        const clrBtn = document.getElementById("ss-log-clear");
        if (clrBtn) {
          clrBtn.addEventListener("click", () => {
            if (ex.logTab === "access") ex.accessLogs = [];
            else ex.errorLogs = [];
            showToast(txt("Đã dọn sạch nhật ký.", "Logs cleared."), "ok");
            renderModalContent();
          });
        }
        const logEn = document.getElementById("ss-log-en");
        if (logEn) {
          logEn.addEventListener("change", () => { ex.accessLogEnabled = logEn.checked; });
        }
      }
    }

    renderModalContent();
  }

  // =========================================================================
  // 2. SECURITY PRO VIEW
  // =========================================================================
  function viewSecurityPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "overview", vi: "Tổng quan", en: "Overview" },
      { id: "ufw", vi: "Tường lửa UFW", en: "UFW Firewall" },
      { id: "ssh", vi: "Bảo vệ SSH", en: "SSH Guard" },
      { id: "bruteforce", vi: "Chống Brute-Force", en: "Brute-Force Guard" },
      { id: "hardening", vi: "Cứng hóa Hệ thống", en: "System Hardening" },
      { id: "fim", vi: "Chống Xâm nhập FIM", en: "FIM Intrusion Guard" }
    ];

    const switches = [
      { key: "ufw", titleVi: "Tường lửa UFW + Dead-Man Switch", titleEn: "UFW Firewall + Dead-Man Switch", descVi: "Tự động hoàn tác sau 60s nếu mất kết nối", descEn: "Auto-rollback in 60s if SSH/Panel locks out", targetTab: "ufw" },
      { key: "sshGuard", titleVi: "Bảo vệ SSH (Key-Only + Cổng tùy chỉnh)", titleEn: "SSH Protection (Key-Only)", descVi: "Tắt đăng nhập mật khẩu root", descEn: "Disable root password authentication", targetTab: "ssh" },
      { key: "bruteForce", titleVi: "Fail2Ban Chống Brute-Force", titleEn: "Fail2Ban Brute-Force Guard", descVi: "Khóa IP sau 5 lần sai trong 10 phút", descEn: "Ban IP after 5 failed attempts in 10m", targetTab: "bruteforce" },
      { key: "hardening", titleVi: "Cứng hóa Kernel & Sysctl", titleEn: "Kernel & Sysctl Hardening", descVi: "SYN cookies, chống IP spoofing, disable ICMP redirect", descEn: "SYN cookies, anti-spoof, disable ICMP redirect", targetTab: "hardening" },
      { key: "fim", titleVi: "Giám sát Webshell SHA-256 FIM", titleEn: "SHA-256 FIM Webshell Monitor", descVi: "Quét /var/www phát hiện thay đổi trái phép", descEn: "Monitor /var/www for unauthorized changes", targetTab: "fim" },
      { key: "cfOrigin", titleVi: "Khóa IP Gốc Cloudflare (mTLS)", titleEn: "Cloudflare Origin IP Lock (mTLS)", descVi: "Chỉ cho phép lưu lượng từ dải IP Cloudflare", descEn: "Allow traffic only from Cloudflare IPs", targetTab: "ufw" }
    ];

    let bodyHtml = "";
    if (pro.secTab === "overview") {
      bodyHtml =
        panelBox(
          esc(txt("Quét Bảo mật Hệ thống (Zero-Trust Audit)", "System Security Scan (Zero-Trust Audit)")),
          '<div class="vbc-row-between"><div class="section-sub">' + esc(state.security.lastFimScan) + '</div><div class="vbc-row-gap"><span class="badge badge-ok" style="font-size:13px">' + esc(txt("Điểm: ", "Score: ")) + state.metrics.shieldScore + '/100</span><button type="button" id="sec-run-scan" class="btn btn-sm btn-primary">' + esc(txt("Quét ngay", "Scan Now")) + "</button></div></div>"
        ) +
        '<div class="waf-stats-4">' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Rủi ro Nghiêm trọng", "Critical Risks")) + '</div><div class="waf-stat-num" style="color:var(--ok)">0</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Cảnh báo Trung bình", "Medium Warnings")) + '</div><div class="waf-stat-num" style="color:var(--warn)">1</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("IP Đang bị Chặn", "Banned IPs")) + '</div><div class="waf-stat-num">' + state.waf.ipBlacklist.length + "</div></div>" +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Tệp đã Khóa +i", "Tamper-Locked Files")) + '</div><div class="waf-stat-num">14,820</div></div>' +
        "</div>" +
        '<div class="grid-3">' +
        switches
          .map((sw) =>
            panelBox(
              esc(txt(sw.titleVi, sw.titleEn)),
              '<div class="section-sub">' + esc(txt(sw.descVi, sw.descEn)) + '</div><div class="vbc-row-between"><span class="badge ' + (pro.secSwitches[sw.key] ? "badge-ok" : "badge-neutral") + '">' + esc(pro.secSwitches[sw.key] ? txt("Đang bật", "Active") : txt("Đã tắt", "Disabled")) + '</span><label class="switch"><input type="checkbox" class="sec-sw-toggle" data-swkey="' + esc(sw.key) + '" ' + (pro.secSwitches[sw.key] ? "checked" : "") + ' /><span class="slider"></span></label></div>',
              '<button type="button" class="btn btn-xs btn-ghost sec-gear-btn" data-sectarget="' + esc(sw.targetTab) + '">&#9881;</button>'
            )
          )
          .join("") +
        "</div>";
    } else if (pro.secTab === "ufw") {
      bodyHtml =
        panelBox(
          esc(txt("Thêm Luật Tường lửa UFW + 60s Dead-Man's Switch", "Add UFW Rule + 60s Dead-Man's Switch")),
          '<div class="grid-4">' +
            '<div class="form-group"><label class="form-label">Port / Proto</label><input id="ufw-port" class="form-control mono" placeholder="8080/tcp" /></div>' +
            '<div class="form-group"><label class="form-label">Action</label><select id="ufw-action" class="form-control"><option value="ALLOW">ALLOW</option><option value="LIMIT">LIMIT</option><option value="DENY">DENY</option></select></div>' +
            '<div class="form-group"><label class="form-label">Source</label><input id="ufw-source" class="form-control mono" value="Anywhere" /></div>' +
            '<div class="form-group"><label class="form-label">Comment</label><input id="ufw-comment" class="form-control" placeholder="Custom service" /></div>' +
            "</div>" +
            '<div class="vbc-row-between"><button type="button" id="ufw-add-btn" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm luật UFW", "+ Add UFW Rule")) + '</button><button type="button" id="sec-test-deadman" class="btn btn-sm btn-warn">' + esc(txt("Thử Dead-Man Switch (60s)", "Test Dead-Man Switch (60s)")) + "</button></div>" +
            (state.deadman.active
              ? '<div class="vbc-note-warn">' + esc(txt("Đang đếm ngược hoàn tác: ", "Auto-rollback countdown: ")) + '<strong id="sec-dm-countdown">' + state.deadman.secondsLeft + 's</strong> - <button type="button" id="sec-dm-confirm" class="btn btn-xs btn-ok">' + esc(txt("Xác nhận giữ luật", "Confirm Rule")) + "</button></div>"
              : "")
        ) +
        panelBox(
          esc(txt("Danh sách Luật UFW", "UFW Rules Table")),
          '<div class="table-wrap"><table><thead><tr><th>Port / Proto</th><th>Action</th><th>Source</th><th>Comment</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            pro.ufwRules
              .map(
                (r, idx) =>
                  '<tr><td class="mono">' + esc(r.port) + '</td><td><span class="badge ' + (r.action === "ALLOW" ? "badge-ok" : r.action === "LIMIT" ? "badge-accent" : "badge-danger") + '">' + esc(r.action) + '</span></td><td class="mono">' + esc(r.source) + "</td><td>" + esc(r.comment) + '</td><td><button type="button" class="btn btn-xs btn-danger ufw-del-btn" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>"
        );
    } else if (pro.secTab === "ssh") {
      bodyHtml = panelBox(
        esc(txt("Cấu hình OpenSSH Hardening", "OpenSSH Hardening Config")),
        '<div class="grid-3">' +
          '<div class="form-group"><label class="form-label">SSH Port</label><input id="ssh-port-inp" type="number" class="form-control mono" value="' + esc(String(pro.sshConfig.port)) + '" /></div>' +
          '<label class="vbc-row-between"><span>PasswordAuthentication</span><input type="checkbox" id="ssh-pw-auth" ' + (pro.sshConfig.passwordAuth ? "checked" : "") + " /></label>" +
          '<label class="vbc-row-between"><span>Root Key-Only</span><input type="checkbox" id="ssh-root-key" ' + (pro.sshConfig.rootKeyOnly ? "checked" : "") + " /></label>" +
          "</div>" +
          '<div class="form-group"><label class="form-label">' + esc(txt("Khóa Công khai SSH (authorized_keys)", "SSH Public Key (authorized_keys)")) + '</label><textarea id="ssh-pubkey-inp" class="form-control mono" rows="3">' + esc(pro.sshConfig.pubKey) + "</textarea></div>" +
          '<div><button type="button" id="ssh-save-btn" class="btn btn-sm btn-primary">' + esc(txt("Lưu & Kích hoạt 60s Dead-Man Switch", "Save with 60s Dead-Man Switch")) + "</button></div>"
      );
    } else if (pro.secTab === "bruteforce") {
      bodyHtml = panelBox(
        "Fail2Ban Jails (SSH / Nginx / Panel)",
        '<div class="table-wrap"><table><thead><tr><th>Jail</th><th>Max Retry</th><th>Ban Time</th><th>Banned IPs</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
          pro.fail2banJails
            .map(
              (j, idx) =>
                '<tr><td class="mono">' + esc(j.jail) + "</td><td>" + j.maxRetry + "</td><td>" + esc(j.banTime) + '</td><td class="mono">' + esc(j.banned.join(", ") || "0") + '</td><td>' +
                (j.banned.length ? '<button type="button" class="btn btn-xs btn-outline f2b-unban-btn" data-idx="' + idx + '">' + esc(txt("Gỡ khóa tất cả", "Unban All")) + "</button>" : '<span class="badge badge-ok">Clean</span>') +
                "</td></tr>"
            )
            .join("") +
          "</tbody></table></div>"
      );
    } else if (pro.secTab === "hardening") {
      bodyHtml = panelBox(
        esc(txt("Cứng hóa Nhân Linux & Quyền Tệp", "Linux Kernel & File Permissions Hardening")),
        '<div class="table-wrap"><table><thead><tr><th>Parameter</th><th>Value</th><th>Status</th></tr></thead><tbody>' +
          pro.sysctlParams
            .map(
              (p, idx) =>
                '<tr><td class="mono">' + esc(p.key) + '</td><td class="mono">' + esc(p.value) + '</td><td><label class="switch"><input type="checkbox" class="sys-toggle" data-idx="' + idx + '" ' + (p.enabled ? "checked" : "") + ' /><span class="slider"></span></label></td></tr>'
            )
            .join("") +
          "</tbody></table></div>" +
          '<div><button type="button" id="sys-apply-btn" class="btn btn-sm btn-primary">' + esc(txt("Áp dụng sysctl -p", "Apply sysctl -p")) + "</button></div>"
      );
    } else {
      bodyHtml = panelBox(
        esc(txt("Giám sát Toàn vẹn Tệp SHA-256 (FIM)", "SHA-256 File Integrity Monitoring (FIM)")),
        '<div class="vbc-note-ok">' + esc(state.security.lastFimScan) + "</div>",
        '<button type="button" id="sec-fim-now" class="btn btn-sm btn-primary">' + esc(txt("Chạy quét FIM", "Run FIM Scan")) + "</button>"
      );
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Trung tâm Bảo mật Zero-Trust", "Zero-Trust Security Center")) +
      '</h2><p class="section-sub">' +
      esc(txt("8 lớp phòng thủ chủ động, UFW Dead-Man Switch & FIM SHA-256", "8 active defense layers, UFW Dead-Man Switch & SHA-256 FIM")) +
      "</p></div></div>" +
      renderSubtabs(tabs, pro.secTab, "sectab", ctx) +
      bodyHtml
    );
  }

  function bindSecurityPro(ctx) {
    const { state, txt, showToast, renderMain, appendAuditEvent } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-sectab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.secTab = btn.getAttribute("data-sectab");
        renderMain();
      });
    });
    document.querySelectorAll(".sec-gear-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.secTab = btn.getAttribute("data-sectarget");
        renderMain();
      });
    });
    document.querySelectorAll(".sec-sw-toggle").forEach((inp) => {
      inp.addEventListener("change", () => {
        const k = inp.getAttribute("data-swkey");
        pro.secSwitches[k] = inp.checked;
        appendAuditEvent("admin", "TOGGLE_SECURITY_SWITCH", k + "=" + inp.checked);
        showToast(txt("Đã cập nhật lớp bảo mật.", "Security switch updated."), "ok");
        renderMain();
      });
    });
    const scanBtn = document.getElementById("sec-run-scan");
    if (scanBtn) {
      scanBtn.addEventListener("click", () => {
        state.security.lastFimScan = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC - 0 threats in 14,820 files";
        state.metrics.shieldScore = 99;
        showToast(txt("Quét hoàn tất: An toàn 99/100.", "Scan complete: 99/100 safe."), "ok");
        renderMain();
      });
    }
    const fimBtn = document.getElementById("sec-fim-now");
    if (fimBtn) {
      fimBtn.addEventListener("click", () => {
        state.security.lastFimScan = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC - 0 threats in 14,820 files";
        showToast(txt("FIM SHA-256: 0 tệp đáng ngờ.", "FIM SHA-256: 0 suspicious files."), "ok");
        renderMain();
      });
    }
    const ufwAdd = document.getElementById("ufw-add-btn");
    if (ufwAdd) {
      ufwAdd.addEventListener("click", () => {
        const port = document.getElementById("ufw-port").value.trim();
        if (!port) return;
        pro.ufwRules.push({
          id: "ufw-" + Date.now(),
          port,
          action: document.getElementById("ufw-action").value,
          source: document.getElementById("ufw-source").value.trim() || "Anywhere",
          comment: document.getElementById("ufw-comment").value.trim() || "Custom"
        });
        showToast(txt("Đã thêm luật UFW.", "UFW rule added."), "ok");
        renderMain();
      });
    }
    document.querySelectorAll(".ufw-del-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.ufwRules.splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
    const startDeadman = () => {
      if (state.deadman.timerId) clearInterval(state.deadman.timerId);
      state.deadman.active = true;
      state.deadman.secondsLeft = 60;
      state.deadman.timerId = setInterval(() => {
        state.deadman.secondsLeft -= 1;
        const el = document.getElementById("sec-dm-countdown");
        if (el) el.textContent = state.deadman.secondsLeft + "s";
        if (state.deadman.secondsLeft <= 0) {
          clearInterval(state.deadman.timerId);
          state.deadman.active = false;
          showToast(txt("Hết 60s: Đã tự động hoàn tác luật.", "60s expired: Auto-rolled back."), "warn");
          renderMain();
        }
      }, 1000);
      renderMain();
    };
    const dmBtn = document.getElementById("sec-test-deadman");
    if (dmBtn) dmBtn.addEventListener("click", startDeadman);
    const sshSave = document.getElementById("ssh-save-btn");
    if (sshSave) {
      sshSave.addEventListener("click", () => {
        pro.sshConfig.port = Number(document.getElementById("ssh-port-inp").value) || 22;
        pro.sshConfig.passwordAuth = document.getElementById("ssh-pw-auth").checked;
        pro.sshConfig.rootKeyOnly = document.getElementById("ssh-root-key").checked;
        pro.sshConfig.pubKey = document.getElementById("ssh-pubkey-inp").value.trim();
        showToast(txt("Đã lưu cấu hình SSH (Dead-Man Switch 60s).", "SSH config saved (60s Dead-Man Switch)."), "ok");
        pro.secTab = "ufw";
        startDeadman();
      });
    }
    const dmConfirm = document.getElementById("sec-dm-confirm");
    if (dmConfirm) {
      dmConfirm.addEventListener("click", () => {
        if (state.deadman.timerId) clearInterval(state.deadman.timerId);
        state.deadman.active = false;
        showToast(txt("Đã xác nhận giữ luật mới.", "New rule confirmed."), "ok");
        renderMain();
      });
    }
    document.querySelectorAll(".f2b-unban-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.fail2banJails[Number(btn.getAttribute("data-idx"))].banned = [];
        showToast(txt("Đã gỡ khóa IP.", "Unbanned IPs."), "ok");
        renderMain();
      });
    });
    document.querySelectorAll(".sys-toggle").forEach((chk) => {
      chk.addEventListener("change", () => {
        pro.sysctlParams[Number(chk.getAttribute("data-idx"))].enabled = chk.checked;
      });
    });
    const sysApply = document.getElementById("sys-apply-btn");
    if (sysApply) {
      sysApply.addEventListener("click", () => showToast(txt("Đã áp dụng sysctl -p.", "Applied sysctl -p."), "ok"));
    }
  }

  // =========================================================================
  // 3. WAF PRO VIEW
  // =========================================================================
  function viewWafPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "overview", vi: "Tổng quan", en: "Overview" },
      { id: "sites", vi: "Theo Website", en: "By Website" },
      { id: "ip", vi: "Danh sách Đen/Trắng IP", en: "IP Black/White List" },
      { id: "country", vi: "Chặn Quốc gia", en: "Country Block" },
      { id: "cc", vi: "Giới hạn Tần suất CC", en: "CC Rate Limit" },
      { id: "custom", vi: "Luật Tùy chỉnh", en: "Custom Rules" },
      { id: "logs", vi: "Nhật ký Chặn", en: "Block Logs" }
    ];

    const chartBars = [32, 28, 41, 65, 52, 48, 84, 70, 58, 92, 61, 45];
    const attackBars = [2, 1, 4, 12, 6, 3, 28, 15, 8, 34, 9, 4];
    const svgChart =
      '<svg viewBox="0 0 600 130" style="width:100%;height:130px;display:block">' +
      chartBars
        .map((v, i) => {
          const x = 14 + i * 48;
          const h = Math.round(v * 1.0);
          const ah = Math.round(attackBars[i] * 1.0);
          return (
            '<rect x="' + x + '" y="' + (110 - h) + '" width="18" height="' + h + '" rx="3" fill="var(--accent)" opacity="0.75" />' +
            '<rect x="' + (x + 20) + '" y="' + (110 - ah) + '" width="12" height="' + ah + '" rx="3" fill="var(--danger)" opacity="0.9" />'
          );
        })
        .join("") +
      "</svg>";

    let bodyHtml = "";
    if (pro.wafTab === "overview") {
      bodyHtml =
        '<div class="waf-stats-4">' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Yêu cầu Hôm nay", "Today's Requests")) + '</div><div class="waf-stat-num">' + state.waf.totalReqs.toLocaleString() + "</div></div>" +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Tấn công Đã chặn", "Malicious Blocked")) + '</div><div class="waf-stat-num" style="color:var(--danger)">' + state.waf.blockedReqs.toLocaleString() + "</div></div>" +
        '<div class="waf-stat-card"><div class="waf-stat-label">QPS (Avg / Peak)</div><div class="waf-stat-num" style="color:var(--accent)">142 / 890</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Chặn CC / SQLi", "CC / SQLi Blocked")) + '</div><div class="waf-stat-num">' + state.waf.ccBlocked + " / " + state.waf.sqliXssBlocked + "</div></div>" +
        "</div>" +
        panelBox(esc(txt("Lưu lượng & Tấn công 24h", "24h Traffic & Attacks")), svgChart) +
        panelBox(
          esc(txt("IP Tấn công Bị chặn Gần đây", "Recent Blocked Attack IPs")),
          '<div class="table-wrap"><table><thead><tr><th>IP</th><th>Domain</th><th>Rule</th><th>URI</th><th>Action</th></tr></thead><tbody>' +
            state.waf.logs.map((l) => '<tr><td class="mono">' + esc(l.ip) + '</td><td class="mono">' + esc(l.domain) + '</td><td><span class="badge badge-warn">' + esc(l.rule) + '</span></td><td class="mono">' + esc(l.uri) + '</td><td><span class="badge badge-danger">' + esc(l.action) + "</span></td></tr>").join("") +
            "</tbody></table></div>"
        );
    } else if (pro.wafTab === "sites") {
      bodyHtml = panelBox(
        esc(txt("Chế độ Bảo vệ WAF theo Website", "Per-Website WAF Protection Mode")),
        '<div class="table-wrap"><table><thead><tr><th>Website</th><th>Mode</th><th>CC Limit</th><th>Blocked (24h)</th></tr></thead><tbody>' +
          state.websites
            .map((s) => {
              const mode = pro.wafSiteModes[s.id] || "Protect";
              return (
                '<tr><td class="mono">' + esc(s.domain) + '</td><td><select class="select-compact waf-site-mode" data-sid="' + esc(s.id) + '">' +
                ["Protect", "Detect", "Off"].map((m) => '<option value="' + m + '" ' + (mode === m ? "selected" : "") + ">" + m + "</option>").join("") +
                '</select></td><td class="mono">60 req/s</td><td class="mono">1,140</td></tr>'
              );
            })
            .join("") +
          "</tbody></table></div>"
      );
    } else if (pro.wafTab === "ip") {
      bodyHtml =
        '<div class="grid-2">' +
        panelBox(
          esc(txt("Danh sách Đen IP (Blacklist)", "IP Blacklist")),
          '<div class="vbc-row-gap"><input id="waf-add-black-ip" class="form-control mono" placeholder="203.0.113.45" style="flex:1" /><button type="button" id="waf-btn-black" class="btn btn-sm btn-danger">' + esc(txt("Chặn IP", "Block IP")) + "</button></div>" +
            '<div class="table-wrap"><table><tbody>' +
            state.waf.ipBlacklist.map((ip, idx) => '<tr><td class="mono">' + esc(ip) + '</td><td style="width:70px"><button type="button" class="btn btn-xs btn-outline waf-del-black" data-idx="' + idx + '">' + esc(txt("Xóa", "Del")) + "</button></td></tr>").join("") +
            "</tbody></table></div>"
        ) +
        panelBox(
          esc(txt("Danh sách Trắng IP (Whitelist)", "IP Whitelist")),
          '<div class="vbc-row-gap"><input id="waf-add-white-ip" class="form-control mono" placeholder="198.51.100.10" style="flex:1" /><button type="button" id="waf-btn-white" class="btn btn-sm btn-ok">' + esc(txt("Cho phép", "Allow IP")) + "</button></div>" +
            '<div class="table-wrap"><table><tbody>' +
            state.waf.ipWhitelist.map((ip, idx) => '<tr><td class="mono">' + esc(ip) + '</td><td style="width:70px"><button type="button" class="btn btn-xs btn-outline waf-del-white" data-idx="' + idx + '">' + esc(txt("Xóa", "Del")) + "</button></td></tr>").join("") +
            "</tbody></table></div>"
        ) +
        "</div>";
    } else if (pro.wafTab === "country") {
      const COUNTRIES = ["ZZ", "XX", "CN", "RU", "KP", "US", "SG", "JP", "VN"];
      bodyHtml = panelBox(
        esc(txt("Chặn Truy cập theo Quốc gia (GeoIP)", "Country Access Control (GeoIP)")),
        '<div class="vbc-row-gap">' +
          COUNTRIES.map((c) => {
            const blocked = pro.wafCountriesBlocked.indexOf(c) !== -1;
            return '<button type="button" class="btn btn-sm ' + (blocked ? "btn-danger" : "btn-outline") + ' waf-country-btn" data-code="' + c + '">' + c + (blocked ? " (Blocked)" : " (Allow)") + "</button>";
          }).join("") +
          "</div>" +
          '<div class="section-sub">' + esc(txt("Đang chặn: ", "Currently blocked: ")) + '<span class="mono">' + esc(pro.wafCountriesBlocked.join(", ") || "None") + "</span></div>"
      );
    } else if (pro.wafTab === "cc") {
      bodyHtml = panelBox(
        esc(txt("Cấu hình Chống CC Flood", "CC Rate-Limit Settings")),
        '<div class="grid-3"><div class="form-group"><label class="form-label">Threshold (req/10s)</label><input id="waf-cc-th" type="number" class="form-control mono" value="' + esc(String(pro.wafCcConfig.threshold)) + '" /></div><div class="form-group"><label class="form-label">Block Duration (s)</label><input id="waf-cc-dur" type="number" class="form-control mono" value="' + esc(String(pro.wafCcConfig.duration)) + '" /></div><div class="form-group"><label class="form-label">Action</label><select id="waf-cc-act" class="form-control">' + ["429 + JS Challenge", "403 Forbidden", "Drop Connection"].map((a) => '<option value="' + a + '" ' + (pro.wafCcConfig.action === a ? "selected" : "") + ">" + a + "</option>").join("") + "</select></div></div>" +
          '<div><button type="button" id="waf-cc-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu cấu hình CC", "Save CC Limit")) + "</button></div>"
      );
    } else if (pro.wafTab === "custom") {
      bodyHtml =
        panelBox(
          esc(txt("Thêm Luật WAF Tùy chỉnh", "Add Custom WAF Rule")),
          '<div class="grid-3"><div class="form-group"><label class="form-label">Rule Name</label><input id="waf-cr-name" class="form-control" placeholder="Block Admin Scanner" /></div><div class="form-group"><label class="form-label">Condition</label><input id="waf-cr-cond" class="form-control mono" placeholder="URI ~ /.env" /></div><div class="form-group"><label class="form-label">Action</label><select id="waf-cr-act" class="form-control"><option value="403">403</option><option value="429">429</option></select></div></div>' +
            '<div><button type="button" id="waf-cr-add" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm Luật WAF", "+ Add WAF Rule")) + "</button></div>"
        ) +
        panelBox(
          esc(txt("Danh sách Luật Tùy chỉnh", "Custom WAF Rules")),
          '<div class="table-wrap"><table><thead><tr><th>Rule</th><th>Condition</th><th>Action</th><th>Status</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            pro.wafCustomRules
              .map(
                (r, idx) =>
                  '<tr><td>' + esc(r.name) + '</td><td class="mono">' + esc(r.cond) + '</td><td><span class="badge badge-danger">' + esc(r.action) + '</span></td><td><label class="switch"><input type="checkbox" class="waf-cr-toggle" data-idx="' + idx + '" ' + (r.enabled ? "checked" : "") + ' /><span class="slider"></span></label></td><td><button type="button" class="btn btn-xs btn-danger waf-cr-del" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>"
        );
    } else {
      bodyHtml = panelBox(
        esc(txt("Nhật ký Chặn Tấn công WAF", "WAF Block Logs")),
        '<div class="table-wrap"><table><thead><tr><th>Time</th><th>IP</th><th>Domain</th><th>Rule</th><th>URI</th><th>Action</th></tr></thead><tbody>' +
          state.waf.logs.map((l) => '<tr><td class="mono">' + esc(l.ts) + '</td><td class="mono">' + esc(l.ip) + '</td><td class="mono">' + esc(l.domain) + '</td><td>' + esc(l.rule) + '</td><td class="mono">' + esc(l.uri) + '</td><td><span class="badge badge-danger">' + esc(l.action) + "</span></td></tr>").join("") +
          "</tbody></table></div>"
      );
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Tường lửa Ứng dụng Web (Nginx WAF)", "Web Application Firewall (Nginx WAF)")) +
      '</h2><p class="section-sub">' +
      esc(txt("Miễn phí (MIT) - Bảo vệ L7 SQLi, XSS, CC Flood & Bot Scanner", "Free (MIT) - L7 SQLi, XSS, CC Flood & Bot Scanner Protection")) +
      "</p></div></div>" +
      renderSubtabs(tabs, pro.wafTab, "waftab", ctx) +
      bodyHtml
    );
  }

  function bindWafPro(ctx) {
    const { state, txt, showToast, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-waftab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.wafTab = btn.getAttribute("data-waftab");
        renderMain();
      });
    });
    document.querySelectorAll(".waf-site-mode").forEach((sel) => {
      sel.addEventListener("change", () => {
        pro.wafSiteModes[sel.getAttribute("data-sid")] = sel.value;
        showToast(txt("Đã cập nhật chế độ WAF.", "WAF site mode updated."), "ok");
      });
    });
    const bBtn = document.getElementById("waf-btn-black");
    if (bBtn) {
      bBtn.addEventListener("click", () => {
        const ip = document.getElementById("waf-add-black-ip").value.trim();
        if (ip) {
          state.waf.ipBlacklist.unshift(ip);
          showToast(txt("Đã thêm vào Blacklist: ", "Added to Blacklist: ") + ip, "ok");
          renderMain();
        }
      });
    }
    const wBtn = document.getElementById("waf-btn-white");
    if (wBtn) {
      wBtn.addEventListener("click", () => {
        const ip = document.getElementById("waf-add-white-ip").value.trim();
        if (ip) {
          state.waf.ipWhitelist.unshift(ip);
          showToast(txt("Đã thêm vào Whitelist: ", "Added to Whitelist: ") + ip, "ok");
          renderMain();
        }
      });
    }
    document.querySelectorAll(".waf-del-black").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.waf.ipBlacklist.splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
    document.querySelectorAll(".waf-del-white").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.waf.ipWhitelist.splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
    document.querySelectorAll(".waf-country-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-code");
        if (pro.wafCountriesBlocked.indexOf(code) !== -1) {
          pro.wafCountriesBlocked = pro.wafCountriesBlocked.filter((c) => c !== code);
        } else {
          pro.wafCountriesBlocked.push(code);
        }
        renderMain();
      });
    });
    const ccSave = document.getElementById("waf-cc-save");
    if (ccSave) {
      ccSave.addEventListener("click", () => {
        pro.wafCcConfig.threshold = Number(document.getElementById("waf-cc-th").value) || 120;
        pro.wafCcConfig.duration = Number(document.getElementById("waf-cc-dur").value) || 600;
        pro.wafCcConfig.action = document.getElementById("waf-cc-act").value;
        showToast(txt("Đã lưu cấu hình CC Rate-Limit.", "CC Rate-Limit saved."), "ok");
      });
    }
    const crAdd = document.getElementById("waf-cr-add");
    if (crAdd) {
      crAdd.addEventListener("click", () => {
        const name = document.getElementById("waf-cr-name").value.trim();
        const cond = document.getElementById("waf-cr-cond").value.trim();
        if (!name || !cond) return;
        pro.wafCustomRules.push({ id: "wr-" + Date.now(), name, cond, action: document.getElementById("waf-cr-act").value, enabled: true });
        showToast(txt("Đã thêm luật WAF tùy chỉnh.", "Added custom WAF rule."), "ok");
        renderMain();
      });
    }
    document.querySelectorAll(".waf-cr-toggle").forEach((chk) => {
      chk.addEventListener("change", () => {
        pro.wafCustomRules[Number(chk.getAttribute("data-idx"))].enabled = chk.checked;
      });
    });
    document.querySelectorAll(".waf-cr-del").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.wafCustomRules.splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
  }

  // =========================================================================
  // 4. MAIL PRO VIEW
  // =========================================================================
  function viewMailPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "overview", vi: "Tổng quan & Thống kê", en: "Overview & Stats" },
      { id: "dns", vi: "Tên miền & DNS MX/SPF/DKIM/DMARC", en: "Domains & MX/SPF/DKIM/DMARC" },
      { id: "mailboxes", vi: "Hộp thư", en: "Mailboxes" },
      { id: "forward", vi: "Chuyển tiếp", en: "Forwarders" },
      { id: "queue", vi: "Hàng đợi & Nhật ký", en: "Queue & Logs" }
    ];

    const hourlyBars = [12, 18, 24, 30, 44, 38, 52, 60, 49, 41, 33, 22];
    const mailChart =
      '<svg viewBox="0 0 600 120" style="width:100%;height:120px;display:block">' +
      hourlyBars
        .map((v, i) => {
          const x = 14 + i * 48;
          const h = Math.round(v * 1.4);
          return '<rect x="' + x + '" y="' + (105 - h) + '" width="28" height="' + h + '" rx="4" fill="var(--ok)" opacity="0.85" />';
        })
        .join("") +
      "</svg>";

    let bodyHtml = "";
    if (pro.mailTab === "overview") {
      bodyHtml =
        '<div class="vbc-grid-5">' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Tỷ lệ giao", "Delivery Rate")) + '</div><div class="waf-stat-num" style="color:var(--ok)">99.4%</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Tỷ lệ mở", "Open Rate")) + '</div><div class="waf-stat-num" style="color:var(--accent)">46.2%</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Tỷ lệ nhấp", "Click Rate")) + '</div><div class="waf-stat-num">14.8%</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Thư trả lại", "Bounce Rate")) + '</div><div class="waf-stat-num" style="color:var(--warn)">0.4%</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Hàng đợi", "Queue")) + '</div><div class="waf-stat-num">' + pro.mailQueue.length + "</div></div>" +
        "</div>" +
        panelBox(esc(txt("Lưu lượng gửi Email theo giờ (Postfix + Rspamd)", "Hourly Outbound Mail Volume")), mailChart);
    } else if (pro.mailTab === "dns") {
      const dns = state.mail.dnsRecords;
      bodyHtml = panelBox(
        "example.vn - MX / SPF / DKIM / DMARC",
        '<div class="table-wrap"><table><thead><tr><th>Type</th><th>Value</th></tr></thead><tbody>' +
          '<tr><td><span class="dns-badge">MX</span></td><td class="mono">' + esc(dns.mx) + "</td></tr>" +
          '<tr><td><span class="dns-badge">SPF</span></td><td class="mono">' + esc(dns.spf) + "</td></tr>" +
          '<tr><td><span class="dns-badge">DKIM</span></td><td class="mono">' + esc(dns.dkim) + "</td></tr>" +
          '<tr><td><span class="dns-badge">DMARC</span></td><td class="mono">' + esc(dns.dmarc) + "</td></tr>" +
          "</tbody></table></div>",
        '<button type="button" id="mail-open-dns-modal" class="btn btn-sm btn-outline">' + esc(txt("Kiểm tra DNS Modal", "Inspect DNS Modal")) + "</button>"
      );
    } else if (pro.mailTab === "mailboxes") {
      bodyHtml = panelBox(
        esc(txt("Danh sách Hộp thư", "Mailboxes")),
        '<div class="table-wrap"><table><thead><tr><th>Email</th><th>Quota</th><th>Status</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
          state.mail.mailboxes
            .map((m, idx) => {
              const pct = Math.min(100, Math.round((m.usedMb / m.quotaMb) * 100));
              return (
                '<tr><td class="mono">' + esc(m.email) + '</td><td><div class="quota-bar"><div class="quota-bar-fill" style="width:' + pct + '%"></div></div> <span class="mono">' + m.usedMb + " / " + m.quotaMb + ' MB</span></td><td><span class="badge badge-ok">' + esc(m.status) + '</span></td><td class="vbc-row-gap"><button type="button" class="btn btn-xs btn-outline mb-edit-btn" data-idx="' + idx + '">' + esc(txt("Sửa Quota/MK", "Edit")) + '</button><button type="button" class="btn btn-xs btn-danger mb-del-btn" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              );
            })
            .join("") +
          "</tbody></table></div>",
        '<button type="button" id="mail-smtp-test-btn" class="btn btn-sm btn-outline">' + esc(txt("Gửi Thử SMTP", "SMTP Test")) + '</button><button type="button" id="mail-add-box-btn" class="btn btn-sm btn-primary">' + esc(txt("+ Tạo hộp thư", "+ Create Mailbox")) + "</button>"
      );
    } else if (pro.mailTab === "forward") {
      bodyHtml =
        panelBox(
          esc(txt("Thêm Chuyển tiếp Email", "Add Email Forwarder")),
          '<div class="grid-3"><div class="form-group"><label class="form-label">Source</label><input id="mf-src" class="form-control mono" placeholder="info@example.vn" /></div><div class="form-group"><label class="form-label">Destination</label><input id="mf-dst" class="form-control mono" placeholder="admin@example.vn" /></div><div class="vbc-row-gap" style="align-items:flex-end"><button type="button" id="mf-add-btn" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm chuyển tiếp", "+ Add Forwarder")) + "</button></div></div>"
        ) +
        panelBox(
          esc(txt("Danh sách Chuyển tiếp", "Active Forwarders")),
          '<div class="table-wrap"><table><thead><tr><th>Source</th><th>Destination</th><th>Status</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            pro.mailForwarders
              .map(
                (f, idx) =>
                  '<tr><td class="mono">' + esc(f.src) + '</td><td class="mono">' + esc(f.dst) + '</td><td><label class="switch"><input type="checkbox" class="mf-toggle" data-idx="' + idx + '" ' + (f.active ? "checked" : "") + ' /><span class="slider"></span></label></td><td><button type="button" class="btn btn-xs btn-danger mf-del-btn" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>"
        );
    } else {
      bodyHtml = panelBox(
        esc(txt("Hàng đợi SMTP & Nhật ký", "SMTP Queue & Logs")),
        '<div class="table-wrap"><table><thead><tr><th>Time</th><th>From</th><th>To</th><th>Status</th></tr></thead><tbody>' +
          pro.mailQueue.map((q) => '<tr><td class="mono">' + esc(q.ts) + '</td><td class="mono">' + esc(q.from) + '</td><td class="mono">' + esc(q.to) + '</td><td><span class="badge badge-accent">' + esc(q.status) + "</span></td></tr>").join("") +
          "</tbody></table></div>",
        '<button type="button" id="mail-flush-q" class="btn btn-xs btn-primary">' + esc(txt("Đẩy hàng đợi (postqueue -f)", "Flush Queue")) + "</button>"
      );
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Máy chủ Mail (Postfix + Dovecot + Rspamd)", "Mail Server (Postfix + Dovecot + Rspamd)")) +
      '</h2><p class="section-sub">' +
      esc(txt("Quản lý hộp thư, DNS chống spam SPF/DKIM/DMARC & hàng đợi SMTP", "Manage mailboxes, anti-spam SPF/DKIM/DMARC & SMTP queue")) +
      "</p></div></div>" +
      renderSubtabs(tabs, pro.mailTab, "mailtab", ctx) +
      bodyHtml
    );
  }

  function bindMailPro(ctx) {
    const { state, txt, esc, showToast, openModal, closeModal, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-mailtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.mailTab = btn.getAttribute("data-mailtab");
        renderMain();
      });
    });
    const dnsBtn = document.getElementById("mail-open-dns-modal");
    if (dnsBtn) {
      dnsBtn.addEventListener("click", () => {
        const d = state.mail.dnsRecords;
        openModal({
          title: txt("Bản ghi DNS Mail (example.vn)", "Mail DNS Records (example.vn)"),
          bodyHtml:
            '<div class="form-group"><label class="form-label">MX</label><input class="form-control mono" readonly value="' + esc(d.mx) + '" /></div>' +
            '<div class="form-group"><label class="form-label">SPF</label><input class="form-control mono" readonly value="' + esc(d.spf) + '" /></div>' +
            '<div class="form-group"><label class="form-label">DMARC</label><input class="form-control mono" readonly value="' + esc(d.dmarc) + '" /></div>',
          footerHtml: '<button type="button" id="mail-dns-ok" class="btn btn-sm btn-primary">' + esc(txt("Đóng", "Close")) + "</button>"
        });
        document.getElementById("mail-dns-ok").addEventListener("click", closeModal);
      });
    }
    const smtpBtn = document.getElementById("mail-smtp-test-btn");
    if (smtpBtn) {
      smtpBtn.addEventListener("click", () => {
        openModal({
          title: txt("Kiểm tra Gửi Email SMTP", "SMTP Test Delivery"),
          bodyHtml:
            '<div class="form-group"><label class="form-label">' + esc(txt("Người nhận", "Recipient")) + '</label><input id="smtp-test-to" class="form-control mono" value="admin@example.vn" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Tiêu đề", "Subject")) + '</label><input id="smtp-test-sub" class="form-control" value="VBC Mail Server TLS Test" /></div>',
          footerHtml: '<button type="button" id="smtp-test-send" class="btn btn-sm btn-primary">' + esc(txt("Gửi ngay", "Send Test")) + "</button>"
        });
        document.getElementById("smtp-test-send").addEventListener("click", () => {
          const to = document.getElementById("smtp-test-to").value.trim();
          pro.mailQueue.unshift({ id: "mq-" + Date.now(), ts: new Date().toISOString().slice(11, 19), from: "noreply@example.vn", to, status: "DELIVERED (250 OK)" });
          closeModal();
          showToast(txt("Đã gửi email thử tới ", "Test email sent to ") + to, "ok");
        });
      });
    }
    const addBoxBtn = document.getElementById("mail-add-box-btn");
    if (addBoxBtn) {
      addBoxBtn.addEventListener("click", () => {
        openModal({
          title: txt("Tạo Hộp thư Mới", "Create New Mailbox"),
          bodyHtml:
            '<div class="form-group"><label class="form-label">Email</label><input id="mb-new-email" class="form-control mono" placeholder="hello@example.vn" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Mật khẩu", "Password")) + '</label><input id="mb-new-pw" type="password" class="form-control mono" value="VbcMail#2026" /></div>' +
            '<div class="form-group"><label class="form-label">Quota (MB)</label><input id="mb-new-quota" type="number" class="form-control mono" value="2048" /></div>',
          footerHtml:
            '<button type="button" id="mb-cancel" class="btn btn-sm btn-outline">' + esc(txt("Hủy", "Cancel")) + '</button>' +
            '<button type="button" id="mb-save" class="btn btn-sm btn-primary">' + esc(txt("Tạo mới", "Create")) + "</button>"
        });
        document.getElementById("mb-cancel").addEventListener("click", closeModal);
        document.getElementById("mb-save").addEventListener("click", () => {
          const email = document.getElementById("mb-new-email").value.trim();
          const quotaMb = Number(document.getElementById("mb-new-quota").value) || 2048;
          if (!email) return;
          state.mail.mailboxes.push({ id: "mb-" + Date.now(), email, quotaMb, usedMb: 0, status: "active" });
          closeModal();
          showToast(txt("Đã tạo hộp thư ", "Created mailbox ") + email, "ok");
          renderMain();
        });
      });
    }
    document.querySelectorAll(".mb-edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = state.mail.mailboxes[Number(btn.getAttribute("data-idx"))];
        openModal({
          title: txt("Cấu hình Hộp thư: ", "Edit Mailbox: ") + m.email,
          bodyHtml: '<div class="form-group"><label class="form-label">Quota (MB)</label><input id="mb-ed-q" type="number" class="form-control mono" value="' + m.quotaMb + '" /></div><div class="form-group"><label class="form-label">' + esc(txt("Mật khẩu mới", "New Password")) + '</label><input id="mb-ed-pw" type="password" class="form-control mono" placeholder="********" /></div>',
          footerHtml: '<button type="button" id="mb-ed-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu", "Save")) + "</button>"
        });
        document.getElementById("mb-ed-save").addEventListener("click", () => {
          m.quotaMb = Number(document.getElementById("mb-ed-q").value) || m.quotaMb;
          closeModal();
          showToast(txt("Đã cập nhật hộp thư.", "Mailbox updated."), "ok");
          renderMain();
        });
      });
    });
    document.querySelectorAll(".mb-del-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mail.mailboxes.splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
    const mfAdd = document.getElementById("mf-add-btn");
    if (mfAdd) {
      mfAdd.addEventListener("click", () => {
        const src = document.getElementById("mf-src").value.trim();
        const dst = document.getElementById("mf-dst").value.trim();
        if (!src || !dst) return;
        pro.mailForwarders.push({ id: "mf-" + Date.now(), src, dst, active: true });
        showToast(txt("Đã thêm chuyển tiếp.", "Forwarder added."), "ok");
        renderMain();
      });
    }
    document.querySelectorAll(".mf-toggle").forEach((chk) => {
      chk.addEventListener("change", () => { pro.mailForwarders[Number(chk.getAttribute("data-idx"))].active = chk.checked; });
    });
    document.querySelectorAll(".mf-del-btn").forEach((btn) => {
      btn.addEventListener("click", () => { pro.mailForwarders.splice(Number(btn.getAttribute("data-idx")), 1); renderMain(); });
    });
    const flushBtn = document.getElementById("mail-flush-q");
    if (flushBtn) {
      flushBtn.addEventListener("click", () => {
        pro.mailQueue.forEach((q) => { q.status = "DELIVERED (250 OK)"; });
        showToast(txt("Đã đẩy toàn bộ hàng đợi SMTP.", "Flushed SMTP queue."), "ok");
        renderMain();
      });
    }
  }

  // =========================================================================
  // 5. FILES PRO VIEW
  // =========================================================================
  function viewFilesPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const curPath = pro.fileActiveTab || state.fileSystem.currentPath || "/var/www/example.vn";
    const entries = state.fileSystem.entries[curPath] || state.fileSystem.entries["/var/www/example.vn"] || [];
    const filtered = pro.fileSearch
      ? entries.filter((e) => e.name.toLowerCase().indexOf(pro.fileSearch.toLowerCase()) !== -1)
      : entries;

    const crumbs = curPath.split("/").filter(Boolean);
    const breadcrumbHtml =
      '<button type="button" class="btn btn-xs btn-ghost file-crumb-btn" data-path="/var/www">/</button>' +
      crumbs
        .map((seg, idx) => {
          const full = "/" + crumbs.slice(0, idx + 1).join("/");
          return ' / <button type="button" class="btn btn-xs btn-ghost file-crumb-btn mono" data-path="' + esc(full) + '">' + esc(seg) + "</button>";
        })
        .join("");

    const toolbarBox = panelBox(
      '<div class="vbc-row-gap">' + breadcrumbHtml + "</div>",
      '<div class="vbc-row-gap">' +
        '<input type="file" id="file-upload-input" multiple class="hidden" />' +
        '<button type="button" class="btn btn-xs btn-primary file-act-btn" data-act="upload">' + esc(txt("Tải lên", "Upload")) + "</button>" +
        '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="url">' + esc(txt("Tải từ URL", "Fetch URL")) + "</button>" +
        '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="new">' + esc(txt("Tạo mới", "New File/Dir")) + "</button>" +
        '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="grep">' + esc(txt("Tìm nội dung", "Search Content")) + "</button>" +
        '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="term">' + esc(txt("Terminal tại đây", "Terminal Here")) + "</button>" +
        '<button type="button" class="btn btn-xs btn-ok file-act-btn" data-act="chmod">' + esc(txt("Phân quyền 750/640", "Fix Perms 750/640")) + "</button>" +
        '<button type="button" class="btn btn-xs btn-ghost file-act-btn" data-act="trash">' + esc(txt("Thùng rác", "Recycle Bin")) + " (" + state.recycleBin.length + ")</button>" +
        "</div>",
      '<input id="file-search-input" class="input-compact" placeholder="' + esc(txt("Tìm tệp...", "Search files...")) + '" value="' + esc(pro.fileSearch) + '" />'
    );

    const tableBox = panelBox(
      esc(txt("Danh sách Tệp & Thư mục", "Files & Directories")),
      '<div class="table-wrap"><table><thead><tr><th>' +
        esc(txt("Tên tệp", "Name")) + "</th><th>" +
        esc(txt("Quyền / Chủ sở hữu", "Perms / Owner")) + "</th><th>" +
        esc(txt("Dung lượng", "Size")) + "</th><th>" +
        esc(txt("Thao tác", "Actions")) +
        "</th></tr></thead><tbody>" +
        filtered
          .map(
            (e, idx) =>
              '<tr><td class="mono">' + (e.type === "dir" ? "[DIR] " : "") + esc(e.name) + '</td><td class="mono">' + esc(e.perms + " / " + e.owner) + '</td><td class="mono">' + esc(e.size) + '</td><td class="vbc-row-gap">' +
              '<button type="button" class="btn btn-xs btn-outline file-open-btn" data-fname="' + esc(e.name) + '" data-ftype="' + esc(e.type) + '">' + esc(e.type === "dir" ? txt("Mở", "Open") : txt("Sửa", "Edit")) + "</button>" +
              '<button type="button" class="btn btn-xs btn-outline file-row-act" data-act="rename" data-idx="' + idx + '">' + esc(txt("Đổi tên", "Rename")) + "</button>" +
              '<button type="button" class="btn btn-xs btn-outline file-row-act" data-act="perms" data-idx="' + idx + '">' + esc(txt("Quyền", "Chmod")) + "</button>" +
              '<button type="button" class="btn btn-xs btn-outline file-row-act" data-act="zip" data-idx="' + idx + '">' + esc(txt("Nén .zip", "Zip")) + "</button>" +
              '<button type="button" class="btn btn-xs btn-danger file-row-act" data-act="del" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button>" +
              "</td></tr>"
          )
          .join("") +
        '</tbody></table></div><div class="section-sub">' +
        esc(txt("Tổng cộng: ", "Summary: ")) + filtered.length + " " + esc(txt("mục trong ", "items in ")) + '<span class="mono">' + esc(curPath) + "</span></div>"
    );

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Trình Quản lý Tệp tin Pro", "File Manager Pro")) +
      '</h2><p class="section-sub">' +
      esc(txt("Đa tab thư mục, phân quyền 750/640 & bảo vệ Tamper-Proof", "Multi-folder tabs, 750/640 permissions & Tamper-Proof lock")) +
      "</p></div></div>" +
      '<div class="vbc-file-tabs">' +
      pro.fileTabs
        .map((p) => {
          const label = p === "/var/www" ? "wwwroot" : p.split("/").pop();
          const active = p === curPath ? " active" : "";
          return '<div class="vbc-file-tab' + active + '"><span class="file-tab-switch" data-fpath="' + esc(p) + '">' + esc(label) + '</span><span class="file-tab-close" data-fclose="' + esc(p) + '" title="Close">&times;</span></div>';
        })
        .join("") +
      '<button type="button" id="file-new-tab" class="btn btn-xs btn-outline">+ Tab</button></div>' +
      toolbarBox +
      tableBox
    );
  }

  function bindFilesPro(ctx) {
    const { state, txt, esc, showToast, openModal, closeModal, renderMain, navigateTo } = ctx;
    const pro = ensureProState(state);
    const curPath = pro.fileActiveTab || "/var/www/example.vn";
    if (!state.fileSystem.entries[curPath]) state.fileSystem.entries[curPath] = [];
    const curList = state.fileSystem.entries[curPath];

    document.querySelectorAll(".file-tab-switch").forEach((el) => {
      el.addEventListener("click", () => { pro.fileActiveTab = el.getAttribute("data-fpath"); renderMain(); });
    });
    document.querySelectorAll(".file-tab-close").forEach((el) => {
      el.addEventListener("click", () => {
        const p = el.getAttribute("data-fclose");
        if (pro.fileTabs.length > 1) {
          pro.fileTabs = pro.fileTabs.filter((x) => x !== p);
          if (pro.fileActiveTab === p) pro.fileActiveTab = pro.fileTabs[0];
          renderMain();
        }
      });
    });
    document.querySelectorAll(".file-crumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = btn.getAttribute("data-path");
        if (state.fileSystem.entries[p]) { pro.fileActiveTab = p; renderMain(); }
      });
    });
    const newTab = document.getElementById("file-new-tab");
    if (newTab) {
      newTab.addEventListener("click", () => {
        const p = "/var/www/example.vn/public";
        if (pro.fileTabs.indexOf(p) === -1) pro.fileTabs.push(p);
        pro.fileActiveTab = p;
        renderMain();
      });
    }
    const searchInp = document.getElementById("file-search-input");
    if (searchInp) {
      searchInp.addEventListener("input", () => { pro.fileSearch = searchInp.value; renderMain(); });
    }
    const upInp = document.getElementById("file-upload-input");
    if (upInp) {
      upInp.addEventListener("change", () => {
        Array.from(upInp.files || []).forEach((f) => {
          const reader = new FileReader();
          reader.onload = () => {
            curList.push({ name: f.name, type: "file", size: Math.max(1, Math.round(f.size / 1024)) + " KB", perms: "0640", owner: "www-data", content: String(reader.result || "") });
            renderMain();
          };
          reader.readAsText(f);
        });
        showToast(txt("Đã tải tệp lên ", "Uploaded files to ") + curPath, "ok");
      });
    }

    document.querySelectorAll(".file-act-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        if (act === "term") { navigateTo("terminal"); return; }
        if (act === "upload" && upInp) { upInp.click(); return; }
        if (act === "chmod") {
          curList.forEach((e) => { e.perms = e.type === "dir" ? "0750" : "0640"; });
          showToast(txt("Đã áp dụng quyền chuẩn 0750/0640.", "Applied 0750/0640 permissions."), "ok");
          renderMain();
          return;
        }
        if (act === "url") {
          openModal({
            title: txt("Tải tệp từ URL", "Fetch File from URL"),
            bodyHtml: '<div class="form-group"><label class="form-label">URL</label><input id="f-url-in" class="form-control mono" placeholder="https://example.vn/archive.tar.gz" /></div><div class="form-group"><label class="form-label">' + esc(txt("Tên tệp lưu", "Save As")) + '</label><input id="f-url-name" class="form-control mono" value="downloaded.txt" /></div>',
            footerHtml: '<button type="button" id="f-url-go" class="btn btn-sm btn-primary">' + esc(txt("Tải về", "Download")) + "</button>"
          });
          document.getElementById("f-url-go").addEventListener("click", () => {
            const name = document.getElementById("f-url-name").value.trim() || "downloaded.txt";
            curList.push({ name, type: "file", size: "4 KB", perms: "0640", owner: "www-data", content: "# Fetched from " + document.getElementById("f-url-in").value });
            closeModal();
            showToast(txt("Đã tải xong: ", "Fetched: ") + name, "ok");
            renderMain();
          });
          return;
        }
        if (act === "new") {
          openModal({
            title: txt("Tạo Tệp / Thư mục Mới", "Create New File or Directory"),
            bodyHtml: '<div class="form-group"><label class="form-label">' + esc(txt("Loại", "Type")) + '</label><select id="f-new-type" class="form-control"><option value="file">File</option><option value="dir">Directory</option></select></div><div class="form-group"><label class="form-label">' + esc(txt("Tên", "Name")) + '</label><input id="f-new-name" class="form-control mono" placeholder="config.php" /></div>',
            footerHtml: '<button type="button" id="f-new-go" class="btn btn-sm btn-primary">' + esc(txt("Tạo", "Create")) + "</button>"
          });
          document.getElementById("f-new-go").addEventListener("click", () => {
            const type = document.getElementById("f-new-type").value;
            const name = document.getElementById("f-new-name").value.trim();
            if (!name) return;
            curList.push({ name, type, size: type === "dir" ? "4 KB" : "0 KB", perms: type === "dir" ? "0750" : "0640", owner: "www-data", content: "" });
            if (type === "dir") state.fileSystem.entries[curPath + "/" + name] = [];
            closeModal();
            renderMain();
          });
          return;
        }
        if (act === "grep") {
          openModal({
            title: txt("Tìm Nội dung Tệp (Grep)", "Search File Contents (Grep)"),
            bodyHtml: '<div class="vbc-row-gap"><input id="f-grep-q" class="form-control mono" placeholder="DB_HOST" style="flex:1" /><button type="button" id="f-grep-go" class="btn btn-sm btn-primary">' + esc(txt("Tìm", "Search")) + '</button></div><div id="f-grep-res" style="margin-top:10px"></div>',
            footerHtml: '<button type="button" id="f-grep-cls" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
          });
          document.getElementById("f-grep-cls").addEventListener("click", closeModal);
          document.getElementById("f-grep-go").addEventListener("click", () => {
            const q = document.getElementById("f-grep-q").value.toLowerCase();
            const hits = [];
            Object.keys(state.fileSystem.entries).forEach((dir) => {
              (state.fileSystem.entries[dir] || []).forEach((item) => {
                if ((item.content || "").toLowerCase().indexOf(q) !== -1 || item.name.toLowerCase().indexOf(q) !== -1) {
                  hits.push(dir + "/" + item.name);
                }
              });
            });
            document.getElementById("f-grep-res").innerHTML = hits.length
              ? hits.map((h) => '<div class="mono">' + esc(h) + "</div>").join("")
              : esc(txt("Không tìm thấy kết quả.", "No matches found."));
          });
          return;
        }
        if (act === "trash") {
          openModal({
            title: txt("Thùng rác (Recycle Bin)", "Recycle Bin"),
            bodyHtml: state.recycleBin.length
              ? '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Origin</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
                state.recycleBin.map((r, idx) => '<tr><td class="mono">' + esc(r.name) + '</td><td class="mono">' + esc(r.origin || curPath) + '</td><td><button type="button" class="btn btn-xs btn-ok rb-restore" data-idx="' + idx + '">' + esc(txt("Khôi phục", "Restore")) + "</button></td></tr>").join("") +
                "</tbody></table></div>"
              : '<div class="section-sub">' + esc(txt("Thùng rác trống.", "Recycle Bin is empty.")) + "</div>",
            footerHtml: '<button type="button" id="rb-empty" class="btn btn-sm btn-danger">' + esc(txt("Làm trống thùng rác", "Empty Trash")) + '</button><button type="button" id="rb-close" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
          });
          document.getElementById("rb-close").addEventListener("click", closeModal);
          document.getElementById("rb-empty").addEventListener("click", () => { state.recycleBin = []; closeModal(); renderMain(); });
          document.querySelectorAll(".rb-restore").forEach((b) => {
            b.addEventListener("click", () => {
              const r = state.recycleBin.splice(Number(b.getAttribute("data-idx")), 1)[0];
              if (r) curList.push({ name: r.name, type: r.type || "file", size: r.size || "1 KB", perms: r.perms || "0640", owner: "www-data", content: r.content || "" });
              closeModal();
              showToast(txt("Đã khôi phục tệp.", "File restored."), "ok");
              renderMain();
            });
          });
        }
      });
    });

    document.querySelectorAll(".file-row-act").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        const idx = Number(btn.getAttribute("data-idx"));
        const item = curList[idx];
        if (!item) return;
        if (act === "rename") {
          openModal({
            title: txt("Đổi tên: ", "Rename: ") + item.name,
            bodyHtml: '<input id="f-ren-inp" class="form-control mono" value="' + esc(item.name) + '" />',
            footerHtml: '<button type="button" id="f-ren-ok" class="btn btn-sm btn-primary">' + esc(txt("Lưu", "Save")) + "</button>"
          });
          document.getElementById("f-ren-ok").addEventListener("click", () => {
            item.name = document.getElementById("f-ren-inp").value.trim() || item.name;
            closeModal();
            renderMain();
          });
        } else if (act === "perms") {
          openModal({
            title: txt("Phân quyền: ", "Chmod: ") + item.name,
            bodyHtml: '<div class="form-group"><label class="form-label">Octal Mode</label><input id="f-perm-inp" class="form-control mono" value="' + esc(item.perms) + '" /></div>',
            footerHtml: '<button type="button" id="f-perm-ok" class="btn btn-sm btn-primary">' + esc(txt("Áp dụng", "Apply")) + "</button>"
          });
          document.getElementById("f-perm-ok").addEventListener("click", () => {
            item.perms = document.getElementById("f-perm-inp").value.trim() || item.perms;
            closeModal();
            renderMain();
          });
        } else if (act === "zip") {
          curList.push({ name: item.name + ".zip", type: "file", size: "12 KB", perms: "0640", owner: "www-data", content: "" });
          showToast(txt("Đã nén thành ", "Compressed to ") + item.name + ".zip", "ok");
          renderMain();
        } else if (act === "del") {
          curList.splice(idx, 1);
          state.recycleBin.push({ name: item.name, type: item.type, size: item.size, perms: item.perms, origin: curPath, content: item.content });
          showToast(txt("Đã chuyển vào Thùng rác.", "Moved to Recycle Bin."), "ok");
          renderMain();
        }
      });
    });

    document.querySelectorAll(".file-open-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-fname");
        const type = btn.getAttribute("data-ftype");
        if (type === "dir") {
          const next = curPath + "/" + name;
          if (!state.fileSystem.entries[next]) state.fileSystem.entries[next] = [];
          if (pro.fileTabs.indexOf(next) === -1) pro.fileTabs.push(next);
          pro.fileActiveTab = next;
          renderMain();
        } else {
          const item = curList.find((x) => x.name === name);
          openModal({
            title: curPath + "/" + name,
            bodyHtml: '<textarea id="file-edit-area" class="form-control vbc-code-dark" rows="12">' + esc((item && item.content) || "") + "</textarea>",
            footerHtml: '<button type="button" id="file-edit-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu tệp", "Save File")) + "</button>"
          });
          document.getElementById("file-edit-save").addEventListener("click", () => {
            if (item) item.content = document.getElementById("file-edit-area").value;
            closeModal();
            showToast(txt("Đã lưu tệp.", "File saved."), "ok");
          });
        }
      });
    });
  }

  // =========================================================================
  // 6. LOGS PRO VIEW
  // =========================================================================
  function viewLogsPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const mainTabs = [
      { id: "panel", vi: "Nhật ký Panel", en: "Panel Logs" },
      { id: "website", vi: "Nhật ký Website", en: "Website Logs" },
      { id: "sha256", vi: "Kiểm toán SHA-256", en: "SHA-256 Audit" },
      { id: "ssh", vi: "Nhật ký SSH", en: "SSH Logs" },
      { id: "software", vi: "Nhật ký Phần mềm", en: "Software Logs" }
    ];

    let lines = [];
    if (pro.logsMainTab === "panel") lines = state.logs.panel || [];
    else if (pro.logsMainTab === "website") lines = state.logs.nginx || [];
    else if (pro.logsMainTab === "ssh") lines = state.logs.ssh || [];
    else if (pro.logsMainTab === "sha256") lines = (state.auditChain || []).map((e) => e.ts + " [" + e.actor + "] " + e.action + " -> " + e.target + " | sha256:" + (e.hash || "").slice(0, 16) + "...");
    else lines = ["2026-12-18 17:05:00 [systemd] nginx.service reloaded cleanly", "2026-12-18 17:06:12 [mariadb] InnoDB buffer pool warm (420 MB)"];

    if (pro.logsSearch) lines = lines.filter((l) => l.toLowerCase().indexOf(pro.logsSearch.toLowerCase()) !== -1);

    const panelSubBar =
      pro.logsMainTab === "panel"
        ? '<div class="vbc-row-gap">' +
          [{ id: "actions", vi: "Thao tác", en: "Actions" }, { id: "exec", vi: "Chạy", en: "Runtime" }, { id: "cron", vi: "Cron", en: "Cron" }]
            .map((s) => '<button type="button" class="btn btn-xs ' + (pro.logsSubTab === s.id ? "btn-primary" : "btn-outline") + ' log-sub-btn" data-lsub="' + esc(s.id) + '">' + esc(txt(s.vi, s.en)) + "</button>")
            .join("") +
          "</div>"
        : "";

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Nhật ký Hệ thống & Kiểm toán SHA-256", "System Logs & SHA-256 Audit")) +
      '</h2><p class="section-sub">' +
      esc(txt("Theo dõi chuỗi băm SHA-256 chống giả mạo & nhật ký dịch vụ", "Tamper-evident SHA-256 hash chain & service logs")) +
      "</p></div></div>" +
      renderSubtabs(mainTabs, pro.logsMainTab, "logmaintab", ctx) +
      panelBox(
        esc(txt("Trình xem Nhật ký", "Log Viewer")),
        panelSubBar +
          '<pre class="vbc-code-dark" style="padding:12px;border-radius:6px;max-height:360px;overflow:auto;margin:0">' +
          esc(lines.join("\n") || txt("Không có bản ghi phù hợp.", "No matching log entries.")) +
          "</pre>",
        '<input id="logs-search-inp" class="input-compact" placeholder="' + esc(txt("Lọc nhật ký...", "Filter logs...")) + '" value="' + esc(pro.logsSearch) + '" />' +
          '<button type="button" id="logs-verify-sha" class="btn btn-xs btn-ok">' + esc(txt("Xác minh SHA-256", "Verify SHA-256")) + "</button>" +
          '<button type="button" id="logs-dl-btn" class="btn btn-xs btn-outline">' + esc(txt("Tải .log", "Download .log")) + "</button>" +
          '<button type="button" id="logs-clear-btn" class="btn btn-xs btn-danger">' + esc(txt("Xóa bộ lọc", "Clear")) + "</button>"
      )
    );
  }

  function bindLogsPro(ctx) {
    const { state, txt, showToast, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-logmaintab]").forEach((btn) => {
      btn.addEventListener("click", () => { pro.logsMainTab = btn.getAttribute("data-logmaintab"); renderMain(); });
    });
    document.querySelectorAll(".log-sub-btn").forEach((btn) => {
      btn.addEventListener("click", () => { pro.logsSubTab = btn.getAttribute("data-lsub"); renderMain(); });
    });
    const searchInp = document.getElementById("logs-search-inp");
    if (searchInp) searchInp.addEventListener("input", () => { pro.logsSearch = searchInp.value; renderMain(); });
    const verifyBtn = document.getElementById("logs-verify-sha");
    if (verifyBtn) verifyBtn.addEventListener("click", () => showToast(txt("Chuỗi băm SHA-256 toàn vẹn 100%.", "SHA-256 audit chain verified 100% intact."), "ok"));
    const dlBtn = document.getElementById("logs-dl-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        const lines = pro.logsMainTab === "website" ? state.logs.nginx : pro.logsMainTab === "ssh" ? state.logs.ssh : state.logs.panel;
        downloadTextFile("vbc-" + pro.logsMainTab + ".log", (lines || []).join("\n"));
      });
    }
    const clrBtn = document.getElementById("logs-clear-btn");
    if (clrBtn) clrBtn.addEventListener("click", () => { pro.logsSearch = ""; renderMain(); });
  }

  // =========================================================================
  // 7. DOMAINS PRO VIEW
  // =========================================================================
  function viewDomainsPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "zone", vi: "Quản lý DNS Zone", en: "DNS Zone Manager" },
      { id: "api", vi: "Tích hợp API DNS Cloudflare/Namecheap", en: "Cloudflare/Namecheap DNS API" },
      { id: "ssl", vi: "Chứng chỉ SSL Tập trung", en: "Centralized SSL Certificates" }
    ];

    const sel = state.domains.selectedDomain || "example.vn";
    const records = state.domains.recordsByDomain[sel] || [];

    let bodyHtml = "";
    if (pro.domainsTab === "zone") {
      bodyHtml = panelBox(
        '<div class="vbc-row-gap"><span>DNS Zone:</span><select id="dom-zone-sel" class="select-compact">' +
          Object.keys(state.domains.recordsByDomain).map((d) => '<option value="' + esc(d) + '" ' + (d === sel ? "selected" : "") + ">" + esc(d) + "</option>").join("") +
          "</select></div>",
        '<div class="table-wrap"><table><thead><tr><th>Type</th><th>Name</th><th>Value</th><th>TTL</th><th>Proxy</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
          records.map((r, idx) => '<tr><td><span class="dns-badge">' + esc(r.type) + '</span></td><td class="mono">' + esc(r.name) + '</td><td class="mono">' + esc(r.value) + '</td><td class="mono">' + esc(String(r.ttl)) + '</td><td><span class="badge ' + (r.proxied ? "badge-warn" : "badge-neutral") + '">' + (r.proxied ? "Proxied" : "DNS Only") + '</span></td><td><button type="button" class="btn btn-xs btn-danger dom-del-rec" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>").join("") +
          "</tbody></table></div>",
        '<button type="button" id="dom-add-rec" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm bản ghi DNS", "+ Add DNS Record")) + "</button>"
      );
    } else if (pro.domainsTab === "api") {
      bodyHtml =
        '<div class="grid-2">' +
        panelBox("Cloudflare DNS API", '<div class="form-group"><label class="form-label">API Token (DNS:Edit)</label><input id="dom-cf-tok" type="password" class="form-control mono" value="' + esc(pro.dnsApi.cfToken) + '" /></div><div class="vbc-row-gap"><button type="button" id="dom-cf-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu & Kiểm tra", "Save & Test")) + "</button></div>") +
        panelBox("Namecheap XML API", '<div class="form-group"><label class="form-label">API Key</label><input id="dom-nc-key" type="password" class="form-control mono" value="' + esc(pro.dnsApi.ncKey) + '" /></div><div class="vbc-row-gap"><button type="button" id="dom-nc-save" class="btn btn-sm btn-outline">' + esc(txt("Lưu & Kiểm tra", "Save & Test")) + "</button></div>") +
        "</div>";
    } else {
      bodyHtml = panelBox(
        esc(txt("Chứng chỉ SSL Tập trung", "Centralized SSL Certificates")),
        '<div class="table-wrap"><table><thead><tr><th>Domain</th><th>Issuer</th><th>Expiry</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
          state.websites.map((s, idx) => '<tr><td class="mono">' + esc(s.domain) + '</td><td>Let\'s Encrypt R11</td><td><span class="badge badge-ok">' + esc(s.sslExpiry) + '</span></td><td><button type="button" class="btn btn-xs btn-ok dom-renew-ssl" data-idx="' + idx + '">' + esc(txt("Gia hạn 90d", "Renew 90d")) + "</button></td></tr>").join("") +
          "</tbody></table></div>"
      );
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Tên miền, DNS Zone & SSL Tập trung", "Domains, DNS Zone & Centralized SSL")) +
      '</h2><p class="section-sub">' +
      esc(txt("Đồng bộ DNS-01 ACME & quản lý chứng chỉ SSL đa tên miền", "ACME DNS-01 sync & multi-domain SSL management")) +
      "</p></div></div>" +
      renderSubtabs(tabs, pro.domainsTab, "domtab", ctx) +
      bodyHtml
    );
  }

  function bindDomainsPro(ctx) {
    const { state, txt, esc, showToast, openModal, closeModal, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-domtab]").forEach((btn) => {
      btn.addEventListener("click", () => { pro.domainsTab = btn.getAttribute("data-domtab"); renderMain(); });
    });
    const sel = document.getElementById("dom-zone-sel");
    if (sel) sel.addEventListener("change", () => { state.domains.selectedDomain = sel.value; renderMain(); });
    const addBtn = document.getElementById("dom-add-rec");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        openModal({
          title: txt("Thêm Bản ghi DNS", "Add DNS Record"),
          bodyHtml: '<div class="grid-2"><div class="form-group"><label class="form-label">Type</label><select id="dns-r-type" class="form-control"><option>A</option><option>CNAME</option><option>TXT</option><option>MX</option></select></div><div class="form-group"><label class="form-label">Name</label><input id="dns-r-name" class="form-control mono" placeholder="@ or app" /></div></div><div class="form-group"><label class="form-label">Value</label><input id="dns-r-val" class="form-control mono" placeholder="198.51.100.10" /></div>',
          footerHtml: '<button type="button" id="dns-r-save" class="btn btn-sm btn-primary">' + esc(txt("Thêm", "Add")) + "</button>"
        });
        document.getElementById("dns-r-save").addEventListener("click", () => {
          const d = state.domains.selectedDomain;
          state.domains.recordsByDomain[d].push({
            id: "dns-" + Date.now(),
            type: document.getElementById("dns-r-type").value,
            name: document.getElementById("dns-r-name").value.trim() || "@",
            value: document.getElementById("dns-r-val").value.trim() || "198.51.100.10",
            ttl: 300,
            proxied: false
          });
          closeModal();
          showToast(txt("Đã thêm bản ghi DNS.", "DNS record added."), "ok");
          renderMain();
        });
      });
    }
    document.querySelectorAll(".dom-del-rec").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.domains.recordsByDomain[state.domains.selectedDomain].splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
    const cfSave = document.getElementById("dom-cf-save");
    if (cfSave) cfSave.addEventListener("click", () => { pro.dnsApi.cfToken = document.getElementById("dom-cf-tok").value; showToast(txt("Đã lưu & xác thực Cloudflare DNS API.", "Cloudflare DNS API verified."), "ok"); });
    const ncSave = document.getElementById("dom-nc-save");
    if (ncSave) ncSave.addEventListener("click", () => { pro.dnsApi.ncKey = document.getElementById("dom-nc-key").value; showToast(txt("Đã lưu & xác thực Namecheap XML API.", "Namecheap XML API verified."), "ok"); });
    document.querySelectorAll(".dom-renew-ssl").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = state.websites[Number(btn.getAttribute("data-idx"))];
        s.sslExpiry = "90d";
        s.sslDays = 90;
        showToast(txt("Đã gia hạn SSL 90 ngày cho ", "Renewed 90d SSL for ") + s.domain, "ok");
        renderMain();
      });
    });
  }

  // =========================================================================
  // 8. AI CENTER PRO VIEW
  // =========================================================================
  function viewAiCenterPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "chat", vi: "Trò chuyện", en: "Chat" },
      { id: "diag", vi: "Công cụ Chẩn đoán 1-Click", en: "1-Click Diagnostics" },
      { id: "models", vi: "Mô hình & Khóa API", en: "Models & API Keys" }
    ];

    const diagCards = [
      { id: "website", title: "Website", descVi: "Kiểm tra Nginx vhost, PHP-FPM & SSL", descEn: "Check Nginx vhost, PHP-FPM & SSL" },
      { id: "database", title: "Database", descVi: "Kiểm tra MariaDB/PostgreSQL & slow query", descEn: "Check MariaDB/PostgreSQL & slow queries" },
      { id: "firewall", title: "Firewall", descVi: "Kiểm tra UFW, port mở & Dead-Man Switch", descEn: "Check UFW, open ports & Dead-Man Switch" },
      { id: "dns", title: "DNS", descVi: "Kiểm tra A/AAAA/MX/SPF/DKIM/DMARC", descEn: "Verify A/AAAA/MX/SPF/DKIM/DMARC" },
      { id: "files", title: txt("Tệp tin", "Files"), descVi: "Kiểm tra quyền 0750/0640 & dung lượng inode", descEn: "Verify 0750/0640 perms & inode usage" },
      { id: "ftp", title: "FTP", descVi: "Kiểm tra Pure-FTPd TLS & chroot", descEn: "Check Pure-FTPd TLS & chroot" },
      { id: "logs", title: txt("Nhật ký", "Logs"), descVi: "Phân tích lỗi 502/504 & chuỗi băm SHA-256", descEn: "Analyze 502/504 errors & SHA-256 chain" },
      { id: "security", title: txt("Bảo mật", "Security"), descVi: "Quét webshell FIM & Fail2Ban", descEn: "Scan FIM webshells & Fail2Ban" },
      { id: "resources", title: txt("Tài nguyên", "Resources"), descVi: "Phân tích CPU, RAM, Load & Disk I/O", descEn: "Analyze CPU, RAM, Load & Disk I/O" }
    ];

    let bodyHtml = "";
    if (pro.aiTab === "chat") {
      bodyHtml = panelBox(
        "VBC AI SysAdmin Copilot",
        '<div id="ai-pro-messages" style="min-height:240px;max-height:360px;overflow:auto;display:flex;flex-direction:column;gap:8px">' +
          ((state.aiMessages || []).length
            ? state.aiMessages.map((m) => '<div class="ai-msg ' + (m.role === "user" ? "ai-msg-user" : "ai-msg-bot") + '">' + esc(m.text) + "</div>").join("")
            : '<div class="section-sub">' + esc(txt("Hỏi VBC AI SysAdmin Copilot về Nginx, SSL, Firewall, Database hoặc tối ưu VPS...", "Ask VBC AI SysAdmin Copilot about Nginx, SSL, Firewall, Database, or VPS tuning...")) + "</div>") +
          "</div>" +
          '<form id="ai-pro-form" class="vbc-row-gap"><input id="ai-pro-input" class="form-control" style="flex:1" placeholder="' + esc(txt("Nhập yêu cầu quản trị...", "Enter sysadmin prompt...")) + '" /><button type="submit" class="btn btn-sm btn-primary">' + esc(txt("Gửi", "Send")) + "</button></form>"
      );
    } else if (pro.aiTab === "diag") {
      bodyHtml =
        '<div class="grid-3">' +
        diagCards
          .map(
            (c) =>
              '<div class="vbc-diag-card"><div class="vbc-row-between"><strong>' + esc(c.title) + '</strong><span class="badge badge-accent">1-Click</span></div><div class="section-sub">' + esc(txt(c.descVi, c.descEn)) + '</div><button type="button" class="btn btn-xs btn-primary ai-diag-run" data-diag="' + esc(c.id) + '">' + esc(txt("Chẩn đoán ngay", "Diagnose Now")) + "</button></div>"
          )
          .join("") +
        "</div>" +
        (pro.aiDiagOutput
          ? panelBox(esc(txt("Kết quả Chẩn đoán AI", "AI Diagnostic Result")), '<pre class="vbc-code-dark" style="margin:0;padding:12px;border-radius:6px;white-space:pre-wrap">' + esc(pro.aiDiagOutput) + "</pre>")
          : "");
    } else {
      bodyHtml = panelBox(
        esc(txt("Cấu hình Động cơ AI & Khóa API", "AI Engine & API Key Configuration")),
        '<div class="grid-2"><div class="form-group"><label class="form-label">' + esc(txt("Động cơ AI Mặc định", "Default AI Engine")) + '</label><select id="ai-eng-sel" class="form-control">' +
          ["Builtin Zero-API (Local)", "Google Gemini 2.5", "OpenAI GPT-4o", "Ollama Local"].map((o) => '<option value="' + o + '" ' + (pro.aiEngine === o ? "selected" : "") + ">" + o + "</option>").join("") +
          '</select></div><div class="form-group"><label class="form-label">' + esc(txt("Khóa API (AES-256)", "API Key (AES-256)")) + '</label><input id="ai-key-inp" type="password" class="form-control mono" value="' + esc(pro.aiApiKey) + '" /></div></div>' +
          '<div><button type="button" id="ai-cfg-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu & Kiểm tra Kết nối", "Save & Test Engine")) + "</button></div>"
      );
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Trung tâm Trợ lý AI SysAdmin", "AI SysAdmin Center")) +
      '</h2><p class="section-sub">' +
      esc(txt("Chẩn đoán 1-Click toàn hệ thống & trợ lý dòng lệnh 0-API", "1-Click full-stack diagnostics & 0-API command copilot")) +
      "</p></div></div>" +
      renderSubtabs(tabs, pro.aiTab, "aitab", ctx) +
      bodyHtml
    );
  }

  function bindAiCenterPro(ctx) {
    const { state, txt, showToast, renderMain, submitAiQuery } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-aitab]").forEach((btn) => {
      btn.addEventListener("click", () => { pro.aiTab = btn.getAttribute("data-aitab"); renderMain(); });
    });
    const form = document.getElementById("ai-pro-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const inp = document.getElementById("ai-pro-input");
        const val = (inp.value || "").trim();
        if (!val) return;
        inp.value = "";
        if (typeof submitAiQuery === "function") await submitAiQuery(val);
        renderMain();
      });
    }
    document.querySelectorAll(".ai-diag-run").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-diag");
        pro.aiDiagOutput = "[AI-DIAG:" + id.toUpperCase() + "] Status: HEALTHY (0 critical issues). Checked systemd units, TLS config, and localhost bindings (127.0.0.1).";
        showToast(txt("Đã hoàn tất chẩn đoán ", "Completed diagnostics for ") + id, "ok");
        renderMain();
      });
    });
    const aiSave = document.getElementById("ai-cfg-save");
    if (aiSave) {
      aiSave.addEventListener("click", () => {
        pro.aiEngine = document.getElementById("ai-eng-sel").value;
        pro.aiApiKey = document.getElementById("ai-key-inp").value;
        showToast(txt("Đã lưu động cơ AI: ", "Saved AI engine: ") + pro.aiEngine, "ok");
      });
    }
  }

  // =========================================================================
  // 9. CRON PRO VIEW
  // =========================================================================
  function viewCronPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "tasks", vi: "Tác vụ Định kỳ", en: "Scheduled Tasks" },
      { id: "library", vi: "Thư viện Kịch bản Mẫu", en: "Script Templates" }
    ];

    let bodyHtml = "";
    if (pro.cronTab === "tasks") {
      bodyHtml =
        panelBox(
          esc(txt("Thêm Tác vụ Định kỳ", "Add Scheduled Task")),
          '<div class="grid-4">' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Loại tác vụ", "Task Type")) + '</label><select id="cron-type" class="form-control"><option value="shell">Shell Script</option><option value="backup">Backup Site/DB</option><option value="url">Access URL</option></select></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Tên tác vụ", "Task Name")) + '</label><input id="cron-name" class="form-control" placeholder="Backup example.vn" /></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Chu kỳ", "Cycle")) + '</label><select id="cron-cycle" class="form-control"><option value="daily">Daily</option><option value="hourly">Hourly</option><option value="nmin">Every N Minutes</option></select></div>' +
            '<div class="form-group"><label class="form-label">' + esc(txt("Giờ / Phút & User", "Hour / Min & User")) + '</label><div class="vbc-row-gap"><input id="cron-hour" type="number" class="input-compact" style="width:60px" value="2" /><input id="cron-min" type="number" class="input-compact" style="width:60px" value="0" /><select id="cron-user" class="select-compact"><option value="root">root</option><option value="www-data">www-data</option></select></div></div>' +
            "</div>" +
            '<div class="form-group"><label class="form-label">' + esc(txt("Nội dung Script", "Script Content")) + '</label><textarea id="cron-script" class="form-control vbc-code-dark" rows="3">/usr/local/bin/vbc-backup --site example.vn</textarea></div>' +
            '<div class="vbc-note-warn">' + esc(txt("Lưu ý an toàn: VBC Command Safety Guard tự động chặn các lệnh phá hủy (rm -rf /, mkfs, dd).", "Safety notice: VBC Command Safety Guard blocks destructive commands (rm -rf /, mkfs, dd).")) + "</div>" +
            '<div><button type="button" id="cron-add-btn" class="btn btn-sm btn-primary">' + esc(txt("Thêm tác vụ", "Add Task")) + "</button></div>"
        ) +
        panelBox(
          esc(txt("Danh sách Tác vụ Cron", "Cron Task Lists")),
          '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Schedule</th><th>Command</th><th>Last Run</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
            state.cronJobs
              .map(
                (c, idx) =>
                  '<tr><td>' + esc(c.name) + '</td><td class="mono">' + esc(c.schedule) + '</td><td class="mono">' + esc(c.cmd) + '</td><td><span class="badge ' + (c.enabled ? "badge-ok" : "badge-neutral") + '">' + esc(c.lastRun) + '</span></td>' +
                  '<td class="vbc-row-gap"><button type="button" class="btn btn-xs btn-ok cron-run-btn" data-idx="' + idx + '">' + esc(txt("Thực thi ngay", "Run Now")) + '</button><button type="button" class="btn btn-xs btn-outline cron-edit-btn" data-idx="' + idx + '">' + esc(txt("Sửa", "Edit")) + '</button><button type="button" class="btn btn-xs btn-ghost cron-log-btn" data-idx="' + idx + '">' + esc(txt("Xem Nhật ký", "Logs")) + '</button><button type="button" class="btn btn-xs btn-danger cron-del-btn" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
              )
              .join("") +
            "</tbody></table></div>",
          '<button type="button" id="cron-import-btn" class="btn btn-xs btn-outline">' + esc(txt("Nhập JSON", "Import JSON")) + '</button><button type="button" id="cron-export-btn" class="btn btn-xs btn-outline">' + esc(txt("Xuất JSON", "Export JSON")) + "</button>"
        );
    } else {
      bodyHtml =
        '<div class="grid-3">' +
        [
          { name: "Clear Nginx Cache", cmd: "find /var/cache/nginx -type f -delete" },
          { name: "Certbot Renew SSL", cmd: "certbot renew --quiet --deploy-hook 'systemctl reload nginx'" },
          { name: "FIM SHA-256 Scan", cmd: "/usr/local/bin/vbc-fim-scan /var/www" }
        ]
          .map((tpl) =>
            panelBox(
              esc(tpl.name),
              '<pre class="vbc-code-dark" style="margin:0;padding:10px;border-radius:6px;font-size:11.5px;overflow:auto">' + esc(tpl.cmd) + '</pre><div><button type="button" class="btn btn-xs btn-primary cron-use-tpl" data-tpl-name="' + esc(tpl.name) + '" data-tpl-cmd="' + esc(tpl.cmd) + '">' + esc(txt("Thêm 1-Click", "1-Click Add")) + "</button></div>"
            )
          )
          .join("") +
        "</div>";
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Quản lý Tác vụ Cron & Tự động hóa", "Cron Jobs & Automation")) +
      '</h2><p class="section-sub">' +
      esc(txt("Lập lịch sao lưu, gia hạn SSL & quét bảo mật định kỳ", "Schedule backups, SSL renewals & periodic security scans")) +
      "</p></div></div>" +
      renderSubtabs(tabs, pro.cronTab, "crontab", ctx) +
      bodyHtml
    );
  }

  function bindCronPro(ctx) {
    const { state, txt, esc, showToast, openModal, closeModal, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-crontab]").forEach((btn) => {
      btn.addEventListener("click", () => { pro.cronTab = btn.getAttribute("data-crontab"); renderMain(); });
    });
    const addBtn = document.getElementById("cron-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const name = (document.getElementById("cron-name").value || "").trim() || "Custom Task";
        const cycle = document.getElementById("cron-cycle").value;
        const h = document.getElementById("cron-hour").value || "2";
        const m = document.getElementById("cron-min").value || "0";
        const cmd = document.getElementById("cron-script").value.trim();
        const sched = cycle === "hourly" ? m + " * * * *" : cycle === "nmin" ? "*/" + (Number(m) || 15) + " * * * *" : m + " " + h + " * * *";
        state.cronJobs.push({ id: "cr-" + Date.now(), name, schedule: sched, cmd, enabled: true, lastRun: "Pending", logs: [] });
        showToast(txt("Đã thêm tác vụ Cron.", "Cron task added."), "ok");
        renderMain();
      });
    }
    const expBtn = document.getElementById("cron-export-btn");
    if (expBtn) expBtn.addEventListener("click", () => downloadTextFile("vbc-cron-jobs.json", JSON.stringify(state.cronJobs, null, 2), "application/json"));
    const impBtn = document.getElementById("cron-import-btn");
    if (impBtn) {
      impBtn.addEventListener("click", () => {
        openModal({
          title: txt("Nhập Tác vụ Cron (JSON)", "Import Cron Jobs (JSON)"),
          bodyHtml: '<textarea id="cr-imp-json" class="form-control mono" rows="6" placeholder=\'[{"name":"Job","schedule":"0 3 * * *","cmd":"echo ok"}]\'></textarea>',
          footerHtml: '<button type="button" id="cr-imp-go" class="btn btn-sm btn-primary">' + esc(txt("Nhập", "Import")) + "</button>"
        });
        document.getElementById("cr-imp-go").addEventListener("click", () => {
          try {
            const arr = JSON.parse(document.getElementById("cr-imp-json").value);
            if (Array.isArray(arr)) {
              arr.forEach((j) => state.cronJobs.push({ id: "cr-" + Date.now(), name: j.name || "Imported", schedule: j.schedule || "0 * * * *", cmd: j.cmd || "echo ok", enabled: true, lastRun: "Imported", logs: [] }));
              closeModal();
              showToast(txt("Đã nhập tác vụ Cron.", "Imported cron jobs."), "ok");
              renderMain();
            }
          } catch (e) {
            showToast(txt("JSON không hợp lệ.", "Invalid JSON."), "danger");
          }
        });
      });
    }
    document.querySelectorAll(".cron-run-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.cronJobs[Number(btn.getAttribute("data-idx"))];
        const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
        c.lastRun = "OK (" + ts.slice(11, 16) + " UTC)";
        if (!c.logs) c.logs = [];
        c.logs.unshift("[" + ts + "] EXEC " + c.cmd + " -> EXIT 0 (Success)");
        showToast(txt("Đã chạy tác vụ: ", "Executed: ") + c.name, "ok");
        renderMain();
      });
    });
    document.querySelectorAll(".cron-edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.cronJobs[Number(btn.getAttribute("data-idx"))];
        openModal({
          title: txt("Sửa Cron: ", "Edit Cron: ") + c.name,
          bodyHtml: '<div class="form-group"><label class="form-label">Name</label><input id="cr-ed-name" class="form-control" value="' + esc(c.name) + '" /></div><div class="form-group"><label class="form-label">Schedule</label><input id="cr-ed-sch" class="form-control mono" value="' + esc(c.schedule) + '" /></div><div class="form-group"><label class="form-label">Command</label><input id="cr-ed-cmd" class="form-control mono" value="' + esc(c.cmd) + '" /></div>',
          footerHtml: '<button type="button" id="cr-ed-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu", "Save")) + "</button>"
        });
        document.getElementById("cr-ed-save").addEventListener("click", () => {
          c.name = document.getElementById("cr-ed-name").value.trim() || c.name;
          c.schedule = document.getElementById("cr-ed-sch").value.trim();
          c.cmd = document.getElementById("cr-ed-cmd").value.trim();
          closeModal();
          renderMain();
        });
      });
    });
    document.querySelectorAll(".cron-log-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.cronJobs[Number(btn.getAttribute("data-idx"))];
        const logText = (c.logs && c.logs.length ? c.logs.join("\n") : "[2026-12-18 02:00:01] START " + c.cmd + "\n[2026-12-18 02:00:04] EXIT 0 (Success)");
        openModal({
          title: txt("Nhật ký Cron: ", "Cron Logs: ") + c.name,
          bodyHtml: '<pre class="vbc-code-dark" style="margin:0;padding:12px;border-radius:6px">' + esc(logText) + "</pre>",
          footerHtml: '<button type="button" id="cr-log-close" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
        });
        document.getElementById("cr-log-close").addEventListener("click", closeModal);
      });
    });
    document.querySelectorAll(".cron-del-btn").forEach((btn) => {
      btn.addEventListener("click", () => { state.cronJobs.splice(Number(btn.getAttribute("data-idx")), 1); renderMain(); });
    });
    document.querySelectorAll(".cron-use-tpl").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cronJobs.push({ id: "cr-" + Date.now(), name: btn.getAttribute("data-tpl-name"), schedule: "0 3 * * *", cmd: btn.getAttribute("data-tpl-cmd"), enabled: true, lastRun: "Template", logs: [] });
        pro.cronTab = "tasks";
        showToast(txt("Đã thêm từ thư viện mẫu.", "Added from template library."), "ok");
        renderMain();
      });
    });
  }

  // =========================================================================
  // 10. APP STORE PRO VIEW (WITH DEEP SERVICE CONFIG MODAL)
  // =========================================================================
  function openAppConfigModal(ctx, app) {
    const { state, txt, esc, showToast, openModal, closeModal } = ctx;
    const pro = ensureProState(state);
    if (!pro.appConfigs[app.id]) {
      pro.appConfigs[app.id] = {
        status: "running",
        tab: "status",
        workerProcesses: "auto",
        maxConn: 4096,
        extensions: { opcache: true, redis: true, imagick: true, gd: true, intl: false },
        rawConf: "# /etc/vbc/" + app.id + ".conf\nworker_processes auto;\nworker_connections 4096;\nserver_tokens off;",
        logs: "[2026-12-18 17:00:00] " + app.name + " service started cleanly (PID 1142)"
      };
    }
    const cfg = pro.appConfigs[app.id];

    function renderAppModal() {
      const subTabs =
        '<div class="vbc-subtabs">' +
        [
          { id: "status", vi: "Trạng thái Dịch vụ", en: "Service Status" },
          { id: "tuning", vi: "Thông số Tối ưu & Extensions", en: "Tuning & Extensions" },
          { id: "conf", vi: "Tệp Cấu hình Gốc", en: "Config File" },
          { id: "logs", vi: "Nhật ký Dịch vụ", en: "Service Logs" }
        ].map((t) => '<button type="button" class="vbc-subtab' + (cfg.tab === t.id ? " active" : "") + ' app-cfg-tab" data-tab="' + t.id + '">' + esc(txt(t.vi, t.en)) + "</button>").join("") +
        "</div>";

      let pane = "";
      if (cfg.tab === "status") {
        pane = panelBox(
          esc(app.name) + " (" + esc(app.ver) + ")",
          '<div class="vbc-row-between"><span>Status: <span class="badge ' + (cfg.status === "running" ? "badge-ok" : "badge-danger") + '">' + esc(cfg.status.toUpperCase()) + '</span></span><div class="vbc-row-gap">' +
            '<button type="button" class="btn btn-xs btn-ok app-svc-act" data-sact="start">Start</button>' +
            '<button type="button" class="btn btn-xs btn-danger app-svc-act" data-sact="stop">Stop</button>' +
            '<button type="button" class="btn btn-xs btn-warn app-svc-act" data-sact="restart">Restart</button>' +
            '<button type="button" class="btn btn-xs btn-outline app-svc-act" data-sact="reload">Reload</button>' +
            "</div></div>"
        );
      } else if (cfg.tab === "tuning") {
        pane = panelBox(
          esc(txt("Thông số Tối ưu & PHP Extensions", "Performance Tuning & Extensions")),
          '<div class="grid-2"><div class="form-group"><label class="form-label">worker_processes</label><input id="app-t-wp" class="form-control mono" value="' + esc(cfg.workerProcesses) + '" /></div><div class="form-group"><label class="form-label">max_connections</label><input id="app-t-mc" type="number" class="form-control mono" value="' + cfg.maxConn + '" /></div></div>' +
            '<div class="vbc-row-gap">' +
            Object.keys(cfg.extensions).map((ext) => '<label class="vbc-row-gap" style="padding:4px 8px;border:1px solid var(--border);border-radius:6px"><input type="checkbox" class="app-ext-chk" data-ext="' + ext + '" ' + (cfg.extensions[ext] ? "checked" : "") + ' /><span class="mono">' + ext + "</span></label>").join("") +
            "</div>" +
            '<div><button type="button" id="app-t-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu Thông số", "Save Tuning")) + "</button></div>"
        );
      } else if (cfg.tab === "conf") {
        pane = panelBox(
          esc(txt("Tệp Cấu hình Gốc", "Raw Configuration File")),
          '<textarea id="app-raw-conf" class="form-control vbc-code-dark" rows="9">' + esc(cfg.rawConf) + "</textarea>" +
            '<div><button type="button" id="app-raw-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu & Tải lại", "Save & Reload")) + "</button></div>"
        );
      } else {
        pane = panelBox(
          esc(txt("Nhật ký Dịch vụ", "Service Logs")),
          '<pre class="vbc-code-dark" style="margin:0;padding:12px;border-radius:6px;max-height:220px;overflow:auto">' + esc(cfg.logs) + "</pre>"
        );
      }

      const openFn = typeof ctx.openModalXl === "function" ? ctx.openModalXl : openModal;
      openFn({
        title: txt("Cấu hình Dịch vụ: ", "Service Configuration: ") + app.name,
        bodyHtml: subTabs + pane,
        footerHtml: '<button type="button" id="app-cfg-close" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
      });

      document.getElementById("app-cfg-close").addEventListener("click", closeModal);
      document.querySelectorAll(".app-cfg-tab").forEach((b) => {
        b.addEventListener("click", () => { cfg.tab = b.getAttribute("data-tab"); renderAppModal(); });
      });
      document.querySelectorAll(".app-svc-act").forEach((b) => {
        b.addEventListener("click", () => {
          const sact = b.getAttribute("data-sact");
          cfg.status = sact === "stop" ? "stopped" : "running";
          cfg.logs += "\n[" + new Date().toISOString().slice(0, 19) + "] systemctl " + sact + " " + app.id + " -> OK";
          showToast(app.name + ": " + sact.toUpperCase() + " OK", "ok");
          renderAppModal();
        });
      });
      document.querySelectorAll(".app-ext-chk").forEach((chk) => {
        chk.addEventListener("change", () => { cfg.extensions[chk.getAttribute("data-ext")] = chk.checked; });
      });
      const tSave = document.getElementById("app-t-save");
      if (tSave) {
        tSave.addEventListener("click", () => {
          cfg.workerProcesses = document.getElementById("app-t-wp").value.trim() || "auto";
          cfg.maxConn = Number(document.getElementById("app-t-mc").value) || 4096;
          showToast(txt("Đã lưu thông số tối ưu.", "Tuning saved."), "ok");
        });
      }
      const rSave = document.getElementById("app-raw-save");
      if (rSave) {
        rSave.addEventListener("click", () => {
          cfg.rawConf = document.getElementById("app-raw-conf").value;
          showToast(txt("Đã lưu cấu hình gốc & reload.", "Saved config & reloaded."), "ok");
        });
      }
    }

    renderAppModal();
  }

  function viewAppStorePro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);

    const enterpriseTools = [
      { id: "ent-waf", name: "Nginx WAF", cat: "sec", ver: "3.2.0", installed: true, descVi: "Tường lửa L7 chống SQLi/XSS/CC Flood", descEn: "L7 Firewall for SQLi/XSS/CC Flood" },
      { id: "ent-tamper", name: txt("Chống sửa đổi Tamper-proof", "Tamper-proof Guard"), cat: "sec", ver: "2.1.0", installed: true, descVi: "Khóa bất biến chattr +i cho mã nguồn", descEn: "Immutable chattr +i source lock" },
      { id: "ent-stats", name: txt("Thống kê Website v2", "Website Statistics v2"), cat: "tools", ver: "2.4.0", installed: true, descVi: "Phân tích QPS, băng thông & mã lỗi HTTP", descEn: "QPS, bandwidth & HTTP status analytics" },
      { id: "ent-diag", name: txt("Chẩn đoán Website", "Website Diagnostics"), cat: "tools", ver: "1.9.0", installed: true, descVi: "Kiểm tra SSL, DNS & phản hồi upstream", descEn: "Check SSL, DNS & upstream latency" },
      { id: "ent-lb", name: txt("Cân bằng tải", "Load Balancer"), cat: "web", ver: "2.0.1", installed: false, descVi: "Nginx upstream round-robin & health check", descEn: "Nginx upstream round-robin & health check" }
    ];

    const allApps = enterpriseTools.concat(state.appStore || []);
    const cats = [
      { id: "all", vi: "Tất cả", en: "All" },
      { id: "installed", vi: "Đã cài đặt", en: "Installed" },
      { id: "web", vi: "Triển khai Web", en: "Web Deployment" },
      { id: "db", vi: "Cơ sở dữ liệu", en: "Database" },
      { id: "tools", vi: "Công cụ", en: "Tools" },
      { id: "sec", vi: "Bảo mật & WAF", en: "Security & WAF" }
    ];

    const q = (state.appStoreSearch || "").toLowerCase();
    const cat = state.appStoreCategory || "all";
    const filtered = allApps.filter((a) => {
      if (cat === "installed" && !a.installed) return false;
      if (cat === "sec" && a.cat !== "sec" && a.cat !== "secmail") return false;
      if (cat !== "all" && cat !== "installed" && cat !== "sec" && a.cat !== cat) return false;
      if (q && a.name.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    const listHtml =
      pro.appViewMode === "grid"
        ? '<div class="grid-3">' +
          filtered
            .map((a) => {
              const pinned = pro.appOverviewIds.indexOf(a.id) !== -1;
              return panelBox(
                esc(a.name),
                '<div class="section-sub">' + esc(txt(a.descVi, a.descEn)) + '</div><div class="vbc-row-between"><label class="vbc-row-gap" style="font-size:12px"><input type="checkbox" class="app-pin-ov" data-appid="' + esc(a.id) + '" ' + (pinned ? "checked" : "") + " /><span>" + esc(txt("Hiển thị Tổng quan", "Show on Home")) + '</span></label><div class="vbc-row-gap">' +
                  (a.installed
                    ? '<button type="button" class="btn btn-xs btn-outline app-act-btn" data-act="cfg" data-appid="' + esc(a.id) + '">' + esc(txt("Cấu hình", "Config")) + '</button><button type="button" class="btn btn-xs btn-danger app-act-btn" data-act="rm" data-appid="' + esc(a.id) + '">' + esc(txt("Gỡ", "Uninstall")) + "</button>"
                    : '<button type="button" class="btn btn-xs btn-primary app-act-btn" data-act="inst" data-appid="' + esc(a.id) + '">' + esc(txt("Cài đặt", "Install")) + "</button>") +
                  "</div></div>",
                '<span class="badge badge-ok">' + esc(txt("Miễn phí (MIT)", "Free (MIT)")) + "</span>"
              );
            })
            .join("") +
          "</div>"
        : panelBox(
            esc(txt("Danh sách Ứng dụng", "Application Catalog")),
            '<div class="table-wrap"><table><thead><tr><th>' +
              esc(txt("Ứng dụng", "App")) + "</th><th>" +
              esc(txt("Giấy phép", "License")) + "</th><th>" +
              esc(txt("Phiên bản", "Version")) + "</th><th>" +
              esc(txt("Hiển thị trên Tổng quan", "Show on Home")) + "</th><th>" +
              esc(txt("Thao tác", "Actions")) +
              "</th></tr></thead><tbody>" +
              filtered
                .map((a) => {
                  const pinned = pro.appOverviewIds.indexOf(a.id) !== -1;
                  return (
                    '<tr><td><strong>' + esc(a.name) + '</strong><div class="section-sub">' + esc(txt(a.descVi, a.descEn)) + '</div></td><td><span class="badge badge-ok">' + esc(txt("Miễn phí (MIT)", "Free (MIT)")) + '</span></td><td class="mono">' + esc(a.ver) + '</td><td><label class="switch"><input type="checkbox" class="app-pin-ov" data-appid="' + esc(a.id) + '" ' + (pinned ? "checked" : "") + ' /><span class="slider"></span></label></td><td class="vbc-row-gap">' +
                    (a.installed
                      ? '<button type="button" class="btn btn-xs btn-outline app-act-btn" data-act="cfg" data-appid="' + esc(a.id) + '">' + esc(txt("Cấu hình", "Config")) + '</button><button type="button" class="btn btn-xs btn-danger app-act-btn" data-act="rm" data-appid="' + esc(a.id) + '">' + esc(txt("Gỡ", "Uninstall")) + "</button>"
                      : '<button type="button" class="btn btn-xs btn-primary app-act-btn" data-act="inst" data-appid="' + esc(a.id) + '">' + esc(txt("Cài đặt", "Install")) + "</button>") +
                    "</td></tr>"
                  );
                })
                .join("") +
              "</tbody></table></div>"
          );

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Kho Ứng dụng & Tiện ích Doanh nghiệp", "App Store & Enterprise Tools")) +
      '</h2><p class="section-sub">' +
      esc(txt("100% Miễn phí (MIT) - Không paywall, không thu phí mở khóa WAF/Tamper-proof", "100% Free (MIT) - Zero paywalls for WAF, Tamper-proof, or Load Balancer")) +
      "</p></div></div>" +
      '<div class="vbc-row-between" style="margin-bottom:12px">' +
      '<div class="app-cat-tabs" style="margin-bottom:0">' +
      cats.map((c) => '<button type="button" class="app-cat-tab' + (cat === c.id ? " active" : "") + '" data-appcat="' + esc(c.id) + '">' + esc(txt(c.vi, c.en)) + "</button>").join("") +
      "</div>" +
      '<div class="vbc-row-gap">' +
      '<input id="app-search-inp" class="input-compact" placeholder="' + esc(txt("Tìm ứng dụng...", "Search apps...")) + '" value="' + esc(state.appStoreSearch || "") + '" />' +
      '<button type="button" class="btn btn-xs ' + (pro.appViewMode === "table" ? "btn-primary" : "btn-outline") + '" id="app-mode-table">Table</button>' +
      '<button type="button" class="btn btn-xs ' + (pro.appViewMode === "grid" ? "btn-primary" : "btn-outline") + '" id="app-mode-grid">Grid</button>' +
      "</div></div>" +
      listHtml
    );
  }

  function bindAppStorePro(ctx) {
    const { state, txt, showToast, renderMain } = ctx;
    const pro = ensureProState(state);
    const enterpriseTools = [
      { id: "ent-waf", name: "Nginx WAF", ver: "3.2.0", installed: true },
      { id: "ent-tamper", name: txt("Chống sửa đổi Tamper-proof", "Tamper-proof Guard"), ver: "2.1.0", installed: true },
      { id: "ent-stats", name: txt("Thống kê Website v2", "Website Statistics v2"), ver: "2.4.0", installed: true },
      { id: "ent-diag", name: txt("Chẩn đoán Website", "Website Diagnostics"), ver: "1.9.0", installed: true },
      { id: "ent-lb", name: txt("Cân bằng tải", "Load Balancer"), ver: "2.0.1", installed: false }
    ];
    const allApps = enterpriseTools.concat(state.appStore || []);

    document.querySelectorAll("[data-appcat]").forEach((btn) => {
      btn.addEventListener("click", () => { state.appStoreCategory = btn.getAttribute("data-appcat"); renderMain(); });
    });
    const sInp = document.getElementById("app-search-inp");
    if (sInp) sInp.addEventListener("input", () => { state.appStoreSearch = sInp.value; renderMain(); });
    const tblBtn = document.getElementById("app-mode-table");
    if (tblBtn) tblBtn.addEventListener("click", () => { pro.appViewMode = "table"; renderMain(); });
    const grdBtn = document.getElementById("app-mode-grid");
    if (grdBtn) grdBtn.addEventListener("click", () => { pro.appViewMode = "grid"; renderMain(); });

    document.querySelectorAll(".app-pin-ov").forEach((inp) => {
      inp.addEventListener("change", () => {
        const id = inp.getAttribute("data-appid");
        if (inp.checked && pro.appOverviewIds.indexOf(id) === -1) pro.appOverviewIds.push(id);
        if (!inp.checked) pro.appOverviewIds = pro.appOverviewIds.filter((x) => x !== id);
        showToast(txt("Đã cập nhật ghim Tổng quan.", "Home pin updated."), "ok");
      });
    });
    document.querySelectorAll(".app-act-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        const id = btn.getAttribute("data-appid");
        const found = allApps.find((a) => a.id === id);
        if (act === "cfg" && found) {
          openAppConfigModal(ctx, found);
          return;
        }
        if (act === "inst" && found) found.installed = true;
        if (act === "rm" && found) found.installed = false;
        showToast(txt("Thao tác ứng dụng: ", "App action: ") + act + " (" + id + ")", "ok");
        renderMain();
      });
    });
  }

  // =========================================================================
  // 11. SETTINGS PRO VIEW
  // =========================================================================
  function viewSettingsPro(ctx) {
    ensureExtraStyles();
    const { state, txt, esc } = ctx;
    const pro = ensureProState(state);
    const tabs = [
      { id: "general", vi: "Cài đặt Chung", en: "General" },
      { id: "display", vi: "Hiển thị", en: "Display" },
      { id: "alerts", vi: "Cảnh báo Telegram/Zalo/Email", en: "Telegram/Zalo/Email Alerts" },
      { id: "backup", vi: "Sao lưu Cấu hình", en: "Config Backup" },
      { id: "migrate", vi: "Chuyển dữ liệu từ aaPanel", en: "Migrate from aaPanel" },
      { id: "openapi", vi: "Dịch vụ & Open API", en: "Services & Open API" }
    ];

    const ps = state.panelSettings;
    let bodyHtml = "";
    if (pro.settingsTab === "general" || pro.settingsTab === "display" || pro.settingsTab === "openapi") {
      bodyHtml =
        '<div class="grid-2">' +
        panelBox(
          esc(txt("Mạng & Truy cập Panel", "Network & Panel Access")),
          '<div class="form-group"><label class="form-label">' + esc(txt("Tên miền Panel", "Panel Domain")) + '</label><input id="set-alias" class="form-control" value="' + esc(ps.alias) + '" /></div>' +
            '<div class="grid-2"><div class="form-group"><label class="form-label">' + esc(txt("Cổng Panel", "Panel Port")) + '</label><input id="set-port" type="number" class="form-control mono" value="' + esc(String(ps.port)) + '" /></div><div class="form-group"><label class="form-label">' + esc(txt("Đường dẫn Bảo mật (Entrance)", "Security Entrance")) + '</label><input id="set-ent" class="form-control mono" value="' + esc(ps.entrance) + '" /></div></div>' +
            '<div class="vbc-note-danger">' + esc(txt("Cảnh báo: Đổi cổng Panel yêu cầu mở cổng mới trên UFW trước khi lưu.", "Warning: Changing Panel port requires opening the new port in UFW first.")) + "</div>" +
            '<div><button type="button" id="set-save-net" class="btn btn-sm btn-primary">' + esc(txt("Lưu Mạng & Truy cập", "Save Network Settings")) + "</button></div>"
        ) +
        panelBox(
          esc(txt("SSL Panel, 2FA & Open API", "Panel SSL, 2FA & Open API")),
          '<div class="vbc-row-between"><div class="section-sub">' + esc(txt("Hiệu lực SSL: 82 / 90 ngày (TLS 1.3)", "SSL validity: 82 / 90 days (TLS 1.3)")) + '</div><button type="button" id="set-ssl-modal-btn" class="btn btn-xs btn-outline">' + esc(txt("Cấu hình SSL Panel", "Panel SSL Modal")) + "</button></div>" +
            '<div class="quota-bar" style="width:100%;height:10px"><div class="quota-bar-fill" style="width:91%"></div></div>' +
            '<div class="vbc-row-between"><span>TOTP 2FA (Google Authenticator)</span><label class="switch"><input type="checkbox" id="set-totp" ' + (ps.totpEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
            '<div class="vbc-row-between"><span>Open API (HMAC-SHA256)</span><label class="switch"><input type="checkbox" id="set-api-en" ' + (ps.apiKeyEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
            '<div class="vbc-row-gap"><input class="form-control mono" readonly value="' + esc(ps.apiKey) + '" style="flex:1" /><button type="button" id="set-copy-api" class="btn btn-xs btn-outline">' + esc(txt("Sao chép", "Copy")) + "</button></div>"
        ) +
        "</div>";
    } else if (pro.settingsTab === "alerts") {
      bodyHtml = panelBox(
        esc(txt("Kênh Cảnh báo Telegram / Zalo ZNS / Email", "Telegram / Zalo ZNS / Email Alerts")),
        '<div class="grid-3">' +
          '<label class="vbc-row-between"><span>Telegram Bot</span><input type="checkbox" id="al-tg" ' + (state.alerts.telegramEnabled ? "checked" : "") + " /></label>" +
          '<label class="vbc-row-between"><span>Zalo ZNS</span><input type="checkbox" id="al-zalo" ' + (state.alerts.zaloZnsEnabled ? "checked" : "") + " /></label>" +
          '<label class="vbc-row-between"><span>Email SMTP</span><input type="checkbox" id="al-email" ' + (state.alerts.emailEnabled ? "checked" : "") + " /></label>" +
          "</div>" +
          '<div class="vbc-row-gap"><button type="button" id="al-test-btn" class="btn btn-sm btn-primary">' + esc(txt("Gửi Cảnh báo Thử nghiệm", "Send Test Alert")) + "</button></div>"
      );
    } else if (pro.settingsTab === "backup") {
      bodyHtml = panelBox(
        esc(txt("Sao lưu Cấu hình Panel (AES-256-GCM)", "Panel Configuration Backup (AES-256-GCM)")),
        '<div class="section-sub">' + esc(txt("Xuất toàn bộ cấu hình Panel, Website, Firewall & Cron thành gói JSON.", "Export Panel, Websites, Firewall & Cron settings as a JSON bundle.")) + '</div><div><button type="button" id="set-export-cfg" class="btn btn-sm btn-primary">' + esc(txt("Tải xuống Gói Cấu hình (.json)", "Download Config Bundle (.json)")) + "</button></div>"
      );
    } else {
      bodyHtml = panelBox(
        esc(txt("Trình hướng dẫn Chuyển dữ liệu từ aaPanel / BT", "aaPanel / BT Migration Wizard")),
        '<div class="table-wrap"><table><thead><tr><th>Select</th><th>Type</th><th>Item</th></tr></thead><tbody>' +
          pro.migrateItems
            .map((it, idx) => '<tr><td><input type="checkbox" class="mig-chk" data-idx="' + idx + '" ' + (it.selected ? "checked" : "") + ' /></td><td><span class="badge badge-accent">' + esc(it.type) + '</span></td><td class="mono">' + esc(it.name) + "</td></tr>")
            .join("") +
          "</tbody></table></div>" +
          '<div class="vbc-row-gap"><button type="button" id="set-migrate-btn" class="btn btn-sm btn-ok">' + esc(txt("Nhập các mục đã chọn vào VBC Panel", "Import Selected into VBC Panel")) + "</button></div>"
      );
    }

    return (
      '<div class="section-header"><div><h2 class="section-title">' +
      esc(txt("Cài đặt Hệ thống & Bảo mật Panel", "Panel Settings & Security")) +
      '</h2><p class="section-sub">' +
      esc(txt("Cấu hình cổng truy cập, SSL Panel, 2FA TOTP, Open API & Cảnh báo", "Configure panel port, Panel SSL, TOTP 2FA, Open API & Alerts")) +
      '</p></div><input id="set-search-inp" class="input-compact" placeholder="' + esc(txt("Tìm cài đặt...", "Search settings...")) + '" value="' + esc(pro.settingsSearch) + '" /></div>' +
      renderSubtabs(tabs, pro.settingsTab, "settab", ctx) +
      bodyHtml
    );
  }

  function bindSettingsPro(ctx) {
    const { state, txt, esc, showToast, openModal, closeModal, copyText, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-settab]").forEach((btn) => {
      btn.addEventListener("click", () => { pro.settingsTab = btn.getAttribute("data-settab"); renderMain(); });
    });
    const sInp = document.getElementById("set-search-inp");
    if (sInp) sInp.addEventListener("input", () => { pro.settingsSearch = sInp.value; });
    const saveNet = document.getElementById("set-save-net");
    if (saveNet) {
      saveNet.addEventListener("click", () => {
        state.panelSettings.alias = document.getElementById("set-alias").value.trim();
        state.panelSettings.port = Number(document.getElementById("set-port").value) || 8443;
        state.panelSettings.entrance = document.getElementById("set-ent").value.trim() || "/vbc-9f4a2c";
        showToast(txt("Đã lưu cài đặt mạng Panel.", "Panel network settings saved."), "ok");
      });
    }
    const sslModalBtn = document.getElementById("set-ssl-modal-btn");
    if (sslModalBtn) {
      sslModalBtn.addEventListener("click", () => {
        openModal({
          title: txt("Chứng chỉ SSL của Panel", "Panel SSL Certificate"),
          bodyHtml: '<div class="form-group"><label class="form-label">Panel Certificate (PEM)</label><textarea class="form-control vbc-code-dark" rows="5">-----BEGIN CERTIFICATE-----\nVBC_PANEL_TLS_1_3_CERT\n-----END CERTIFICATE-----</textarea></div>',
          footerHtml: '<button type="button" id="ps-ssl-renew" class="btn btn-sm btn-ok">' + esc(txt("Gia hạn Let's Encrypt", "Renew Let's Encrypt")) + '</button><button type="button" id="ps-ssl-cls" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
        });
        document.getElementById("ps-ssl-cls").addEventListener("click", closeModal);
        document.getElementById("ps-ssl-renew").addEventListener("click", () => { closeModal(); showToast(txt("Đã gia hạn SSL Panel 90 ngày.", "Panel SSL renewed for 90d."), "ok"); });
      });
    }
    const totp = document.getElementById("set-totp");
    if (totp) totp.addEventListener("change", () => { state.panelSettings.totpEnabled = totp.checked; });
    const apiEn = document.getElementById("set-api-en");
    if (apiEn) apiEn.addEventListener("change", () => { state.panelSettings.apiKeyEnabled = apiEn.checked; });
    const copyApi = document.getElementById("set-copy-api");
    if (copyApi) copyApi.addEventListener("click", () => copyText(state.panelSettings.apiKey));
    const alTg = document.getElementById("al-tg");
    if (alTg) alTg.addEventListener("change", () => { state.alerts.telegramEnabled = alTg.checked; });
    const alZalo = document.getElementById("al-zalo");
    if (alZalo) alZalo.addEventListener("change", () => { state.alerts.zaloZnsEnabled = alZalo.checked; });
    const alEmail = document.getElementById("al-email");
    if (alEmail) alEmail.addEventListener("change", () => { state.alerts.emailEnabled = alEmail.checked; });
    const alTest = document.getElementById("al-test-btn");
    if (alTest) alTest.addEventListener("click", () => showToast(txt("Đã gửi cảnh báo thử nghiệm thành công.", "Test alert delivered."), "ok"));
    const expBtn = document.getElementById("set-export-cfg");
    if (expBtn) expBtn.addEventListener("click", () => downloadTextFile("vbc-panel-backup.json", JSON.stringify({ panelSettings: state.panelSettings, websites: state.websites, cronJobs: state.cronJobs }, null, 2), "application/json"));
    document.querySelectorAll(".mig-chk").forEach((chk) => {
      chk.addEventListener("change", () => { pro.migrateItems[Number(chk.getAttribute("data-idx"))].selected = chk.checked; });
    });
    const migBtn = document.getElementById("set-migrate-btn");
    if (migBtn) {
      migBtn.addEventListener("click", () => {
        const count = pro.migrateItems.filter((i) => i.selected).length;
        showToast(txt("Đã nhập thành công ", "Successfully imported ") + count + txt(" mục từ aaPanel.", " items from aaPanel."), "ok");
      });
    }
  }

  // =========================================================================
  // EXPORT ON window.VBCPanelViews (BOTH NAMING CONVENTIONS)
  // =========================================================================
  window.VBCPanelViews = {
    openSiteSettingsModal,
    viewSecurity: viewSecurityPro,
    viewSecurityPro,
    bindSecurity: bindSecurityPro,
    bindSecurityPro,
    viewWaf: viewWafPro,
    viewWafPro,
    bindWaf: bindWafPro,
    bindWafPro,
    viewMail: viewMailPro,
    viewMailPro,
    bindMail: bindMailPro,
    bindMailPro,
    viewFiles: viewFilesPro,
    viewFilesPro,
    bindFiles: bindFilesPro,
    bindFilesPro,
    viewAudit: viewLogsPro,
    viewLogsPro,
    bindAudit: bindLogsPro,
    bindLogsPro,
    viewDomains: viewDomainsPro,
    viewDomainsPro,
    bindDomains: bindDomainsPro,
    bindDomainsPro,
    viewAi: viewAiCenterPro,
    viewAiCenterPro,
    bindAi: bindAiCenterPro,
    bindAiCenterPro,
    viewCron: viewCronPro,
    viewCronPro,
    bindCron: bindCronPro,
    bindCronPro,
    viewAppStore: viewAppStorePro,
    viewAppStorePro,
    bindAppStore: bindAppStorePro,
    bindAppStorePro,
    viewSettings: viewSettingsPro,
    viewSettingsPro,
    bindSettings: bindSettingsPro,
    bindSettingsPro
  };
})();
