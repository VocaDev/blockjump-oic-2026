import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("scrypt passwords", () => {
  it("verifies the right password and rejects a wrong one", async () => {
    const h = await hashPassword("demo1234");
    expect(h.startsWith("scrypt$16384$8$1$")).toBe(true);
    expect(await verifyPassword("demo1234", h)).toBe(true);
    expect(await verifyPassword("demo12345", h)).toBe(false);
    expect(await verifyPassword("", h)).toBe(false);
  });
  it("uses a new salt every time", async () => {
    expect(await hashPassword("x")).not.toBe(await hashPassword("x"));
  });
  it("never throws on a malformed stored hash", async () => {
    for (const bad of ["", "plain", "scrypt$1$2", "bcrypt$a$b$c$d$e"]) expect(await verifyPassword("x", bad)).toBe(false);
  });
});
