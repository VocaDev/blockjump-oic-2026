import { describe, expect, it } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { isHttpsRequest, withSession } from "./server";
import type { Me } from "./types";

const req = (url: string, headers: Record<string, string> = {}) => new NextRequest(url, { headers });
const me: Me = { id: "u-a-admin", email: "a@b.c", role: "issuer_admin", orgId: "o", orgName: "O" };
const cookie = (r: NextRequest) => withSession(r, NextResponse.json({}), me, "tok").headers.get("set-cookie") ?? "";

describe("session cookie (S5)", () => {
  it("is not Secure on plain http://localhost (Safari would drop it)", () => {
    expect(isHttpsRequest(req("http://localhost:3000/api/auth/login"))).toBe(false);
    const c = cookie(req("http://localhost:3000/api/auth/login"));
    expect(c).not.toMatch(/secure/i);
    expect(c).toMatch(/HttpOnly/i);
    expect(c).toMatch(/SameSite=lax/i);
  });
  it("is Secure on https, direct or behind a proxy", () => {
    expect(cookie(req("https://ura.example/api/auth/login"))).toMatch(/Secure/i);
    expect(cookie(req("http://web:3000/api/auth/login", { "x-forwarded-proto": "https" }))).toMatch(/Secure/i);
    expect(cookie(req("http://web:3000/api/auth/login", { "x-forwarded-proto": "https,http" }))).toMatch(/Secure/i);
  });
  it("a proxy saying http keeps it off", () => {
    expect(cookie(req("https://x/api", { "x-forwarded-proto": "http" }))).not.toMatch(/secure/i);
  });
});
