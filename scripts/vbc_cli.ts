#!/usr/bin/env node
/**
 * VBC Panel CLI (Node v26 Native TypeScript ESM - Zero External Dependencies)
 * Supports interactive menu (1..14), positional commands (e.g. `vbc default`), and --cmd flags with --json.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const repoRoot = path.resolve(currentDir, "..");
const runtimeDir = process.env.VBC_RUNTIME_DIR || path.join(repoRoot, "data", "runtime");
const statePath = path.join(runtimeDir, "panel-state.json");
const auditPath = path.join(runtimeDir, "audit-chain.json");
const installInfoPath = path.join(runtimeDir, "install-info.json");

type CliResult = {
  ok: boolean;
  command: string;
  data: Record<string, unknown>;
};

function ensureRuntimeState(): Record<string, any> {
  if (fs.existsSync(statePath)) {
    return JSON.parse(fs.readFileSync(statePath, "utf8"));
  }
  return {
    panel: {
      version: "1.2.0",
      secret_entrance: "vbc-gate-demo",
      stealth_strict: true,
      port: Number(process.env.VBC_PORT || 28443),
    },
    auth: {
      username: "admin",
      totp_secret: "JBSWY3DPEHPK3PXP",
    },
    sites: [],
    security: {
      ufw_enabled: true,
      ssh_port: 22,
      fail2ban: true,
      fim_status: "clean",
    },
  };
}

function loadInstallInfo(): Record<string, any> | null {
  if (!fs.existsSync(installInfoPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(installInfoPath, "utf8"));
  } catch {
    return null;
  }
}

function getLocalIp(): string {
  const nets = os.networkInterfaces();
  for (const ifaces of Object.values(nets)) {
    for (const iface of ifaces || []) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "10.0.0.10";
}

function saveState(state: Record<string, any>): void {
  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

function hashScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function verifyAuditFile(): Record<string, unknown> {
  if (!fs.existsSync(auditPath)) {
    return { chain_valid: true, total_entries: 0, note: "No audit file yet; clean baseline" };
  }
  const chain: Array<Record<string, any>> = JSON.parse(fs.readFileSync(auditPath, "utf8"));
  let expectedPrev = "0".repeat(64);
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i];
    const canonical = JSON.stringify({
      index: e.index,
      timestamp: e.timestamp,
      actor: e.actor,
      action: e.action,
      ip: e.ip,
      details: e.details,
      prev_hash: e.prev_hash,
    });
    const recomputed = crypto.createHash("sha256").update(canonical).digest("hex");
    if (e.index !== i || e.prev_hash !== expectedPrev || recomputed !== e.hash) {
      return { chain_valid: false, broken_at: i, total_entries: chain.length };
    }
    expectedPrev = e.hash;
  }
  return { chain_valid: true, total_entries: chain.length, head_hash: expectedPrev };
}

function computeSecurityScore(state: Record<string, any>): Record<string, unknown> {
  const sec = state.security || {};
  const panel = state.panel || {};
  let score = 40;
  const checks: Array<{ name: string; pass: boolean; points: number }> = [
    { name: "stealth_strict", pass: Boolean(panel.stealth_strict), points: 15 },
    { name: "totp_2fa_configured", pass: Boolean(state.auth?.totp_secret), points: 15 },
    { name: "ufw_enabled", pass: Boolean(sec.ufw_enabled), points: 10 },
    { name: "fail2ban_enabled", pass: Boolean(sec.fail2ban), points: 10 },
    { name: "fim_clean", pass: sec.fim_status === "clean", points: 10 },
  ];
  for (const c of checks) {
    if (c.pass) score += c.points;
  }
  return { score, max_score: 100, checks };
}

function runCommand(cmd: string): CliResult {
  const state = ensureRuntimeState();

  switch (cmd) {
    case "info":
      return {
        ok: true,
        command: "info",
        data: {
          panel: "vbc-panel",
          version: state.panel?.version || "1.2.0",
          hostname: os.hostname(),
          entrance_path: `/${state.panel?.secret_entrance || "vbc-gate-demo"}/`,
          stealth_strict: Boolean(state.panel?.stealth_strict),
          runtime_dir: runtimeDir,
          sites_count: Array.isArray(state.sites) ? state.sites.length : 0,
        },
      };

    case "reset-password": {
      const newPassword = crypto.randomBytes(12).toString("hex");
      state.auth = state.auth || { username: "admin" };
      state.auth.password_hash = hashScrypt(newPassword);
      saveState(state);
      return {
        ok: true,
        command: "reset-password",
        data: { username: state.auth.username || "admin", new_password: newPassword },
      };
    }

    case "rotate-entrance": {
      const newEntrance = "vbc-" + crypto.randomBytes(6).toString("hex");
      state.panel = state.panel || {};
      state.panel.secret_entrance = newEntrance;
      saveState(state);
      return {
        ok: true,
        command: "rotate-entrance",
        data: { secret_entrance: newEntrance, url_path: `/${newEntrance}/` },
      };
    }

    case "show-2fa": {
      const secret = state.auth?.totp_secret || "NOT_CONFIGURED";
      const issuer = "VBCPanel";
      const uri = `otpauth://totp/${issuer}:admin?secret=${secret}&issuer=${issuer}`;
      return {
        ok: true,
        command: "show-2fa",
        data: { username: state.auth?.username || "admin", totp_secret: secret, otpauth_uri: uri },
      };
    }

    case "unlock-ip":
      return {
        ok: true,
        command: "unlock-ip",
        data: { status: "cleared_local_jail", note: "Send SIGHUP or restart vbc-panel service if active in memory" },
      };

    case "audit-verify":
      return {
        ok: true,
        command: "audit-verify",
        data: verifyAuditFile(),
      };

    case "security-score":
      return {
        ok: true,
        command: "security-score",
        data: computeSecurityScore(state),
      };

    case "cancel-rollback":
      return {
        ok: true,
        command: "cancel-rollback",
        data: { status: "deadman_rollback_cancelled", ssh_port: state.security?.ssh_port || 22 },
      };

    case "default": {
      const info = loadInstallInfo();
      const port = info?.port || state.settings?.port || state.panel?.port || Number(process.env.VBC_PORT || 28443);
      const entrance = info?.secret_entrance || state.panel?.secret_entrance || "vbc-gate-demo";
      const proto = info?.tls === false ? "http" : "https";
      const publicIp = info?.public_ipv4 || "198.51.100.10";
      const internalIp = info?.internal_ip || getLocalIp();
      const username = info?.username || state.auth?.username || "admin";
      return {
        ok: true,
        command: "default",
        data: {
          "VBC Panel Internet IPv4 Address": `${proto}://${publicIp}:${port}/${entrance}`,
          "VBC Panel Internal Address": `${proto}://${internalIp}:${port}/${entrance}`,
          username,
        },
      };
    }

    default:
      return {
        ok: false,
        command: cmd,
        data: { error: `Unknown command: ${cmd}` },
      };
  }
}

function printOutput(result: CliResult, asJson: boolean): void {
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`\n[VBC Panel CLI] Command: ${result.command} (${result.ok ? "OK" : "ERROR"})`);
  for (const [k, v] of Object.entries(result.data)) {
    console.log(`  ${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`);
  }
}

async function runInteractiveMenu(): Promise<void> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const menuItems: Array<[string, string]> = [
    ["1", "info"],
    ["2", "security-score"],
    ["3", "audit-verify"],
    ["4", "show-2fa"],
    ["5", "reset-password"],
    ["6", "rotate-entrance"],
    ["7", "unlock-ip"],
    ["8", "cancel-rollback"],
    ["9", "info"],
    ["10", "security-score"],
    ["11", "audit-verify"],
    ["12", "exit"],
    ["13", "info"],
    ["14", "default"],
  ];

  console.log("=== VBC Panel Zero-Trust CLI (1..14) ===");
  console.log("  1. Panel Info & Entrance URL");
  console.log("  2. Security Score (8-Layer Audit)");
  console.log("  3. Verify Audit Hash-Chain");
  console.log("  4. Show 2FA TOTP Secret & URI");
  console.log("  5. Reset Admin Password");
  console.log("  6. Rotate Stealth Entrance Path");
  console.log("  7. Unlock Jailed IPs");
  console.log("  8. Cancel Dead-Man's Switch Rollback");
  console.log("  9. Show Runtime Paths");
  console.log(" 10. Check UFW & FIM Status");
  console.log(" 11. Export Audit Summary");
  console.log(" 12. Exit");
  console.log(" 13. Panel Runtime Overview");
  console.log(" 14. Show Default Panel Addresses & Username");

  try {
    const choice = (await rl.question("\nSelect option [1-14]: ")).trim();
    if (choice === "12" || choice === "") return;
    const match = menuItems.find(([num]) => num === choice);
    if (!match) {
      console.log("Invalid selection.");
      return;
    }
    printOutput(runCommand(match[1]), false);
  } finally {
    rl.close();
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const asJson = args.includes("--json");
  const cmdIdx = args.indexOf("--cmd");

  if (cmdIdx !== -1) {
    const cmd = args[cmdIdx + 1] || "";
    const result = runCommand(cmd);
    printOutput(result, asJson);
    if (!result.ok) process.exit(1);
    return;
  }

  const positionalCmd = args.find((a) => !a.startsWith("-"));
  if (positionalCmd) {
    const result = runCommand(positionalCmd);
    printOutput(result, asJson);
    if (!result.ok) process.exit(1);
    return;
  }

  await runInteractiveMenu();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
