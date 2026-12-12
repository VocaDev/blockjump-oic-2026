import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const web = new URL("../web/", import.meta.url);
const require = createRequire(new URL("package.json", web));

export function runTsx(args, options = {}) {
  return spawnSync(process.execPath, [require.resolve("tsx/cli"), ...args], {
    cwd: fileURLToPath(web), stdio: "inherit", ...options,
  });
}
