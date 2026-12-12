import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { decryptPrivate, encryptPrivate } from "./index";
import { generateKeyPair } from "@/lib/tar/sig";

afterEach(() => vi.unstubAllEnvs());

describe("signing key custody", () => {
  it("encrypts the private key at rest and decrypts it only with the same key-encryption key", async () => {
    const { privatePkcs8 } = await generateKeyPair();
    vi.stubEnv("URA_KEY_ENCRYPTION_KEY", "k".repeat(40));
    const enc = encryptPrivate(privatePkcs8);
    expect(enc).toMatch(/^v1:/);
    expect(enc).not.toContain(privatePkcs8);
    expect(decryptPrivate(enc)).toBe(privatePkcs8);
    vi.stubEnv("URA_KEY_ENCRYPTION_KEY", "j".repeat(40));
    expect(() => decryptPrivate(enc)).toThrow();
  });

  it("production without URA_KEY_ENCRYPTION_KEY refuses; a short key is refused", () => {
    vi.stubEnv("URA_KEY_ENCRYPTION_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(() => encryptPrivate("x")).toThrow(/URA_KEY_ENCRYPTION_KEY is not set/);
    vi.stubEnv("URA_KEY_ENCRYPTION_KEY", "short");
    expect(() => encryptPrivate("x")).toThrow(/at least 32/);
  });
});

// Grep test: the private key column and the decrypted key stay inside lib/keys; nothing logs them.
describe("private key never leaves lib/keys", () => {
  const root = join(__dirname, "..", "..");
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      if (["node_modules", ".next", "public"].includes(f)) continue;
      const p = join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx|mjs)$/.test(f) && !/\.test\.ts$/.test(f)) files.push(p);
    }
  };
  walk(root);
  const rel = (p: string) => relative(root, p).replace(/\\/g, "/");

  it("only lib/keys reads private_enc or decrypts", () => {
    const users = files.filter((f) => /private_enc|decryptPrivate|privatePkcs8|exportKey\(\s*"pkcs8"/.test(readFileSync(f, "utf8"))).map(rel).sort();
    expect(users).toEqual(["lib/keys/index.ts", "lib/tar/sig.ts"]);
  });

  it("no log line in the key or signing code, except one fixed-text warning about the demo key", () => {
    const keys = readFileSync(join(root, "lib/keys/index.ts"), "utf8");
    expect(readFileSync(join(root, "lib/tar/sig.ts"), "utf8")).not.toMatch(/console\.|log\(/);
    expect(keys.match(/console\.\w+\(/g)).toEqual(["console.warn("]);
    expect(keys).toMatch(/console\.warn\("[^"$`]*"\)/); // a string literal only: no key material can reach it
  });

  it("a school-held key is generated non-extractable in the browser and only its public key is exported", () => {
    const device = readFileSync(join(root, "lib/keys/device.ts"), "utf8");
    expect(device).toMatch(/generateKey\(\{ name: "ECDSA", namedCurve: "P-256" \}, false, \["sign", "verify"\]\)/);
    expect(device.match(/exportKey\("(\w+)"/g)).toEqual(['exportKey("spki"']);
    expect(device).not.toMatch(/console\.|fetch\(/); // it never sends anything itself
  });

  it("the signing key is imported non-extractable", () => {
    expect(readFileSync(join(root, "lib/tar/sig.ts"), "utf8")).toMatch(/importKey\("pkcs8",.*, false, \["sign"\]\)/);
  });
});
