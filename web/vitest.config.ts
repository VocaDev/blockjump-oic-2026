import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } }, // tsconfig keeps jsx for Next; tests that render a component need it compiled
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
    // The integration tests share ONE Registry wallet (one nonce): two files writing at once collide.
    fileParallelism: false,
    globalSetup: ["./vitest.global-setup.ts"],
  },
});
