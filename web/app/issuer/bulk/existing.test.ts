import { describe, expect, it } from "vitest";
import type { CertSummary } from "@/lib/api/types";
import { applyMapping, parseMapping, problems, registerAll, type Defaults, type FileState, type PdfRow } from "./existing";

const file = (name: string) => new File([new Uint8Array([37, 80, 68, 70])], name, { type: "application/pdf" });
const row = (id: number, name: string, holderName = "Arta K.", holderDob = "2001-04-12"): PdfRow => ({ id, file: file(name), holderName, holderDob });
const D: Defaults = { programme: "Nursing Assistant", grade: "", issuedOn: "2026-12-10" };
const cert = (code: string) => ({ code }) as CertSummary;

describe("register existing PDFs", () => {
  it("one failing file does not stop the others, and files go through one at a time in order", async () => {
    const rows = [row(1, "a.pdf"), row(2, "b.pdf"), row(3, "c.pdf")];
    const order: string[] = [];
    let running = 0, maxRunning = 0;
    const states: Record<number, FileState> = {};
    const res = await registerAll(
      rows, D,
      async (_body, f) => {
        running++; maxRunning = Math.max(maxRunning, running);
        await new Promise((r) => setTimeout(r, 5));
        order.push(f.name);
        running--;
        if (f.name === "b.pdf") throw new Error("Your school already registered this PDF as URA-AAAA-BBBB.");
        return cert("URA-" + f.name);
      },
      (id, s) => { states[id] = s; },
    );
    expect(res).toEqual({ done: 2, failed: 1 });
    expect(order).toEqual(["a.pdf", "b.pdf", "c.pdf"]);
    expect(maxRunning).toBe(1);
    expect(states[1].state).toBe("done");
    expect(states[2]).toMatchObject({ state: "error", message: expect.stringContaining("already registered") });
    expect(states[3]).toMatchObject({ state: "done", cert: { code: "URA-c.pdf" } });
  });

  it("sends the shared defaults, N/A for an empty grade, and the file itself", async () => {
    const seen: unknown[] = [];
    await registerAll([row(1, "a.pdf", "  Arta   K. ")], D, async (b, f) => { seen.push([b, f.name]); return cert("X"); }, () => {});
    expect(seen[0]).toEqual([{ holderName: "Arta K.", holderDob: "2001-04-12", programme: "Nursing Assistant", grade: "N/A", issuedOn: "2026-12-10" }, "a.pdf"]);
  });

  it("takes names from a mapping file by file name, case-insensitively", () => {
    const { map, error } = parseMapping("file_name,holder_name,holder_dob,grade\nARTA.pdf,Arta K.,2001-04-12,9\nother.pdf,X Y,1990-01-01,\n");
    expect(error).toBeUndefined();
    const out = applyMapping([row(1, "arta.pdf", "", ""), row(2, "none.pdf", "", "")], map);
    expect(out[0]).toMatchObject({ holderName: "Arta K.", holderDob: "2001-04-12", grade: "9" });
    expect(out[1].holderName).toBe("");
    expect(parseMapping("a,b\n1,2").error).toBeTruthy();
  });

  it("flags rows that would be refused by the single form", () => {
    expect(problems(row(1, "a.pdf"), D, "2026-12-12")).toEqual([]);
    expect(problems(row(1, "a.pdf", "", ""), D, "2026-12-12").length).toBeGreaterThanOrEqual(2);
    expect(problems(row(1, "a.pdf"), { ...D, issuedOn: "2027-01-01" }, "2026-12-12").length).toBe(1);
  });
});
