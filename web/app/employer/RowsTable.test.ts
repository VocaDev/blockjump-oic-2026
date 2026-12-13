import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { BulkRow } from "@/lib/api/types";
import { RowsTable, reasonText } from "./RowsTable";

// Same rule as /v: a red verdict never shows a green or positive-looking cell.
const row = (verdict: string, n: number): BulkRow =>
  ({ row: n, code: `URA-AAAA-BBB${n}`, holderName: "Test Holder", verdict, nameMatch: true, reasons: [], pdf: "not_given" }) as unknown as BulkRow;
const html = (verdict: string) => renderToStaticMarkup(createElement(RowsTable, { rows: [row(verdict, 1)] }));

describe("employer rows: no green under a red verdict", () => {
  it.each(["revoked", "expired", "forged", "not_accredited_on_day"])("%s row has no green name match or green badge", (v) => {
    const h = html(v);
    expect(h).not.toContain("vr-ok");
    expect(h).not.toContain("vr-badge green");
  });
  it("a valid row keeps its green tick", () => {
    const h = html("valid");
    expect(h).toContain("vr-ok");
    expect(h).toContain("vr-badge green");
  });
});

describe("employer rows: the why column is translated, with local dates", () => {
  const withNotes = (notes: unknown, reasons: string[]) => ({ ...row("revoked", 1), notes, reasons }) as unknown as BulkRow;
  it("renders notes, not the English text with a raw ISO timestamp", () => {
    const h = renderToStaticMarkup(createElement(RowsTable, { rows: [withNotes([{ key: "revoked", params: { at: "2026-12-13T08:41:25.000Z", reason: "issued in error" } }], ["revoked on 2026-12-13T08:41:25.000Z: issued in error"])] }));
    expect(h).not.toContain("2026-12-13T08:41:25.000Z");
    expect(h).not.toContain("revoked on");
    expect(h).toContain("issued in error");
  });
  it("older saved checks: the fixed English reasons are mapped to translations", () => {
    const t = (k: string) => `T(${k})`;
    const time = (v: unknown) => String(v);
    expect(reasonText(withNotes(undefined, ["No Diplomark record for this code"]), t, time)).toBe("T(note.not_registered)");
    expect(reasonText(withNotes(undefined, ["Invalid Diplomark code"]), t, time)).toBe("T(emp.reason.invalid_code)");
    expect(reasonText(withNotes(undefined, ["No Ura record for this code"]), t, time)).toBe("T(note.not_registered)"); // saved before the rename
    expect(reasonText(withNotes(undefined, ["something else"]), t, time)).toBe("something else");
  });
});

