#!/usr/bin/env node
// Runs the integration tests against the running stack (docker compose up -d).
// Fails (instead of skipping) when the stack is down. Cross-platform: sets the env here.
import { spawnSync } from "node:child_process";
const r = spawnSync(process.execPath, ["node_modules/vitest/vitest.mjs", "run", ".int.test.ts", ...process.argv.slice(2)], {
  cwd: new URL("../web/", import.meta.url),
  stdio: "inherit",
  env: { ...process.env, REQUIRE_STACK: "1" },
});
process.exit(r.status ?? 1);
