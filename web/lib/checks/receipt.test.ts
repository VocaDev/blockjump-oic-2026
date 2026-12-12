import { describe, expect, it } from "vitest";
import { buildReceiptTar, inputSha256, receiptPayload, receiptText, type RowRef } from "./receipt";

const profile = "urn:tar:eip155.31337:0x00000000000000000000000000000000000000aa";
const tar1 = "urn:tar:eip155.31337:0x0000000000000000000000000000000000000001";
const tar2 = "urn:tar:eip155.31337:0x0000000000000000000000000000000000000002";
const csv = "code,holder_name\nURA-7K2M-9QXD,Arbën Çelaj\nURA-ZZZZ-2222,Nobody\n";
const refs: (RowRef | undefined)[] = [
  { tarId: tar1, version: 1, verdict: "valid" },
  undefined, // unregistered code
  { tarId: tar2, version: 2, verdict: "changed" },
  { tarId: tar1, version: 1, verdict: "valid" }, // same record again
];
const at = new Date("2026-12-12T10:00:00.000Z");
const payload = receiptPayload({ checkId: "chk-abc", orgId: "org-b", at, inputText: csv, rows: 4, refs });

describe("check receipt payload", () => {
  it("lists each checked record once with version and verdict, and counts the rest", () => {
    expect(payload.results).toEqual([{ tar: tar1, version: 1, verdict: "valid" }, { tar: tar2, version: 2, verdict: "changed" }]);
    expect(payload.rows).toBe(4);
    expect(payload.unresolved).toBe(1);
    expect(payload.inputSha256).toBe(inputSha256(csv));
    expect(payload.checkedAt).toBe("2026-12-12T10:00:00.000Z");
  });
  it("has no personal data: no name, code, file name or CSV text anywhere in the TAR", () => {
    const text = receiptText(profile, payload);
    for (const needle of ["Arb", "elaj", "Nobody", "URA-7K2M-9QXD", "URA-ZZZZ-2222", "holder_name", "code,"]) expect(text).not.toContain(needle);
  });
  it("carries exactly the agreed keys and is plain ASCII (the Registry rule)", () => {
    const tar = buildReceiptTar(profile, payload);
    expect(Object.keys(tar).sort()).toEqual(["@context", "checkId", "checkedAt", "inputSha256", "results", "rows", "type", "unresolved", "verifierOrg"]);
    expect(tar.type).toBe("UraCheckReceipt");
    expect(tar["@context"]).toBe(profile);
    expect(Object.keys(tar.results[0]).sort()).toEqual(["tar", "verdict", "version"]);
    expect(receiptText(profile, payload)).toMatch(/^[\x20-\x7e]+$/);
  });
  it("a name that slips into extra row fields is never copied (only whitelisted fields are read)", () => {
    const sneaky = { tarId: tar1, version: 1, verdict: "valid", holderName: "Arben Krasniqi", source: "CV Arben.pdf" } as RowRef;
    const p = receiptPayload({ checkId: "chk-x", orgId: "org-b", at, inputText: "x", rows: 1, refs: [sneaky] });
    expect(JSON.stringify(p)).not.toMatch(/Arben|Krasniqi|CV/);
  });
});
