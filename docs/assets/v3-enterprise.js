/* VBC Panel v3.0 - Enterprise Hub: Visual DB Studio, Team RBAC, SaaS Hub, Load Balancer, Site Doctor & Status Page */
"use strict";

(() => {
  // =========================================================================
  // 0. SCOPED STYLES & HELPERS
  // =========================================================================
  function ensureV3Styles() {
    if (document.getElementById("vbc-v3-enterprise-styles")) return;
    const style = document.createElement("style");
    style.id = "vbc-v3-enterprise-styles";
    style.textContent = `
      .vbc-subtabs {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
        margin-bottom: 14px;
        padding: 6px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--bg-surface);
      }
      .vbc-subtab {
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-muted);
        padding: 7px 12px;
        border-radius: 8px;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition);
      }
      .vbc-subtab:hover {
        color: var(--text-main);
        background: var(--bg-elevated);
      }
      .vbc-subtab.active {
        background: var(--accent-soft);
        color: var(--accent);
        border-color: var(--accent);
      }
      .vbc-grid-2 {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .vbc-grid-3 {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .vbc-grid-4 {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }
      @media (max-width: 1024px) {
        .vbc-grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 820px) {
        .vbc-grid-2, .vbc-grid-3, .vbc-grid-4 { grid-template-columns: 1fr; }
      }
      .vbc-kv-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 0;
        border-bottom: 1px dashed var(--border);
        font-size: 12.5px;
      }
      .vbc-kv-row:last-child { border-bottom: none; }
      .vbc-code-pre {
        margin: 0;
        padding: 12px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--bg-input);
        color: var(--text-main);
        font-family: var(--font-mono);
        font-size: 12px;
        line-height: 1.5;
        overflow-x: auto;
        white-space: pre;
      }
      .db-cell-input {
        width: 100%;
        min-width: 90px;
        padding: 4px 7px;
        border: 1px solid transparent;
        border-radius: 6px;
        background: transparent;
        color: var(--text-main);
        font-size: 12.5px;
        font-family: inherit;
        transition: border-color var(--transition), background var(--transition);
      }
      .db-cell-input:hover {
        border-color: var(--border);
        background: var(--bg-elevated);
      }
      .db-cell-input:focus {
        outline: none;
        border-color: var(--accent);
        background: var(--bg-input);
      }
      .vbc-score-card {
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 12px 14px;
        background: var(--bg-elevated);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .vbc-score-val {
        font-size: 24px;
        font-weight: 800;
        line-height: 1.15;
      }
      .vbc-score-val.ok { color: var(--ok); }
      .vbc-score-val.warn { color: var(--warn); }
      .vbc-score-val.danger { color: var(--danger); }
      .vbc-saas-card {
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 14px;
        background: var(--bg-elevated);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
      }
      .uptime-bars-90 {
        display: grid;
        grid-template-columns: repeat(90, minmax(2px, 1fr));
        gap: 2px;
        height: 26px;
        align-items: stretch;
        margin-top: 6px;
      }
      .uptime-bar-day {
        border-radius: 2px;
        background: var(--ok);
        opacity: 0.9;
        transition: transform 0.12s ease, opacity 0.12s ease;
      }
      .uptime-bar-day:hover {
        transform: scaleY(1.15);
        opacity: 1;
      }
      .uptime-bar-day.warn { background: var(--warn); }
      .uptime-bar-day.down { background: var(--danger); }
      .rbac-preview-banner {
        background: linear-gradient(90deg, #b45309, #d97706);
        color: #ffffff;
        padding: 8px 18px;
        font-size: 12.5px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.25);
      }
      .rbac-preview-banner.hidden { display: none; }
      .vbc-check-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--bg-elevated);
      }
      .vbc-pill-group {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
    `;
    document.head.appendChild(style);
  }

  function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function makeSecret(ctx, len) {
    if (typeof ctx.genStrongPassword === "function") {
      return ctx.genStrongPassword(len || 24);
    }
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    const arr = new Uint32Array(len || 24);
    crypto.getRandomValues(arr);
    let out = "";
    for (let i = 0; i < arr.length; i += 1) {
      out += chars[arr[i] % chars.length];
    }
    return out;
  }

  function build90Days(seedOffset) {
    const days = [];
    for (let i = 89; i >= 0; i -= 1) {
      let status = "up";
      let uptime = "100.0%";
      if ((i + seedOffset) % 41 === 0) {
        status = "warn";
        uptime = "99.42%";
      } else if ((i + seedOffset) === 67) {
        status = "down";
        uptime = "98.10%";
      }
      days.push({ dayOffset: i, status, uptime });
    }
    return days;
  }

  // =========================================================================
  // 1. V3 STATE INITIALIZATION
  // =========================================================================
  function ensureV3State(ctx) {
    if (!ctx.state.v3) {
      const firstDb = (ctx.state.databases && ctx.state.databases[0]?.name) || "vbc_example_prod";
      const firstSiteId = (ctx.state.websites && ctx.state.websites[0]?.id) || "site-1";
      ctx.state.v3 = {
        activeTab: "dbstudio",
        dbStudio: {
          selectedDb: firstDb,
          selectedTable: "users",
          viewMode: "data",
          search: "",
          sqlQuery: "SELECT id, username, email, role, status FROM users LIMIT 20;",
          sqlResult: null,
          tables: {
            users: {
              schema: [
                { col: "id", type: "BIGINT UNSIGNED", key: "PRI", nullable: "NO", extra: "auto_increment" },
                { col: "username", type: "VARCHAR(64)", key: "UNI", nullable: "NO", extra: "" },
                { col: "email", type: "VARCHAR(128)", key: "UNI", nullable: "NO", extra: "" },
                { col: "role", type: "ENUM('admin','staff','customer')", key: "MUL", nullable: "NO", extra: "" },
                { col: "status", type: "VARCHAR(24)", key: "", nullable: "NO", extra: "" },
                { col: "created_at", type: "DATETIME", key: "", nullable: "NO", extra: "CURRENT_TIMESTAMP" }
              ],
              rows: [
                { id: 1, username: "vbc_admin", email: "admin@example.vn", role: "admin", status: "active", created_at: "2026-10-01 08:15:00" },
                { id: 2, username: "minh_nguyen", email: "minh@example.vn", role: "staff", status: "active", created_at: "2026-10-12 09:40:12" },
                { id: 3, username: "linh_tran", email: "linh@app.example.vn", role: "staff", status: "active", created_at: "2026-11-02 14:22:05" },
                { id: 4, username: "khach_01", email: "buyer01@example.vn", role: "customer", status: "active", created_at: "2026-12-01 11:05:33" },
                { id: 5, username: "khach_02", email: "buyer02@example.vn", role: "customer", status: "locked", created_at: "2026-12-15 16:48:19" }
              ]
            },
            orders: {
              schema: [
                { col: "id", type: "BIGINT UNSIGNED", key: "PRI", nullable: "NO", extra: "auto_increment" },
                { col: "order_code", type: "VARCHAR(32)", key: "UNI", nullable: "NO", extra: "" },
                { col: "customer", type: "VARCHAR(96)", key: "", nullable: "NO", extra: "" },
                { col: "total_vnd", type: "BIGINT", key: "", nullable: "NO", extra: "" },
                { col: "status", type: "VARCHAR(24)", key: "MUL", nullable: "NO", extra: "" },
                { col: "created_at", type: "DATETIME", key: "", nullable: "NO", extra: "" }
              ],
              rows: [
                { id: 101, order_code: "ORD-2026-081", customer: "Cong ty Minh Phat", total_vnd: 4850000, status: "paid", created_at: "2026-12-16 09:12:00" },
                { id: 102, order_code: "ORD-2026-082", customer: "Nha sach Tri Viet", total_vnd: 1920000, status: "shipping", created_at: "2026-12-17 13:45:10" },
                { id: 103, order_code: "ORD-2026-083", customer: "Studio Anh Duong", total_vnd: 8400000, status: "pending", created_at: "2026-12-18 07:30:44" },
                { id: 104, order_code: "ORD-2026-084", customer: "Cua hang An Khang", total_vnd: 650000, status: "paid", created_at: "2026-12-18 15:18:22" }
              ]
            },
            products: {
              schema: [
                { col: "id", type: "INT UNSIGNED", key: "PRI", nullable: "NO", extra: "auto_increment" },
                { col: "sku", type: "VARCHAR(32)", key: "UNI", nullable: "NO", extra: "" },
                { col: "name", type: "VARCHAR(128)", key: "", nullable: "NO", extra: "" },
                { col: "price_vnd", type: "INT", key: "", nullable: "NO", extra: "" },
                { col: "stock", type: "INT", key: "", nullable: "NO", extra: "" },
                { col: "active", type: "TINYINT(1)", key: "", nullable: "NO", extra: "" }
              ],
              rows: [
                { id: 1, sku: "VBC-VPS-01", name: "Cloud VPS NVMe Starter", price_vnd: 240000, stock: 42, active: 1 },
                { id: 2, sku: "VBC-VPS-02", name: "Cloud VPS NVMe Pro", price_vnd: 580000, stock: 19, active: 1 },
                { id: 3, sku: "VBC-S3-100", name: "MinIO S3 Storage 100GB", price_vnd: 150000, stock: 120, active: 1 },
                { id: 4, sku: "VBC-SSL-WC", name: "Wildcard SSL Enterprise", price_vnd: 1250000, stock: 8, active: 1 }
              ]
            },
            settings: {
              schema: [
                { col: "id", type: "INT UNSIGNED", key: "PRI", nullable: "NO", extra: "auto_increment" },
                { col: "config_key", type: "VARCHAR(80)", key: "UNI", nullable: "NO", extra: "" },
                { col: "config_value", type: "TEXT", key: "", nullable: "YES", extra: "" },
                { col: "group_name", type: "VARCHAR(40)", key: "MUL", nullable: "NO", extra: "" },
                { col: "updated_at", type: "DATETIME", key: "", nullable: "NO", extra: "" }
              ],
              rows: [
                { id: 1, config_key: "site.domain", config_value: "example.vn", group_name: "core", updated_at: "2026-12-10 10:00:00" },
                { id: 2, config_key: "cache.driver", config_value: "redis://127.0.0.1:6379", group_name: "perf", updated_at: "2026-12-14 11:20:00" },
                { id: 3, config_key: "security.csp", config_value: "default-src 'self'", group_name: "security", updated_at: "2026-12-17 08:45:00" },
                { id: 4, config_key: "mail.smtp_host", config_value: "127.0.0.1:587", group_name: "mail", updated_at: "2026-12-18 09:10:00" }
              ]
            },
            audit_logs: {
              schema: [
                { col: "id", type: "BIGINT UNSIGNED", key: "PRI", nullable: "NO", extra: "auto_increment" },
                { col: "actor", type: "VARCHAR(64)", key: "MUL", nullable: "NO", extra: "" },
                { col: "action", type: "VARCHAR(64)", key: "", nullable: "NO", extra: "" },
                { col: "target", type: "VARCHAR(128)", key: "", nullable: "NO", extra: "" },
                { col: "ip_addr", type: "VARCHAR(45)", key: "", nullable: "NO", extra: "" },
                { col: "created_at", type: "DATETIME", key: "", nullable: "NO", extra: "" }
              ],
              rows: [
                { id: 901, actor: "vbc_admin", action: "NGINX_RELOAD", target: "example.vn", ip_addr: "198.51.100.10", created_at: "2026-12-18 17:10:02" },
                { id: 902, actor: "dev_frontend", action: "SSL_RENEW", target: "app.example.vn", ip_addr: "203.0.113.45", created_at: "2026-12-18 17:42:19" },
                { id: 903, actor: "dev_api", action: "DB_BACKUP", target: "vbc_app_core", ip_addr: "192.0.2.99", created_at: "2026-12-18 18:05:51" },
                { id: 904, actor: "vbc_admin", action: "WAF_UPDATE", target: "api.example.vn", ip_addr: "198.51.100.10", created_at: "2026-12-18 18:20:08" }
              ]
            }
          }
        },
        rbac: {
          accounts: [
            {
              id: "usr-1",
              username: "vbc_lead",
              fullName: "Nguyen Minh",
              role: "Owner",
              websites: ["*"],
              permissions: ["websites", "databases", "files", "ssl", "backups", "terminal"],
              twoFa: true,
              status: "active"
            },
            {
              id: "usr-2",
              username: "dev_frontend",
              fullName: "Tran Linh",
              role: "Developer",
              websites: ["example.vn", "app.example.vn"],
              permissions: ["websites", "files", "ssl"],
              twoFa: true,
              status: "active"
            },
            {
              id: "usr-3",
              username: "dev_api",
              fullName: "Le Hoang",
              role: "Backend Dev",
              websites: ["api.example.vn"],
              permissions: ["websites", "databases", "audit"],
              twoFa: false,
              status: "active"
            },
            {
              id: "usr-4",
              username: "ops_viewer",
              fullName: "Pham An",
              role: "Read-Only",
              websites: ["example.vn"],
              permissions: ["monitor", "audit"],
              twoFa: true,
              status: "active"
            }
          ]
        },
        saasHub: {
          templates: [
            {
              id: "n8n",
              name: "n8n",
              category: "Automation",
              ram: "512 MB",
              port: 5678,
              image: "n8nio/n8n:latest",
              domain: "flow.example.vn",
              deployed: false,
              descVi: "Tu dong hoa quy trinh webhook, API va AI agent khong can code.",
              descEn: "Visual workflow automation for webhooks, APIs, and AI agents."
            },
            {
              id: "chatwoot",
              name: "Chatwoot",
              category: "CRM & Support",
              ram: "1.5 GB",
              port: 3005,
              image: "chatwoot/chatwoot:latest",
              domain: "support.example.vn",
              deployed: false,
              descVi: "Tong dai CSKH da kenh hop nhat livechat, email va Zalo OA.",
              descEn: "Omnichannel customer support desk for livechat, email, and social."
            },
            {
              id: "odoo18",
              name: "Odoo 18 CE",
              category: "ERP & Accounting",
              ram: "2.0 GB",
              port: 8069,
              image: "odoo:18.0",
              domain: "erp.example.vn",
              deployed: false,
              descVi: "He thong ERP quan tri ban hang, kho van, ke toan doanh nghiep.",
              descEn: "All-in-one open-source ERP for sales, inventory, and accounting."
            },
            {
              id: "metabase",
              name: "Metabase",
              category: "BI Analytics",
              ram: "1.0 GB",
              port: 3030,
              image: "metabase/metabase:latest",
              domain: "bi.example.vn",
              deployed: false,
              descVi: "Phan tich du lieu SQL truc quan, tao dashboard bao cao tu dong.",
              descEn: "Self-service BI dashboards and SQL analytics for your databases."
            },
            {
              id: "minio",
              name: "MinIO S3",
              category: "Object Storage",
              ram: "512 MB",
              port: 9000,
              image: "minio/minio:latest",
              domain: "s3.example.vn",
              deployed: true,
              descVi: "Luu tru object tuong thich S3 API toc do cao cho media va backup.",
              descEn: "High-performance S3-compatible object storage for media and backups."
            },
            {
              id: "listmonk",
              name: "Listmonk",
              category: "Email Marketing",
              ram: "256 MB",
              port: 9001,
              image: "listmonk/listmonk:latest",
              domain: "mail.example.vn",
              deployed: false,
              descVi: "Gui newsletter va email giao dich hang loat hieu nang cao.",
              descEn: "Self-hosted high-throughput newsletter and mailing list manager."
            },
            {
              id: "openwebui",
              name: "OpenWebUI + Ollama",
              category: "Private AI",
              ram: "4.0 GB",
              port: 8085,
              image: "ghcr.io/open-webui/open-webui:main",
              domain: "ai.example.vn",
              deployed: false,
              descVi: "Cong chat AI noi bo doanh nghiep, bao mat du lieu tuyet doi.",
              descEn: "Private enterprise AI chat interface powered by local Ollama models."
            },
            {
              id: "pocketbase",
              name: "PocketBase",
              category: "Backend BaaS",
              ram: "128 MB",
              port: 8091,
              image: "ghcr.io/muchobien/pocketbase:latest",
              domain: "pb.example.vn",
              deployed: false,
              descVi: "Backend realtime kem SQLite, Auth va Admin UI chi trong 1 binary.",
              descEn: "Single-binary realtime backend with SQLite, Auth, and Admin UI."
            }
          ]
        },
        lb: {
          selectedClusterId: "upstream_api_prod",
          clusters: [
            {
              id: "upstream_api_prod",
              name: "upstream_api_prod",
              domain: "api.example.vn",
              algo: "least_conn",
              keepalive: 64,
              nodes: [
                { id: "n1", addr: "127.0.0.1:3001", weight: 3, maxFails: 3, failTimeout: "15s", backup: false, down: false, healthy: true, latencyMs: 11 },
                { id: "n2", addr: "127.0.0.1:3002", weight: 2, maxFails: 3, failTimeout: "15s", backup: false, down: false, healthy: true, latencyMs: 14 },
                { id: "n3", addr: "10.0.0.12:3001", weight: 1, maxFails: 2, failTimeout: "30s", backup: true, down: false, healthy: true, latencyMs: 28 }
              ]
            },
            {
              id: "upstream_web_edge",
              name: "upstream_web_edge",
              domain: "example.vn",
              algo: "round_robin",
              keepalive: 32,
              nodes: [
                { id: "w1", addr: "127.0.0.1:3080", weight: 2, maxFails: 3, failTimeout: "10s", backup: false, down: false, healthy: true, latencyMs: 9 },
                { id: "w2", addr: "10.0.0.12:3080", weight: 1, maxFails: 3, failTimeout: "10s", backup: false, down: false, healthy: true, latencyMs: 24 }
              ]
            }
          ]
        },
        doctor: {
          selectedSiteId: firstSiteId,
          lastScanAt: "2026-12-18 18:30:00",
          reportsBySite: {}
        },
        statusPage: {
          title: "VBC Cloud Status - example.vn",
          customDomain: "status.example.vn",
          incidentBanner: {
            enabled: false,
            level: "warn",
            textVi: "Bao tri dinh ky cum MariaDB Primary luc 02:00 UTC+7 (du kien 10 phut).",
            textEn: "Scheduled MariaDB Primary maintenance at 02:00 UTC+7 (est. 10 mins)."
          },
          services: [
            { id: "svc-1", name: "Web Edge (example.vn)", status: "operational", uptimePct: "99.98%", latencyMs: 12, days: build90Days(3) },
            { id: "svc-2", name: "App Portal (app.example.vn)", status: "operational", uptimePct: "99.96%", latencyMs: 18, days: build90Days(9) },
            { id: "svc-3", name: "Core API (api.example.vn)", status: "operational", uptimePct: "99.99%", latencyMs: 11, days: build90Days(14) },
            { id: "svc-4", name: "MariaDB Primary (127.0.0.1:3306)", status: "operational", uptimePct: "100.0%", latencyMs: 3, days: build90Days(21) },
            { id: "svc-5", name: "Mail & SMTP Relay", status: "degraded", uptimePct: "99.84%", latencyMs: 64, days: build90Days(29) }
          ]
        }
      };
    }
    return ctx.state.v3;
  }

  function ensureDoctorReport(ctx, v3, siteId) {
    if (v3.doctor.reportsBySite[siteId]) return v3.doctor.reportsBySite[siteId];
    const site = (ctx.state.websites || []).find((s) => s.id === siteId) || { domain: "example.vn", hsts: true, sslDays: 45 };
    const report = {
      scores: {
        speed: 88,
        security: site.hsts ? 84 : 72,
        whois: 96,
        legal: 78
      },
      checks: [
        {
          id: "chk-http3",
          cat: "speed",
          status: "warn",
          autoFixable: true,
          titleVi: "HTTP/3 (QUIC) & Brotli",
          titleEn: "HTTP/3 (QUIC) & Brotli",
          detailVi: `Website ${site.domain} dang bat HTTP/2 nhung chua kich hoat alt-svc HTTP/3 UDP 443.`,
          detailEn: `${site.domain} uses HTTP/2 without HTTP/3 QUIC alt-svc on UDP 443.`
        },
        {
          id: "chk-headers",
          cat: "security",
          status: "fix",
          autoFixable: true,
          titleVi: "Security Headers (CSP, X-Frame-Options, Permissions-Policy)",
          titleEn: "Security Headers (CSP, X-Frame-Options, Permissions-Policy)",
          detailVi: "Thieu Content-Security-Policy va Permissions-Policy trong block server Nginx.",
          detailEn: "Missing Content-Security-Policy and Permissions-Policy in Nginx server block."
        },
        {
          id: "chk-tls",
          cat: "security",
          status: "pass",
          autoFixable: false,
          titleVi: "Chung chi TLS 1.3 & HSTS",
          titleEn: "TLS 1.3 & HSTS Certificate",
          detailVi: `SSL hop le, con ${site.sslDays || 45} ngay truoc khi gia han tu dong.`,
          detailEn: `Valid SSL certificate with ${site.sslDays || 45} days remaining before auto-renew.`
        },
        {
          id: "chk-whois",
          cat: "whois",
          status: "pass",
          autoFixable: false,
          titleVi: "Han Ten mien WHOIS & DNSSEC",
          titleEn: "WHOIS Domain Expiry & DNSSEC",
          detailVi: `Ten mien ${site.domain} con han 286 ngay (het han 2027-09-30), da khoa Registrar Lock.`,
          detailEn: `${site.domain} expires in 286 days (2027-09-30), Registrar Lock enabled.`
        },
        {
          id: "chk-legal-nd248",
          cat: "legal",
          status: "warn",
          autoFixable: false,
          titleVi: "Phap ly VN: Nghi dinh 248/2026/ND-CP & Luat 91/2025/QH15",
          titleEn: "VN Compliance: Decree 248/2026/ND-CP & Law 91/2025/QH15",
          detailVi: "Can bo sung lien ket Chinh sach Bao ve Du lieu Ca nhan & Thong tin chu so huu o footer.",
          detailEn: "Add Personal Data Protection Policy link and legal owner disclosure in site footer."
        },
        {
          id: "chk-legal-bct",
          cat: "legal",
          status: "pass",
          autoFixable: false,
          titleVi: "Luu tru Log & Dong bo Gio NTP UTC+7",
          titleEn: "Audit Log Retention & UTC+7 NTP Sync",
          detailVi: "He thong luu tru access/audit log toi thieu 12 thang dat chuan an toan thong tin.",
          detailEn: "Access and audit logs retained for 12+ months with UTC+7 NTP synchronization."
        }
      ]
    };
    v3.doctor.reportsBySite[siteId] = report;
    return report;
  }

  // =========================================================================
  // 2. TAB 1: VISUAL DB STUDIO (NO PHPMYADMIN NEEDED)
  // =========================================================================
  function renderDbStudioBody(ctx, v3, isModal) {
    const dbs = ctx.state.databases || [];
    const studio = v3.dbStudio;
    const tableNames = Object.keys(studio.tables);
    const tbl = studio.tables[studio.selectedTable] || studio.tables.users;
    const cols = tbl.schema.map((s) => s.col);
    const q = (studio.search || "").trim().toLowerCase();
    const filteredRows = tbl.rows
      .map((row, idx) => ({ row, idx }))
      .filter(({ row }) => !q || cols.some((c) => String(row[c] ?? "").toLowerCase().includes(q)));

    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Visual DB Studio - Quan tri Bang Truc quan", "Visual DB Studio - Visual Table Manager"))}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" id="v3-db-exp-csv">${ctx.esc(ctx.txt("Tai .csv", "Export .csv"))}</button>
            <button type="button" class="btn btn-outline btn-sm" id="v3-db-exp-json">${ctx.esc(ctx.txt("Tai .json", "Export .json"))}</button>
            <button type="button" class="btn btn-outline btn-sm" id="v3-db-exp-sql">${ctx.esc(ctx.txt("Tai .sql", "Export .sql"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-3">
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Co so du lieu", "Database"))}</label>
              <select class="form-control" id="v3-db-select">
                ${dbs.map((db) => `<option value="${ctx.esc(db.name)}" ${studio.selectedDb === db.name ? "selected" : ""}>${ctx.esc(db.name)} (${ctx.esc(db.engine)})</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Bang du lieu", "Table"))}</label>
              <select class="form-control" id="v3-db-table-select">
                ${tableNames.map((tName) => `<option value="${ctx.esc(tName)}" ${studio.selectedTable === tName ? "selected" : ""}>${ctx.esc(tName)} (${studio.tables[tName].rows.length})</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Loc nhanh dong", "Filter Rows"))}</label>
              <input type="text" class="form-control" id="v3-db-search" value="${ctx.esc(studio.search)}" placeholder="${ctx.esc(ctx.txt("Tim theo gia tri bat ky...", "Search any cell value..."))}" />
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
            <div class="vbc-pill-group">
              <button type="button" class="btn btn-sm ${studio.viewMode === "data" ? "btn-primary" : "btn-outline"}" data-v3-db-mode="data">${ctx.esc(ctx.txt("Du lieu (Data)", "Data View"))}</button>
              <button type="button" class="btn btn-sm ${studio.viewMode === "schema" ? "btn-primary" : "btn-outline"}" data-v3-db-mode="schema">${ctx.esc(ctx.txt("Cau truc (Schema)", "Schema View"))}</button>
            </div>
            <button type="button" class="btn btn-ok btn-sm" id="v3-db-add-row">+ ${ctx.esc(ctx.txt("Them dong", "Add Row"))}</button>
          </div>

          ${studio.viewMode === "schema" ? `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Column</th>
                    <th>Type</th>
                    <th>Key</th>
                    <th>Nullable</th>
                    <th>Extra</th>
                  </tr>
                </thead>
                <tbody>
                  ${tbl.schema.map((s) => `
                    <tr>
                      <td><strong>${ctx.esc(s.col)}</strong></td>
                      <td><code>${ctx.esc(s.type)}</code></td>
                      <td>${s.key ? `<span class="badge badge-accent">${ctx.esc(s.key)}</span>` : "-"}</td>
                      <td>${ctx.esc(s.nullable)}</td>
                      <td>${ctx.esc(s.extra || "-")}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    ${cols.map((c) => `<th>${ctx.esc(c)}</th>`).join("")}
                    <th style="width:76px">${ctx.esc(ctx.txt("Xoa", "Del"))}</th>
                  </tr>
                </thead>
                <tbody>
                  ${filteredRows.length === 0 ? `
                    <tr><td colspan="${cols.length + 1}" style="text-align:center;color:var(--text-muted)">${ctx.esc(ctx.txt("Khong co dong nao khop bo loc.", "No rows match the current filter."))}</td></tr>
                  ` : filteredRows.map(({ row, idx }) => `
                    <tr>
                      ${cols.map((c) => `
                        <td>
                          <input type="text" class="db-cell-input" data-v3-cell-row="${idx}" data-v3-cell-col="${ctx.esc(c)}" value="${ctx.esc(String(row[c] ?? ""))}" />
                        </td>
                      `).join("")}
                      <td>
                        <button type="button" class="btn btn-danger btn-sm" data-v3-db-del="${idx}">${ctx.esc(ctx.txt("Xoa", "Del"))}</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          `}

          <div class="vbc-panel-box" style="margin-bottom:0">
            <div class="vbc-box-header">
              <span>${ctx.esc(ctx.txt("Thanh truy van SQL nhanh", "Quick SQL Query Bar"))}</span>
              <button type="button" class="btn btn-primary btn-sm" id="v3-db-run-sql">${ctx.esc(ctx.txt("Chay SQL", "Run SQL"))}</button>
            </div>
            <div class="vbc-box-body">
              <textarea class="form-control" id="v3-db-sql-input" rows="2" style="font-family:var(--font-mono);font-size:12px">${ctx.esc(studio.sqlQuery)}</textarea>
              ${studio.sqlResult ? `
                <div style="font-size:12px;color:var(--ok);font-weight:600">${ctx.esc(studio.sqlResult.message)}</div>
                ${studio.sqlResult.rows.length > 0 ? `
                  <div class="table-wrap" style="max-height:${isModal ? "170px" : "220px"}">
                    <table>
                      <thead><tr>${studio.sqlResult.cols.map((c) => `<th>${ctx.esc(c)}</th>`).join("")}</tr></thead>
                      <tbody>
                        ${studio.sqlResult.rows.map((r) => `<tr>${studio.sqlResult.cols.map((c) => `<td>${ctx.esc(String(r[c] ?? ""))}</td>`).join("")}</tr>`).join("")}
                      </tbody>
                    </table>
                  </div>
                ` : ""}
              ` : ""}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindDbStudioEvents(ctx, v3, rerenderFn) {
    const studio = v3.dbStudio;
    const tbl = studio.tables[studio.selectedTable] || studio.tables.users;

    document.getElementById("v3-db-select")?.addEventListener("change", (e) => {
      studio.selectedDb = e.target.value;
      rerenderFn();
    });
    document.getElementById("v3-db-table-select")?.addEventListener("change", (e) => {
      studio.selectedTable = e.target.value;
      studio.sqlQuery = `SELECT * FROM ${studio.selectedTable} LIMIT 20;`;
      studio.sqlResult = null;
      rerenderFn();
    });
    document.getElementById("v3-db-search")?.addEventListener("input", (e) => {
      studio.search = e.target.value;
      rerenderFn();
    });
    document.querySelectorAll("[data-v3-db-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studio.viewMode = btn.getAttribute("data-v3-db-mode") || "data";
        rerenderFn();
      });
    });

    document.querySelectorAll(".db-cell-input").forEach((inp) => {
      inp.addEventListener("change", () => {
        const rIdx = Number(inp.getAttribute("data-v3-cell-row"));
        const col = inp.getAttribute("data-v3-cell-col");
        if (tbl.rows[rIdx] && col) {
          tbl.rows[rIdx][col] = inp.value;
          ctx.showToast(ctx.txt(`Da cap nhat ${studio.selectedTable}.${col}`, `Updated ${studio.selectedTable}.${col}`), "ok");
        }
      });
    });

    document.getElementById("v3-db-add-row")?.addEventListener("click", () => {
      const cols = tbl.schema.map((s) => s.col);
      const newRow = {};
      const nextId = tbl.rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
      cols.forEach((c) => {
        if (c === "id") newRow[c] = nextId;
        else if (c === "created_at" || c === "updated_at") newRow[c] = "2026-12-18 18:50:00";
        else if (c === "status") newRow[c] = "active";
        else if (c === "active") newRow[c] = 1;
        else if (c === "stock" || c === "price_vnd" || c === "total_vnd") newRow[c] = 0;
        else newRow[c] = `${c}_${nextId}`;
      });
      tbl.rows.push(newRow);
      studio.viewMode = "data";
      ctx.showToast(ctx.txt(`Da them dong #${nextId} vao ${studio.selectedTable}.`, `Added row #${nextId} to ${studio.selectedTable}.`), "ok");
      rerenderFn();
    });

    document.querySelectorAll("[data-v3-db-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-v3-db-del"));
        tbl.rows.splice(idx, 1);
        ctx.showToast(ctx.txt("Da xoa dong du lieu.", "Row deleted."), "warn");
        rerenderFn();
      });
    });

    document.getElementById("v3-db-run-sql")?.addEventListener("click", () => {
      const sql = (document.getElementById("v3-db-sql-input")?.value || "").trim();
      studio.sqlQuery = sql;
      const lower = sql.toLowerCase();
      let targetTblName = studio.selectedTable;
      Object.keys(studio.tables).forEach((tName) => {
        if (lower.includes(tName)) targetTblName = tName;
      });
      const targetTbl = studio.tables[targetTblName] || tbl;
      const cols = targetTbl.schema.map((s) => s.col);
      studio.sqlResult = {
        cols,
        rows: targetTbl.rows.slice(0, 10),
        message: ctx.txt(
          `Thuc thi thanh cong tren ${studio.selectedDb}.${targetTblName}: tra ve ${targetTbl.rows.slice(0, 10).length} dong (2.4 ms).`,
          `Executed on ${studio.selectedDb}.${targetTblName}: ${targetTbl.rows.slice(0, 10).length} rows returned (2.4 ms).`
        )
      };
      rerenderFn();
    });

    document.getElementById("v3-db-exp-csv")?.addEventListener("click", () => {
      const cols = tbl.schema.map((s) => s.col);
      const csvLines = [cols.join(",")].concat(
        tbl.rows.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))
      );
      downloadBlob(`${studio.selectedDb}_${studio.selectedTable}.csv`, csvLines.join("\n"), "text/csv;charset=utf-8");
      ctx.showToast(ctx.txt("Da tai xuong file CSV.", "CSV exported."), "ok");
    });

    document.getElementById("v3-db-exp-json")?.addEventListener("click", () => {
      downloadBlob(`${studio.selectedDb}_${studio.selectedTable}.json`, JSON.stringify(tbl.rows, null, 2), "application/json;charset=utf-8");
      ctx.showToast(ctx.txt("Da tai xuong file JSON.", "JSON exported."), "ok");
    });

    document.getElementById("v3-db-exp-sql")?.addEventListener("click", () => {
      const cols = tbl.schema.map((s) => s.col);
      const inserts = tbl.rows.map((r) => {
        const vals = cols.map((c) => {
          const v = r[c];
          return typeof v === "number" ? String(v) : `'${String(v ?? "").replace(/'/g, "''")}'`;
        });
        return `INSERT INTO \`${studio.selectedTable}\` (\`${cols.join("`, `")}\`) VALUES (${vals.join(", ")});`;
      });
      const dump = `-- VBC Panel Visual DB Studio Dump\n-- Database: ${studio.selectedDb}\n-- Table: ${studio.selectedTable}\n\n${inserts.join("\n")}\n`;
      downloadBlob(`${studio.selectedDb}_${studio.selectedTable}.sql`, dump, "application/sql;charset=utf-8");
      ctx.showToast(ctx.txt("Da tai xuong file SQL.", "SQL exported."), "ok");
    });
  }

  // =========================================================================
  // 3. TAB 2: TEAM RBAC & SCOPED PREVIEW
  // =========================================================================
  function renderRbacTab(ctx, v3) {
    const accounts = v3.rbac.accounts;
    const preview = ctx.state.rbacPreview;
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Phan quyen Nhan su & Tai khoan Phu (Team RBAC)", "Team RBAC & Sub-Accounts"))}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${preview ? `<button type="button" class="btn btn-warn btn-sm" id="v3-rbac-exit-preview">${ctx.esc(ctx.txt("Thoat Xem thu", "Exit Preview"))}</button>` : ""}
            <button type="button" class="btn btn-primary btn-sm" id="v3-rbac-add-btn">+ ${ctx.esc(ctx.txt("Tao Tai khoan Phu", "Create Sub-Account"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>${ctx.esc(ctx.txt("Vai tro", "Role"))}</th>
                  <th>${ctx.esc(ctx.txt("Website duoc phep", "Allowed Websites"))}</th>
                  <th>${ctx.esc(ctx.txt("Quyen han", "Permissions"))}</th>
                  <th>2FA</th>
                  <th>${ctx.esc(ctx.txt("Thao tac", "Actions"))}</th>
                </tr>
              </thead>
              <tbody>
                ${accounts.map((acc) => `
                  <tr>
                    <td>
                      <strong>${ctx.esc(acc.username)}</strong>
                      <div style="font-size:11px;color:var(--text-muted)">${ctx.esc(acc.fullName)}</div>
                    </td>
                    <td><span class="badge badge-purple">${ctx.esc(acc.role)}</span></td>
                    <td>
                      ${acc.websites.map((w) => `<span class="badge badge-neutral" style="margin-right:3px">${ctx.esc(w === "*" ? "All Sites (*)" : w)}</span>`).join("")}
                    </td>
                    <td>
                      ${acc.permissions.map((p) => `<span class="badge badge-accent" style="margin-right:3px">${ctx.esc(p)}</span>`).join("")}
                    </td>
                    <td>
                      <span class="badge ${acc.twoFa ? "badge-ok" : "badge-warn"}">${acc.twoFa ? "2FA ON" : "NO 2FA"}</span>
                    </td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap">
                        <button type="button" class="btn btn-outline btn-sm" data-v3-rbac-preview="${ctx.esc(acc.id)}">${ctx.esc(ctx.txt("Xem thu duoi quyen Nhan su", "Preview Scoped View"))}</button>
                        ${acc.role !== "Owner" ? `<button type="button" class="btn btn-danger btn-sm" data-v3-rbac-del="${ctx.esc(acc.id)}">${ctx.esc(ctx.txt("Xoa", "Del"))}</button>` : ""}
                      </div>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function openCreateSubAccountModal(ctx, v3) {
    const sites = ctx.state.websites || [];
    const permList = ["websites", "databases", "files", "ssl", "backups", "monitor", "audit", "terminal"];
    const bodyHtml = `
      <div class="vbc-grid-2">
        <div class="form-group">
          <label class="form-label">Username</label>
          <input type="text" class="form-control" id="v3-new-user" placeholder="dev_intern" />
        </div>
        <div class="form-group">
          <label class="form-label">${ctx.esc(ctx.txt("Ho ten", "Full Name"))}</label>
          <input type="text" class="form-control" id="v3-new-fullname" placeholder="Nguyen Van B" />
        </div>
      </div>
      <div class="vbc-grid-2">
        <div class="form-group">
          <label class="form-label">${ctx.esc(ctx.txt("Vai tro", "Role"))}</label>
          <select class="form-control" id="v3-new-role">
            <option value="Developer">Developer</option>
            <option value="Backend Dev">Backend Dev</option>
            <option value="Read-Only">Read-Only</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">${ctx.esc(ctx.txt("Bat buoc 2FA", "Require 2FA"))}</label>
          <select class="form-control" id="v3-new-2fa">
            <option value="1">${ctx.esc(ctx.txt("Bat (Khuyen nghi)", "Enabled (Recommended)"))}</option>
            <option value="0">${ctx.esc(ctx.txt("Tat", "Disabled"))}</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">${ctx.esc(ctx.txt("Chon Website duoc quan ly", "Allowed Websites"))}</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated)">
          ${sites.map((s) => `
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;cursor:pointer">
              <input type="checkbox" class="v3-new-site-cb" value="${ctx.esc(s.domain)}" checked />
              <span>${ctx.esc(s.domain)}</span>
            </label>
          `).join("")}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">${ctx.esc(ctx.txt("Chon Quyen han Module", "Module Permissions"))}</label>
        <div style="display:flex;gap:10px;flex-wrap:wrap;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--bg-elevated)">
          ${permList.map((p) => `
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;cursor:pointer">
              <input type="checkbox" class="v3-new-perm-cb" value="${ctx.esc(p)}" ${p === "websites" || p === "files" ? "checked" : ""} />
              <span>${ctx.esc(p)}</span>
            </label>
          `).join("")}
        </div>
      </div>
    `;
    const footerHtml = `
      <button type="button" class="btn btn-outline btn-sm" id="v3-rbac-m-cancel">${ctx.esc(ctx.txt("Huy", "Cancel"))}</button>
      <button type="button" class="btn btn-primary btn-sm" id="v3-rbac-m-save">${ctx.esc(ctx.txt("Tao Tai khoan", "Create Account"))}</button>
    `;
    ctx.openModal({
      title: ctx.txt("Tao Tai khoan Phu (Team RBAC)", "Create Sub-Account (Team RBAC)"),
      bodyHtml,
      footerHtml
    });
    setTimeout(() => {
      document.getElementById("v3-rbac-m-cancel")?.addEventListener("click", () => ctx.closeModal());
      document.getElementById("v3-rbac-m-save")?.addEventListener("click", () => {
        const username = (document.getElementById("v3-new-user")?.value || "").trim() || `staff_${Date.now().toString().slice(-4)}`;
        const fullName = (document.getElementById("v3-new-fullname")?.value || "").trim() || "Team Member";
        const role = document.getElementById("v3-new-role")?.value || "Developer";
        const twoFa = document.getElementById("v3-new-2fa")?.value === "1";
        const websites = Array.from(document.querySelectorAll(".v3-new-site-cb:checked")).map((cb) => cb.value);
        const permissions = Array.from(document.querySelectorAll(".v3-new-perm-cb:checked")).map((cb) => cb.value);
        v3.rbac.accounts.push({
          id: "usr-" + Date.now(),
          username,
          fullName,
          role,
          websites: websites.length ? websites : ["example.vn"],
          permissions: permissions.length ? permissions : ["websites"],
          twoFa,
          status: "active"
        });
        ctx.closeModal();
        ctx.showToast(ctx.txt(`Da tao tai khoan ${username}.`, `Created sub-account ${username}.`), "ok");
        if (typeof ctx.appendAuditEvent === "function") {
          ctx.appendAuditEvent("RBAC_CREATE", "enterprise", `Created ${username} (${role})`);
        }
        ctx.renderMain();
      });
    }, 0);
  }

  // =========================================================================
  // 4. TAB 3: SAAS HUB 1-CLICK
  // =========================================================================
  function renderSaasHubTab(ctx, v3) {
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Kho SaaS Doanh nghiep 1-Click (Docker Compose + Nginx SSL)", "1-Click Enterprise SaaS Hub (Docker Compose + Nginx SSL)"))}</span>
          <span class="badge badge-purple">8 Templates</span>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-4">
            ${v3.saasHub.templates.map((tpl) => `
              <div class="vbc-saas-card">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                    <strong style="font-size:14px">${ctx.esc(tpl.name)}</strong>
                    <span class="badge ${tpl.deployed ? "badge-ok" : "badge-neutral"}">${tpl.deployed ? "RUNNING" : tpl.ram}</span>
                  </div>
                  <div style="font-size:11.5px;color:var(--accent);font-weight:600;margin-bottom:6px">${ctx.esc(tpl.category)} - :${tpl.port}</div>
                  <div style="font-size:12px;color:var(--text-muted);line-height:1.45">${ctx.esc(ctx.txt(tpl.descVi, tpl.descEn))}</div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding-top:8px;border-top:1px dashed var(--border)">
                  <code style="font-size:11px">${ctx.esc(tpl.domain)}</code>
                  <button type="button" class="btn btn-primary btn-sm" data-v3-saas-deploy="${ctx.esc(tpl.id)}">${ctx.esc(ctx.txt("Trien khai 1-Click", "1-Click Deploy"))}</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function openSaasDeployModal(ctx, v3, tplId) {
    const tpl = v3.saasHub.templates.find((t) => t.id === tplId);
    if (!tpl) return;
    const dbPass = makeSecret(ctx, 20);
    const appKey = makeSecret(ctx, 32);

    const buildConfigs = (domain) => {
      const composeYml = [
        `services:`,
        `  ${tpl.id}:`,
        `    image: ${tpl.image}`,
        `    container_name: vbc_${tpl.id}`,
        `    restart: unless-stopped`,
        `    ports:`,
        `      - "127.0.0.1:${tpl.port}:${tpl.port}"`,
        `    environment:`,
        `      - APP_URL=https://${domain}`,
        `      - APP_SECRET=${appKey}`,
        `      - DB_PASSWORD=${dbPass}`,
        `    volumes:`,
        `      - ./data/${tpl.id}:/data`
      ].join("\n");

      const nginxConf = [
        `server {`,
        `  listen 443 ssl http2;`,
        `  server_name ${domain};`,
        `  ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;`,
        `  ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;`,
        `  location / {`,
        `    proxy_pass http://127.0.0.1:${tpl.port};`,
        `    proxy_http_version 1.1;`,
        `    proxy_set_header Upgrade $http_upgrade;`,
        `    proxy_set_header Connection "upgrade";`,
        `    proxy_set_header Host $host;`,
        `    proxy_set_header X-Real-IP $remote_addr;`,
        `  }`,
        `}`
      ].join("\n");

      return { composeYml, nginxConf };
    };

    const initial = buildConfigs(tpl.domain);
    const bodyHtml = `
      <div class="form-group">
        <label class="form-label">${ctx.esc(ctx.txt("Ten mien dich (HTTPS)", "Target Domain (HTTPS)"))}</label>
        <input type="text" class="form-control" id="v3-saas-domain" value="${ctx.esc(tpl.domain)}" />
      </div>
      <div class="vbc-grid-2">
        <div class="vbc-panel-box" style="margin-bottom:0">
          <div class="vbc-box-header">
            <span>docker-compose.yml</span>
            <button type="button" class="btn btn-outline btn-sm" id="v3-saas-dl-compose">${ctx.esc(ctx.txt("Tai Compose", "Download Compose"))}</button>
          </div>
          <div class="vbc-box-body">
            <pre class="vbc-code-pre" id="v3-saas-compose-pre">${ctx.esc(initial.composeYml)}</pre>
          </div>
        </div>
        <div class="vbc-panel-box" style="margin-bottom:0">
          <div class="vbc-box-header">
            <span>Nginx SSL Reverse Proxy</span>
            <button type="button" class="btn btn-outline btn-sm" id="v3-saas-dl-nginx">${ctx.esc(ctx.txt("Tai Nginx", "Download Nginx"))}</button>
          </div>
          <div class="vbc-box-body">
            <pre class="vbc-code-pre" id="v3-saas-nginx-pre">${ctx.esc(initial.nginxConf)}</pre>
          </div>
        </div>
      </div>
    `;
    const footerHtml = `
      <button type="button" class="btn btn-outline btn-sm" id="v3-saas-m-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>
      <button type="button" class="btn btn-ok btn-sm" id="v3-saas-m-confirm">${ctx.esc(ctx.txt("Xac nhan Trien khai", "Confirm Deploy"))}</button>
    `;
    ctx.openModalXl({
      title: `${ctx.txt("Trien khai 1-Click", "1-Click Deploy")}: ${tpl.name}`,
      bodyHtml,
      footerHtml
    });
    setTimeout(() => {
      const domInput = document.getElementById("v3-saas-domain");
      domInput?.addEventListener("input", () => {
        const d = domInput.value.trim() || tpl.domain;
        const next = buildConfigs(d);
        const cPre = document.getElementById("v3-saas-compose-pre");
        const nPre = document.getElementById("v3-saas-nginx-pre");
        if (cPre) cPre.textContent = next.composeYml;
        if (nPre) nPre.textContent = next.nginxConf;
      });
      document.getElementById("v3-saas-dl-compose")?.addEventListener("click", () => {
        const d = domInput?.value.trim() || tpl.domain;
        downloadBlob(`docker-compose.${tpl.id}.yml`, buildConfigs(d).composeYml, "text/yaml;charset=utf-8");
      });
      document.getElementById("v3-saas-dl-nginx")?.addEventListener("click", () => {
        const d = domInput?.value.trim() || tpl.domain;
        downloadBlob(`${d}.nginx.conf`, buildConfigs(d).nginxConf, "text/plain;charset=utf-8");
      });
      document.getElementById("v3-saas-m-close")?.addEventListener("click", () => ctx.closeModal());
      document.getElementById("v3-saas-m-confirm")?.addEventListener("click", () => {
        tpl.domain = domInput?.value.trim() || tpl.domain;
        tpl.deployed = true;
        ctx.closeModal();
        ctx.showToast(ctx.txt(`Da trien khai ${tpl.name} tai https://${tpl.domain}`, `Deployed ${tpl.name} at https://${tpl.domain}`), "ok");
        if (typeof ctx.appendAuditEvent === "function") {
          ctx.appendAuditEvent("SAAS_DEPLOY", "enterprise", `Deployed ${tpl.name} on ${tpl.domain}`);
        }
        ctx.renderMain();
      });
    }, 0);
  }

  // =========================================================================
  // 5. TAB 4: NGINX LOAD BALANCER
  // =========================================================================
  function buildUpstreamNginxConf(cluster) {
    const algoLine = cluster.algo === "least_conn"
      ? "  least_conn;\n"
      : cluster.algo === "ip_hash"
        ? "  ip_hash;\n"
        : "";
    const serverLines = cluster.nodes.map((n) => {
      const flags = [
        `weight=${n.weight}`,
        `max_fails=${n.maxFails}`,
        `fail_timeout=${n.failTimeout}`
      ];
      if (n.backup) flags.push("backup");
      if (n.down) flags.push("down");
      return `  server ${n.addr} ${flags.join(" ")};`;
    }).join("\n");

    return [
      `upstream ${cluster.name} {`,
      `${algoLine}${serverLines}`,
      `  keepalive ${cluster.keepalive || 64};`,
      `}`,
      ``,
      `server {`,
      `  listen 443 ssl http2;`,
      `  server_name ${cluster.domain};`,
      `  location / {`,
      `    proxy_pass http://${cluster.name};`,
      `    proxy_http_version 1.1;`,
      `    proxy_set_header Connection "";`,
      `    proxy_set_header Host $host;`,
      `    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`,
      `  }`,
      `}`
    ].join("\n");
  }

  function renderLoadBalancerTab(ctx, v3) {
    const lb = v3.lb;
    const cluster = lb.clusters.find((c) => c.id === lb.selectedClusterId) || lb.clusters[0];
    const conf = buildUpstreamNginxConf(cluster);
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Can bang tai Nginx Upstream (Load Balancer)", "Nginx Upstream Load Balancer"))}</span>
          <button type="button" class="btn btn-primary btn-sm" id="v3-lb-healthcheck">${ctx.esc(ctx.txt("Kiem tra Suc khoe Node", "Check Node Health"))}</button>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-2">
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Cum Upstream", "Upstream Cluster"))}</label>
              <select class="form-control" id="v3-lb-cluster">
                ${lb.clusters.map((c) => `<option value="${ctx.esc(c.id)}" ${c.id === cluster.id ? "selected" : ""}>${ctx.esc(c.name)} (${ctx.esc(c.domain)})</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Thuat toan Can bang", "Balancing Algorithm"))}</label>
              <select class="form-control" id="v3-lb-algo">
                <option value="round_robin" ${cluster.algo === "round_robin" ? "selected" : ""}>Round Robin</option>
                <option value="least_conn" ${cluster.algo === "least_conn" ? "selected" : ""}>Least Connections</option>
                <option value="ip_hash" ${cluster.algo === "ip_hash" ? "selected" : ""}>IP Hash</option>
              </select>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Backend Node</th>
                  <th>Weight</th>
                  <th>Max Fails</th>
                  <th>Backup</th>
                  <th>Down</th>
                  <th>${ctx.esc(ctx.txt("Suc khoe", "Health"))}</th>
                </tr>
              </thead>
              <tbody>
                ${cluster.nodes.map((n, idx) => `
                  <tr>
                    <td><code>${ctx.esc(n.addr)}</code></td>
                    <td><input type="number" min="1" max="100" class="form-control" style="width:74px" data-v3-lb-weight="${idx}" value="${n.weight}" /></td>
                    <td><input type="number" min="1" max="20" class="form-control" style="width:74px" data-v3-lb-fails="${idx}" value="${n.maxFails}" /></td>
                    <td><input type="checkbox" data-v3-lb-backup="${idx}" ${n.backup ? "checked" : ""} /></td>
                    <td><input type="checkbox" data-v3-lb-down="${idx}" ${n.down ? "checked" : ""} /></td>
                    <td>
                      <span class="badge ${n.down ? "badge-neutral" : n.healthy ? "badge-ok" : "badge-danger"}">
                        ${n.down ? "DOWN" : n.healthy ? `UP (${n.latencyMs}ms)` : "UNHEALTHY"}
                      </span>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="vbc-panel-box" style="margin-bottom:0">
            <div class="vbc-box-header">
              <span>${ctx.esc(ctx.txt("Cau hinh Nginx Upstream Tu dong", "Live Generated Nginx Upstream Config"))}</span>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-outline btn-sm" id="v3-lb-copy">${ctx.esc(ctx.txt("Sao chep", "Copy"))}</button>
                <button type="button" class="btn btn-ok btn-sm" id="v3-lb-save">${ctx.esc(ctx.txt("Luu & Reload Nginx", "Save & Reload Nginx"))}</button>
              </div>
            </div>
            <div class="vbc-box-body">
              <pre class="vbc-code-pre">${ctx.esc(conf)}</pre>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 6. TAB 5: VBC SITE DOCTOR
  // =========================================================================
  function renderSiteDoctorBody(ctx, v3) {
    const sites = ctx.state.websites || [];
    const selectedId = v3.doctor.selectedSiteId || sites[0]?.id || "site-1";
    const site = sites.find((s) => s.id === selectedId) || { id: selectedId, domain: "example.vn" };
    const report = ensureDoctorReport(ctx, v3, selectedId);

    const scoreTone = (val) => (val >= 90 ? "ok" : val >= 75 ? "warn" : "danger");
    const cards = [
      { label: ctx.txt("Toc do & HTTP/3", "Speed & HTTP/3"), val: report.scores.speed },
      { label: ctx.txt("Security Headers A+", "Security Headers A+"), val: report.scores.security },
      { label: ctx.txt("Han Ten mien WHOIS", "WHOIS Domain Expiry"), val: report.scores.whois },
      { label: ctx.txt("Phap ly VN (ND 248/2026 & Luat 91/2025)", "VN Compliance (Decree 248/2026 & Law 91/2025)"), val: report.scores.legal }
    ];

    const fixableCount = report.checks.filter((c) => c.autoFixable && c.status !== "pass").length;

    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Bac si Website - VBC Site Doctor", "Website Doctor - VBC Site Doctor"))}</span>
          <span class="badge badge-neutral">${ctx.esc(ctx.txt("Quet luc", "Last scan"))}: ${ctx.esc(v3.doctor.lastScanAt)}</span>
        </div>
        <div class="vbc-box-body">
          <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <div class="form-group" style="min-width:240px;margin-bottom:0">
              <label class="form-label">${ctx.esc(ctx.txt("Chon Website kiem tra", "Select Website"))}</label>
              <select class="form-control" id="v3-doc-site">
                ${sites.map((s) => `<option value="${ctx.esc(s.id)}" ${s.id === selectedId ? "selected" : ""}>${ctx.esc(s.domain)} (${ctx.esc(s.runtime)})</option>`).join("")}
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" id="v3-doc-scan">${ctx.esc(ctx.txt("Quet Toan Dien Ngay", "Run Full Scan"))}</button>
              <button type="button" class="btn btn-ok btn-sm" id="v3-doc-autofix" ${fixableCount === 0 ? "disabled" : ""}>${ctx.esc(ctx.txt("Tu dong Va Ky thuat 1-Click", "1-Click Auto-Fix"))} (${fixableCount})</button>
              <button type="button" class="btn btn-outline btn-sm" id="v3-doc-export">${ctx.esc(ctx.txt("Xuat Bao cao .html", "Export .html Report"))}</button>
            </div>
          </div>

          <div class="vbc-grid-4">
            ${cards.map((c) => `
              <div class="vbc-score-card">
                <div style="font-size:12px;color:var(--text-muted);font-weight:600">${ctx.esc(c.label)}</div>
                <div class="vbc-score-val ${scoreTone(c.val)}">${c.val}/100</div>
              </div>
            `).join("")}
          </div>

          <div style="display:flex;flex-direction:column;gap:8px">
            ${report.checks.map((chk) => {
              const badgeCls = chk.status === "pass" ? "badge-ok" : chk.status === "warn" ? "badge-warn" : "badge-danger";
              const badgeTxt = chk.status === "pass" ? "PASS" : chk.status === "warn" ? "WARN" : "FIX";
              return `
                <div class="vbc-check-row">
                  <div>
                    <div style="font-weight:700;font-size:13px">${ctx.esc(ctx.txt(chk.titleVi, chk.titleEn))}</div>
                    <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${ctx.esc(ctx.txt(chk.detailVi, chk.detailEn))}</div>
                  </div>
                  <span class="badge ${badgeCls}">${badgeTxt}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function bindSiteDoctorEvents(ctx, v3, rerenderFn) {
    const sites = ctx.state.websites || [];
    const selectedId = v3.doctor.selectedSiteId || sites[0]?.id || "site-1";
    const site = sites.find((s) => s.id === selectedId) || { id: selectedId, domain: "example.vn" };
    const report = ensureDoctorReport(ctx, v3, selectedId);

    document.getElementById("v3-doc-site")?.addEventListener("change", (e) => {
      v3.doctor.selectedSiteId = e.target.value;
      rerenderFn();
    });

    document.getElementById("v3-doc-scan")?.addEventListener("click", () => {
      const now = new Date();
      v3.doctor.lastScanAt = now.toISOString().replace("T", " ").slice(0, 19);
      ctx.showToast(ctx.txt(`Da hoan tat quet toan dien cho ${site.domain}.`, `Completed full scan for ${site.domain}.`), "ok");
      rerenderFn();
    });

    document.getElementById("v3-doc-autofix")?.addEventListener("click", () => {
      let fixed = 0;
      report.checks.forEach((chk) => {
        if (chk.autoFixable && chk.status !== "pass") {
          chk.status = "pass";
          chk.detailVi = "Da tu dong va cau hinh Nginx va kich hoat thanh cong.";
          chk.detailEn = "Automatically patched Nginx config and verified active.";
          fixed += 1;
        }
      });
      if (fixed > 0) {
        report.scores.speed = Math.min(100, report.scores.speed + 10);
        report.scores.security = Math.min(100, report.scores.security + 16);
        ctx.showToast(ctx.txt(`Da tu dong va ${fixed} hang muc ky thuat cho ${site.domain}.`, `Auto-fixed ${fixed} technical items for ${site.domain}.`), "ok");
        if (typeof ctx.appendAuditEvent === "function") {
          ctx.appendAuditEvent("SITE_DOCTOR_FIX", "enterprise", `Auto-fixed ${fixed} items on ${site.domain}`);
        }
        rerenderFn();
      }
    });

    document.getElementById("v3-doc-export")?.addEventListener("click", () => {
      const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>VBC Site Doctor Report - ${site.domain}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;max-width:900px;margin:32px auto;padding:0 16px;color:#0f172a;background:#f8fafc}
    .card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px;margin-bottom:14px}
    .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0}
    .score{border:1px solid #e2e8f0;border-radius:8px;padding:10px;text-align:center}
    .badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700}
    .pass{background:#dcfce7;color:#166534}.warn{background:#fef3c7;color:#92400e}.fix{background:#fee2e2;color:#991b1b}
  </style>
</head>
<body>
  <div class="card">
    <h1>VBC Site Doctor Report: ${site.domain}</h1>
    <p>Scan Timestamp: ${v3.doctor.lastScanAt}</p>
    <div class="grid">
      <div class="score"><div>Speed & HTTP/3</div><h2>${report.scores.speed}/100</h2></div>
      <div class="score"><div>Security Headers</div><h2>${report.scores.security}/100</h2></div>
      <div class="score"><div>WHOIS Expiry</div><h2>${report.scores.whois}/100</h2></div>
      <div class="score"><div>VN Compliance</div><h2>${report.scores.legal}/100</h2></div>
    </div>
  </div>
  ${report.checks.map((c) => `
    <div class="card">
      <strong>${c.titleVi}</strong> <span class="badge ${c.status}">${c.status.toUpperCase()}</span>
      <p>${c.detailVi}</p>
    </div>
  `).join("")}
</body>
</html>`;
      downloadBlob(`site-doctor-${site.domain}.html`, html, "text/html;charset=utf-8");
      ctx.showToast(ctx.txt("Da xuat bao cao .html.", "Exported .html report."), "ok");
    });
  }

  // =========================================================================
  // 7. TAB 6: PUBLIC UPTIME STATUS PAGE
  // =========================================================================
  function buildStandaloneStatusHtml(sp) {
    const anyDown = sp.services.some((s) => s.status !== "operational");
    return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${sp.title}</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#0b1120;color:#e2e8f0;margin:0;padding:32px 16px}
    .wrap{max-width:860px;margin:0 auto}
    .hero{background:#111827;border:1px solid #1f2937;border-radius:12px;padding:20px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
    .pill{padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700;background:${anyDown ? "#78350f" : "#064e3b"};color:${anyDown ? "#fde68a" : "#6ee7b7"}}
    .banner{background:#78350f;border:1px solid #f59e0b;color:#fef3c7;padding:12px 16px;border-radius:10px;margin-bottom:16px;font-size:13.5px}
    .svc{background:#111827;border:1px solid #1f2937;border-radius:10px;padding:14px 16px;margin-bottom:10px}
    .svc-top{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px}
    .bars{display:grid;grid-template-columns:repeat(90,minmax(2px,1fr));gap:2px;height:24px;margin-top:8px}
    .bar{border-radius:2px;background:#10b981}.bar.warn{background:#f59e0b}.bar.down{background:#ef4444}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <div><h1 style="margin:0;font-size:20px">${sp.title}</h1><div style="color:#94a3b8;font-size:13px">${sp.customDomain}</div></div>
      <span class="pill">${anyDown ? "Partial Degradation" : "All Systems Operational"}</span>
    </div>
    ${sp.incidentBanner.enabled ? `<div class="banner">${sp.incidentBanner.textVi}</div>` : ""}
    ${sp.services.map((s) => `
      <div class="svc">
        <div class="svc-top">
          <strong>${s.name}</strong>
          <span style="color:#94a3b8">${s.uptimePct} | ${s.latencyMs} ms</span>
        </div>
        <div class="bars">${s.days.map((d) => `<div class="bar ${d.status}" title="-${d.dayOffset}d: ${d.uptime}"></div>`).join("")}</div>
      </div>
    `).join("")}
  </div>
</body>
</html>`;
  }

  function renderStatusPageTab(ctx, v3) {
    const sp = v3.statusPage;
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Trang Trang thai Uptime Cong khai", "Public Uptime Status Page"))}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" id="v3-sp-preview">${ctx.esc(ctx.txt("Xem Truoc Toan Man Hinh", "Fullscreen Preview"))}</button>
            <button type="button" class="btn btn-primary btn-sm" id="v3-sp-download">${ctx.esc(ctx.txt("Tai File status.html Doc Lap", "Download Standalone status.html"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-2">
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Tieu de Trang", "Page Title"))}</label>
              <input type="text" class="form-control" id="v3-sp-title" value="${ctx.esc(sp.title)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Ten mien Tuy chinh", "Custom Domain"))}</label>
              <input type="text" class="form-control" id="v3-sp-domain" value="${ctx.esc(sp.customDomain)}" />
            </div>
          </div>

          <div class="vbc-panel-box" style="margin-bottom:0">
            <div class="vbc-box-header">
              <span>${ctx.esc(ctx.txt("Banner Thong bao Su co / Bao tri", "Incident / Maintenance Banner"))}</span>
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer">
                <input type="checkbox" id="v3-sp-banner-on" ${sp.incidentBanner.enabled ? "checked" : ""} />
                <span>${ctx.esc(ctx.txt("Hien thi Banner", "Show Banner"))}</span>
              </label>
            </div>
            <div class="vbc-box-body">
              <input type="text" class="form-control" id="v3-sp-banner-txt" value="${ctx.esc(ctx.txt(sp.incidentBanner.textVi, sp.incidentBanner.textEn))}" />
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            ${sp.services.map((svc, idx) => `
              <div class="vbc-panel-box" style="margin-bottom:0">
                <div class="vbc-box-header">
                  <span>${ctx.esc(svc.name)}</span>
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="badge badge-neutral">${svc.latencyMs} ms</span>
                    <span class="badge ${svc.status === "operational" ? "badge-ok" : "badge-warn"}">${ctx.esc(svc.uptimePct)}</span>
                    <button type="button" class="btn btn-outline btn-sm" data-v3-sp-toggle="${idx}">${svc.status === "operational" ? "Operational" : "Degraded"}</button>
                  </div>
                </div>
                <div class="vbc-box-body">
                  <div class="uptime-bars-90" title="90-day uptime history">
                    ${svc.days.map((d) => `<div class="uptime-bar-day ${d.status === "up" ? "" : d.status}" title="-${d.dayOffset}d: ${d.uptime}"></div>`).join("")}
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 8. MAIN ENTERPRISE HUB VIEW & BINDINGS
  // =========================================================================
  function viewEnterprise(ctx) {
    ensureV3Styles();
    const v3 = ensureV3State(ctx);
    const tabs = [
      ["dbstudio", ctx.txt("Visual DB Studio", "Visual DB Studio")],
      ["rbac", ctx.txt("Phan quyen Nhan su", "Team RBAC")],
      ["saashub", ctx.txt("Kho SaaS 1-Click", "1-Click SaaS Hub")],
      ["lb", ctx.txt("Can bang tai Nginx", "Nginx Load Balancer")],
      ["doctor", ctx.txt("Bac si Website", "VBC Site Doctor")],
      ["statuspage", ctx.txt("Trang Trang thai", "Uptime Status Page")]
    ];

    let body = "";
    switch (v3.activeTab) {
      case "rbac": body = renderRbacTab(ctx, v3); break;
      case "saashub": body = renderSaasHubTab(ctx, v3); break;
      case "lb": body = renderLoadBalancerTab(ctx, v3); break;
      case "doctor": body = renderSiteDoctorBody(ctx, v3); break;
      case "statuspage": body = renderStatusPageTab(ctx, v3); break;
      case "dbstudio":
      default: body = renderDbStudioBody(ctx, v3, false); break;
    }

    return `
      <div class="vbc-subtabs" role="tablist">
        ${tabs.map(([id, label]) => `
          <button type="button" class="vbc-subtab ${v3.activeTab === id ? "active" : ""}" data-v3-tab="${id}">${ctx.esc(label)}</button>
        `).join("")}
      </div>
      <div id="v3-enterprise-content">${body}</div>
    `;
  }

  function bindEnterprise(ctx) {
    ensureV3Styles();
    const v3 = ensureV3State(ctx);

    document.querySelectorAll("[data-v3-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        v3.activeTab = btn.getAttribute("data-v3-tab") || "dbstudio";
        ctx.renderMain();
      });
    });

    if (v3.activeTab === "dbstudio") {
      bindDbStudioEvents(ctx, v3, () => ctx.renderMain());
    } else if (v3.activeTab === "rbac") {
      document.getElementById("v3-rbac-add-btn")?.addEventListener("click", () => openCreateSubAccountModal(ctx, v3));
      document.getElementById("v3-rbac-exit-preview")?.addEventListener("click", () => exitRbacPreview(ctx));
      document.querySelectorAll("[data-v3-rbac-preview]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-v3-rbac-preview");
          const acc = v3.rbac.accounts.find((a) => a.id === id);
          if (!acc) return;
          ctx.state.rbacPreview = {
            id: acc.id,
            username: acc.username,
            role: acc.role,
            websites: acc.websites.slice(),
            permissions: acc.permissions.slice()
          };
          syncRbacChrome(ctx);
          ctx.showToast(ctx.txt(`Dang xem thu duoi quyen ${acc.username} (${acc.role}).`, `Previewing scoped view as ${acc.username} (${acc.role}).`), "warn");
          ctx.renderAll();
        });
      });
      document.querySelectorAll("[data-v3-rbac-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-v3-rbac-del");
          v3.rbac.accounts = v3.rbac.accounts.filter((a) => a.id !== id);
          ctx.showToast(ctx.txt("Da xoa tai khoan phu.", "Sub-account removed."), "warn");
          ctx.renderMain();
        });
      });
    } else if (v3.activeTab === "saashub") {
      document.querySelectorAll("[data-v3-saas-deploy]").forEach((btn) => {
        btn.addEventListener("click", () => openSaasDeployModal(ctx, v3, btn.getAttribute("data-v3-saas-deploy")));
      });
    } else if (v3.activeTab === "lb") {
      const cluster = v3.lb.clusters.find((c) => c.id === v3.lb.selectedClusterId) || v3.lb.clusters[0];
      document.getElementById("v3-lb-cluster")?.addEventListener("change", (e) => {
        v3.lb.selectedClusterId = e.target.value;
        ctx.renderMain();
      });
      document.getElementById("v3-lb-algo")?.addEventListener("change", (e) => {
        cluster.algo = e.target.value;
        ctx.renderMain();
      });
      document.querySelectorAll("[data-v3-lb-weight]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const idx = Number(inp.getAttribute("data-v3-lb-weight"));
          cluster.nodes[idx].weight = Math.max(1, Number(inp.value) || 1);
          ctx.renderMain();
        });
      });
      document.querySelectorAll("[data-v3-lb-fails]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const idx = Number(inp.getAttribute("data-v3-lb-fails"));
          cluster.nodes[idx].maxFails = Math.max(1, Number(inp.value) || 1);
          ctx.renderMain();
        });
      });
      document.querySelectorAll("[data-v3-lb-backup]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const idx = Number(cb.getAttribute("data-v3-lb-backup"));
          cluster.nodes[idx].backup = !!cb.checked;
          ctx.renderMain();
        });
      });
      document.querySelectorAll("[data-v3-lb-down]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const idx = Number(cb.getAttribute("data-v3-lb-down"));
          cluster.nodes[idx].down = !!cb.checked;
          ctx.renderMain();
        });
      });
      document.getElementById("v3-lb-healthcheck")?.addEventListener("click", () => {
        cluster.nodes.forEach((n) => {
          if (!n.down) {
            n.healthy = true;
            n.latencyMs = 8 + Math.floor(Math.random() * 24);
          }
        });
        ctx.showToast(ctx.txt(`Da kiem tra suc khoe ${cluster.nodes.length} backend nodes.`, `Checked health for ${cluster.nodes.length} backend nodes.`), "ok");
        ctx.renderMain();
      });
      document.getElementById("v3-lb-copy")?.addEventListener("click", () => {
        ctx.copyText(buildUpstreamNginxConf(cluster), "Nginx upstream");
      });
      document.getElementById("v3-lb-save")?.addEventListener("click", () => {
        ctx.showToast(ctx.txt(`Da luu cau hinh ${cluster.name} va reload Nginx.`, `Saved ${cluster.name} and reloaded Nginx.`), "ok");
        if (typeof ctx.appendAuditEvent === "function") {
          ctx.appendAuditEvent("LB_RELOAD", "enterprise", `Updated upstream ${cluster.name} (${cluster.algo})`);
        }
      });
    } else if (v3.activeTab === "doctor") {
      bindSiteDoctorEvents(ctx, v3, () => ctx.renderMain());
    } else if (v3.activeTab === "statuspage") {
      const sp = v3.statusPage;
      document.getElementById("v3-sp-title")?.addEventListener("input", (e) => {
        sp.title = e.target.value;
      });
      document.getElementById("v3-sp-domain")?.addEventListener("input", (e) => {
        sp.customDomain = e.target.value;
      });
      document.getElementById("v3-sp-banner-on")?.addEventListener("change", (e) => {
        sp.incidentBanner.enabled = !!e.target.checked;
      });
      document.getElementById("v3-sp-banner-txt")?.addEventListener("input", (e) => {
        sp.incidentBanner.textVi = e.target.value;
        sp.incidentBanner.textEn = e.target.value;
      });
      document.querySelectorAll("[data-v3-sp-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-v3-sp-toggle"));
          const svc = sp.services[idx];
          svc.status = svc.status === "operational" ? "degraded" : "operational";
          ctx.renderMain();
        });
      });
      document.getElementById("v3-sp-preview")?.addEventListener("click", () => {
        const html = buildStandaloneStatusHtml(sp);
        ctx.openModalXl({
          title: `${ctx.txt("Xem truoc Status Page", "Status Page Preview")}: ${sp.customDomain}`,
          bodyHtml: `<iframe sandbox="" style="width:100%;height:520px;border:1px solid var(--border);border-radius:8px" srcdoc="${ctx.esc(html)}"></iframe>`,
          footerHtml: `<button type="button" class="btn btn-outline btn-sm" id="v3-sp-m-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>`
        });
        setTimeout(() => {
          document.getElementById("v3-sp-m-close")?.addEventListener("click", () => ctx.closeModal());
        }, 0);
      });
      document.getElementById("v3-sp-download")?.addEventListener("click", () => {
        downloadBlob("status.html", buildStandaloneStatusHtml(sp), "text/html;charset=utf-8");
        ctx.showToast(ctx.txt("Da tai file status.html doc lap.", "Downloaded standalone status.html."), "ok");
      });
    }
  }

  // =========================================================================
  // 9. QUICK MODALS & RBAC CHROME SYNC
  // =========================================================================
  function openDbStudioModal(ctx, dbName) {
    ensureV3Styles();
    const v3 = ensureV3State(ctx);
    if (dbName) v3.dbStudio.selectedDb = dbName;
    const renderBody = () => renderDbStudioBody(ctx, v3, true);
    ctx.openModalXl({
      title: `Visual DB Studio: ${v3.dbStudio.selectedDb}`,
      bodyHtml: `<div id="v3-db-modal-wrap">${renderBody()}</div>`,
      footerHtml: `<button type="button" class="btn btn-outline btn-sm" id="v3-db-m-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>`
    });
    const rebind = () => {
      const wrap = document.getElementById("v3-db-modal-wrap");
      if (wrap) wrap.innerHTML = renderBody();
      bindDbStudioEvents(ctx, v3, rebind);
      document.getElementById("v3-db-m-close")?.addEventListener("click", () => ctx.closeModal());
    };
    setTimeout(rebind, 0);
  }

  function openSiteDoctorModal(ctx, siteId) {
    ensureV3Styles();
    const v3 = ensureV3State(ctx);
    if (siteId) v3.doctor.selectedSiteId = siteId;
    const site = (ctx.state.websites || []).find((s) => s.id === v3.doctor.selectedSiteId);
    const domain = site ? site.domain : "example.vn";
    ctx.openModalXl({
      title: `VBC Site Doctor: ${domain}`,
      bodyHtml: `<div id="v3-doc-modal-wrap">${renderSiteDoctorBody(ctx, v3)}</div>`,
      footerHtml: `<button type="button" class="btn btn-outline btn-sm" id="v3-doc-m-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>`
    });
    const rebind = () => {
      const wrap = document.getElementById("v3-doc-modal-wrap");
      if (wrap) wrap.innerHTML = renderSiteDoctorBody(ctx, v3);
      bindSiteDoctorEvents(ctx, v3, rebind);
      document.getElementById("v3-doc-m-close")?.addEventListener("click", () => ctx.closeModal());
    };
    setTimeout(rebind, 0);
  }

  function syncRbacChrome(ctx) {
    ensureV3Styles();
    const preview = ctx.state.rbacPreview || null;
    let banner = document.getElementById("rbac-preview-banner");
    if (!banner) {
      const topbar = document.querySelector(".topbar");
      if (topbar && topbar.parentElement) {
        banner = document.createElement("div");
        banner.id = "rbac-preview-banner";
        banner.className = "rbac-preview-banner hidden";
        banner.setAttribute("role", "status");
        topbar.insertAdjacentElement("afterend", banner);
      }
    }
    if (!banner) return;

    if (!preview) {
      banner.classList.add("hidden");
      banner.style.display = "none";
      banner.innerHTML = "";
      return;
    }

    const sitesTxt = (preview.websites || []).includes("*")
      ? ctx.txt("Tat ca website", "All websites")
      : (preview.websites || []).join(", ");
    const permsTxt = (preview.permissions || []).join(", ");

    banner.classList.remove("hidden");
    banner.style.display = "flex";
    banner.innerHTML = `
      <div>
        <strong>${ctx.esc(ctx.txt("CHE DO XEM THU RBAC", "RBAC SCOPED PREVIEW"))}:</strong>
        ${ctx.esc(preview.username)} (${ctx.esc(preview.role)}) |
        ${ctx.esc(ctx.txt("Website", "Sites"))}: ${ctx.esc(sitesTxt)} |
        ${ctx.esc(ctx.txt("Quyen", "Perms"))}: ${ctx.esc(permsTxt)}
      </div>
      <button type="button" class="btn btn-sm btn-outline" style="background:#fff;color:#92400e;border-color:#fff" id="v3-banner-exit-rbac">
        ${ctx.esc(ctx.txt("Thoat Che do Xem thu", "Exit Preview"))}
      </button>
    `;
    document.getElementById("v3-banner-exit-rbac")?.addEventListener("click", () => exitRbacPreview(ctx));
  }

  function exitRbacPreview(ctx) {
    ctx.state.rbacPreview = null;
    syncRbacChrome(ctx);
    ctx.showToast(ctx.txt("Da thoat che do xem thu quyen Nhan su.", "Exited Team RBAC preview mode."), "ok");
    if (typeof ctx.renderAll === "function") ctx.renderAll();
  }

  // =========================================================================
  // 10. EXPORT PUBLIC API ON window.VBCPanelV3
  // =========================================================================
  window.VBCPanelV3 = {
    viewEnterprise,
    bindEnterprise,
    openDbStudioModal,
    openSiteDoctorModal,
    syncRbacChrome,
    exitRbacPreview
  };
})();
