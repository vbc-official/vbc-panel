/* VBC Panel - Pro Multi-Tab Views & Site Settings (Zero-Dependency ES2022+) */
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
        border-bottom: 1px solid var(--border);
        padding-bottom: 10px;
        margin-bottom: 16px;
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
        border-color: rgba(59, 130, 246, 0.35);
      }
      .vbc-site-modal-grid {
        display: grid;
        grid-template-columns: 220px minmax(0, 1fr);
        gap: 16px;
        min-height: 460px;
      }
      .vbc-site-tabs {
        display: flex;
        flex-direction: column;
        gap: 4px;
        border-right: 1px solid var(--border);
        padding-right: 12px;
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
        border-color: rgba(59, 130, 246, 0.35);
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
        border-color: rgba(59, 130, 246, 0.4);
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
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        background: var(--bg-surface);
        transition: border-color var(--transition), transform var(--transition);
      }
      .vbc-diag-card:hover {
        border-color: var(--accent);
        transform: translateY(-1px);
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
        .vbc-site-tabs { border-right: none; border-bottom: 1px solid var(--border); padding-right: 0; padding-bottom: 10px; flex-direction: row; flex-wrap: wrap; }
        .vbc-site-tab { width: auto; }
        .vbc-grid-5 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureSiteExtra(site) {
    if (!site._extra) {
      const domain = site.domain || "example.vn";
      site._extra = {
        domains: [
          { host: domain, port: 80 },
          { host: "www." + domain, port: 443 }
        ],
        baseDir: "/var/www/" + domain,
        runSubdir: "/public",
        openBasedir: true,
        tamperLock: Boolean(site.frozen),
        proxyEnabled: site.runtime && site.runtime.indexOf("Node") !== -1,
        proxyTarget: "http://127.0.0.1:3080",
        proxySendHost: true,
        proxyWs: true,
        proxyCache: false,
        rewritePreset: "Laravel",
        rewriteRules: "location / {\n  try_files $uri $uri/ /index.php?$query_string;\n}",
        nginxConf: [
          "server {",
          "  listen 80;",
          "  listen 443 ssl http2;",
          "  server_name " + domain + " www." + domain + ";",
          "  root " + (site.root || ("/var/www/" + domain + "/public")) + ";",
          "  index index.php index.html;",
          "  ssl_certificate /etc/letsencrypt/live/" + domain + "/fullchain.pem;",
          "  ssl_certificate_key /etc/letsencrypt/live/" + domain + "/privkey.pem;",
          "  add_header X-Frame-Options SAMEORIGIN always;",
          "  add_header X-Content-Type-Options nosniff always;",
          "}"
        ].join("\n"),
        sslProvider: "letsencrypt",
        sslCertPem: "-----BEGIN CERTIFICATE-----\nMIIFazCCA1OgAwIBAgIRA...\n-----END CERTIFICATE-----",
        sslKeyPem: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0...\n-----END PRIVATE KEY-----",
        sslAutoRenew: true,
        redirects: [
          { id: "rd-1", type: "301", from: "www." + domain, to: "https://" + domain, preserveUri: true }
        ],
        hotlinkEnabled: false,
        hotlinkExts: "jpg,jpeg,png,webp,mp4,js,css",
        hotlinkAllow: domain + ",cdn." + domain,
        hotlinkCode: "403",
        hotlinkAllowEmpty: true,
        limitConnPerIp: 25,
        limitRateKbs: 2048,
        limitAntiCcRps: 60,
        blockUploadsExec: true,
        phpVersion: site.runtime && site.runtime.indexOf("PHP") !== -1 ? site.runtime.replace("PHP ", "") : "8.3",
        startCmd: "node server.js",
        appPort: 3001,
        webhookUrl: "https://198.51.100.10:8443/api/v1/deploy/" + (site.id || "site-1") + "?token=vbc_hook_7a91f",
        basicAuthEnabled: false,
        basicAuthDir: "/admin",
        basicAuthUser: "vbc_admin",
        ipDenyList: "203.0.113.99\n192.0.2.201",
        accessLogEnabled: true,
        logTab: "access"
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
        wafTab: "overview",
        wafCountriesBlocked: ["ZZ", "XX"],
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
        aiTab: "chat",
        aiDiagOutput: "",
        cronTab: "tasks",
        appViewMode: "table",
        appOverviewIds: ["app-nginx", "app-mariadb", "app-redis"],
        settingsTab: "general",
        settingsSearch: ""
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
    const { state, txt, esc, showToast, closeModal, renderMain, appendAuditEvent, copyText } = ctx;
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

    function buildPaneHtml() {
      if (activeTab === "domains") {
        return (
          '<div class="form-group">' +
          '<label class="form-label">' + esc(txt("Thêm tên miền (mỗi dòng 1 domain:port, VD: www.example.vn:80)", "Add domains (one domain:port per line)")) + "</label>" +
          '<textarea id="ss-domains-input" class="form-control mono" rows="3" placeholder="www.example.vn:80&#10;api.example.vn:443"></textarea>' +
          '<div><button type="button" id="ss-add-domains" class="btn btn-sm btn-primary">' + esc(txt("Thêm tên miền", "Add Domains")) + "</button></div>" +
          "</div>" +
          '<div class="table-wrap"><table><thead><tr><th>' + esc(txt("Tên miền", "Domain")) + "</th><th>Port</th><th>" + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
          ex.domains
            .map(
              (d, idx) =>
                '<tr><td class="mono">' +
                esc(d.host) +
                '</td><td class="mono">' +
                esc(String(d.port)) +
                '</td><td><button type="button" class="btn btn-xs btn-danger ss-del-domain" data-idx="' +
                idx +
                '">' +
                esc(txt("Xóa", "Delete")) +
                "</button></td></tr>"
            )
            .join("") +
          "</tbody></table></div>"
        );
      }
      if (activeTab === "dir") {
        return (
          '<div class="grid-2">' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Thư mục gốc (Webroot)", "Webroot Path")) + '</label><input id="ss-basedir" class="form-control mono" value="' + esc(ex.baseDir) + '" /></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Thư mục chạy (Running Subdir)", "Running Subdir")) + '</label><input id="ss-subdir" class="form-control mono" value="' + esc(ex.runSubdir) + '" /></div>' +
          "</div>" +
          '<div class="card"><div class="vbc-row-between"><div><strong>open_basedir</strong><div class="section-sub">' + esc(txt("Chống tràn thư mục (Anti-Path Traversal)", "Prevent cross-site directory traversal")) + '</div></div><label class="switch"><input type="checkbox" id="ss-openbasedir" ' + (ex.openBasedir ? "checked" : "") + ' /><span class="slider"></span></label></div></div>' +
          '<div class="card"><div class="vbc-row-between"><div><strong>' + esc(txt("Khóa chống sửa đổi (Tamper-Proof Read-Only)", "Tamper-Proof Read-Only Lock (chattr +i)")) + '</strong><div class="section-sub">' + esc(txt("Chặn ghi file PHP/JS trái phép trên ổ đĩa", "Block unauthorized file writes on disk")) + '</div></div><label class="switch"><input type="checkbox" id="ss-tamper" ' + (ex.tamperLock ? "checked" : "") + ' /><span class="slider"></span></label></div></div>' +
          '<div><button type="button" id="ss-save-dir" class="btn btn-sm btn-primary">' + esc(txt("Lưu thư mục", "Save Directory")) + "</button></div>"
        );
      }
      if (activeTab === "proxy") {
        return (
          '<div class="card"><div class="vbc-row-between"><div><strong>' + esc(txt("Bật Reverse Proxy", "Enable Reverse Proxy")) + '</strong></div><label class="switch"><input type="checkbox" id="ss-proxy-en" ' + (ex.proxyEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("URL Đích (Target URL)", "Target URL")) + '</label><input id="ss-proxy-target" class="form-control mono" value="' + esc(ex.proxyTarget) + '" /></div>' +
          '<div class="grid-3">' +
          '<label class="card vbc-row-between"><span>' + esc(txt("Gửi $host", "Send $host")) + '</span><input type="checkbox" id="ss-proxy-host" ' + (ex.proxySendHost ? "checked" : "") + " /></label>" +
          '<label class="card vbc-row-between"><span>WebSocket Upgrade</span><input type="checkbox" id="ss-proxy-ws" ' + (ex.proxyWs ? "checked" : "") + " /></label>" +
          '<label class="card vbc-row-between"><span>' + esc(txt("Bộ nhớ đệm tĩnh", "Static Cache")) + '</span><input type="checkbox" id="ss-proxy-cache" ' + (ex.proxyCache ? "checked" : "") + " /></label>" +
          "</div>" +
          '<div><button type="button" id="ss-save-proxy" class="btn btn-sm btn-primary">' + esc(txt("Lưu Reverse Proxy", "Save Proxy")) + "</button></div>"
        );
      }
      if (activeTab === "rewrite") {
        return (
          '<div class="vbc-row-gap">' +
          ["WordPress", "Laravel", "Vue / React SPA", "Next.js", "Force HTTPS"]
            .map(
              (p) =>
                '<button type="button" class="btn btn-xs ' +
                (ex.rewritePreset === p ? "btn-primary" : "btn-outline") +
                ' ss-rw-preset" data-preset="' +
                esc(p) +
                '">' +
                esc(p) +
                "</button>"
            )
            .join("") +
          "</div>" +
          '<div class="form-group"><label class="form-label">' + esc(txt("Quy tắc URL Rewrite (Nginx)", "URL Rewrite Rules (Nginx)")) + '</label><textarea id="ss-rw-text" class="form-control mono" rows="9">' + esc(ex.rewriteRules) + "</textarea></div>" +
          '<div><button type="button" id="ss-save-rw" class="btn btn-sm btn-primary">' + esc(txt("Áp dụng Rewrite", "Apply Rewrite")) + "</button></div>"
        );
      }
      if (activeTab === "nginx") {
        return (
          '<div class="form-group"><label class="form-label">/etc/nginx/sites-enabled/' + esc(site.domain) + '.conf</label><textarea id="ss-nginx-conf" class="form-control mono" rows="12">' + esc(ex.nginxConf) + "</textarea></div>" +
          '<div class="vbc-row-gap">' +
          '<button type="button" id="ss-nginx-test" class="btn btn-sm btn-outline">' + esc(txt("Kiểm tra nginx -t", "Test nginx -t")) + "</button>" +
          '<button type="button" id="ss-nginx-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu cấu hình", "Save Config")) + "</button>" +
          "</div>"
        );
      }
      if (activeTab === "ssl") {
        return (
          '<div class="vbc-row-gap">' +
          '<button type="button" id="ss-ssl-le" class="btn btn-sm btn-ok">' + esc(txt("Let's Encrypt 1-Click", "Let's Encrypt 1-Click")) + "</button>" +
          '<button type="button" class="btn btn-sm btn-outline ss-ssl-mode" data-mode="custom">' + esc(txt("Tự dán KEY / PEM", "Custom KEY / PEM")) + "</button>" +
          '<button type="button" class="btn btn-sm btn-outline ss-ssl-mode" data-mode="mtls">Cloudflare mTLS</button>' +
          "</div>" +
          '<div class="grid-3">' +
          '<label class="card vbc-row-between"><span>' + esc(txt("Bắt buộc HTTPS", "Force HTTPS")) + '</span><input type="checkbox" id="ss-ssl-force" ' + (site.forceHttps ? "checked" : "") + " /></label>" +
          '<label class="card vbc-row-between"><span>HSTS</span><input type="checkbox" id="ss-ssl-hsts" ' + (site.hsts ? "checked" : "") + " /></label>" +
          '<label class="card vbc-row-between"><span>' + esc(txt("Tự động gia hạn", "Auto-Renew")) + '</span><input type="checkbox" id="ss-ssl-auto" ' + (ex.sslAutoRenew ? "checked" : "") + " /></label>" +
          "</div>" +
          '<div class="grid-2">' +
          '<div class="form-group"><label class="form-label">Certificate (PEM)</label><textarea id="ss-ssl-pem" class="form-control mono" rows="5">' + esc(ex.sslCertPem) + "</textarea></div>" +
          '<div class="form-group"><label class="form-label">Private Key (KEY)</label><textarea id="ss-ssl-key" class="form-control mono" rows="5">' + esc(ex.sslKeyPem) + "</textarea></div>" +
          "</div>" +
          '<div><button type="button" id="ss-save-ssl" class="btn btn-sm btn-primary">' + esc(txt("Lưu chứng chỉ SSL", "Save SSL")) + "</button></div>"
        );
      }
      if (activeTab === "redirect") {
        return (
          '<div class="grid-3">' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Loại", "Type")) + '</label><select id="ss-rd-type" class="form-control"><option value="301">301 (Permanent)</option><option value="302">302 (Temporary)</option></select></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Nguồn", "Source")) + '</label><input id="ss-rd-from" class="form-control mono" placeholder="www.' + esc(site.domain) + '" /></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Đích", "Target URL")) + '</label><input id="ss-rd-to" class="form-control mono" placeholder="https://' + esc(site.domain) + '" /></div>' +
          "</div>" +
          '<div class="vbc-row-between"><label class="vbc-row-gap"><input type="checkbox" id="ss-rd-uri" checked /><span>' + esc(txt("Giữ nguyên tham số URI ($request_uri)", "Preserve URI params ($request_uri)")) + '</span></label><button type="button" id="ss-add-rd" class="btn btn-sm btn-primary">' + esc(txt("Thêm chuyển hướng", "Add Redirect")) + "</button></div>" +
          '<div class="table-wrap"><table><thead><tr><th>' + esc(txt("Loại", "Type")) + "</th><th>" + esc(txt("Nguồn", "From")) + "</th><th>" + esc(txt("Đích", "To")) + "</th><th>URI</th><th>" + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
          ex.redirects
            .map(
              (r, idx) =>
                '<tr><td><span class="badge badge-accent">' +
                esc(r.type) +
                '</span></td><td class="mono">' +
                esc(r.from) +
                '</td><td class="mono">' +
                esc(r.to) +
                "</td><td>" +
                (r.preserveUri ? "Yes" : "No") +
                '</td><td><button type="button" class="btn btn-xs btn-danger ss-del-rd" data-idx="' +
                idx +
                '">' +
                esc(txt("Xóa", "Delete")) +
                "</button></td></tr>"
            )
            .join("") +
          "</tbody></table></div>"
        );
      }
      if (activeTab === "hotlink") {
        return (
          '<div class="card"><div class="vbc-row-between"><div><strong>' + esc(txt("Bật Chống trộm Băng thông (Hotlink)", "Enable Hotlink Protection")) + '</strong></div><label class="switch"><input type="checkbox" id="ss-hl-en" ' + (ex.hotlinkEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div></div>' +
          '<div class="grid-2">' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Phần mở rộng được bảo vệ", "Protected Extensions")) + '</label><input id="ss-hl-exts" class="form-control mono" value="' + esc(ex.hotlinkExts) + '" /></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Mã trả về khi chặn", "Return HTTP Code")) + '</label><select id="ss-hl-code" class="form-control"><option value="403" ' + (ex.hotlinkCode === "403" ? "selected" : "") + '>403 Forbidden</option><option value="404" ' + (ex.hotlinkCode === "404" ? "selected" : "") + ">404 Not Found</option></select></div>" +
          "</div>" +
          '<div class="form-group"><label class="form-label">' + esc(txt("Referer được phép (phân cách dấu phẩy)", "Allowed Referers (comma-separated)")) + '</label><input id="ss-hl-allow" class="form-control mono" value="' + esc(ex.hotlinkAllow) + '" /></div>' +
          '<label class="vbc-row-gap"><input type="checkbox" id="ss-hl-empty" ' + (ex.hotlinkAllowEmpty ? "checked" : "") + " /><span>" + esc(txt("Cho phép Referer trống (truy cập trực tiếp)", "Allow empty Referer (direct access)")) + "</span></label>" +
          '<div><button type="button" id="ss-save-hl" class="btn btn-sm btn-primary">' + esc(txt("Lưu cấu hình Hotlink", "Save Hotlink")) + "</button></div>"
        );
      }
      if (activeTab === "limits") {
        return (
          '<div class="grid-3">' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Kết nối đồng thời / IP", "Concurrent Conn / IP")) + '</label><input id="ss-lim-conn" type="number" class="form-control mono" value="' + esc(String(ex.limitConnPerIp)) + '" /></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Băng thông tối đa (KB/s)", "Bandwidth Cap (KB/s)")) + '</label><input id="ss-lim-rate" type="number" class="form-control mono" value="' + esc(String(ex.limitRateKbs)) + '" /></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Giới hạn Anti-CC (req/s)", "Anti-CC Limit (req/s)")) + '</label><input id="ss-lim-cc" type="number" class="form-control mono" value="' + esc(String(ex.limitAntiCcRps)) + '" /></div>' +
          "</div>" +
          '<div class="card"><div class="vbc-row-between"><div><strong>' + esc(txt("Chặn thực thi script trong uploads/", "Block script execution in uploads/")) + '</strong><div class="section-sub">' + esc(txt("Ngăn chặn webshell .php/.sh/.py tải lên thư mục uploads", "Prevent .php/.sh/.py execution inside uploads/")) + '</div></div><label class="switch"><input type="checkbox" id="ss-lim-uploads" ' + (ex.blockUploadsExec ? "checked" : "") + ' /><span class="slider"></span></label></div></div>' +
          '<div><button type="button" id="ss-save-limits" class="btn btn-sm btn-primary">' + esc(txt("Lưu giới hạn", "Save Limits")) + "</button></div>"
        );
      }
      if (activeTab === "runtime") {
        return (
          '<div class="grid-3">' +
          '<div class="form-group"><label class="form-label">PHP / Runtime</label><select id="ss-rt-php" class="form-control">' +
          ["7.4", "8.1", "8.2", "8.3", "Static / Node / Go"].map((v) => '<option value="' + esc(v) + '" ' + (ex.phpVersion === v ? "selected" : "") + ">" + esc(v) + "</option>").join("") +
          "</select></div>" +
          '<div class="form-group"><label class="form-label">' + esc(txt("Lệnh khởi chạy (Node/Go/Py)", "Start Command")) + '</label><input id="ss-rt-cmd" class="form-control mono" value="' + esc(ex.startCmd) + '" /></div>' +
          '<div class="form-group"><label class="form-label">Port</label><input id="ss-rt-port" type="number" class="form-control mono" value="' + esc(String(ex.appPort)) + '" /></div>' +
          "</div>" +
          '<div class="form-group"><label class="form-label">.env</label><textarea id="ss-rt-env" class="form-control mono" rows="5">' + esc(site.env || "") + "</textarea></div>" +
          '<div class="form-group"><label class="form-label">' + esc(txt("URL Webhook Tự động Deploy (GitHub/GitLab)", "GitHub Webhook Auto-Deploy URL")) + '</label><div class="vbc-row-gap"><input class="form-control mono" readonly value="' + esc(ex.webhookUrl) + '" style="flex:1" /><button type="button" id="ss-copy-hook" class="btn btn-sm btn-outline">' + esc(txt("Sao chép", "Copy")) + '</button><button type="button" id="ss-deploy-now" class="btn btn-sm btn-ok">' + esc(txt("Deploy ngay", "Deploy Now")) + "</button></div></div>" +
          '<div><button type="button" id="ss-save-rt" class="btn btn-sm btn-primary">' + esc(txt("Lưu Runtime & .env", "Save Runtime & .env")) + "</button></div>"
        );
      }
      if (activeTab === "access") {
        return (
          '<div class="card"><div class="vbc-row-between"><div><strong>' + esc(txt("Khóa thư mục bằng HTTP Basic Auth", "HTTP Basic Auth Directory Lock")) + '</strong></div><label class="switch"><input type="checkbox" id="ss-acc-en" ' + (ex.basicAuthEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div></div>' +
          '<div class="grid-2">' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Đường dẫn bảo vệ", "Protected Path")) + '</label><input id="ss-acc-dir" class="form-control mono" value="' + esc(ex.basicAuthDir) + '" /></div>' +
          '<div class="form-group"><label class="form-label">' + esc(txt("Tên đăng nhập", "Username")) + '</label><input id="ss-acc-user" class="form-control mono" value="' + esc(ex.basicAuthUser) + '" /></div>' +
          "</div>" +
          '<div class="form-group"><label class="form-label">' + esc(txt("Danh sách IP bị chặn riêng cho Site (mỗi dòng 1 IP/CIDR)", "Per-Site IP Deny List (one per line)")) + '</label><textarea id="ss-acc-ips" class="form-control mono" rows="4">' + esc(ex.ipDenyList) + "</textarea></div>" +
          '<div><button type="button" id="ss-save-acc" class="btn btn-sm btn-primary">' + esc(txt("Lưu bảo vệ truy cập", "Save Access Rules")) + "</button></div>"
        );
      }
      return (
        '<div class="vbc-row-between">' +
        '<div class="vbc-row-gap">' +
        '<button type="button" class="btn btn-xs ' + (ex.logTab === "access" ? "btn-primary" : "btn-outline") + ' ss-log-tab" data-ltab="access">Access Log</button>' +
        '<button type="button" class="btn btn-xs ' + (ex.logTab === "error" ? "btn-primary" : "btn-outline") + ' ss-log-tab" data-ltab="error">Error Log</button>' +
        "</div>" +
        '<label class="vbc-row-gap"><input type="checkbox" id="ss-log-en" ' + (ex.accessLogEnabled ? "checked" : "") + " /><span>" + esc(txt("Ghi Access Log", "Enable Access Logging")) + "</span></label>" +
        "</div>" +
        '<pre class="mono" style="background:var(--bg-elevated);border:1px solid var(--border);padding:12px;border-radius:var(--radius-sm);max-height:290px;overflow:auto;margin:0">' +
        esc(
          ex.logTab === "access"
            ? "198.51.100.88 - - [18/Dec/2026:17:12:04 +0000] \"GET / HTTP/2.0\" 200 1842\n203.0.113.45 - - [18/Dec/2026:17:14:11 +0000] \"GET /api/health HTTP/2.0\" 200 64\n192.0.2.88 - - [18/Dec/2026:17:15:30 +0000] \"GET /admin HTTP/2.0\" 401 196"
            : "2026/12/18 17:13:19 [warn] 1142#0: *412 ModSecurity/WAF blocked SQLi from 203.0.113.99, host: \"" + site.domain + "\"\n2026/12/18 17:15:02 [notice] 1142#0: OCSP stapling refreshed for " + site.domain
        ) +
        "</pre>"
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

      const openFn = typeof ctx.openModalXl === "function" ? ctx.openModalXl : ctx.openModal;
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
              ex.domains.push({ host: parts[0], port: Number(parts[1]) || 80 });
            });
            showToast(txt("Đã thêm tên miền.", "Domains added."), "ok");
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
          ex.openBasedir = document.getElementById("ss-openbasedir").checked;
          ex.tamperLock = document.getElementById("ss-tamper").checked;
          site.root = ex.baseDir + ex.runSubdir;
          site.frozen = ex.tamperLock;
          appendAuditEvent("admin", "UPDATE_SITE_DIR", site.domain);
          showToast(txt("Đã lưu cấu hình thư mục.", "Directory settings saved."), "ok");
          renderMain();
        });
      } else if (activeTab === "proxy") {
        document.getElementById("ss-save-proxy").addEventListener("click", () => {
          ex.proxyEnabled = document.getElementById("ss-proxy-en").checked;
          ex.proxyTarget = document.getElementById("ss-proxy-target").value.trim();
          ex.proxySendHost = document.getElementById("ss-proxy-host").checked;
          ex.proxyWs = document.getElementById("ss-proxy-ws").checked;
          ex.proxyCache = document.getElementById("ss-proxy-cache").checked;
          appendAuditEvent("admin", "UPDATE_REVERSE_PROXY", site.domain);
          showToast(txt("Đã lưu Reverse Proxy.", "Reverse Proxy saved."), "ok");
        });
      } else if (activeTab === "rewrite") {
        const PRESETS = {
          WordPress: "location / {\n  try_files $uri $uri/ /index.php?$args;\n}",
          Laravel: "location / {\n  try_files $uri $uri/ /index.php?$query_string;\n}",
          "Vue / React SPA": "location / {\n  try_files $uri $uri/ /index.html;\n}",
          "Next.js": "location / {\n  proxy_pass http://127.0.0.1:3000;\n  proxy_set_header Upgrade $http_upgrade;\n}",
          "Force HTTPS": "if ($scheme != \"https\") {\n  return 301 https://$host$request_uri;\n}"
        };
        document.querySelectorAll(".ss-rw-preset").forEach((btn) => {
          btn.addEventListener("click", () => {
            const p = btn.getAttribute("data-preset");
            ex.rewritePreset = p;
            ex.rewriteRules = PRESETS[p] || ex.rewriteRules;
            renderModalContent();
          });
        });
        document.getElementById("ss-save-rw").addEventListener("click", () => {
          ex.rewriteRules = document.getElementById("ss-rw-text").value;
          appendAuditEvent("admin", "UPDATE_REWRITE", site.domain);
          showToast(txt("Đã lưu URL Rewrite.", "URL Rewrite saved."), "ok");
        });
      } else if (activeTab === "nginx") {
        document.getElementById("ss-nginx-test").addEventListener("click", () => {
          showToast("nginx: configuration file /etc/nginx/nginx.conf test is successful", "ok");
        });
        document.getElementById("ss-nginx-save").addEventListener("click", () => {
          ex.nginxConf = document.getElementById("ss-nginx-conf").value;
          appendAuditEvent("admin", "UPDATE_NGINX_VHOST", site.domain);
          showToast(txt("Đã lưu & tải lại Nginx.", "Saved & reloaded Nginx."), "ok");
        });
      } else if (activeTab === "ssl") {
        document.getElementById("ss-ssl-le").addEventListener("click", () => {
          site.ssl = true;
          site.sslExpiry = "90d";
          showToast(txt("Đã cấp chứng chỉ Let's Encrypt 90 ngày.", "Let's Encrypt 90d certificate issued."), "ok");
          renderMain();
        });
        document.getElementById("ss-save-ssl").addEventListener("click", () => {
          site.forceHttps = document.getElementById("ss-ssl-force").checked;
          site.hsts = document.getElementById("ss-ssl-hsts").checked;
          ex.sslAutoRenew = document.getElementById("ss-ssl-auto").checked;
          ex.sslCertPem = document.getElementById("ss-ssl-pem").value;
          ex.sslKeyPem = document.getElementById("ss-ssl-key").value;
          appendAuditEvent("admin", "UPDATE_SSL_CONFIG", site.domain);
          showToast(txt("Đã lưu cấu hình SSL.", "SSL settings saved."), "ok");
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
            preserveUri: document.getElementById("ss-rd-uri").checked
          });
          showToast(txt("Đã thêm quy tắc chuyển hướng.", "Redirect rule added."), "ok");
          renderModalContent();
        });
        document.querySelectorAll(".ss-del-rd").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.redirects.splice(Number(btn.getAttribute("data-idx")), 1);
            renderModalContent();
          });
        });
      } else if (activeTab === "hotlink") {
        document.getElementById("ss-save-hl").addEventListener("click", () => {
          ex.hotlinkEnabled = document.getElementById("ss-hl-en").checked;
          ex.hotlinkExts = document.getElementById("ss-hl-exts").value.trim();
          ex.hotlinkAllow = document.getElementById("ss-hl-allow").value.trim();
          ex.hotlinkCode = document.getElementById("ss-hl-code").value;
          ex.hotlinkAllowEmpty = document.getElementById("ss-hl-empty").checked;
          showToast(txt("Đã lưu cấu hình Hotlink.", "Hotlink settings saved."), "ok");
        });
      } else if (activeTab === "limits") {
        document.getElementById("ss-save-limits").addEventListener("click", () => {
          ex.limitConnPerIp = Number(document.getElementById("ss-lim-conn").value) || 25;
          ex.limitRateKbs = Number(document.getElementById("ss-lim-rate").value) || 2048;
          ex.limitAntiCcRps = Number(document.getElementById("ss-lim-cc").value) || 60;
          ex.blockUploadsExec = document.getElementById("ss-lim-uploads").checked;
          showToast(txt("Đã lưu giới hạn lưu lượng & CC.", "Traffic & CC limits saved."), "ok");
        });
      } else if (activeTab === "runtime") {
        document.getElementById("ss-copy-hook").addEventListener("click", () => copyText(ex.webhookUrl));
        document.getElementById("ss-deploy-now").addEventListener("click", () => {
          appendAuditEvent("admin", "GIT_DEPLOY", site.domain);
          showToast(txt("Đã kích hoạt Git Pull & Zero-Downtime Reload.", "Git Pull & Zero-Downtime Reload triggered."), "ok");
        });
        document.getElementById("ss-save-rt").addEventListener("click", () => {
          ex.phpVersion = document.getElementById("ss-rt-php").value;
          ex.startCmd = document.getElementById("ss-rt-cmd").value.trim();
          ex.appPort = Number(document.getElementById("ss-rt-port").value) || 3001;
          site.env = document.getElementById("ss-rt-env").value;
          site.runtime = ex.phpVersion.indexOf("Static") !== -1 ? "Node.js 22" : "PHP " + ex.phpVersion;
          showToast(txt("Đã lưu Runtime & .env.", "Runtime & .env saved."), "ok");
          renderMain();
        });
      } else if (activeTab === "access") {
        document.getElementById("ss-save-acc").addEventListener("click", () => {
          ex.basicAuthEnabled = document.getElementById("ss-acc-en").checked;
          ex.basicAuthDir = document.getElementById("ss-acc-dir").value.trim();
          ex.basicAuthUser = document.getElementById("ss-acc-user").value.trim();
          ex.ipDenyList = document.getElementById("ss-acc-ips").value;
          showToast(txt("Đã lưu bảo vệ mật khẩu & IP.", "Access control saved."), "ok");
        });
      } else if (activeTab === "logs") {
        document.querySelectorAll(".ss-log-tab").forEach((btn) => {
          btn.addEventListener("click", () => {
            ex.logTab = btn.getAttribute("data-ltab");
            renderModalContent();
          });
        });
        const logEn = document.getElementById("ss-log-en");
        if (logEn) {
          logEn.addEventListener("change", () => {
            ex.accessLogEnabled = logEn.checked;
          });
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
        '<div class="card" style="margin-bottom:14px">' +
        '<div class="vbc-row-between">' +
        '<div><div class="card-title">' + esc(txt("Quét Bảo mật Hệ thống (Zero-Trust Audit)", "System Security Scan (Zero-Trust Audit)")) + '</div><div class="section-sub">' + esc(state.security.lastFimScan) + "</div></div>" +
        '<div class="vbc-row-gap"><span class="badge badge-ok" style="font-size:13px">' + esc(txt("Điểm: ", "Score: ")) + state.metrics.shieldScore + '/100</span><button type="button" id="sec-run-scan" class="btn btn-sm btn-primary">' + esc(txt("Quét ngay", "Scan Now")) + "</button></div>" +
        "</div></div>" +
        '<div class="waf-stats-4">' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Rủi ro Nghiêm trọng", "Critical Risks")) + '</div><div class="waf-stat-num" style="color:var(--ok)">0</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Cảnh báo Trung bình", "Medium Warnings")) + '</div><div class="waf-stat-num" style="color:var(--warn)">1</div></div>' +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("IP Đang bị Chặn", "Banned IPs")) + '</div><div class="waf-stat-num">' + state.waf.ipBlacklist.length + "</div></div>" +
        '<div class="waf-stat-card"><div class="waf-stat-label">' + esc(txt("Tệp đã Khóa +i", "Tamper-Locked Files")) + '</div><div class="waf-stat-num">14,820</div></div>' +
        "</div>" +
        '<div class="grid-3">' +
        switches
          .map(
            (sw) =>
              '<div class="card">' +
              '<div class="vbc-row-between" style="margin-bottom:8px"><strong>' +
              esc(txt(sw.titleVi, sw.titleEn)) +
              '</strong><button type="button" class="btn btn-xs btn-ghost sec-gear-btn" data-sectarget="' +
              esc(sw.targetTab) +
              '" title="' +
              esc(txt("Cấu hình", "Configure")) +
              '">&#9881;</button></div>' +
              '<div class="section-sub" style="margin-bottom:10px">' +
              esc(txt(sw.descVi, sw.descEn)) +
              '</div>' +
              '<div class="vbc-row-between"><span class="badge ' +
              (pro.secSwitches[sw.key] ? "badge-ok" : "badge-neutral") +
              '">' +
              esc(pro.secSwitches[sw.key] ? txt("Đang bật", "Active") : txt("Đã tắt", "Disabled")) +
              '</span><label class="switch"><input type="checkbox" class="sec-sw-toggle" data-swkey="' +
              esc(sw.key) +
              '" ' +
              (pro.secSwitches[sw.key] ? "checked" : "") +
              ' /><span class="slider"></span></label></div>' +
              "</div>"
          )
          .join("") +
        "</div>";
    } else if (pro.secTab === "ufw") {
      bodyHtml =
        '<div class="card" style="margin-bottom:14px">' +
        '<div class="vbc-row-between"><div><div class="card-title">' + esc(txt("Tường lửa UFW + 60s Dead-Man's Switch", "UFW Firewall + 60s Dead-Man's Switch")) + '</div><div class="section-sub">' + esc(txt("Mọi thay đổi luật firewall đều có bộ đếm 60 giây tự động hoàn tác nếu bạn không xác nhận.", "Every firewall change starts a 60s auto-rollback timer unless confirmed.")) + '</div></div><button type="button" id="sec-test-deadman" class="btn btn-sm btn-warn">' + esc(txt("Thử nghiệm Dead-Man Switch (60s)", "Test Dead-Man Switch (60s)")) + "</button></div>" +
        (state.deadman.active
          ? '<div class="vbc-note-warn" style="margin-top:10px">' + esc(txt("Đang đếm ngược hoàn tác: ", "Auto-rollback countdown: ")) + "<strong id=\"sec-dm-countdown\">" + state.deadman.secondsLeft + 's</strong> - <button type="button" id="sec-dm-confirm" class="btn btn-xs btn-ok">' + esc(txt("Xác nhận giữ luật", "Confirm Rule")) + "</button></div>"
          : "") +
        "</div>" +
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Port / Proto</th><th>Action</th><th>Source</th><th>Comment</th></tr></thead><tbody>' +
        '<tr><td class="mono">22/tcp</td><td><span class="badge badge-ok">ALLOW</span></td><td class="mono">198.51.100.0/24</td><td>Admin SSH Key-Only</td></tr>' +
        '<tr><td class="mono">80,443/tcp</td><td><span class="badge badge-ok">ALLOW</span></td><td class="mono">Anywhere</td><td>Nginx + L7 WAF</td></tr>' +
        '<tr><td class="mono">8443/tcp</td><td><span class="badge badge-accent">LIMIT</span></td><td class="mono">198.51.100.0/24</td><td>VBC Panel HTTPS</td></tr>' +
        '<tr><td class="mono">3306,5432,6379</td><td><span class="badge badge-danger">DENY</span></td><td class="mono">Anywhere</td><td>Localhost 127.0.0.1 Only</td></tr>' +
        "</tbody></table></div></div>";
    } else if (pro.secTab === "ssh") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:10px">' + esc(txt("Cấu hình OpenSSH Hardening", "OpenSSH Hardening Config")) + '</div>' +
        '<div class="grid-3">' +
        '<div class="form-group"><label class="form-label">SSH Port</label><input class="form-control mono" value="22" /></div>' +
        '<div class="form-group"><label class="form-label">PasswordAuthentication</label><input class="form-control mono" value="no (Key-Only)" readonly /></div>' +
        '<div class="form-group"><label class="form-label">PermitRootLogin</label><input class="form-control mono" value="prohibit-password" readonly /></div>' +
        "</div></div>";
    } else if (pro.secTab === "bruteforce") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:10px">Fail2Ban Jails (SSH / Nginx / Panel)</div>' +
        '<div class="table-wrap"><table><thead><tr><th>Jail</th><th>Max Retry</th><th>Ban Time</th><th>Currently Banned</th></tr></thead><tbody>' +
        '<tr><td class="mono">sshd</td><td>5</td><td>24h</td><td class="mono">192.0.2.201</td></tr>' +
        '<tr><td class="mono">nginx-http-auth</td><td>5</td><td>12h</td><td class="mono">203.0.113.99</td></tr>' +
        '<tr><td class="mono">vbc-panel-2fa</td><td>3</td><td>48h</td><td class="mono">0</td></tr>' +
        "</tbody></table></div></div>";
    } else if (pro.secTab === "hardening") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:10px">' + esc(txt("Cứng hóa Nhân Linux & Quyền Tệp", "Linux Kernel & File Permissions Hardening")) + '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>Parameter</th><th>Value</th><th>Status</th></tr></thead><tbody>' +
        '<tr><td class="mono">net.ipv4.tcp_syncookies</td><td class="mono">1</td><td><span class="badge badge-ok">Enforced</span></td></tr>' +
        '<tr><td class="mono">kernel.kptr_restrict</td><td class="mono">2</td><td><span class="badge badge-ok">Enforced</span></td></tr>' +
        '<tr><td class="mono">/var/www/* perms</td><td class="mono">0750 / 0640</td><td><span class="badge badge-ok">Verified</span></td></tr>' +
        "</tbody></table></div></div>";
    } else {
      bodyHtml =
        '<div class="card"><div class="vbc-row-between" style="margin-bottom:10px"><div class="card-title">' + esc(txt("Giám sát Toàn vẹn Tệp SHA-256 (FIM)", "SHA-256 File Integrity Monitoring (FIM)")) + '</div><button type="button" id="sec-fim-now" class="btn btn-sm btn-primary">' + esc(txt("Chạy quét FIM", "Run FIM Scan")) + "</button></div>" +
        '<div class="vbc-note-ok">' + esc(state.security.lastFimScan) + "</div></div>";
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
    const dmBtn = document.getElementById("sec-test-deadman");
    if (dmBtn) {
      dmBtn.addEventListener("click", () => {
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
            showToast(txt("Hết 60s: Đã tự động hoàn tác luật UFW.", "60s expired: UFW rule auto-rolled back."), "warn");
            renderMain();
          }
        }, 1000);
        renderMain();
      });
    }
    const dmConfirm = document.getElementById("sec-dm-confirm");
    if (dmConfirm) {
      dmConfirm.addEventListener("click", () => {
        if (state.deadman.timerId) clearInterval(state.deadman.timerId);
        state.deadman.active = false;
        showToast(txt("Đã xác nhận giữ luật UFW mới.", "New UFW rule confirmed."), "ok");
        renderMain();
      });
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
        '<div class="card" style="margin-bottom:14px"><div class="card-header"><h3 class="card-title">' + esc(txt("Lưu lượng & Tấn công 24h (Xanh: Hợp lệ | Đỏ: Bị chặn)", "24h Traffic & Attacks (Blue: Clean | Red: Blocked)")) + "</h3></div>" + svgChart + "</div>" +
        '<div class="card"><div class="card-header"><h3 class="card-title">' + esc(txt("IP Tấn công Bị chặn Gần đây", "Recent Blocked Attack IPs")) + '</h3></div><div class="table-wrap"><table><thead><tr><th>IP</th><th>Domain</th><th>Rule</th><th>URI</th><th>Action</th></tr></thead><tbody>' +
        state.waf.logs
          .map(
            (l) =>
              '<tr><td class="mono">' + esc(l.ip) + '</td><td class="mono">' + esc(l.domain) + '</td><td><span class="badge badge-warn">' + esc(l.rule) + '</span></td><td class="mono">' + esc(l.uri) + '</td><td><span class="badge badge-danger">' + esc(l.action) + "</span></td></tr>"
          )
          .join("") +
        "</tbody></table></div></div>";
    } else if (pro.wafTab === "sites") {
      bodyHtml =
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Website</th><th>Mode</th><th>CC Limit</th><th>Blocked (24h)</th></tr></thead><tbody>' +
        state.websites
          .map(
            (s) =>
              '<tr><td class="mono">' + esc(s.domain) + '</td><td><span class="badge badge-ok">Protect</span></td><td class="mono">60 req/s</td><td class="mono">1,140</td></tr>'
          )
          .join("") +
        "</tbody></table></div></div>";
    } else if (pro.wafTab === "ip") {
      bodyHtml =
        '<div class="grid-2">' +
        '<div class="card"><div class="card-title" style="margin-bottom:8px">' + esc(txt("Danh sách Đen IP (Blacklist)", "IP Blacklist")) + '</div><div class="vbc-row-gap" style="margin-bottom:10px"><input id="waf-add-black-ip" class="form-control mono" placeholder="203.0.113.45" style="flex:1" /><button type="button" id="waf-btn-black" class="btn btn-sm btn-danger">' + esc(txt("Chặn IP", "Block IP")) + '</button></div><div class="mono">' + state.waf.ipBlacklist.map((ip) => "<div>" + esc(ip) + "</div>").join("") + "</div></div>" +
        '<div class="card"><div class="card-title" style="margin-bottom:8px">' + esc(txt("Danh sách Trắng IP (Whitelist)", "IP Whitelist")) + '</div><div class="vbc-row-gap" style="margin-bottom:10px"><input id="waf-add-white-ip" class="form-control mono" placeholder="198.51.100.10" style="flex:1" /><button type="button" id="waf-btn-white" class="btn btn-sm btn-ok">' + esc(txt("Cho phép", "Allow IP")) + '</button></div><div class="mono">' + state.waf.ipWhitelist.map((ip) => "<div>" + esc(ip) + "</div>").join("") + "</div></div>" +
        "</div>";
    } else if (pro.wafTab === "country") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:8px">' + esc(txt("Chặn Truy cập theo Quốc gia (GeoIP)", "Country Access Control (GeoIP)")) + '</div><p class="section-sub">' + esc(txt("Mã quốc gia đang chặn: ", "Blocked country codes: ")) + '<span class="mono">' + esc(pro.wafCountriesBlocked.join(", ")) + "</span></p></div>";
    } else if (pro.wafTab === "cc") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:10px">' + esc(txt("Cấu hình Chống CC Flood", "CC Rate-Limit Settings")) + '</div>' +
        '<div class="grid-3"><div class="form-group"><label class="form-label">Threshold (req/10s)</label><input class="form-control mono" value="120" /></div><div class="form-group"><label class="form-label">Block Duration (s)</label><input class="form-control mono" value="600" /></div><div class="form-group"><label class="form-label">Action</label><input class="form-control mono" value="429 + JS Challenge" readonly /></div></div></div>';
    } else if (pro.wafTab === "custom") {
      bodyHtml =
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Rule</th><th>Condition</th><th>Action</th><th>Status</th></tr></thead><tbody>' +
        pro.wafCustomRules.map((r) => '<tr><td>' + esc(r.name) + '</td><td class="mono">' + esc(r.cond) + '</td><td><span class="badge badge-danger">' + esc(r.action) + '</span></td><td><span class="badge badge-ok">ON</span></td></tr>').join("") +
        "</tbody></table></div></div>";
    } else {
      bodyHtml =
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Time</th><th>IP</th><th>Domain</th><th>Rule</th><th>URI</th><th>Action</th></tr></thead><tbody>' +
        state.waf.logs.map((l) => '<tr><td class="mono">' + esc(l.ts) + '</td><td class="mono">' + esc(l.ip) + '</td><td class="mono">' + esc(l.domain) + '</td><td>' + esc(l.rule) + '</td><td class="mono">' + esc(l.uri) + '</td><td><span class="badge badge-danger">' + esc(l.action) + "</span></td></tr>").join("") +
        "</tbody></table></div></div>";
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
        '<div class="card"><div class="card-header"><h3 class="card-title">' + esc(txt("Lưu lượng gửi Email theo giờ (Postfix + Rspamd)", "Hourly Outbound Mail Volume")) + "</h3></div>" + mailChart + "</div>";
    } else if (pro.mailTab === "dns") {
      const dns = state.mail.dnsRecords;
      bodyHtml =
        '<div class="card"><div class="vbc-row-between" style="margin-bottom:10px"><div class="card-title">example.vn - MX / SPF / DKIM / DMARC</div><button type="button" id="mail-open-dns-modal" class="btn btn-sm btn-outline">' + esc(txt("Kiểm tra DNS Modal", "Inspect DNS Modal")) + "</button></div>" +
        '<div class="table-wrap"><table><thead><tr><th>Type</th><th>Value</th></tr></thead><tbody>' +
        '<tr><td><span class="dns-badge">MX</span></td><td class="mono">' + esc(dns.mx) + "</td></tr>" +
        '<tr><td><span class="dns-badge">SPF</span></td><td class="mono">' + esc(dns.spf) + "</td></tr>" +
        '<tr><td><span class="dns-badge">DKIM</span></td><td class="mono">' + esc(dns.dkim) + "</td></tr>" +
        '<tr><td><span class="dns-badge">DMARC</span></td><td class="mono">' + esc(dns.dmarc) + "</td></tr>" +
        "</tbody></table></div></div>";
    } else if (pro.mailTab === "mailboxes") {
      bodyHtml =
        '<div class="card"><div class="vbc-row-between" style="margin-bottom:10px"><div class="card-title">' + esc(txt("Danh sách Hộp thư", "Mailboxes")) + '</div><button type="button" id="mail-add-box-btn" class="btn btn-sm btn-primary">' + esc(txt("+ Tạo hộp thư", "+ Create Mailbox")) + "</button></div>" +
        '<div class="table-wrap"><table><thead><tr><th>Email</th><th>Quota</th><th>Status</th></tr></thead><tbody>' +
        state.mail.mailboxes
          .map((m) => {
            const pct = Math.min(100, Math.round((m.usedMb / m.quotaMb) * 100));
            return (
              '<tr><td class="mono">' + esc(m.email) + '</td><td><div class="quota-bar"><div class="quota-bar-fill" style="width:' + pct + '%"></div></div> <span class="mono">' + m.usedMb + " / " + m.quotaMb + ' MB</span></td><td><span class="badge badge-ok">' + esc(m.status) + "</span></td></tr>"
            );
          })
          .join("") +
        "</tbody></table></div></div>";
    } else if (pro.mailTab === "forward") {
      bodyHtml =
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Source</th><th>Destination</th><th>Status</th></tr></thead><tbody>' +
        pro.mailForwarders.map((f) => '<tr><td class="mono">' + esc(f.src) + '</td><td class="mono">' + esc(f.dst) + '</td><td><span class="badge badge-ok">Active</span></td></tr>').join("") +
        "</tbody></table></div></div>";
    } else {
      bodyHtml =
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Time</th><th>From</th><th>To</th><th>Status</th></tr></thead><tbody>' +
        pro.mailQueue.map((q) => '<tr><td class="mono">' + esc(q.ts) + '</td><td class="mono">' + esc(q.from) + '</td><td class="mono">' + esc(q.to) + '</td><td><span class="badge badge-accent">' + esc(q.status) + "</span></td></tr>").join("") +
        "</tbody></table></div></div>";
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
    const addBoxBtn = document.getElementById("mail-add-box-btn");
    if (addBoxBtn) {
      addBoxBtn.addEventListener("click", () => {
        openModal({
          title: txt("Tạo Hộp thư Mới", "Create New Mailbox"),
          bodyHtml:
            '<div class="form-group"><label class="form-label">Email</label><input id="mb-new-email" class="form-control mono" placeholder="hello@example.vn" /></div>' +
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
          return (
            '<div class="vbc-file-tab' + active + '"><span class="file-tab-switch" data-fpath="' + esc(p) + '">' + esc(label) + '</span><span class="file-tab-close" data-fclose="' + esc(p) + '" title="Close">&times;</span></div>'
          );
        })
        .join("") +
      '<button type="button" id="file-new-tab" class="btn btn-xs btn-outline">+ Tab</button>' +
      "</div>" +
      '<div class="card" style="margin-bottom:12px">' +
      '<div class="vbc-row-between" style="margin-bottom:10px">' +
      '<div class="vbc-row-gap">' + breadcrumbHtml + "</div>" +
      '<input id="file-search-input" class="input-compact" placeholder="' + esc(txt("Tìm tệp...", "Search files...")) + '" value="' + esc(pro.fileSearch) + '" />' +
      "</div>" +
      '<div class="vbc-row-gap">' +
      '<button type="button" class="btn btn-xs btn-primary file-act-btn" data-act="upload">' + esc(txt("Tải lên", "Upload")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="url">' + esc(txt("Tải từ URL", "Fetch URL")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="new">' + esc(txt("Tạo mới", "New File")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="grep">' + esc(txt("Tìm nội dung", "Search Content")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="term">' + esc(txt("Terminal tại đây", "Terminal Here")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-outline file-act-btn" data-act="zip">' + esc(txt("Nén .zip", "Compress .zip")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-ok file-act-btn" data-act="chmod">' + esc(txt("Phân quyền 750/640", "Fix Perms 750/640")) + "</button>" +
      '<button type="button" class="btn btn-xs btn-ghost file-act-btn" data-act="trash">' + esc(txt("Thùng rác", "Recycle Bin")) + " (" + state.recycleBin.length + ")</button>" +
      "</div></div>" +
      '<div class="card"><div class="table-wrap"><table><thead><tr><th>' +
      esc(txt("Tên tệp", "Name")) + "</th><th>" +
      esc(txt("Bảo vệ", "Protection")) + "</th><th>" +
      esc(txt("Quyền / Chủ sở hữu", "Perms / Owner")) + "</th><th>" +
      esc(txt("Dung lượng", "Size")) + "</th><th>" +
      esc(txt("Thời gian sửa", "Modified")) + "</th><th>" +
      esc(txt("Thao tác", "Actions")) +
      "</th></tr></thead><tbody>" +
      filtered
        .map(
          (e) =>
            '<tr><td class="mono">' +
            (e.type === "dir" ? "[DIR] " : "") +
            esc(e.name) +
            '</td><td><span class="badge badge-ok">Tamper-Safe</span></td><td class="mono">' +
            esc(e.perms + " / " + e.owner) +
            '</td><td class="mono">' +
            esc(e.size) +
            '</td><td class="mono">2026-12-18 16:40</td><td><button type="button" class="btn btn-xs btn-outline file-open-btn" data-fname="' +
            esc(e.name) +
            '" data-ftype="' +
            esc(e.type) +
            '">' +
            esc(e.type === "dir" ? txt("Mở", "Open") : txt("Sửa", "Edit")) +
            "</button></td></tr>"
        )
        .join("") +
      '</tbody></table></div><div class="section-sub" style="margin-top:10px">' +
      esc(txt("Tổng cộng: ", "Summary: ")) + filtered.length + " " + esc(txt("mục trong ", "items in ")) + '<span class="mono">' + esc(curPath) + "</span></div></div>"
    );
  }

  function bindFilesPro(ctx) {
    const { state, txt, esc, showToast, openModal, closeModal, renderMain, navigateTo } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll(".file-tab-switch").forEach((el) => {
      el.addEventListener("click", () => {
        pro.fileActiveTab = el.getAttribute("data-fpath");
        renderMain();
      });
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
        if (state.fileSystem.entries[p]) {
          pro.fileActiveTab = p;
          renderMain();
        }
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
      searchInp.addEventListener("input", () => {
        pro.fileSearch = searchInp.value;
        renderMain();
      });
    }
    document.querySelectorAll(".file-act-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        if (act === "term") {
          navigateTo("terminal");
          return;
        }
        if (act === "chmod") {
          showToast(txt("Đã áp dụng quyền chuẩn 0750/0640.", "Applied 0750/0640 permissions."), "ok");
          return;
        }
        showToast(txt("Thao tác tệp: ", "File action: ") + act, "ok");
      });
    });
    document.querySelectorAll(".file-open-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-fname");
        const type = btn.getAttribute("data-ftype");
        const cur = pro.fileActiveTab;
        if (type === "dir") {
          const next = cur + "/" + name;
          if (state.fileSystem.entries[next]) {
            if (pro.fileTabs.indexOf(next) === -1) pro.fileTabs.push(next);
            pro.fileActiveTab = next;
            renderMain();
          }
        } else {
          const item = (state.fileSystem.entries[cur] || []).find((x) => x.name === name);
          openModal({
            title: cur + "/" + name,
            bodyHtml: '<textarea id="file-edit-area" class="form-control mono" rows="12">' + esc((item && item.content) || "") + "</textarea>",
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
    if (pro.logsMainTab === "panel") {
      lines = state.logs.panel || [];
    } else if (pro.logsMainTab === "website") {
      lines = state.logs.nginx || [];
    } else if (pro.logsMainTab === "ssh") {
      lines = state.logs.ssh || [];
    } else if (pro.logsMainTab === "sha256") {
      lines = (state.auditChain || []).map((e) => e.ts + " [" + e.actor + "] " + e.action + " -> " + e.target + " | sha256:" + (e.hash || "").slice(0, 16) + "...");
    } else {
      lines = ["2026-12-18 17:05:00 [systemd] nginx.service reloaded cleanly", "2026-12-18 17:06:12 [mariadb] InnoDB buffer pool warm (420 MB)"];
    }

    if (pro.logsSearch) {
      lines = lines.filter((l) => l.toLowerCase().indexOf(pro.logsSearch.toLowerCase()) !== -1);
    }

    const panelSubBar =
      pro.logsMainTab === "panel"
        ? '<div class="vbc-row-gap" style="margin-bottom:10px">' +
          [
            { id: "actions", vi: "Thao tác", en: "Actions" },
            { id: "exec", vi: "Chạy", en: "Runtime" },
            { id: "cron", vi: "Cron", en: "Cron" }
          ]
            .map(
              (s) =>
                '<button type="button" class="btn btn-xs ' + (pro.logsSubTab === s.id ? "btn-primary" : "btn-outline") + ' log-sub-btn" data-lsub="' + esc(s.id) + '">' + esc(txt(s.vi, s.en)) + "</button>"
            )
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
      '<div class="card">' +
      panelSubBar +
      '<div class="vbc-row-between" style="margin-bottom:10px">' +
      '<input id="logs-search-inp" class="input-compact" placeholder="' + esc(txt("Lọc nhật ký...", "Filter logs...")) + '" value="' + esc(pro.logsSearch) + '" />' +
      '<div class="vbc-row-gap">' +
      '<button type="button" id="logs-verify-sha" class="btn btn-xs btn-ok">' + esc(txt("Xác minh SHA-256", "Verify SHA-256")) + "</button>" +
      '<button type="button" id="logs-refresh-btn" class="btn btn-xs btn-outline">' + esc(txt("Làm mới", "Refresh")) + "</button>" +
      '<button type="button" id="logs-clear-btn" class="btn btn-xs btn-danger">' + esc(txt("Xóa bộ lọc", "Clear")) + "</button>" +
      "</div></div>" +
      '<pre class="mono" style="background:var(--bg-elevated);border:1px solid var(--border);padding:12px;border-radius:var(--radius-sm);max-height:360px;overflow:auto;margin:0">' +
      esc(lines.join("\n") || txt("Không có bản ghi phù hợp.", "No matching log entries.")) +
      "</pre></div>"
    );
  }

  function bindLogsPro(ctx) {
    const { state, txt, showToast, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-logmaintab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.logsMainTab = btn.getAttribute("data-logmaintab");
        renderMain();
      });
    });
    document.querySelectorAll(".log-sub-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.logsSubTab = btn.getAttribute("data-lsub");
        renderMain();
      });
    });
    const searchInp = document.getElementById("logs-search-inp");
    if (searchInp) {
      searchInp.addEventListener("input", () => {
        pro.logsSearch = searchInp.value;
        renderMain();
      });
    }
    const verifyBtn = document.getElementById("logs-verify-sha");
    if (verifyBtn) {
      verifyBtn.addEventListener("click", () => {
        showToast(txt("Chuỗi băm SHA-256 toàn vẹn 100%.", "SHA-256 audit chain verified 100% intact."), "ok");
      });
    }
    const refBtn = document.getElementById("logs-refresh-btn");
    if (refBtn) refBtn.addEventListener("click", () => renderMain());
    const clrBtn = document.getElementById("logs-clear-btn");
    if (clrBtn) {
      clrBtn.addEventListener("click", () => {
        pro.logsSearch = "";
        renderMain();
      });
    }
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
      bodyHtml =
        '<div class="card" style="margin-bottom:12px"><div class="vbc-row-between">' +
        '<div class="vbc-row-gap"><span class="form-label">' + esc(txt("Tên miền:", "Domain:")) + '</span><select id="dom-zone-sel" class="select-compact">' +
        Object.keys(state.domains.recordsByDomain).map((d) => '<option value="' + esc(d) + '" ' + (d === sel ? "selected" : "") + ">" + esc(d) + "</option>").join("") +
        "</select></div>" +
        '<button type="button" id="dom-add-rec" class="btn btn-sm btn-primary">' + esc(txt("+ Thêm bản ghi DNS", "+ Add DNS Record")) + "</button>" +
        "</div></div>" +
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Type</th><th>Name</th><th>Value</th><th>TTL</th><th>Proxy</th></tr></thead><tbody>' +
        records.map((r) => '<tr><td><span class="dns-badge">' + esc(r.type) + '</span></td><td class="mono">' + esc(r.name) + '</td><td class="mono">' + esc(r.value) + '</td><td class="mono">' + esc(String(r.ttl)) + '</td><td><span class="badge ' + (r.proxied ? "badge-warn" : "badge-neutral") + '">' + (r.proxied ? "Proxied" : "DNS Only") + "</span></td></tr>").join("") +
        "</tbody></table></div></div>";
    } else if (pro.domainsTab === "api") {
      bodyHtml =
        '<div class="grid-2">' +
        '<div class="card"><div class="card-title" style="margin-bottom:8px">Cloudflare DNS API</div><div class="form-group"><label class="form-label">API Token (DNS:Edit)</label><input type="password" class="form-control mono" value="cf_demo_token_redacted" /></div><button type="button" class="btn btn-sm btn-primary dom-api-test" style="margin-top:10px">' + esc(txt("Kiểm tra kết nối", "Test Connection")) + "</button></div>" +
        '<div class="card"><div class="card-title" style="margin-bottom:8px">Namecheap XML API</div><div class="form-group"><label class="form-label">API Key</label><input type="password" class="form-control mono" value="nc_demo_key_redacted" /></div><button type="button" class="btn btn-sm btn-outline dom-api-test" style="margin-top:10px">' + esc(txt("Kiểm tra kết nối", "Test Connection")) + "</button></div>" +
        "</div>";
    } else {
      bodyHtml =
        '<div class="card"><div class="table-wrap"><table><thead><tr><th>Domain</th><th>Issuer</th><th>Expiry</th><th>Auto-Renew</th></tr></thead><tbody>' +
        state.websites.map((s) => '<tr><td class="mono">' + esc(s.domain) + '</td><td>Let\'s Encrypt R11</td><td><span class="badge badge-ok">' + esc(s.sslExpiry) + '</span></td><td><span class="badge badge-ok">ON</span></td></tr>').join("") +
        "</tbody></table></div></div>";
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
    const { state, txt, showToast, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-domtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.domainsTab = btn.getAttribute("data-domtab");
        renderMain();
      });
    });
    const sel = document.getElementById("dom-zone-sel");
    if (sel) {
      sel.addEventListener("change", () => {
        state.domains.selectedDomain = sel.value;
        renderMain();
      });
    }
    const addBtn = document.getElementById("dom-add-rec");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const d = state.domains.selectedDomain;
        state.domains.recordsByDomain[d].push({ id: "dns-" + Date.now(), type: "TXT", name: "_vbc", value: "v=vbc-verify-ok", ttl: 300, proxied: false });
        showToast(txt("Đã thêm bản ghi TXT.", "TXT record added."), "ok");
        renderMain();
      });
    }
    document.querySelectorAll(".dom-api-test").forEach((btn) => {
      btn.addEventListener("click", () => showToast(txt("Kết nối DNS API thành công.", "DNS API connection verified."), "ok"));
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
      bodyHtml =
        '<div class="card">' +
        '<div id="ai-pro-messages" style="min-height:240px;max-height:360px;overflow:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:12px">' +
        ((state.aiMessages || []).length
          ? state.aiMessages.map((m) => '<div class="ai-msg ' + (m.role === "user" ? "ai-msg-user" : "ai-msg-bot") + '">' + esc(m.text) + "</div>").join("")
          : '<div class="section-sub">' + esc(txt("Hỏi VBC AI SysAdmin Copilot về Nginx, SSL, Firewall, Database hoặc tối ưu VPS...", "Ask VBC AI SysAdmin Copilot about Nginx, SSL, Firewall, Database, or VPS tuning...")) + "</div>") +
        "</div>" +
        '<form id="ai-pro-form" class="vbc-row-gap">' +
        '<input id="ai-pro-input" class="form-control" style="flex:1" placeholder="' + esc(txt("Nhập yêu cầu quản trị...", "Enter sysadmin prompt...")) + '" />' +
        '<button type="submit" class="btn btn-sm btn-primary">' + esc(txt("Gửi", "Send")) + "</button>" +
        "</form></div>";
    } else if (pro.aiTab === "diag") {
      bodyHtml =
        '<div class="grid-3">' +
        diagCards
          .map(
            (c) =>
              '<div class="vbc-diag-card">' +
              '<div class="vbc-row-between"><strong>' + esc(c.title) + '</strong><span class="badge badge-accent">1-Click</span></div>' +
              '<div class="section-sub">' + esc(txt(c.descVi, c.descEn)) + "</div>" +
              '<button type="button" class="btn btn-xs btn-primary ai-diag-run" data-diag="' + esc(c.id) + '">' + esc(txt("Chẩn đoán ngay", "Diagnose Now")) + "</button>" +
              "</div>"
          )
          .join("") +
        "</div>" +
        (pro.aiDiagOutput
          ? '<div class="card" style="margin-top:14px"><div class="card-title" style="margin-bottom:6px">' + esc(txt("Kết quả Chẩn đoán AI", "AI Diagnostic Result")) + '</div><pre class="mono" style="margin:0;white-space:pre-wrap">' + esc(pro.aiDiagOutput) + "</pre></div>"
          : "");
    } else {
      bodyHtml =
        '<div class="card"><div class="grid-2">' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Động cơ AI Mặc định", "Default AI Engine")) + '</label><select class="form-control"><option>Builtin Zero-API (Local)</option><option>Google Gemini 2.5</option><option>OpenAI GPT-4o</option><option>Ollama Local</option></select></div>' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Khóa API (Lưu mã hóa AES-256)", "API Key (AES-256 Encrypted)")) + '</label><input type="password" class="form-control mono" value="vbc_ai_key_demo_only" /></div>' +
        "</div></div>";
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
      btn.addEventListener("click", () => {
        pro.aiTab = btn.getAttribute("data-aitab");
        renderMain();
      });
    });
    const form = document.getElementById("ai-pro-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const inp = document.getElementById("ai-pro-input");
        const val = (inp.value || "").trim();
        if (!val) return;
        inp.value = "";
        if (typeof submitAiQuery === "function") {
          await submitAiQuery(val);
        }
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
        '<div class="card" style="margin-bottom:14px">' +
        '<div class="card-title" style="margin-bottom:10px">' + esc(txt("Thêm Tác vụ Định kỳ", "Add Scheduled Task")) + "</div>" +
        '<div class="grid-4" style="margin-bottom:10px">' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Loại tác vụ", "Task Type")) + '</label><select id="cron-type" class="form-control"><option value="shell">Shell Script</option><option value="backup">Backup Site/DB</option><option value="url">Access URL</option></select></div>' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Tên tác vụ", "Task Name")) + '</label><input id="cron-name" class="form-control" placeholder="Backup example.vn" /></div>' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Chu kỳ", "Cycle")) + '</label><select id="cron-cycle" class="form-control"><option value="daily">Daily</option><option value="hourly">Hourly</option><option value="nmin">Every N Minutes</option></select></div>' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Giờ / Phút & User", "Hour / Min & User")) + '</label><div class="vbc-row-gap"><input id="cron-hour" type="number" class="input-compact" style="width:60px" value="2" /><input id="cron-min" type="number" class="input-compact" style="width:60px" value="0" /><select id="cron-user" class="select-compact"><option value="root">root</option><option value="www-data">www-data</option></select></div></div>' +
        "</div>" +
        '<div class="form-group" style="margin-bottom:8px"><label class="form-label">' + esc(txt("Nội dung Script", "Script Content")) + '</label><textarea id="cron-script" class="form-control mono" rows="3">/usr/local/bin/vbc-backup --site example.vn</textarea></div>' +
        '<div class="vbc-note-warn" style="margin-bottom:10px">' + esc(txt("Lưu ý an toàn: VBC Command Safety Guard tự động chặn các lệnh phá hủy (rm -rf /, mkfs, dd).", "Safety notice: VBC Command Safety Guard blocks destructive commands (rm -rf /, mkfs, dd).")) + "</div>" +
        '<button type="button" id="cron-add-btn" class="btn btn-sm btn-primary">' + esc(txt("Thêm tác vụ", "Add Task")) + "</button>" +
        "</div>" +
        '<div class="card"><div class="card-title" style="margin-bottom:10px">' + esc(txt("Danh sách Tác vụ Cron", "Cron Task Lists")) + '</div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Schedule</th><th>Command</th><th>Last Run</th><th>' + esc(txt("Thao tác", "Actions")) + "</th></tr></thead><tbody>" +
        state.cronJobs
          .map(
            (c, idx) =>
              '<tr><td>' + esc(c.name) + '</td><td class="mono">' + esc(c.schedule) + '</td><td class="mono">' + esc(c.cmd) + '</td><td><span class="badge ' + (c.enabled ? "badge-ok" : "badge-neutral") + '">' + esc(c.lastRun) + '</span></td>' +
              '<td class="vbc-row-gap"><button type="button" class="btn btn-xs btn-ok cron-run-btn" data-idx="' + idx + '">' + esc(txt("Thực thi", "Run")) + '</button><button type="button" class="btn btn-xs btn-outline cron-edit-btn" data-idx="' + idx + '">' + esc(txt("Sửa", "Edit")) + '</button><button type="button" class="btn btn-xs btn-ghost cron-log-btn" data-idx="' + idx + '">' + esc(txt("Nhật ký", "Logs")) + '</button><button type="button" class="btn btn-xs btn-danger cron-del-btn" data-idx="' + idx + '">' + esc(txt("Xóa", "Delete")) + "</button></td></tr>"
          )
          .join("") +
        "</tbody></table></div></div>";
    } else {
      bodyHtml =
        '<div class="grid-3">' +
        [
          { name: "Clear Nginx Cache", cmd: "rm -rf /var/cache/nginx/*" },
          { name: "Certbot Renew SSL", cmd: "certbot renew --quiet --deploy-hook 'systemctl reload nginx'" },
          { name: "FIM SHA-256 Scan", cmd: "/usr/local/bin/vbc-fim-scan /var/www" }
        ]
          .map(
            (tpl) =>
              '<div class="card"><div class="card-title" style="margin-bottom:6px">' + esc(tpl.name) + '</div><pre class="mono" style="margin:0 0 10px;font-size:11.5px">' + esc(tpl.cmd) + '</pre><button type="button" class="btn btn-xs btn-primary cron-use-tpl" data-tpl-name="' + esc(tpl.name) + '" data-tpl-cmd="' + esc(tpl.cmd) + '">' + esc(txt("Dùng mẫu này", "Use Template")) + "</button></div>"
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
      btn.addEventListener("click", () => {
        pro.cronTab = btn.getAttribute("data-crontab");
        renderMain();
      });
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
        state.cronJobs.push({ id: "cr-" + Date.now(), name, schedule: sched, cmd, enabled: true, lastRun: "Pending" });
        showToast(txt("Đã thêm tác vụ Cron.", "Cron task added."), "ok");
        renderMain();
      });
    }
    document.querySelectorAll(".cron-run-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.cronJobs[Number(btn.getAttribute("data-idx"))];
        c.lastRun = "OK (" + new Date().toISOString().slice(11, 16) + " UTC)";
        showToast(txt("Đã chạy tác vụ: ", "Executed: ") + c.name, "ok");
        renderMain();
      });
    });
    document.querySelectorAll(".cron-edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.cronJobs[Number(btn.getAttribute("data-idx"))];
        openModal({
          title: txt("Sửa Cron: ", "Edit Cron: ") + c.name,
          bodyHtml: '<div class="form-group"><label class="form-label">Schedule</label><input id="cr-ed-sch" class="form-control mono" value="' + esc(c.schedule) + '" /></div><div class="form-group"><label class="form-label">Command</label><input id="cr-ed-cmd" class="form-control mono" value="' + esc(c.cmd) + '" /></div>',
          footerHtml: '<button type="button" id="cr-ed-save" class="btn btn-sm btn-primary">' + esc(txt("Lưu", "Save")) + "</button>"
        });
        document.getElementById("cr-ed-save").addEventListener("click", () => {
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
        openModal({
          title: txt("Nhật ký Cron: ", "Cron Logs: ") + c.name,
          bodyHtml: '<pre class="mono" style="margin:0">[2026-12-18 02:00:01] START ' + esc(c.cmd) + "\n[2026-12-18 02:00:04] EXIT 0 (Success)</pre>",
          footerHtml: '<button type="button" id="cr-log-close" class="btn btn-sm btn-outline">' + esc(txt("Đóng", "Close")) + "</button>"
        });
        document.getElementById("cr-log-close").addEventListener("click", closeModal);
      });
    });
    document.querySelectorAll(".cron-del-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cronJobs.splice(Number(btn.getAttribute("data-idx")), 1);
        renderMain();
      });
    });
    document.querySelectorAll(".cron-use-tpl").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cronJobs.push({ id: "cr-" + Date.now(), name: btn.getAttribute("data-tpl-name"), schedule: "0 3 * * *", cmd: btn.getAttribute("data-tpl-cmd"), enabled: true, lastRun: "Template" });
        pro.cronTab = "tasks";
        showToast(txt("Đã thêm từ thư viện mẫu.", "Added from template library."), "ok");
        renderMain();
      });
    });
  }

  // =========================================================================
  // 10. APP STORE PRO VIEW
  // =========================================================================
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
              return (
                '<div class="card">' +
                '<div class="vbc-row-between" style="margin-bottom:6px"><strong>' + esc(a.name) + '</strong><span class="badge badge-ok">' + esc(txt("Miễn phí (MIT)", "Free (MIT)")) + "</span></div>" +
                '<div class="section-sub" style="margin-bottom:10px">' + esc(txt(a.descVi, a.descEn)) + "</div>" +
                '<div class="vbc-row-between"><label class="vbc-row-gap" style="font-size:12px"><input type="checkbox" class="app-pin-ov" data-appid="' + esc(a.id) + '" ' + (pinned ? "checked" : "") + " /><span>" + esc(txt("Hiển thị trên Tổng quan", "Show on Home")) + '</span></label>' +
                '<div class="vbc-row-gap">' +
                (a.installed
                  ? '<button type="button" class="btn btn-xs btn-outline app-act-btn" data-act="cfg" data-appid="' + esc(a.id) + '">' + esc(txt("Cấu hình", "Config")) + '</button><button type="button" class="btn btn-xs btn-danger app-act-btn" data-act="rm" data-appid="' + esc(a.id) + '">' + esc(txt("Gỡ", "Uninstall")) + "</button>"
                  : '<button type="button" class="btn btn-xs btn-primary app-act-btn" data-act="inst" data-appid="' + esc(a.id) + '">' + esc(txt("Cài đặt", "Install")) + "</button>") +
                "</div></div></div>"
              );
            })
            .join("") +
          "</div>"
        : '<div class="card"><div class="table-wrap"><table><thead><tr><th>' +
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
                '<tr><td><strong>' + esc(a.name) + '</strong><div class="section-sub">' + esc(txt(a.descVi, a.descEn)) + '</div></td>' +
                '<td><span class="badge badge-ok">' + esc(txt("Miễn phí (MIT)", "Free (MIT)")) + '</span></td>' +
                '<td class="mono">' + esc(a.ver) + "</td>" +
                '<td><label class="switch"><input type="checkbox" class="app-pin-ov" data-appid="' + esc(a.id) + '" ' + (pinned ? "checked" : "") + ' /><span class="slider"></span></label></td>' +
                '<td class="vbc-row-gap">' +
                (a.installed
                  ? '<button type="button" class="btn btn-xs btn-outline app-act-btn" data-act="cfg" data-appid="' + esc(a.id) + '">' + esc(txt("Cấu hình", "Config")) + '</button><button type="button" class="btn btn-xs btn-danger app-act-btn" data-act="rm" data-appid="' + esc(a.id) + '">' + esc(txt("Gỡ", "Uninstall")) + "</button>"
                  : '<button type="button" class="btn btn-xs btn-primary app-act-btn" data-act="inst" data-appid="' + esc(a.id) + '">' + esc(txt("Cài đặt", "Install")) + "</button>") +
                "</td></tr>"
              );
            })
            .join("") +
          "</tbody></table></div></div>";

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
    document.querySelectorAll("[data-appcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.appStoreCategory = btn.getAttribute("data-appcat");
        renderMain();
      });
    });
    const sInp = document.getElementById("app-search-inp");
    if (sInp) {
      sInp.addEventListener("input", () => {
        state.appStoreSearch = sInp.value;
        renderMain();
      });
    }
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
        const found = (state.appStore || []).find((a) => a.id === id);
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
        '<div class="card">' +
        '<div class="card-title" style="margin-bottom:10px">' + esc(txt("Mạng & Truy cập Panel", "Network & Panel Access")) + "</div>" +
        '<div class="form-group" style="margin-bottom:8px"><label class="form-label">' + esc(txt("Tên miền Panel", "Panel Domain")) + '</label><input id="set-alias" class="form-control" value="' + esc(ps.alias) + '" /></div>' +
        '<div class="grid-2" style="margin-bottom:8px">' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Cổng Panel", "Panel Port")) + '</label><input id="set-port" type="number" class="form-control mono" value="' + esc(String(ps.port)) + '" /></div>' +
        '<div class="form-group"><label class="form-label">' + esc(txt("Đường dẫn Bảo mật (Entrance)", "Security Entrance")) + '</label><input id="set-ent" class="form-control mono" value="' + esc(ps.entrance) + '" /></div>' +
        "</div>" +
        '<div class="vbc-note-danger" style="margin-bottom:6px">' + esc(txt("Cảnh báo: Đổi cổng Panel yêu cầu mở cổng mới trên UFW trước khi lưu (Dead-Man Switch bảo vệ).", "Warning: Changing Panel port requires opening the new port in UFW first (Dead-Man Switch protected).")) + "</div>" +
        '<div class="vbc-note-warn" style="margin-bottom:10px">' + esc(txt("Lưu ý: Hãy lưu lại Security Entrance mới để tránh mất đường dẫn đăng nhập.", "Note: Save your new Security Entrance URL to avoid losing login access.")) + "</div>" +
        '<button type="button" id="set-save-net" class="btn btn-sm btn-primary">' + esc(txt("Lưu Mạng & Truy cập", "Save Network Settings")) + "</button>" +
        "</div>" +
        '<div class="card">' +
        '<div class="card-title" style="margin-bottom:10px">' + esc(txt("Chứng chỉ SSL của Panel", "Panel SSL Certificate")) + "</div>" +
        '<div class="section-sub" style="margin-bottom:8px">' + esc(txt("Hiệu lực còn lại: 82 / 90 ngày (Let's Encrypt TLS 1.3)", "Remaining validity: 82 / 90 days (Let's Encrypt TLS 1.3)")) + "</div>" +
        '<div class="quota-bar" style="width:100%;height:10px;margin-bottom:14px"><div class="quota-bar-fill" style="width:91%"></div></div>' +
        '<div class="card-title" style="margin-bottom:8px">' + esc(txt("Xác thực & Bảo mật 2FA", "Authentication & 2FA Security")) + "</div>" +
        '<div class="vbc-row-between" style="margin-bottom:12px"><span>TOTP 2FA (Google Authenticator)</span><label class="switch"><input type="checkbox" id="set-totp" ' + (ps.totpEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
        '<div class="card-title" style="margin-bottom:8px">' + esc(txt("Tính năng Nâng cao & Open API", "Advanced Features & Open API")) + "</div>" +
        '<div class="vbc-row-between" style="margin-bottom:8px"><span>Open API (HMAC-SHA256)</span><label class="switch"><input type="checkbox" id="set-api-en" ' + (ps.apiKeyEnabled ? "checked" : "") + ' /><span class="slider"></span></label></div>' +
        '<div class="vbc-row-gap"><input class="form-control mono" readonly value="' + esc(ps.apiKey) + '" style="flex:1" /><button type="button" id="set-copy-api" class="btn btn-xs btn-outline">' + esc(txt("Sao chép", "Copy")) + "</button></div>" +
        "</div></div>";
    } else if (pro.settingsTab === "alerts") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:10px">' + esc(txt("Kênh Cảnh báo Telegram / Zalo ZNS / Email", "Telegram / Zalo ZNS / Email Alerts")) + '</div>' +
        '<div class="grid-3">' +
        '<label class="card vbc-row-between"><span>Telegram Bot</span><input type="checkbox" ' + (state.alerts.telegramEnabled ? "checked" : "") + " /></label>" +
        '<label class="card vbc-row-between"><span>Zalo ZNS</span><input type="checkbox" ' + (state.alerts.zaloZnsEnabled ? "checked" : "") + " /></label>" +
        '<label class="card vbc-row-between"><span>Email SMTP</span><input type="checkbox" ' + (state.alerts.emailEnabled ? "checked" : "") + " /></label>" +
        "</div></div>";
    } else if (pro.settingsTab === "backup") {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:8px">' + esc(txt("Sao lưu Cấu hình Panel (AES-256-GCM)", "Panel Configuration Backup (AES-256-GCM)")) + '</div><button type="button" id="set-export-cfg" class="btn btn-sm btn-primary">' + esc(txt("Xuất gói cấu hình ngay", "Export Config Bundle")) + "</button></div>";
    } else {
      bodyHtml =
        '<div class="card"><div class="card-title" style="margin-bottom:8px">' + esc(txt("Chuyển dữ liệu 1-Click từ aaPanel / BT", "1-Click Migration from aaPanel / BT")) + '</div><p class="section-sub">' + esc(txt("Nhập bản sao lưu website, database & cron từ /www/backup sang VBC Zero-Trust.", "Import websites, databases & cron jobs from /www/backup into VBC Zero-Trust.")) + '</p><button type="button" id="set-migrate-btn" class="btn btn-sm btn-ok">' + esc(txt("Bắt đầu quét /www/backup", "Scan /www/backup")) + "</button></div>";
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
    const { state, txt, showToast, copyText, renderMain } = ctx;
    const pro = ensureProState(state);
    document.querySelectorAll("[data-settab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pro.settingsTab = btn.getAttribute("data-settab");
        renderMain();
      });
    });
    const sInp = document.getElementById("set-search-inp");
    if (sInp) {
      sInp.addEventListener("input", () => {
        pro.settingsSearch = sInp.value;
      });
    }
    const saveNet = document.getElementById("set-save-net");
    if (saveNet) {
      saveNet.addEventListener("click", () => {
        state.panelSettings.alias = document.getElementById("set-alias").value.trim();
        state.panelSettings.port = Number(document.getElementById("set-port").value) || 8443;
        state.panelSettings.entrance = document.getElementById("set-ent").value.trim() || "/vbc-9f4a2c";
        showToast(txt("Đã lưu cài đặt mạng Panel.", "Panel network settings saved."), "ok");
      });
    }
    const totp = document.getElementById("set-totp");
    if (totp) totp.addEventListener("change", () => { state.panelSettings.totpEnabled = totp.checked; });
    const apiEn = document.getElementById("set-api-en");
    if (apiEn) apiEn.addEventListener("change", () => { state.panelSettings.apiKeyEnabled = apiEn.checked; });
    const copyApi = document.getElementById("set-copy-api");
    if (copyApi) copyApi.addEventListener("click", () => copyText(state.panelSettings.apiKey));
    const expBtn = document.getElementById("set-export-cfg");
    if (expBtn) expBtn.addEventListener("click", () => showToast(txt("Đã tạo gói sao lưu cấu hình AES-256.", "Created AES-256 config backup bundle."), "ok"));
    const migBtn = document.getElementById("set-migrate-btn");
    if (migBtn) migBtn.addEventListener("click", () => showToast(txt("Tìm thấy 0 bản ghi cũ - Sẵn sàng nhập.", "Scan complete - Ready to import."), "ok"));
  }

  // =========================================================================
  // EXPORT ON window.VBCPanelViews
  // =========================================================================
  window.VBCPanelViews = {
    openSiteSettingsModal,
    viewSecurityPro,
    bindSecurityPro,
    viewWafPro,
    bindWafPro,
    viewMailPro,
    bindMailPro,
    viewFilesPro,
    bindFilesPro,
    viewLogsPro,
    bindLogsPro,
    viewDomainsPro,
    bindDomainsPro,
    viewAiCenterPro,
    bindAiCenterPro,
    viewCronPro,
    bindCronPro,
    viewAppStorePro,
    bindAppStorePro,
    viewSettingsPro,
    bindSettingsPro
  };
})();
