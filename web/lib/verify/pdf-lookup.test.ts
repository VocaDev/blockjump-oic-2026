import { describe, expect, it, vi } from "vitest";
import { inspectPdf } from "./pdf-lookup";
import { sha256Hex } from "./hash";

const origin = "https://ura.example";
const bytes = new TextEncoder().encode("%PDF-1.7 original document");
const code = "URA-7K2M-9QXD";
const other = "URA-2222-XXXX";
const references = (codes: string[], links: string[] = []) => async () => ({ codes, links, text: "" });

describe("public PDF lookup", () => {
  it("prefers exact bytes and offers all distinct records, including a version with no embedded code", async () => {
    const lookup = vi.fn(async () => [code, other, code]);
    const read = vi.fn(references([]));
    const result = await inspectPdf(bytes, origin, lookup, read);
    expect(lookup).toHaveBeenCalledWith(await sha256Hex(bytes));
    expect(result.codes).toEqual([code, other]);
    expect(read).not.toHaveBeenCalled();
  });

  it("offers a readable reference for chain verification when the PDF bytes differ", async () => {
    const read = vi.fn(references([code]));
    expect((await inspectPdf(bytes, origin, async () => [], read)).codes).toEqual([code]);
    expect(read).toHaveBeenCalledWith(bytes);
  });

  it("distinguishes no record from lookup failure and keeps explicit external HTTPS links only", async () => {
    const links = ["https://issuer.example/verify", "javascript:alert(1)", "/relative", origin + "/v/any", "http://issuer.example", "https://issuer.example@other.example/"];
    const absent = await inspectPdf(bytes, origin, async () => [], references([], links));
    expect(absent).toEqual({ codes: [], links: [links[0]], lookupUnavailable: false });
    const failed = await inspectPdf(bytes, origin, async () => { throw new Error("offline"); }, references([], links));
    expect(failed.lookupUnavailable).toBe(true);
  });
});
