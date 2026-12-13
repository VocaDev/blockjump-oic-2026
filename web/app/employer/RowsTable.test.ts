import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { BulkRow } from "@/lib/api/types";
import { RowsTable } from "./RowsTable";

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
