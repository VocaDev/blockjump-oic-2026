// A6 integration test against Postgres (docker compose up -d). Run: npm run test:int
import { describe, expect, it, afterAll } from "vitest";
import { Pool } from "pg";
import { DEMO_PASSWORD, DEMO_USERS, seedDemoUsers } from "./demo-users";
import { demoLogin, login } from "./service";
import { deleteSession, userForToken } from "./sessions";

const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://ura:ura@localhost:5432/ura";
const pool = new Pool({ connectionString: DATABASE_URL });
const dbUp = await pool.query("SELECT 1 FROM sessions LIMIT 1").then(() => true, () => false);
if (process.env.REQUIRE_STACK === "1" && !dbUp) throw new Error("REQUIRE_STACK=1 but Postgres or its schema is missing: `docker compose down -v && docker compose up -d`");
afterAll(() => pool.end());

(dbUp ? describe : describe.skip)("auth against Postgres", () => {
  it("seeds the demo orgs and users, and a rerun changes nothing", async () => {
    await seedDemoUsers(pool);
    expect(await seedDemoUsers(pool)).toEqual({ orgs: 0, users: 0 });
    const { rows } = await pool.query("SELECT count(*)::int AS n FROM users WHERE id = ANY($1)", [DEMO_USERS.map((u) => u.id)]);
    expect(rows[0].n).toBe(DEMO_USERS.length);
    const { rows: h } = await pool.query("SELECT pass_hash FROM users WHERE id = 'u-a-staff'");
    expect(h[0].pass_hash).toMatch(/^scrypt\$/);
    expect(h[0].pass_hash).not.toContain(DEMO_PASSWORD);
  });

  it("every role logs in; email is case-insensitive; the session resolves to the same user", async () => {
    for (const u of DEMO_USERS) {
      const r = await login(pool, `  ${u.email.toUpperCase()} `, DEMO_PASSWORD);
      expect(r?.me).toMatchObject({ id: u.id, email: u.email, role: u.role, orgId: u.orgId });
      expect(r?.me).not.toHaveProperty("passHash");
      expect(await userForToken(pool, r!.token)).toEqual(r!.me);
    }
  });

  it("wrong password and unknown email both give null", async () => {
    expect(await login(pool, "staff@college-a.demo", "wrong")).toBeNull();
    expect(await login(pool, "nobody@college-a.demo", DEMO_PASSWORD)).toBeNull();
    expect(await login(pool, "staff@college-a.demo", "")).toBeNull();
  });

  it("the table stores only a hash of the token", async () => {
    const r = (await login(pool, "admin@college-a.demo", DEMO_PASSWORD))!;
    const { rows } = await pool.query("SELECT token FROM sessions WHERE user_id = 'u-a-admin' AND token = $1", [r.token]);
    expect(rows).toHaveLength(0);
    expect(r.token.length).toBeGreaterThanOrEqual(40);
  });

  it("logout kills the session; an expired or forged token is rejected", async () => {
    const r = (await login(pool, "hr@employer.demo", DEMO_PASSWORD))!;
    expect(await userForToken(pool, r.token)).not.toBeNull();
    await deleteSession(pool, r.token);
    expect(await userForToken(pool, r.token)).toBeNull();

    const e = (await login(pool, "hr@employer.demo", DEMO_PASSWORD))!;
    await pool.query("UPDATE sessions SET expires_at = now() - interval '1 second' WHERE user_id = 'u-emp'");
    expect(await userForToken(pool, e.token)).toBeNull();

    expect(await userForToken(pool, "x".repeat(43))).toBeNull();
    expect(await userForToken(pool, undefined)).toBeNull();
    expect(await userForToken(pool, "' OR '1'='1")).toBeNull();
  });

  it("login writes an audit row", async () => {
    const before = (await pool.query("SELECT count(*)::int AS n FROM audit_log WHERE action = 'login' AND user_id = 'u-b-admin'")).rows[0].n;
    await login(pool, "admin@college-b.demo", DEMO_PASSWORD);
    const after = (await pool.query("SELECT count(*)::int AS n FROM audit_log WHERE action = 'login' AND user_id = 'u-b-admin'")).rows[0].n;
    expect(after).toBe(before + 1);
  });

  it("demo login picks the first user of the role", async () => {
    const r = await demoLogin(pool, "accreditor");
    expect(r?.me.id).toBe("u-acc");
    expect((await demoLogin(pool, "issuer_staff"))?.me.role).toBe("issuer_staff");
  });

  afterAll(async () => {
    await pool.query("DELETE FROM sessions WHERE user_id = ANY($1)", [DEMO_USERS.map((u) => u.id)]);
  });
});
