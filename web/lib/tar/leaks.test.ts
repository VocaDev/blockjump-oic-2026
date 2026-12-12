import { describe, expect, it } from "vitest";
import { personalDataIn } from "./leaks";

const clean = {
  "@context": "urn:tar:eip155.31337:0x" + "ab".repeat(20),
  code: "URA-ARBE-N234",
  holderHash: "sha256:" + "1999".repeat(16),
  pdfSha256: "0abc1999" + "f".repeat(56),
  issuerSig: "1999Arben" + "A".repeat(77) + "==", // 64 bytes: a real-shaped ES256 signature
  organization_key: { public_key: "Arben1999" + "A".repeat(113) + "==" }, // 91 bytes: a real-shaped P-256 SPKI
  issuedOn: "2026-12-12",
  programme: "Nursing Assistant (Level 4)",
};
const SECRETS = ["Krasniq", "1999", "9.1", "Arben"];

describe("personalDataIn", () => {
  it("ignores secrets that only appear by chance inside hashes, signatures, codes and TAR ids", () => {
    expect(personalDataIn(JSON.stringify(clean), SECRETS)).toEqual([]);
  });

  it("searches issuerSig and public_key when they are not the exact signature or key length", () => {
    const leak = { ...clean, issuerSig: "Arben", organization_key: { public_key: "QXJiZW4=Arben" } };
    expect(personalDataIn(JSON.stringify(leak), SECRETS)).toEqual(['$.issuerSig: contains "arben"', '$.organization_key.public_key: contains "arben"']);
    const b64Name = { ...clean, issuerSig: "Arben1999" + "A".repeat(15) }; // valid base64, but 18 bytes: not a signature
    expect(personalDataIn(JSON.stringify(b64Name), SECRETS)).toEqual(['$.issuerSig: contains "1999"', '$.issuerSig: contains "arben"']);
  });

  it("finds a secret in a decoded value, nested or not, in any letter case", () => {
    expect(personalDataIn(JSON.stringify({ ...clean, reason: "for arben" }), SECRETS)).toEqual(['$.reason: contains "arben"']);
    expect(personalDataIn(JSON.stringify({ ...clean, extra: { born: [1999] } }), SECRETS)).toEqual(['$.extra.born[0]: contains "1999"']);
  });

  it("flags a personal field name even with a harmless value; an opaque field in another shape is searched", () => {
    expect(personalDataIn(JSON.stringify({ ...clean, holderDob: "x" }), SECRETS)).toEqual(["$.holderDob: personal field name"]);
    expect(personalDataIn(JSON.stringify({ ...clean, holderHash: "Arben Krasniqi" }), SECRETS)).toEqual(['$.holderHash: contains "krasniq"', '$.holderHash: contains "arben"']);
  });
});
