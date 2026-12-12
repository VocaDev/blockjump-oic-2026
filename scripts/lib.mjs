// Small helpers shared by scripts/smoke.mjs and scripts/story.test.mjs (A10).
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";

export const BASE = process.env.BASE_URL ?? "http://localhost:3000";
export const RPC = process.env.RPC_URL ?? "http://localhost:8545";
export const sha = (b) => createHash("sha256").update(b).digest("hex");

let failed = 0;
export const ok = (c, label, detail = "") => {
  console.log(`${c ? "PASS" : "FAIL"}  ${label}${detail ? "  " + detail : ""}`);
  if (!c) failed++;
  return c;
};
export const done = (name) => {
  console.log(failed ? `\n${name}: ${failed} FAILED` : `\n${name}: all passed`);
  process.exit(failed ? 1 : 0);
};

export async function call(method, path, { body, cookie } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const buf = Buffer.from(await res.arrayBuffer());
  let data = null;
  try { data = JSON.parse(buf.toString()); } catch {}
  return { status: res.status, data, buf, headers: res.headers };
}

export async function login(email, password = "demo1234") {
  const r = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (!r.ok) throw new Error(`login ${email} -> ${r.status}`);
  return "ura_session=" + /ura_session=([^;]*)/.exec(r.headers.get("set-cookie") ?? "")?.[1];
}

export async function rpc(method, params = []) {
  const r = await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  return j.result;
}

/** The browser's check, run by the real engine (web/lib/verify) through tsx. */
export function verify(code, pdfPath) {
  const r = spawnSync("npx", ["tsx", "lib/story/verify-cli.ts", code, ...(pdfPath ? [pdfPath] : [])], {
    cwd: new URL("../web/", import.meta.url), encoding: "utf8", shell: true, env: { ...process.env, BASE_URL: BASE, RPC_URL: RPC },
  });
  const line = (r.stdout || "").trim().split("\n").pop();
  try { return JSON.parse(line); } catch { return { ok: false, error: "cli", message: (r.stderr || line || "").slice(0, 300) }; }
}

export async function waitFor(url, seconds = 180) {
  const until = Date.now() + seconds * 1000;
  while (Date.now() < until) {
    try { if ((await fetch(url, { signal: AbortSignal.timeout(3000) })).ok) return true; } catch {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  return false;
}
