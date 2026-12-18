/* VBC Panel v2.0 - Next-Gen Turbo Ops, Command Palette, Panic Mode & Time-Machine (Zero-Dependency ES2022+) */
"use strict";

(() => {
  // =========================================================================
  // 0. SCOPED STYLES & V2 STATE INITIALIZATION
  // =========================================================================
  function ensureV2Styles() {
    if (document.getElementById("vbc-v2-nextgen-styles")) return;
    const style = document.createElement("style");
    style.id = "vbc-v2-nextgen-styles";
    style.textContent = `
      @keyframes vbcPanicPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); }
        50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
      }
      #btn-panic-mode.panic-on {
        background: var(--danger);
        color: #fff;
        border-color: var(--danger);
        animation: vbcPanicPulse 1.5s infinite;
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
      @media (max-width: 900px) {
        .vbc-grid-2, .vbc-grid-3 { grid-template-columns: 1fr; }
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
      .vbc-pipe-steps {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 8px;
      }
      @media (max-width: 820px) {
        .vbc-pipe-steps { grid-template-columns: 1fr; }
      }
      .vbc-pipe-step {
        border: 1px solid var(--border);
        background: var(--bg-elevated);
        border-radius: 8px;
        padding: 9px 10px;
        font-size: 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: all var(--transition);
      }
      .vbc-pipe-step.done {
        border-color: var(--ok);
        background: var(--ok-soft);
      }
      .vbc-pipe-step.active {
        border-color: var(--accent);
        background: var(--accent-soft);
      }
      .diff-viewer {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        line-height: 1.55;
        background: var(--bg-elevated);
        border: 1px solid var(--border);
        border-radius: 8px;
        overflow-x: auto;
        padding: 8px 0;
      }
      .diff-line {
        display: flex;
        gap: 10px;
        padding: 1px 12px;
        white-space: pre;
      }
      .diff-ln {
        color: var(--text-muted);
        user-select: none;
        min-width: 28px;
        text-align: right;
      }
      .diff-add {
        background: rgba(16, 185, 129, 0.14);
        color: var(--ok);
      }
      .diff-del {
        background: rgba(239, 68, 68, 0.14);
        color: var(--danger);
      }
      .diff-ctx {
        color: var(--text-main);
      }
      /* Command Palette Spotlight */
      .vbc-cmd-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(9, 13, 22, 0.65);
        backdrop-filter: blur(4px);
        z-index: 9999;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding-top: 10vh;
      }
      .vbc-cmd-box {
        width: min(680px, 94vw);
        background: var(--bg-surface);
        border: 1px solid var(--border-strong);
        border-radius: 12px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .vbc-cmd-head {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--border);
        background: var(--bg-elevated);
      }
      .vbc-cmd-input {
        flex: 1;
        background: transparent;
        border: none;
        outline: none;
        color: var(--text-main);
        font-size: 14px;
        font-weight: 500;
      }
      .vbc-cmd-list {
        max-height: 380px;
        overflow-y: auto;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .vbc-cmd-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 11px;
        border-radius: 8px;
        cursor: pointer;
        border: 1px solid transparent;
        text-align: left;
        background: transparent;
        color: var(--text-main);
        width: 100%;
      }
      .vbc-cmd-item:hover, .vbc-cmd-item.active {
        background: var(--accent-soft);
        border-color: var(--accent);
      }
      .vbc-cmd-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 14px;
        border-top: 1px solid var(--border);
        background: var(--bg-elevated);
        font-size: 11.5px;
        color: var(--text-muted);
      }
      .vbc-cmd-kbd {
        display: inline-block;
        padding: 2px 6px;
        border-radius: 5px;
        border: 1px solid var(--border-strong);
        background: var(--bg-surface);
        font-family: ui-monospace, monospace;
        font-size: 11px;
        color: var(--text-main);
      }
    `;
    document.head.appendChild(style);
  }

  function ensureV2State(ctx) {
    const s = ctx.state;
    if (!s.v2) s.v2 = {};
    const v2 = s.v2;
    if (typeof v2.panicMode !== "boolean") v2.panicMode = false;
    if (!v2.turboTab) v2.turboTab = "deploy";

    if (!v2.deploy) {
      v2.deploy = {
        repoUrl: "https://git.example.vn/team/app-frontend.git",
        branch: "main",
        framework: "Node.js / Next.js",
        pipelineStep: 5,
        running: false,
        releases: [
          { tag: "v2.4.1", commit: "a91f3c2", time: "2026-12-18 17:42", duration: "14s", active: true, note: "Zero-downtime symlink swap OK" },
          { tag: "v2.4.0", commit: "7b20e19", time: "2026-12-17 21:15", duration: "16s", active: false, note: "SSR cache headers & gzip tuning" },
          { tag: "v2.3.9", commit: "4c88d04", time: "2026-12-15 11:08", duration: "15s", active: false, note: "Initial HTTP/3 upstream pool" }
        ],
        buildLog: [
          "[17:42:01] git fetch origin main --depth=1",
          "[17:42:03] Detected framework: Node.js / Next.js (package.json)",
          "[17:42:08] npm ci --omit=dev && npm run build -> 0 errors",
          "[17:42:12] Healthcheck GET http://127.0.0.1:3080/healthz -> 200 OK (18ms)",
          "[17:42:14] ln -sfn /www/releases/v2.4.1 /www/wwwroot/example.vn/current",
          "[17:42:15] nginx -s reload && pruned old release v2.3.6"
        ]
      };
    }

    if (!v2.ports) {
      v2.ports = {
        nextFreePort: 3092,
        items: [
          { port: 80, proto: "TCP", bind: "0.0.0.0", process: "nginx (PID 1142)", project: "Edge Reverse Proxy", locked: false, system: true },
          { port: 443, proto: "TCP/UDP", bind: "0.0.0.0", process: "nginx (PID 1142)", project: "HTTPS / HTTP3 QUIC", locked: false, system: true },
          { port: 3080, proto: "TCP", bind: "127.0.0.1", process: "node (PID 2418)", project: "example.vn (Next.js)", locked: true, system: false },
          { port: 8080, proto: "TCP", bind: "0.0.0.0", process: "node (PID 2890)", project: "api.example.vn", locked: false, system: false },
          { port: 8090, proto: "TCP", bind: "127.0.0.1", process: "go-worker (PID 3104)", project: "go-worker.example.vn", locked: true, system: false },
          { port: 3306, proto: "TCP", bind: "127.0.0.1", process: "mariadbd (PID 982)", project: "MariaDB 11.4", locked: true, system: true },
          { port: 6379, proto: "TCP", bind: "127.0.0.1", process: "redis-server (PID 1025)", project: "Redis Cache", locked: true, system: true }
        ]
      };
    }

    if (!v2.autotune) {
      v2.autotune = {
        ramGb: "4",
        profile: "mixed",
        appliedAt: null
      };
    }

    if (!v2.watchdog) {
      v2.watchdog = {
        enabled: true,
        intervalSec: 15,
        simRunning: false,
        simStep: 0,
        rules: [
          { id: "nginx_502", nameVi: "Nginx 502 / Worker treo", nameEn: "Nginx 502 / Hung Worker", action: "systemctl restart php-fpm && nginx -s reload", enabled: true },
          { id: "mariadb_oom", nameVi: "MariaDB OOM / Mat ket noi", nameEn: "MariaDB OOM / Lost Socket", action: "systemctl restart mariadb && flush_innodb_log", enabled: true },
          { id: "redis_crash", nameVi: "Redis Crash / PID chet", nameEn: "Redis Crash / Dead PID", action: "systemctl restart redis-server && ping PONG", enabled: true },
          { id: "disk_90", nameVi: "O dia > 90% (Don rac khan)", nameEn: "Disk > 90% (Emergency Prune)", action: "journalctl --vacuum-time=3d && rm -rf /tmp/vbc-cache/*", enabled: true }
        ],
        alerts: [
          { time: "17:10:04", channel: "Telegram", msg: "[OK] Watchdog heartbeat: 4/4 services healthy (load 0.42)" },
          { time: "14:22:19", channel: "Zalo OA", msg: "[AUTO-HEAL] php8.3-fpm restarted in 1.2s after 502 burst on app.example.vn" }
        ]
      };
    }

    if (!v2.timemachine) {
      v2.timemachine = {
        selectedFile: "nginx.conf",
        selectedSnapshotId: "snap-nginx-3",
        snapshotsByFile: {
          "nginx.conf": [
            {
              id: "snap-nginx-3",
              time: "2026-12-18 17:40",
              author: "Auto-Tune / vbc-admin",
              summary: "Enable HTTP/3 QUIC & tune worker_connections 4096",
              prev: [
                "worker_processes auto;",
                "events {",
                "  worker_connections 1024;",
                "}",
                "http {",
                "  keepalive_timeout 65;",
                "  gzip on;",
                "}"
              ],
              curr: [
                "worker_processes auto;",
                "events {",
                "  worker_connections 4096;",
                "  multi_accept on;",
                "}",
                "http {",
                "  keepalive_timeout 30;",
                "  gzip on;",
                "  http3 on;",
                "}"
              ]
            },
            {
              id: "snap-nginx-2",
              time: "2026-12-16 09:15",
              author: "vbc-admin",
              summary: "Add strict TLS 1.3 cipher suite",
              prev: ["ssl_protocols TLSv1.2 TLSv1.3;", "ssl_prefer_server_ciphers off;"],
              curr: ["ssl_protocols TLSv1.3;", "ssl_prefer_server_ciphers on;", "ssl_stapling on;"]
            }
          ],
          "example.vn.conf": [
            {
              id: "snap-site-2",
              time: "2026-12-18 16:05",
              author: "Turbo Deploy",
              summary: "Switch upstream to 127.0.0.1:3080 with keepalive 32",
              prev: [
                "server {",
                "  listen 443 ssl;",
                "  server_name example.vn;",
                "  location / {",
                "    proxy_pass http://127.0.0.1:3000;",
                "  }",
                "}"
              ],
              curr: [
                "server {",
                "  listen 443 ssl http2;",
                "  server_name example.vn;",
                "  location / {",
                "    proxy_pass http://127.0.0.1:3080;",
                "    proxy_http_version 1.1;",
                "  }",
                "}"
              ]
            }
          ],
          "php.ini": [
            {
              id: "snap-php-1",
              time: "2026-12-17 12:30",
              author: "vbc-admin",
              summary: "Increase opcache.memory_consumption & upload_max_filesize",
              prev: ["memory_limit = 256M", "upload_max_filesize = 32M", "opcache.memory_consumption = 128"],
              curr: ["memory_limit = 512M", "upload_max_filesize = 128M", "opcache.memory_consumption = 256"]
            }
          ],
          "my.cnf": [
            {
              id: "snap-my-1",
              time: "2026-12-15 20:00",
              author: "Auto-Tune",
              summary: "Set innodb_buffer_pool_size = 2G",
              prev: ["[mysqld]", "innodb_buffer_pool_size = 512M", "max_connections = 100"],
              curr: ["[mysqld]", "innodb_buffer_pool_size = 2G", "max_connections = 250"]
            }
          ],
          ".env": [
            {
              id: "snap-env-1",
              time: "2026-12-18 10:12",
              author: "vbc-admin",
              summary: "Rotate Redis session prefix & enable queue workers",
              prev: ["APP_ENV=production", "CACHE_DRIVER=file", "QUEUE_CONNECTION=sync"],
              curr: ["APP_ENV=production", "CACHE_DRIVER=redis", "QUEUE_CONNECTION=redis"]
            }
          ],
          "ufw.rules": [
            {
              id: "snap-ufw-1",
              time: "2026-12-14 08:40",
              author: "Security Guard",
              summary: "Lock SSH to RFC 5737 bastion & allow 80/443",
              prev: ["-A ufw-user-input -p tcp --dport 22 -j ACCEPT"],
              curr: ["-A ufw-user-input -s 198.51.100.10 -p tcp --dport 22 -j ACCEPT", "-A ufw-user-input -p tcp --dport 443 -j ACCEPT"]
            }
          ]
        }
      };
    }

    if (!v2.honeypot) {
      v2.honeypot = {
        instantKernelBan: true,
        traps: ["/.env.backup", "/wp-config.php.bak", "/db_dump.sql", "/.git/config"],
        captured: [
          { ip: "203.0.113.45", uri: "/.env.backup", hits: 14, time: "17:38:11", status: "BANNED (nftables)" },
          { ip: "192.0.2.99", uri: "/wp-config.php.bak", hits: 7, time: "16:54:02", status: "BANNED (nftables)" },
          { ip: "198.51.100.10", uri: "/.git/config", hits: 3, time: "15:11:47", status: "BANNED (nftables)" }
        ]
      };
    }

    if (!v2.cloudflare) {
      v2.cloudflare = {
        apiToken: "cf_vbc_demo_token_xxxxxxxxxxxx",
        zoneId: "zone_example_vn_98a71b",
        autoDnsOrangeCloud: true,
        originSsl15yr: true,
        tunnels: [
          { id: "tun-1", hostname: "app.example.vn", service: "http://127.0.0.1:3080", status: "CONNECTED" },
          { id: "tun-2", hostname: "api.example.vn", service: "http://127.0.0.1:8080", status: "CONNECTED" },
          { id: "tun-3", hostname: "go-worker.example.vn", service: "http://127.0.0.1:8090", status: "CONNECTED" }
        ]
      };
    }
    return v2;
  }

  // =========================================================================
  // 1. PANIC MODE (EMERGENCY ANTI-DDOS)
  // =========================================================================
  function syncPanicChrome(ctx) {
    ensureV2Styles();
    const v2 = ensureV2State(ctx);
    const active = !!v2.panicMode;
    const btn = document.getElementById("btn-panic-mode");
    if (btn) {
      btn.classList.toggle("panic-on", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
    const banner = document.getElementById("panic-active-banner");
    if (banner) {
      banner.hidden = !active;
      banner.style.display = active ? "flex" : "none";
      const msgEl = banner.querySelector("[data-panic-msg]") || banner;
      if (active && banner.querySelector("[data-panic-msg]")) {
        msgEl.textContent = ctx.txt(
          "CHONG DDOS KHAN CAP DANG BAT: L7 Cookie Challenge + nftables drop + Cloudflare Under Attack.",
          "EMERGENCY PANIC MODE ACTIVE: L7 Cookie Challenge + nftables drop + Cloudflare Under Attack."
        );
      }
    }
  }

  function togglePanicMode(ctx) {
    const v2 = ensureV2State(ctx);
    v2.panicMode = !v2.panicMode;
    syncPanicChrome(ctx);
    const msg = v2.panicMode
      ? ctx.txt("Da KICH HOAT Che do Chong DDoS Khan cap!", "Emergency DDoS Panic Mode ACTIVATED!")
      : ctx.txt("Da TAT Che do Chong DDoS Khan cap.", "Emergency DDoS Panic Mode deactivated.");
    ctx.showToast(msg, v2.panicMode ? "warn" : "ok");
    if (typeof ctx.appendAuditEvent === "function") {
      ctx.appendAuditEvent(
        v2.panicMode ? "PANIC_MODE_ON" : "PANIC_MODE_OFF",
        "security",
        v2.panicMode ? "L7 Cookie Challenge + nftables + CF Under Attack enabled" : "Restored normal traffic profile"
      );
    }
    if (typeof ctx.syncChrome === "function") ctx.syncChrome();
  }

  function openPanicModal(ctx) {
    ensureV2Styles();
    const v2 = ensureV2State(ctx);
    const active = !!v2.panicMode;
    const layers = [
      { name: "L7 JS Cookie Challenge", desc: ctx.txt("Xac thuc trinh duyet truoc khi vao Nginx upstream", "Verify browser cookie before hitting Nginx upstream"), val: active ? "ACTIVE" : "STANDBY" },
      { name: "Strict Rate Limit", desc: ctx.txt("Gioi han 10 req/s (burst 20) moi IP", "Limit 10 req/s (burst 20) per IP"), val: active ? "ENFORCED" : "NORMAL (120 req/s)" },
      { name: "Kernel ipset / nftables Drop", desc: ctx.txt("Chan goi tin SYN/ACK bat thuong o tang kernel", "Drop anomalous SYN/ACK packets at kernel layer"), val: active ? "DROPPING" : "STANDBY" },
      { name: "Cloudflare Under Attack", desc: ctx.txt("Bat che do under_attack qua Cloudflare Zone API", "Enable under_attack mode via Cloudflare Zone API"), val: active ? "UNDER_ATTACK" : "HIGH" }
    ];
    const bodyHtml = `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Trang thai Phong thu Khan cap", "Emergency Defense Status"))}</span>
          <span class="badge ${active ? "badge-danger" : "badge-ok"}">${active ? "PANIC ACTIVE" : "NORMAL"}</span>
        </div>
        <div class="vbc-box-body">
          ${layers.map((l) => `
            <div class="vbc-kv-row">
              <div>
                <div style="font-weight:700">${ctx.esc(l.name)}</div>
                <div style="font-size:11.5px;color:var(--text-muted)">${ctx.esc(l.desc)}</div>
              </div>
              <span class="badge ${active ? "badge-danger" : "badge-neutral"}">${ctx.esc(l.val)}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    const footerHtml = `
      <button type="button" class="btn btn-outline btn-sm" id="v2-panic-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>
      <button type="button" class="btn ${active ? "btn-ok" : "btn-danger"} btn-sm" id="v2-panic-toggle-btn">
        ${ctx.esc(active ? ctx.txt("Tat Chong DDoS Khan cap", "Disable Panic Mode") : ctx.txt("Kich hoat Chong DDoS Khan cap", "Activate Panic Mode"))}
      </button>
    `;
    ctx.openModal({
      title: ctx.txt("Chong DDoS Khan cap (Panic Mode)", "Emergency DDoS Panic Mode"),
      bodyHtml,
      footerHtml
    });
    setTimeout(() => {
      document.getElementById("v2-panic-close")?.addEventListener("click", () => ctx.closeModal());
      document.getElementById("v2-panic-toggle-btn")?.addEventListener("click", () => {
        togglePanicMode(ctx);
        ctx.closeModal();
      });
    }, 0);
  }

  // =========================================================================
  // 2. COMMAND PALETTE (CTRL + K SPOTLIGHT)
  // =========================================================================
  function buildCommandActions(ctx) {
    const go = (mod) => () => { ctx.navigateTo(mod); };
    const goTurbo = (tab) => () => {
      const v2 = ensureV2State(ctx);
      v2.turboTab = tab;
      ctx.navigateTo("turbo");
    };
    const modules = [
      ["dashboard", "Bang dieu khien", "Dashboard", "Ctrl+1"],
      ["websites", "Quan ly Website & Proxy", "Websites & Reverse Proxy", "Ctrl+2"],
      ["turbo", "Tang toc (Turbo Ops)", "Turbo Ops Hub", "Ctrl+3"],
      ["wp", "WordPress Toolkit", "WordPress Toolkit", ""],
      ["ftp", "Tai khoan FTP", "FTP Accounts", ""],
      ["databases", "Co so du lieu (MariaDB/Redis)", "Databases (MariaDB/Redis)", ""],
      ["docker", "Docker Containers & Compose", "Docker Containers & Compose", ""],
      ["monitor", "Giam sat Tai nguyen Live", "Live Resource Monitor", ""],
      ["security", "Bao mat & Tuong lua", "Security & Firewall", ""],
      ["waf", "Tuong lua Ung dung WAF", "Web Application Firewall (WAF)", ""],
      ["mail", "He thong Mail Server", "Mail Server", ""],
      ["files", "Trinh quan ly Tep", "File Manager", ""],
      ["audit", "Nhat ky He thong & Audit", "System & Audit Logs", ""],
      ["domains", "Ten mien & DNS", "Domains & DNS", ""],
      ["ssl", "Chung chi SSL / TLS", "SSL / TLS Certificates", ""],
      ["terminal", "Terminal Web SSH", "Web SSH Terminal", ""],
      ["ai", "Trung tam AI Tro ly", "AI Assistant Center", ""],
      ["cron", "Tac vu Tu dong (Cron)", "Cron Jobs", ""],
      ["backups", "Sao luu & Khoi phuc", "Backups & Restore", ""],
      ["appstore", "Kho Ung dung 1-Click", "1-Click App Store", ""],
      ["settings", "Cai dat He thong", "System Settings", ""]
    ].map(([id, vi, en, kbd]) => ({
      id: "nav-" + id,
      catVi: "Dieu huong",
      catEn: "Navigate",
      labelVi: vi,
      labelEn: en,
      kbd,
      run: go(id)
    }));

    const ops = [
      {
        id: "op-new-site",
        catVi: "Website",
        catEn: "Website",
        labelVi: "Tao Website Moi",
        labelEn: "Create New Website",
        kbd: "N",
        run: () => {
          ctx.navigateTo("websites");
          setTimeout(() => document.getElementById("btn-new-site")?.click(), 60);
        }
      },
      {
        id: "op-nginx-restart",
        catVi: "He thong",
        catEn: "System",
        labelVi: "Khoi dong lai Nginx",
        labelEn: "Restart Nginx",
        kbd: "R",
        run: () => {
          ctx.showToast(ctx.txt("Da khoi dong lai Nginx (0 dropped connections).", "Nginx restarted (0 dropped connections)."), "ok");
          ctx.appendAuditEvent?.("NGINX_RESTART", "system", "Restarted via Command Palette");
        }
      },
      {
        id: "op-nginx-test",
        catVi: "He thong",
        catEn: "System",
        labelVi: "Kiem tra nginx -t",
        labelEn: "Run nginx -t Config Test",
        kbd: "T",
        run: () => {
          ctx.showToast("nginx: the configuration file /etc/nginx/nginx.conf syntax is ok / test is successful", "ok");
        }
      },
      {
        id: "op-panic",
        catVi: "Bao mat",
        catEn: "Security",
        labelVi: "Bat/Tat Chong DDoS Khan cap",
        labelEn: "Toggle Emergency DDoS Panic Mode",
        kbd: "P",
        run: () => togglePanicMode(ctx)
      },
      {
        id: "op-panic-modal",
        catVi: "Bao mat",
        catEn: "Security",
        labelVi: "Mo Bang Chi tiet Chong DDoS Khan cap",
        labelEn: "Open Emergency Panic Mode Details",
        kbd: "",
        run: () => openPanicModal(ctx)
      },
      {
        id: "op-autotune",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Toi uu Phan cung 1-Click",
        labelEn: "1-Click Hardware Auto-Tune",
        kbd: "A",
        run: goTurbo("autotune")
      },
      {
        id: "op-webshell",
        catVi: "Bao mat",
        catEn: "Security",
        labelVi: "Quet Webshell SHA-256",
        labelEn: "Scan Webshell SHA-256",
        kbd: "S",
        run: () => {
          ctx.navigateTo("security");
          ctx.showToast(ctx.txt("Dang quet SHA-256 tren /www/wwwroot... 0 file nghi ngo.", "SHA-256 scan on /www/wwwroot complete: 0 suspicious files."), "ok");
        }
      },
      {
        id: "op-timemachine",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Mo Co may Thoi gian Diff",
        labelEn: "Open Config Time-Machine Diff",
        kbd: "D",
        run: goTurbo("timemachine")
      },
      {
        id: "op-backup-aes",
        catVi: "Sao luu",
        catEn: "Backup",
        labelVi: "Tao Sao luu AES-256",
        labelEn: "Create AES-256 Encrypted Backup",
        kbd: "B",
        run: () => {
          ctx.navigateTo("backups");
          ctx.showToast(ctx.txt("Da khoi tao ban sao luu ma hoa AES-256-GCM.", "AES-256-GCM encrypted backup started."), "ok");
        }
      },
      {
        id: "op-theme",
        catVi: "Giao dien",
        catEn: "Preferences",
        labelVi: "Doi Giao dien Sang/Toi",
        labelEn: "Toggle Light/Dark Theme",
        kbd: "L",
        run: () => {
          ctx.state.theme = ctx.state.theme === "dark" ? "light" : "dark";
          ctx.renderAll();
        }
      },
      {
        id: "op-lang",
        catVi: "Giao dien",
        catEn: "Preferences",
        labelVi: "Doi Ngon ngu VI/EN",
        labelEn: "Switch Language VI/EN",
        kbd: "G",
        run: () => {
          ctx.state.lang = ctx.state.lang === "vi" ? "en" : "vi";
          ctx.renderAll();
        }
      },
      {
        id: "op-deploy",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Mo Git Zero-Downtime & Rollback 1s",
        labelEn: "Open Git Zero-Downtime & 1s Rollback",
        kbd: "",
        run: goTurbo("deploy")
      },
      {
        id: "op-ports",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Mo Smart Port Map",
        labelEn: "Open Smart Port Map",
        kbd: "",
        run: goTurbo("ports")
      },
      {
        id: "op-watchdog",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Mo Watchdog Tu cuu Song",
        labelEn: "Open Self-Healing Watchdog",
        kbd: "",
        run: goTurbo("watchdog")
      },
      {
        id: "op-honeypot",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Mo Bay Honeypot Chu dong",
        labelEn: "Open Active Honeypot Traps",
        kbd: "",
        run: goTurbo("honeypot")
      },
      {
        id: "op-cloudflare",
        catVi: "Tang toc",
        catEn: "Turbo Ops",
        labelVi: "Mo Cloudflare Auto-DNS & Zero-Trust Tunnel",
        labelEn: "Open Cloudflare Auto-DNS & Zero-Trust Tunnel",
        kbd: "",
        run: goTurbo("cloudflare")
      }
    ];

    return [...ops, ...modules];
  }

  function fuzzyMatch(query, text) {
    if (!query) return true;
    const q = query.toLowerCase().trim();
    const t = text.toLowerCase();
    if (t.includes(q)) return true;
    let qi = 0;
    for (let i = 0; i < t.length && qi < q.length; i++) {
      if (t[i] === q[qi]) qi++;
    }
    return qi === q.length;
  }

  function openCommandPalette(ctx) {
    ensureV2Styles();
    const existing = document.getElementById("vbc-cmd-palette-root");
    if (existing) {
      existing.remove();
      return;
    }
    const actions = buildCommandActions(ctx);
    let query = "";
    let activeIdx = 0;

    const root = document.createElement("div");
    root.id = "vbc-cmd-palette-root";
    root.className = "vbc-cmd-backdrop";
    root.innerHTML = `
      <div class="vbc-cmd-box" role="dialog" aria-modal="true" aria-label="Command Palette">
        <div class="vbc-cmd-head">
          <span class="vbc-cmd-kbd">Ctrl+K</span>
          <input type="text" class="vbc-cmd-input" id="vbc-cmd-search" placeholder="${ctx.esc(ctx.txt("Tim nhanh lenh, module, thao tac he thong...", "Search commands, modules, system actions..."))}" />
          <button type="button" class="btn btn-ghost btn-xs" id="vbc-cmd-esc">Esc</button>
        </div>
        <div class="vbc-cmd-list" id="vbc-cmd-list"></div>
        <div class="vbc-cmd-foot">
          <span>${ctx.esc(ctx.txt("Dung Up/Down de chon, Enter de chay", "Use Up/Down to select, Enter to run"))}</span>
          <span id="vbc-cmd-count"></span>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    const inputEl = root.querySelector("#vbc-cmd-search");
    const listEl = root.querySelector("#vbc-cmd-list");
    const countEl = root.querySelector("#vbc-cmd-count");

    function getFiltered() {
      return actions.filter((a) => {
        const hay = `${a.labelVi} ${a.labelEn} ${a.catVi} ${a.catEn} ${a.id}`;
        return fuzzyMatch(query, hay);
      });
    }

    function cleanup() {
      document.removeEventListener("keydown", onKey, true);
      root.remove();
    }

    function execute(item) {
      if (!item) return;
      cleanup();
      item.run();
    }

    function renderList() {
      const items = getFiltered();
      if (activeIdx >= items.length) activeIdx = Math.max(0, items.length - 1);
      countEl.textContent = `${items.length} / ${actions.length}`;
      if (!items.length) {
        listEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px">${ctx.esc(ctx.txt("Khong tim thay lenh phu hop.", "No matching command found."))}</div>`;
        return;
      }
      listEl.innerHTML = items.map((a, idx) => `
        <button type="button" class="vbc-cmd-item ${idx === activeIdx ? "active" : ""}" data-cmd-idx="${idx}">
          <span style="display:flex;align-items:center;gap:8px;min-width:0">
            <span class="badge badge-accent">${ctx.esc(ctx.txt(a.catVi, a.catEn))}</span>
            <span style="font-weight:600;font-size:13px;truncate">${ctx.esc(ctx.txt(a.labelVi, a.labelEn))}</span>
          </span>
          ${a.kbd ? `<span class="vbc-cmd-kbd">${ctx.esc(a.kbd)}</span>` : ""}
        </button>
      `).join("");

      listEl.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.getAttribute("data-cmd-idx"));
          execute(items[i]);
        });
      });
      const activeEl = listEl.querySelector(".vbc-cmd-item.active");
      if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
    }

    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        cleanup();
        return;
      }
      const items = getFiltered();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (items.length) activeIdx = (activeIdx + 1) % items.length;
        renderList();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (items.length) activeIdx = (activeIdx - 1 + items.length) % items.length;
        renderList();
      } else if (e.key === "Enter") {
        e.preventDefault();
        execute(items[activeIdx]);
      }
    }

    root.addEventListener("click", (e) => {
      if (e.target === root) cleanup();
    });
    root.querySelector("#vbc-cmd-esc")?.addEventListener("click", cleanup);
    inputEl.addEventListener("input", () => {
      query = inputEl.value;
      activeIdx = 0;
      renderList();
    });
    document.addEventListener("keydown", onKey, true);
    renderList();
    setTimeout(() => inputEl.focus(), 10);
  }

  // =========================================================================
  // 3. HARDWARE AUTO-TUNE CALCULATOR & DIFF HELPER
  // =========================================================================
  function computeAutoTuneRows(ramGb, profile, ctx) {
    const ram = Number(ramGb) || 4;
    const poolRatio = profile === "wp" ? 0.45 : profile === "api" ? 0.30 : 0.40;
    const innodbMb = Math.max(256, Math.round(ram * 1024 * poolRatio));
    const innodbStr = innodbMb >= 1024 ? `${(innodbMb / 1024).toFixed(1)}G` : `${innodbMb}M`;
    const phpChildren = profile === "api" ? Math.max(8, ram * 6) : Math.max(10, ram * 10);
    const workerConn = profile === "api" ? Math.min(16384, ram * 2048) : Math.min(8192, ram * 1024);
    const zramStr = ram <= 2 ? `${ram}G (lz4)` : `${Math.min(8, Math.round(ram / 2))}G (zstd)`;
    return [
      { key: "innodb_buffer_pool_size", before: "128M", after: innodbStr, desc: ctx.txt("Bo nho dem MariaDB InnoDB", "MariaDB InnoDB buffer pool") },
      { key: "pm.max_children", before: "5", after: String(phpChildren), desc: ctx.txt("Tien trinh PHP-FPM dong thoi", "Concurrent PHP-FPM workers") },
      { key: "worker_connections", before: "768", after: String(workerConn), desc: ctx.txt("Ket noi dong thoi moi Nginx worker", "Max connections per Nginx worker") },
      { key: "ZRAM / Swap", before: "0M (Disabled)", after: zramStr, desc: ctx.txt("Nen RAM chong tran OOM", "Compressed RAM swap guard") }
    ];
  }

  function renderDiffHtml(prevLines, currLines, esc) {
    const prevSet = new Set(prevLines);
    const currSet = new Set(currLines);
    const out = [];
    let ln = 1;
    prevLines.forEach((line) => {
      if (!currSet.has(line)) {
        out.push(`<div class="diff-line diff-del"><span class="diff-ln">${ln++}</span><span>- ${esc(line)}</span></div>`);
      }
    });
    currLines.forEach((line) => {
      if (prevSet.has(line)) {
        out.push(`<div class="diff-line diff-ctx"><span class="diff-ln">${ln++}</span><span>  ${esc(line)}</span></div>`);
      } else {
        out.push(`<div class="diff-line diff-add"><span class="diff-ln">${ln++}</span><span>+ ${esc(line)}</span></div>`);
      }
    });
    return `<div class="diff-viewer">${out.join("")}</div>`;
  }

  // =========================================================================
  // 4. TURBO OPS HUB (7 FRAMED SUB-TABS)
  // =========================================================================
  function renderDeployTab(ctx, v2) {
    const d = v2.deploy;
    const steps = [
      { id: 1, name: "Git Pull", detail: d.branch },
      { id: 2, name: "Build", detail: d.framework },
      { id: 3, name: "Healthcheck 200 OK", detail: "/healthz" },
      { id: 4, name: "Atomic Symlink", detail: "ln -sfn" },
      { id: 5, name: "Clean Old", detail: "keep 3" }
    ];
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Trien khai Git Zero-Downtime & Rollback 1 giay", "Git Zero-Downtime Deploy & 1s Rollback"))}</span>
          <span class="badge badge-purple">${ctx.esc(d.framework)}</span>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-3">
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Git Repository URL", "Git Repository URL"))}</label>
              <input type="text" class="form-control" id="v2-deploy-repo" value="${ctx.esc(d.repoUrl)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Nhanh (Branch)", "Branch"))}</label>
              <input type="text" class="form-control" id="v2-deploy-branch" value="${ctx.esc(d.branch)}" />
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Framework Tu nhan dien", "Auto-Detected Framework"))}</label>
              <select class="form-control" id="v2-deploy-fw">
                <option value="Node.js / Next.js" ${d.framework === "Node.js / Next.js" ? "selected" : ""}>Node.js / Next.js</option>
                <option value="PHP / Laravel" ${d.framework === "PHP / Laravel" ? "selected" : ""}>PHP / Laravel</option>
                <option value="Go" ${d.framework === "Go" ? "selected" : ""}>Go</option>
              </select>
            </div>
          </div>

          <div class="vbc-pipe-steps">
            ${steps.map((st) => {
              const cls = d.pipelineStep >= st.id ? "done" : (d.running && d.pipelineStep + 1 === st.id ? "active" : "");
              return `
                <div class="vbc-pipe-step ${cls}">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <strong>${st.id}. ${ctx.esc(st.name)}</strong>
                    <span class="badge ${cls === "done" ? "badge-ok" : cls === "active" ? "badge-accent" : "badge-neutral"}">${cls === "done" ? "OK" : cls === "active" ? "..." : "WAIT"}</span>
                  </div>
                  <span style="color:var(--text-muted);font-size:11px">${ctx.esc(st.detail)}</span>
                </div>
              `;
            }).join("")}
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-sm" id="v2-btn-deploy-run">${ctx.esc(ctx.txt("Chay Deploy Zero-Downtime", "Run Zero-Downtime Deploy"))}</button>
            <button type="button" class="btn btn-outline btn-sm" id="v2-btn-deploy-log">${ctx.esc(ctx.txt("Xem Build Log", "View Build Log"))}</button>
          </div>
        </div>
      </div>

      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Lich su Ban phat hanh (Release History)", "Release History"))}</span>
          <span class="badge badge-neutral">${d.releases.length} releases</span>
        </div>
        <div class="vbc-box-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tag</th>
                  <th>Commit</th>
                  <th>${ctx.esc(ctx.txt("Thoi gian", "Time"))}</th>
                  <th>${ctx.esc(ctx.txt("Ghi chu", "Note"))}</th>
                  <th>${ctx.esc(ctx.txt("Thao tac", "Action"))}</th>
                </tr>
              </thead>
              <tbody>
                ${d.releases.map((r) => `
                  <tr>
                    <td>
                      <strong>${ctx.esc(r.tag)}</strong>
                      ${r.active ? `<span class="badge badge-ok" style="margin-left:6px">${ctx.esc(ctx.txt("DANG CHAY", "RUNNING"))}</span>` : ""}
                    </td>
                    <td><code>${ctx.esc(r.commit)}</code></td>
                    <td>${ctx.esc(r.time)} (${ctx.esc(r.duration)})</td>
                    <td>${ctx.esc(r.note)}</td>
                    <td>
                      ${r.active
                        ? `<span class="badge badge-neutral">${ctx.esc(ctx.txt("Hien tai", "Current"))}</span>`
                        : `<button type="button" class="btn btn-warn btn-xs" data-v2-rollback="${ctx.esc(r.tag)}">${ctx.esc(ctx.txt("Lui ban 1 giay (Rollback)", "1s Rollback"))}</button>`}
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

  function renderPortsTab(ctx, v2) {
    const p = v2.ports;
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Ban do Cong Thong minh (Smart Port Map)", "Smart Port Map"))}</span>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="badge badge-accent">${ctx.esc(ctx.txt("Cong trong tiep theo:", "Next free port:"))} ${p.nextFreePort}</span>
            <button type="button" class="btn btn-primary btn-xs" id="v2-btn-alloc-port">${ctx.esc(ctx.txt("Cap Cong Trong Tu Dong", "Auto-Allocate Free Port"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Port</th>
                  <th>Protocol</th>
                  <th>Bind</th>
                  <th>Process / PID</th>
                  <th>${ctx.esc(ctx.txt("Du an", "Project"))}</th>
                  <th>${ctx.esc(ctx.txt("Bao mat Bind", "Bind Security"))}</th>
                </tr>
              </thead>
              <tbody>
                ${p.items.map((item, idx) => `
                  <tr>
                    <td><strong>:${item.port}</strong></td>
                    <td>${ctx.esc(item.proto)}</td>
                    <td><span class="badge ${item.bind === "127.0.0.1" ? "badge-ok" : "badge-warn"}">${ctx.esc(item.bind)}</span></td>
                    <td><code>${ctx.esc(item.process)}</code></td>
                    <td>${ctx.esc(item.project)}</td>
                    <td>
                      ${item.bind === "127.0.0.1"
                        ? `<span class="badge badge-ok">${ctx.esc(ctx.txt("Da khoa Localhost", "Locked Localhost"))}</span>`
                        : `<button type="button" class="btn btn-outline btn-xs" data-v2-lock-port="${idx}">${ctx.esc(ctx.txt("Khoa ve 127.0.0.1", "Lock to 127.0.0.1"))}</button>`}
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

  function renderAutoTuneTab(ctx, v2) {
    const at = v2.autotune;
    const rows = computeAutoTuneRows(at.ramGb, at.profile, ctx);
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Toi uu Phan cung 1-Click (Hardware Auto-Tune)", "1-Click Hardware Auto-Tune"))}</span>
          ${at.appliedAt ? `<span class="badge badge-ok">${ctx.esc(ctx.txt("Da ap dung:", "Applied:"))} ${ctx.esc(at.appliedAt)}</span>` : `<span class="badge badge-neutral">Preview</span>`}
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-2">
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Dung luong RAM VPS", "VPS RAM Size"))}</label>
              <select class="form-control" id="v2-tune-ram">
                ${["1", "2", "4", "8", "16", "32"].map((g) => `<option value="${g}" ${at.ramGb === g ? "selected" : ""}>${g} GB RAM</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Ho so Tai (Workload Profile)", "Workload Profile"))}</label>
              <select class="form-control" id="v2-tune-profile">
                <option value="mixed" ${at.profile === "mixed" ? "selected" : ""}>${ctx.esc(ctx.txt("Web + DB Tong hop", "Web + DB Balanced"))}</option>
                <option value="api" ${at.profile === "api" ? "selected" : ""}>${ctx.esc(ctx.txt("API Cao tai", "High-Throughput API"))}</option>
                <option value="wp" ${at.profile === "wp" ? "selected" : ""}>WordPress</option>
              </select>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>${ctx.esc(ctx.txt("Tham so", "Parameter"))}</th>
                  <th>${ctx.esc(ctx.txt("Mo ta", "Description"))}</th>
                  <th>${ctx.esc(ctx.txt("Truoc (Before)", "Before"))}</th>
                  <th>${ctx.esc(ctx.txt("Sau (After)", "After"))}</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map((r) => `
                  <tr>
                    <td><code>${ctx.esc(r.key)}</code></td>
                    <td>${ctx.esc(r.desc)}</td>
                    <td><span class="badge badge-neutral">${ctx.esc(r.before)}</span></td>
                    <td><span class="badge badge-ok">${ctx.esc(r.after)}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <span style="font-size:12px;color:var(--text-muted)">${ctx.esc(ctx.txt("Tu dong tao ban chup trong Co may Thoi gian truoc khi ghi de.", "Automatically creates a Config Time-Machine snapshot before applying."))}</span>
            <button type="button" class="btn btn-primary btn-sm" id="v2-btn-apply-tune">${ctx.esc(ctx.txt("Ap dung Toi uu 1-Click", "Apply 1-Click Auto-Tune"))}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderWatchdogTab(ctx, v2) {
    const w = v2.watchdog;
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Watchdog Tu cuu Song (Chu ky 15s)", "Self-Healing Watchdog (15s Daemon)"))}</span>
          <div style="display:flex;align-items:center;gap:10px">
            <label class="switch" title="Watchdog Daemon">
              <input type="checkbox" id="v2-wd-toggle" ${w.enabled ? "checked" : ""} />
              <span class="slider"></span>
            </label>
            <button type="button" class="btn btn-warn btn-xs" id="v2-btn-wd-sim">${ctx.esc(ctx.txt("Mo phong Su co & Xem Tu cuu Song", "Simulate Incident & Live Self-Heal"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          ${w.simRunning ? `
            <div style="padding:10px 12px;border-radius:8px;border:1px solid var(--warn);background:var(--warn-soft);font-size:12.5px">
              <strong>${ctx.esc(ctx.txt("Dang mo phong su co song...", "Live incident simulation running..."))}</strong>
              <span>(${ctx.esc(ctx.txt("Buoc", "Step"))} ${w.simStep}/3: ${w.simStep === 1 ? "Injecting 502 Bad Gateway..." : w.simStep === 2 ? "Watchdog detected dead worker -> restarting..." : "200 OK Restored + Telegram/Zalo sent!"})</span>
            </div>
          ` : ""}
          <div class="vbc-grid-2">
            ${w.rules.map((r, i) => `
              <div class="vbc-panel-box" style="margin-bottom:0">
                <div class="vbc-box-header">
                  <span>${ctx.esc(ctx.txt(r.nameVi, r.nameEn))}</span>
                  <label class="switch">
                    <input type="checkbox" data-v2-wd-rule="${i}" ${r.enabled ? "checked" : ""} />
                    <span class="slider"></span>
                  </label>
                </div>
                <div class="vbc-box-body">
                  <code style="font-size:11.5px;word-break:break-all">${ctx.esc(r.action)}</code>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Nhat ky Canh bao Telegram / Zalo", "Telegram / Zalo Alert Log"))}</span>
          <span class="badge badge-neutral">${w.alerts.length}</span>
        </div>
        <div class="vbc-box-body">
          ${w.alerts.map((a) => `
            <div class="vbc-kv-row">
              <span><span class="badge badge-accent">${ctx.esc(a.channel)}</span> <code>${ctx.esc(a.time)}</code></span>
              <span style="flex:1;margin-left:10px">${ctx.esc(a.msg)}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderTimeMachineTab(ctx, v2) {
    const tm = v2.timemachine;
    const files = Object.keys(tm.snapshotsByFile);
    const snaps = tm.snapshotsByFile[tm.selectedFile] || [];
    const activeSnap = snaps.find((s) => s.id === tm.selectedSnapshotId) || snaps[0];
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Co may Thoi gian Cau hinh (Git-Style Diff)", "Config Time-Machine (Git-Style Diff)"))}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-xs" id="v2-btn-tm-snap">${ctx.esc(ctx.txt("Tao Ban Chup Moi", "Create New Snapshot"))}</button>
            <button type="button" class="btn btn-primary btn-xs" id="v2-btn-tm-restore">${ctx.esc(ctx.txt("Khoi phuc Ban Nay 1-Click", "Restore This Snapshot 1-Click"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-2">
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Chon Tep Cau hinh", "Select Config File"))}</label>
              <select class="form-control" id="v2-tm-file">
                ${files.map((f) => `<option value="${ctx.esc(f)}" ${tm.selectedFile === f ? "selected" : ""}>${ctx.esc(f)}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">${ctx.esc(ctx.txt("Dong thoi gian Ban chup", "Snapshot Timeline"))}</label>
              <select class="form-control" id="v2-tm-snap">
                ${snaps.map((s) => `<option value="${ctx.esc(s.id)}" ${activeSnap && activeSnap.id === s.id ? "selected" : ""}>${ctx.esc(s.time)} - ${ctx.esc(s.summary)}</option>`).join("")}
              </select>
            </div>
          </div>

          ${activeSnap ? `
            <div style="font-size:12px;color:var(--text-muted)">
              ${ctx.esc(ctx.txt("Tac gia:", "Author:"))} <strong>${ctx.esc(activeSnap.author)}</strong> | ${ctx.esc(activeSnap.summary)}
            </div>
            ${renderDiffHtml(activeSnap.prev, activeSnap.curr, ctx.esc)}
          ` : ""}
        </div>
      </div>
    `;
  }

  function renderHoneypotTab(ctx, v2) {
    const hp = v2.honeypot;
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Bay Honeypot Chu dong (Decoy Traps)", "Active Honeypot Decoy Traps"))}</span>
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:12px">${ctx.esc(ctx.txt("Chan Kernel Tuc thi", "Instant Kernel Ban"))}</span>
            <label class="switch">
              <input type="checkbox" id="v2-hp-ban-toggle" ${hp.instantKernelBan ? "checked" : ""} />
              <span class="slider"></span>
            </label>
            <button type="button" class="btn btn-danger btn-xs" id="v2-btn-hp-sim">${ctx.esc(ctx.txt("Mo phong Scanner Sap Bay", "Simulate Scanner Trap Hit"))}</button>
          </div>
        </div>
        <div class="vbc-box-body">
          <div class="form-group">
            <label class="form-label">${ctx.esc(ctx.txt("Danh sach URI Bay (moi dong 1 URI)", "Trap URIs (one per line)"))}</label>
            <textarea class="form-control" id="v2-hp-uris" rows="3">${ctx.esc(hp.traps.join("\n"))}</textarea>
          </div>
          <div style="display:flex;justify-content:flex-end">
            <button type="button" class="btn btn-outline btn-xs" id="v2-btn-hp-save">${ctx.esc(ctx.txt("Luu Danh sach Bay", "Save Trap URIs"))}</button>
          </div>
        </div>
      </div>

      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("IP Scanner da Bat duoc", "Captured Scanner IPs"))}</span>
          <span class="badge badge-danger">${hp.captured.length}</span>
        </div>
        <div class="vbc-box-body">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>IP</th>
                  <th>URI</th>
                  <th>Hits</th>
                  <th>${ctx.esc(ctx.txt("Thoi gian", "Time"))}</th>
                  <th>${ctx.esc(ctx.txt("Trang thai", "Status"))}</th>
                  <th>${ctx.esc(ctx.txt("Thao tac", "Action"))}</th>
                </tr>
              </thead>
              <tbody>
                ${hp.captured.map((c, idx) => `
                  <tr>
                    <td><code>${ctx.esc(c.ip)}</code></td>
                    <td><code>${ctx.esc(c.uri)}</code></td>
                    <td>${c.hits}</td>
                    <td>${ctx.esc(c.time)}</td>
                    <td><span class="badge badge-danger">${ctx.esc(c.status)}</span></td>
                    <td><button type="button" class="btn btn-outline btn-xs" data-v2-unban="${idx}">Unban</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderCloudflareTab(ctx, v2) {
    const cf = v2.cloudflare;
    return `
      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("Cloudflare Auto-DNS & Origin SSL 15 nam", "Cloudflare Auto-DNS & 15yr Origin SSL"))}</span>
          <span class="badge badge-ok">Zone Connected</span>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-2">
            <div class="form-group">
              <label class="form-label">Cloudflare API Token</label>
              <input type="password" class="form-control" id="v2-cf-token" value="${ctx.esc(cf.apiToken)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Zone ID</label>
              <input type="text" class="form-control" id="v2-cf-zone" value="${ctx.esc(cf.zoneId)}" />
            </div>
          </div>
          <div class="vbc-kv-row">
            <span>${ctx.esc(ctx.txt("Auto-DNS + Dam may Cam (Orange Cloud) + Origin SSL 15 nam", "Auto-DNS + Orange Cloud Proxy + 15yr Origin SSL"))}</span>
            <label class="switch">
              <input type="checkbox" id="v2-cf-orange" ${cf.autoDnsOrangeCloud ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="vbc-panel-box">
        <div class="vbc-box-header">
          <span>${ctx.esc(ctx.txt("cloudflared Zero-Trust Tunnel (An 100% IP Goc)", "cloudflared Zero-Trust Tunnel (100% Hidden Origin IP)"))}</span>
          <span class="badge badge-purple">${cf.tunnels.length} routes</span>
        </div>
        <div class="vbc-box-body">
          <div class="vbc-grid-3">
            <input type="text" class="form-control" id="v2-cf-host" placeholder="sub.example.vn" />
            <input type="text" class="form-control" id="v2-cf-svc" placeholder="http://127.0.0.1:3090" />
            <button type="button" class="btn btn-primary btn-sm" id="v2-btn-cf-add">${ctx.esc(ctx.txt("Them Tunnel Route", "Add Tunnel Route"))}</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Public Hostname</th>
                  <th>Local Origin Service</th>
                  <th>Status</th>
                  <th>${ctx.esc(ctx.txt("Thao tac", "Action"))}</th>
                </tr>
              </thead>
              <tbody>
                ${cf.tunnels.map((t, idx) => `
                  <tr>
                    <td><strong>${ctx.esc(t.hostname)}</strong></td>
                    <td><code>${ctx.esc(t.service)}</code></td>
                    <td><span class="badge badge-ok">${ctx.esc(t.status)}</span></td>
                    <td><button type="button" class="btn btn-danger btn-xs" data-v2-cf-del="${idx}">${ctx.esc(ctx.txt("Xoa", "Delete"))}</button></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function viewTurboOps(ctx) {
    ensureV2Styles();
    const v2 = ensureV2State(ctx);
    const tabs = [
      ["deploy", ctx.txt("Git Zero-Downtime", "Git Zero-Downtime")],
      ["ports", ctx.txt("Smart Port Map", "Smart Port Map")],
      ["autotune", ctx.txt("Toi uu 1-Click", "1-Click Auto-Tune")],
      ["watchdog", ctx.txt("Watchdog Tu cuu", "Self-Healing Watchdog")],
      ["timemachine", ctx.txt("Co may Thoi gian", "Config Time-Machine")],
      ["honeypot", ctx.txt("Bay Honeypot", "Honeypot Traps")],
      ["cloudflare", ctx.txt("Cloudflare Tunnel", "Cloudflare Tunnel")]
    ];

    let body = "";
    switch (v2.turboTab) {
      case "ports": body = renderPortsTab(ctx, v2); break;
      case "autotune": body = renderAutoTuneTab(ctx, v2); break;
      case "watchdog": body = renderWatchdogTab(ctx, v2); break;
      case "timemachine": body = renderTimeMachineTab(ctx, v2); break;
      case "honeypot": body = renderHoneypotTab(ctx, v2); break;
      case "cloudflare": body = renderCloudflareTab(ctx, v2); break;
      case "deploy":
      default: body = renderDeployTab(ctx, v2); break;
    }

    return `
      <div class="vbc-subtabs" role="tablist">
        ${tabs.map(([id, label]) => `
          <button type="button" class="vbc-subtab ${v2.turboTab === id ? "active" : ""}" data-v2-turbo-tab="${id}">${ctx.esc(label)}</button>
        `).join("")}
      </div>
      <div id="v2-turbo-content">${body}</div>
    `;
  }

  function bindTurboOps(ctx) {
    const v2 = ensureV2State(ctx);

    document.querySelectorAll("[data-v2-turbo-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        v2.turboTab = btn.getAttribute("data-v2-turbo-tab") || "deploy";
        ctx.renderMain();
      });
    });

    // Deploy tab
    document.getElementById("v2-btn-deploy-run")?.addEventListener("click", () => {
      v2.deploy.repoUrl = document.getElementById("v2-deploy-repo")?.value.trim() || v2.deploy.repoUrl;
      v2.deploy.branch = document.getElementById("v2-deploy-branch")?.value.trim() || "main";
      v2.deploy.framework = document.getElementById("v2-deploy-fw")?.value || v2.deploy.framework;
      v2.deploy.running = true;
      v2.deploy.pipelineStep = 1;
      ctx.renderMain();
      const timer = setInterval(() => {
        if (v2.deploy.pipelineStep < 5) {
          v2.deploy.pipelineStep += 1;
          ctx.renderMain();
        } else {
          clearInterval(timer);
          v2.deploy.running = false;
          const nextNum = v2.deploy.releases.length + 2;
          const newTag = `v2.4.${nextNum}`;
          v2.deploy.releases.forEach((r) => { r.active = false; });
          v2.deploy.releases.unshift({
            tag: newTag,
            commit: Math.random().toString(16).slice(2, 9),
            time: new Date().toISOString().slice(0, 16).replace("T", " "),
            duration: "13s",
            active: true,
            note: `Zero-downtime deploy (${v2.deploy.framework})`
          });
          ctx.showToast(ctx.txt(`Trien khai thanh cong ${newTag} (0ms downtime)!`, `Deployed ${newTag} successfully (0ms downtime)!`), "ok");
          ctx.appendAuditEvent?.("TURBO_DEPLOY", "websites", `${newTag} on ${v2.deploy.branch}`);
          ctx.renderMain();
        }
      }, 320);
    });

    document.getElementById("v2-btn-deploy-log")?.addEventListener("click", () => {
      ctx.openModal({
        title: ctx.txt("Nhat ky Build (Build Log)", "Build Log"),
        bodyHtml: `<pre style="margin:0;padding:12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;font-size:12px;overflow:auto">${ctx.esc(v2.deploy.buildLog.join("\n"))}</pre>`,
        footerHtml: `<button type="button" class="btn btn-primary btn-sm" id="v2-log-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>`
      });
      setTimeout(() => document.getElementById("v2-log-close")?.addEventListener("click", () => ctx.closeModal()), 0);
    });

    document.querySelectorAll("[data-v2-rollback]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tag = btn.getAttribute("data-v2-rollback");
        v2.deploy.releases.forEach((r) => { r.active = (r.tag === tag); });
        ctx.showToast(ctx.txt(`Da lui ve ban ${tag} trong 0.8 giay!`, `Rolled back to ${tag} in 0.8s!`), "ok");
        ctx.appendAuditEvent?.("TURBO_ROLLBACK", "websites", `Rolled back symlink to ${tag}`);
        ctx.renderMain();
      });
    });

    // Ports tab
    document.getElementById("v2-btn-alloc-port")?.addEventListener("click", () => {
      const port = v2.ports.nextFreePort;
      v2.ports.items.push({
        port,
        proto: "TCP",
        bind: "127.0.0.1",
        process: `app-svc (PID ${3200 + v2.ports.items.length})`,
        project: `service-${port}.example.vn`,
        locked: true,
        system: false
      });
      v2.ports.nextFreePort += 1;
      ctx.showToast(ctx.txt(`Da cap cong trong :${port} (bind 127.0.0.1).`, `Allocated free port :${port} (bound 127.0.0.1).`), "ok");
      ctx.renderMain();
    });

    document.querySelectorAll("[data-v2-lock-port]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-v2-lock-port"));
        if (v2.ports.items[idx]) {
          v2.ports.items[idx].bind = "127.0.0.1";
          v2.ports.items[idx].locked = true;
          ctx.showToast(ctx.txt(`Da khoa cong :${v2.ports.items[idx].port} ve 127.0.0.1.`, `Locked port :${v2.ports.items[idx].port} to 127.0.0.1.`), "ok");
          ctx.renderMain();
        }
      });
    });

    // Auto-Tune tab
    document.getElementById("v2-tune-ram")?.addEventListener("change", (e) => {
      v2.autotune.ramGb = e.target.value;
      ctx.renderMain();
    });
    document.getElementById("v2-tune-profile")?.addEventListener("change", (e) => {
      v2.autotune.profile = e.target.value;
      ctx.renderMain();
    });
    document.getElementById("v2-btn-apply-tune")?.addEventListener("click", () => {
      const rows = computeAutoTuneRows(v2.autotune.ramGb, v2.autotune.profile, ctx);
      const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
      v2.autotune.appliedAt = nowStr;
      v2.timemachine.snapshotsByFile["my.cnf"].unshift({
        id: "snap-tune-" + Date.now(),
        time: nowStr,
        author: "1-Click Auto-Tune",
        summary: `Auto-Tune ${v2.autotune.ramGb}GB RAM (${v2.autotune.profile})`,
        prev: rows.map((r) => `${r.key} = ${r.before}`),
        curr: rows.map((r) => `${r.key} = ${r.after}`)
      });
      ctx.showToast(ctx.txt("Da ap dung Toi uu 1-Click & luu ban chup vao Co may Thoi gian!", "1-Click Auto-Tune applied & snapshot saved to Time-Machine!"), "ok");
      ctx.appendAuditEvent?.("HARDWARE_AUTOTUNE", "system", `${v2.autotune.ramGb}GB / ${v2.autotune.profile}`);
      ctx.renderMain();
    });

    // Watchdog tab
    document.getElementById("v2-wd-toggle")?.addEventListener("change", (e) => {
      v2.watchdog.enabled = e.target.checked;
      ctx.showToast(v2.watchdog.enabled ? ctx.txt("Watchdog 15s da BAT.", "15s Watchdog enabled.") : ctx.txt("Watchdog 15s da TAT.", "15s Watchdog paused."), "ok");
    });
    document.querySelectorAll("[data-v2-wd-rule]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = Number(cb.getAttribute("data-v2-wd-rule"));
        if (v2.watchdog.rules[idx]) v2.watchdog.rules[idx].enabled = cb.checked;
      });
    });
    document.getElementById("v2-btn-wd-sim")?.addEventListener("click", () => {
      if (v2.watchdog.simRunning) return;
      v2.watchdog.simRunning = true;
      v2.watchdog.simStep = 1;
      ctx.renderMain();
      setTimeout(() => {
        v2.watchdog.simStep = 2;
        ctx.renderMain();
      }, 650);
      setTimeout(() => {
        v2.watchdog.simStep = 3;
        v2.watchdog.alerts.unshift({
          time: new Date().toTimeString().slice(0, 8),
          channel: "Telegram + Zalo",
          msg: "[SIM-HEAL] Recovered nginx 502 on app.example.vn in 1.1s"
        });
        ctx.renderMain();
      }, 1350);
      setTimeout(() => {
        v2.watchdog.simRunning = false;
        v2.watchdog.simStep = 0;
        ctx.showToast(ctx.txt("Mo phong Watchdog Tu cuu hoan tat!", "Watchdog Self-Heal simulation complete!"), "ok");
        ctx.renderMain();
      }, 2200);
    });

    // Time-Machine tab
    document.getElementById("v2-tm-file")?.addEventListener("change", (e) => {
      v2.timemachine.selectedFile = e.target.value;
      const snaps = v2.timemachine.snapshotsByFile[e.target.value] || [];
      v2.timemachine.selectedSnapshotId = snaps[0]?.id || "";
      ctx.renderMain();
    });
    document.getElementById("v2-tm-snap")?.addEventListener("change", (e) => {
      v2.timemachine.selectedSnapshotId = e.target.value;
      ctx.renderMain();
    });
    document.getElementById("v2-btn-tm-snap")?.addEventListener("click", () => {
      const f = v2.timemachine.selectedFile;
      const list = v2.timemachine.snapshotsByFile[f] || [];
      const base = list[0]?.curr || ["# manual snapshot"];
      const snap = {
        id: "snap-" + Date.now(),
        time: new Date().toISOString().slice(0, 16).replace("T", " "),
        author: "vbc-admin",
        summary: `Manual checkpoint (${f})`,
        prev: base,
        curr: [...base, `# checkpoint ${new Date().toTimeString().slice(0, 8)}`]
      };
      list.unshift(snap);
      v2.timemachine.selectedSnapshotId = snap.id;
      ctx.showToast(ctx.txt(`Da tao ban chup moi cho ${f}.`, `Created new snapshot for ${f}.`), "ok");
      ctx.renderMain();
    });
    document.getElementById("v2-btn-tm-restore")?.addEventListener("click", () => {
      ctx.showToast(ctx.txt(`Da khoi phuc cau hinh ${v2.timemachine.selectedFile} va reload dich vu.`, `Restored ${v2.timemachine.selectedFile} & reloaded service.`), "ok");
      ctx.appendAuditEvent?.("TIMEMACHINE_RESTORE", "config", v2.timemachine.selectedFile);
    });

    // Honeypot tab
    document.getElementById("v2-hp-ban-toggle")?.addEventListener("change", (e) => {
      v2.honeypot.instantKernelBan = e.target.checked;
    });
    document.getElementById("v2-btn-hp-save")?.addEventListener("click", () => {
      const raw = document.getElementById("v2-hp-uris")?.value || "";
      v2.honeypot.traps = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      ctx.showToast(ctx.txt("Da cap nhat danh sach URI bay Honeypot.", "Updated Honeypot trap URIs."), "ok");
    });
    document.getElementById("v2-btn-hp-sim")?.addEventListener("click", () => {
      const ips = ["203.0.113.45", "192.0.2.99", "198.51.100.10"];
      const ip = ips[v2.honeypot.captured.length % ips.length];
      const uri = v2.honeypot.traps[0] || "/.env.backup";
      v2.honeypot.captured.unshift({
        ip,
        uri,
        hits: 1,
        time: new Date().toTimeString().slice(0, 8),
        status: v2.honeypot.instantKernelBan ? "BANNED (nftables)" : "LOGGED"
      });
      ctx.showToast(ctx.txt(`Scanner ${ip} da sap bay ${uri}!`, `Scanner ${ip} hit trap ${uri}!`), "warn");
      ctx.renderMain();
    });
    document.querySelectorAll("[data-v2-unban]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-v2-unban"));
        const removed = v2.honeypot.captured.splice(idx, 1);
        if (removed[0]) ctx.showToast(`Unbanned ${removed[0].ip}`, "ok");
        ctx.renderMain();
      });
    });

    // Cloudflare tab
    document.getElementById("v2-cf-orange")?.addEventListener("change", (e) => {
      v2.cloudflare.autoDnsOrangeCloud = e.target.checked;
    });
    document.getElementById("v2-btn-cf-add")?.addEventListener("click", () => {
      const host = document.getElementById("v2-cf-host")?.value.trim();
      const svc = document.getElementById("v2-cf-svc")?.value.trim() || "http://127.0.0.1:3090";
      if (!host) {
        ctx.showToast(ctx.txt("Nhap hostname (vd: sub.example.vn).", "Enter hostname (e.g. sub.example.vn)."), "warn");
        return;
      }
      v2.cloudflare.tunnels.push({ id: "tun-" + Date.now(), hostname: host, service: svc, status: "CONNECTED" });
      ctx.showToast(ctx.txt(`Da them tunnel ${host} -> ${svc}.`, `Added tunnel ${host} -> ${svc}.`), "ok");
      ctx.renderMain();
    });
    document.querySelectorAll("[data-v2-cf-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-v2-cf-del"));
        v2.cloudflare.tunnels.splice(idx, 1);
        ctx.renderMain();
      });
    });
  }

  // =========================================================================
  // 5. QUICK INTERACTIVE MODALS FOR WEBSITE TABLE ROWS
  // =========================================================================
  function openZeroDowntimeModal(ctx, siteId) {
    ensureV2Styles();
    const v2 = ensureV2State(ctx);
    const site = (ctx.state.websites || []).find((s) => s.id === siteId);
    const domain = site ? site.domain : "example.vn";
    ctx.openModalXl({
      title: `${ctx.txt("Trien khai Zero-Downtime", "Zero-Downtime Deploy")}: ${domain}`,
      bodyHtml: renderDeployTab(ctx, v2),
      footerHtml: `<button type="button" class="btn btn-outline btn-sm" id="v2-zd-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>`
    });
    setTimeout(() => {
      bindTurboOps(ctx);
      document.getElementById("v2-zd-close")?.addEventListener("click", () => ctx.closeModal());
    }, 0);
  }

  function openTimeMachineModal(ctx, targetFile) {
    ensureV2Styles();
    const v2 = ensureV2State(ctx);
    if (targetFile && v2.timemachine.snapshotsByFile[targetFile]) {
      v2.timemachine.selectedFile = targetFile;
      v2.timemachine.selectedSnapshotId = v2.timemachine.snapshotsByFile[targetFile][0]?.id || "";
    }
    ctx.openModalXl({
      title: `${ctx.txt("Co may Thoi gian Cau hinh", "Config Time-Machine")}: ${v2.timemachine.selectedFile}`,
      bodyHtml: renderTimeMachineTab(ctx, v2),
      footerHtml: `<button type="button" class="btn btn-outline btn-sm" id="v2-tm-close">${ctx.esc(ctx.txt("Dong", "Close"))}</button>`
    });
    setTimeout(() => {
      bindTurboOps(ctx);
      document.getElementById("v2-tm-close")?.addEventListener("click", () => ctx.closeModal());
    }, 0);
  }

  // =========================================================================
  // 6. EXPORT PUBLIC API ON window.VBCPanelV2
  // =========================================================================
  window.VBCPanelV2 = {
    openCommandPalette,
    togglePanicMode,
    openPanicModal,
    syncPanicChrome,
    viewTurboOps,
    bindTurboOps,
    openZeroDowntimeModal,
    openTimeMachineModal
  };
})();
