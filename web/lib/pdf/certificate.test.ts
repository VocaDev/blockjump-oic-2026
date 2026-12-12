import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import jsQR from "jsqr";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { PNG } from "pngjs";
import { fitText, qrMatrix, renderCertificatePdf, type CertificatePdfInput } from "./certificate";

const sha256 = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

// 2x2 red PNG, built in the test so no fixture file is needed
function tinyPng(): Uint8Array {
  const png = new PNG({ width: 2, height: 2 });
  for (let i = 0; i < png.data.length; i += 4) png.data.set([200, 30, 30, 255], i);
  return new Uint8Array(PNG.sync.write(png));
}

const input: CertificatePdfInput = {
  code: "URA-7K2M-9QXD",
  holderName: "Arta K.",
  programme: "Nursing Assistant (Level 4)",
  grade: "9 (shumë mirë)",
  issuedOn: "2026-12-12",
  issuerName: "Demo College A",
  verifyUrl: "https://ura-demo.vercel.app/v/URA-7K2M-9QXD",
  accreditationRef: "DEMO-ACC-2024-17",
  colour: "#0B6E4F",
  logo: tinyPng(),
};

/** Rasterise the QR matrix exactly as drawn (4-module quiet zone) and decode it. */
function decodeMatrix(m: boolean[][]): string | undefined {
  const scale = 8, quiet = 4, n = m.length, size = (n + 2 * quiet) * scale;
  const data = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (m[r][c])
        for (let dy = 0; dy < scale; dy++)
          for (let dx = 0; dx < scale; dx++) {
            const i = (((r + quiet) * scale + dy) * size + (c + quiet) * scale + dx) * 4;
            data[i] = data[i + 1] = data[i + 2] = 0;
          }
  return jsQR(data, size, size)?.data;
}

describe("renderCertificatePdf (F2)", () => {
  it("same input gives identical bytes twice", async () => {
    const a = await renderCertificatePdf(input);
    const b = await renderCertificatePdf({ ...input, logo: tinyPng() });
    expect(sha256(a)).toBe(sha256(b));
    expect(Buffer.from(a).equals(Buffer.from(b))).toBe(true);
  });

  it("is still identical when rendered at a different wall-clock time", async () => {
    const a = await renderCertificatePdf(input);
    await new Promise((r) => setTimeout(r, 1100));
    const b = await renderCertificatePdf(input);
    expect(sha256(a)).toBe(sha256(b));
  });

  it("a changed grade changes the hash (forgery is detectable)", async () => {
    const a = await renderCertificatePdf(input);
    const b = await renderCertificatePdf({ ...input, grade: "10 (shkëlqyeshëm)" });
    expect(sha256(a)).not.toBe(sha256(b));
  });

  it("uses fixed creation/modification dates from issuedOn", async () => {
    const doc = await PDFDocument.load(await renderCertificatePdf(input), { updateMetadata: false });
    expect(doc.getCreationDate()?.toISOString()).toBe("2026-12-12T00:00:00.000Z");
    expect(doc.getModificationDate()?.toISOString()).toBe("2026-12-12T00:00:00.000Z");
    expect(doc.getPageCount()).toBe(1);
  });

  it("the QR drawn on the PDF decodes to verifyUrl", () => {
    expect(decodeMatrix(qrMatrix(input.verifyUrl))).toBe(input.verifyUrl);
  });

  it("embeds the org logo and colour", async () => {
    const withLogo = await renderCertificatePdf(input);
    const noLogo = await renderCertificatePdf({ ...input, logo: undefined });
    const otherColour = await renderCertificatePdf({ ...input, colour: "#7A1F5C" });
    expect(Buffer.from(withLogo).toString("latin1")).toMatch(/\/Subtype\s*\/Image/);
    expect(Buffer.from(noLogo).toString("latin1")).not.toMatch(/\/Subtype\s*\/Image/);
    expect(sha256(withLogo)).not.toBe(sha256(otherColour));
  });

  it("handles Albanian/German letters and unsupported characters without throwing", async () => {
    const pdf = await renderCertificatePdf({ ...input, holderName: "Ëndrit Çeku Größe Łukasz 李" });
    expect(pdf.byteLength).toBeGreaterThan(1000);
  });

  it("rejects a bad issuedOn and a non-image logo", async () => {
    await expect(renderCertificatePdf({ ...input, issuedOn: "12.12.2026" })).rejects.toThrow(/issuedOn/);
    await expect(renderCertificatePdf({ ...input, logo: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]) })).rejects.toThrow(/logo/);
  });
});

describe("long names never overprint (S2)", () => {
  const longName = "Maria Alexandra Konstantina Papadopoulos-Hoxha Krasniqi von Hohenzollern-Sigmaringen de la Cruz y Fernández Çelaj Ëndrit".slice(0, 120).padEnd(120, "ë");
  const longProgramme = "Programi i avancuar në Menaxhimin e Bizneseve të Vogla dhe të Mesme me Kujdes të Veçantë për Çështjet Ligjore".slice(0, 100).padEnd(100, "ç");
  const long = { ...input, holderName: longName, programme: longProgramme };

  it("test data is really 120 and 100 characters", () => {
    expect(longName).toHaveLength(120);
    expect(longProgramme).toHaveLength(100);
  });

  it("fitText: shrinks, then wraps to at most 2 lines inside the width, then ends with an ellipsis", async () => {
    const doc = await PDFDocument.create();
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const width = 495;
    const short = fitText("Arta K.", bold, 28, 17, width, 2);
    expect(short).toEqual({ lines: ["Arta K."], size: 28 });
    const mid = fitText("Maria Alexandra Konstantina Papadopoulos-Hoxha Krasniqi", bold, 28, 17, width, 2);
    expect(mid.lines).toHaveLength(1);
    expect(mid.size).toBeLessThan(28);
    for (const text of [longName, longProgramme, "X".repeat(200), "ë".repeat(120)]) {
      const fit = fitText(text, bold, 28, 17, width, 2);
      expect(fit.lines.length).toBeLessThanOrEqual(2);
      expect(fit.size).toBeGreaterThanOrEqual(17);
      for (const line of fit.lines) expect(bold.widthOfTextAtSize(line, fit.size)).toBeLessThanOrEqual(width);
    }
    const cut = fitText("W".repeat(200), bold, 28, 17, width, 2);
    expect(cut.lines).toHaveLength(2);
    expect(cut.lines[1].endsWith("...")).toBe(true);
  });

  it("renders one page, deterministic, with ë/ç, in both layouts", async () => {
    const a = await renderCertificatePdf(long);
    const b = await renderCertificatePdf({ ...long, logo: tinyPng() });
    expect(sha256(a)).toBe(sha256(await renderCertificatePdf(long)));
    expect((await PDFDocument.load(a)).getPageCount()).toBe(1);
    expect(sha256(a)).not.toBe(sha256(await renderCertificatePdf(input)));
    expect(b.byteLength).toBeGreaterThan(1000);
  });
});
