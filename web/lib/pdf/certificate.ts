/**
 * F2: deterministic certificate PDF with a QR code.
 *
 * The same input always produces the same bytes, because the PDF hash
 * (`pdfSha256`) goes into the CERT TAR. Rules that keep it deterministic:
 * - fixed creation/modification dates (derived from `issuedOn`), fixed producer/creator;
 * - no random document id, no object streams, only the built-in Helvetica fonts;
 * - the QR is drawn as vector squares from a fixed QR matrix (no PNG encoder in the loop);
 * - the logo is embedded from the exact bytes given (PNG or JPEG).
 */
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import QRCode from "qrcode";
import { fieldNames, type PdfTemplate } from "@/lib/templates/layout";

export type CertificatePdfInput = {
  code: string; // e.g. "URA-7K2M-9QXD"
  holderName: string; // shown on the PDF only, never on chain
  programme: string;
  grade: string;
  issuedOn: string; // "YYYY-MM-DD"
  expiresOn?: string;
  issuerName: string;
  verifyUrl: string; // NEXT_PUBLIC_VERIFY_BASE + "/v/" + code; the QR decodes to exactly this
  accreditationRef?: string;
  colour?: string; // org colour, "#RRGGBB"
  logo?: Uint8Array; // org logo, PNG or JPEG bytes
  language?: "sq" | "en";
};

const A4: [number, number] = [595.28, 841.89];

const LABELS = {
  sq: {
    title: "CERTIFIKATË",
    awarded: "I/E jepet",
    programme: "Programi",
    grade: "Nota",
    issuedOn: "Lëshuar më",
    expiresOn: "Vlen deri më",
    code: "Kodi i verifikimit",
    accreditation: "Akreditimi",
    scan: "Skanoni kodin QR ose hapni lidhjen për ta verifikuar këtë certifikatë falas:",
  },
  en: {
    title: "CERTIFICATE",
    awarded: "Awarded to",
    programme: "Programme",
    grade: "Grade",
    issuedOn: "Issued on",
    expiresOn: "Valid through",
    code: "Verification code",
    accreditation: "Accreditation",
    scan: "Scan the QR code or open the link to verify this certificate for free:",
  },
} as const;

/** Fixed date from `issuedOn`, so the PDF never carries "now". */
function fixedDate(issuedOn: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issuedOn)) throw new Error(`issuedOn must be YYYY-MM-DD, got "${issuedOn}"`);
  const d = new Date(`${issuedOn}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`issuedOn is not a valid date: "${issuedOn}"`);
  return d;
}

function parseColour(hex: string | undefined): RGB {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) return rgb(0.11, 0.3, 0.55); // default blue
  const n = parseInt(m[1], 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/**
 * Helvetica uses WinAnsi: Albanian/German letters (ë, ç, ä, ö, ü, ß) work;
 * anything else is reduced to its base letter, then to "?", instead of throwing.
 */
function safeText(font: PDFFont, text: string): string {
  const supported = new Set(font.getCharacterSet());
  let out = "";
  for (const ch of text.normalize("NFC")) {
    if (supported.has(ch.codePointAt(0)!)) out += ch;
    else {
      const base = ch.normalize("NFD").replace(/[̀-ͯ]/g, "");
      out += [...base].every((c) => supported.has(c.codePointAt(0)!)) ? base : "?";
    }
  }
  return out;
}

/** The QR matrix drawn on the PDF (exported so tests can decode exactly what is drawn). */
export function qrMatrix(text: string): boolean[][] {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const rows: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) row.push(qr.modules.get(r, c) === 1);
    rows.push(row);
  }
  return rows;
}

function drawQr(page: PDFPage, text: string, x: number, y: number, sizePt: number) {
  const m = qrMatrix(text);
  const quiet = 4; // quiet-zone modules
  const cell = sizePt / (m.length + 2 * quiet);
  page.drawRectangle({ x, y, width: sizePt, height: sizePt, color: rgb(1, 1, 1) });
  for (let r = 0; r < m.length; r++) {
    for (let c = 0; c < m.length; c++) {
      if (!m[r][c]) continue;
      page.drawRectangle({
        x: x + (c + quiet) * cell,
        y: y + sizePt - (r + quiet + 1) * cell,
        width: cell,
        height: cell,
        color: rgb(0, 0, 0),
      });
    }
  }
}

function isPng(b: Uint8Array) {
  return b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
}
function isJpeg(b: Uint8Array) {
  return b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
}

export async function renderCertificatePdf(input: CertificatePdfInput, template?: PdfTemplate | null): Promise<Uint8Array> {
  if (!input.verifyUrl) throw new Error("verifyUrl is required");
  const date = fixedDate(input.issuedOn);
  const L = LABELS[input.language ?? "sq"];
  const colour = parseColour(input.colour);

  const doc = template
    ? await PDFDocument.load(template.background, { updateMetadata: false })
    : await PDFDocument.create({ updateMetadata: false });
  doc.setTitle(`${L.title} ${input.code}`);
  doc.setSubject(input.programme);
  doc.setAuthor(input.issuerName);
  doc.setCreator("Ura");
  doc.setProducer("Ura (pdf-lib)");
  doc.setCreationDate(date);
  doc.setModificationDate(date);

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const t = (s: string, f: PDFFont = regular) => safeText(f, s);

  if (template) {
    const page = doc.getPage(0);
    const { width, height } = page.getSize();
    const scale = Math.min(width, height) / 595;
    for (const key of fieldNames) {
      const pos = template.layout[key];
      const cx = width * pos.x / 100;
      const cy = height * (1 - pos.y / 100);
      const size = pos.size * scale;
      if (key === "qr") {
        drawQr(page, input.verifyUrl, Math.max(0, Math.min(width - size, cx - size / 2)),
          Math.max(0, Math.min(height - size, cy - size / 2)), size);
        continue;
      }
      const value = input[key];
      if (!value) continue;
      const font = key === "holderName" ? bold : regular;
      const str = t(value.replace(/\s+/g, " "), font);
      const fitted = Math.min(size, (width - 12 * scale) / Math.max(font.widthOfTextAtSize(str, 1), 0.001));
      const w = font.widthOfTextAtSize(str, fitted);
      page.drawText(str, {
        x: Math.max(0, Math.min(width - w, cx - w / 2)),
        y: Math.max(fitted * 0.2, Math.min(height - fitted, cy - fitted * 0.35)),
        font, size: fitted,
      });
    }
    return doc.save({ useObjectStreams: false, updateFieldAppearances: false });
  }

  const page = doc.addPage(A4);
  const [W, H] = A4;
  const margin = 50;

  // Frame and header band in the org colour
  page.drawRectangle({ x: 20, y: 20, width: W - 40, height: H - 40, borderColor: colour, borderWidth: 3 });
  page.drawRectangle({ x: 20, y: H - 130, width: W - 40, height: 110, color: colour });

  // Logo (top-left, inside the band)
  let textX = margin;
  if (input.logo && input.logo.length) {
    const img = isPng(input.logo) ? await doc.embedPng(input.logo) : isJpeg(input.logo) ? await doc.embedJpg(input.logo) : null;
    if (!img) throw new Error("logo must be PNG or JPEG");
    const s = img.scaleToFit(80, 80);
    page.drawRectangle({ x: margin - 5, y: H - 120, width: 90, height: 90, color: rgb(1, 1, 1) });
    page.drawImage(img, { x: margin + (80 - s.width) / 2, y: H - 115 + (80 - s.height) / 2, width: s.width, height: s.height });
    textX = margin + 105;
  }
  page.drawText(t(input.issuerName, bold), { x: textX, y: H - 75, size: 20, font: bold, color: rgb(1, 1, 1), maxWidth: W - textX - margin });
  if (input.accreditationRef) {
    page.drawText(t(`${L.accreditation}: ${input.accreditationRef}`), { x: textX, y: H - 100, size: 10, font: regular, color: rgb(1, 1, 1) });
  }

  // Title
  const title = t(L.title, bold);
  page.drawText(title, { x: (W - bold.widthOfTextAtSize(title, 34)) / 2, y: H - 210, size: 34, font: bold, color: colour });

  // Holder
  const centre = (s: string, f: PDFFont, size: number, y: number, c = rgb(0.1, 0.1, 0.1)) => {
    const txt = t(s, f);
    page.drawText(txt, { x: Math.max(margin, (W - f.widthOfTextAtSize(txt, size)) / 2), y, size, font: f, color: c, maxWidth: W - 2 * margin });
  };
  centre(L.awarded, regular, 13, H - 260, rgb(0.35, 0.35, 0.35));
  centre(input.holderName, bold, 28, H - 300);

  // Details
  const rows: [string, string][] = [
    [L.programme, input.programme],
    [L.grade, input.grade],
    [L.issuedOn, input.issuedOn],
  ];
  if (input.expiresOn) rows.push([L.expiresOn, input.expiresOn]);
  let y = H - 370;
  for (const [k, v] of rows) {
    page.drawText(t(k), { x: 140, y, size: 12, font: regular, color: rgb(0.35, 0.35, 0.35) });
    page.drawText(t(v, bold), { x: 260, y, size: 13, font: bold, color: rgb(0.1, 0.1, 0.1), maxWidth: W - 260 - margin });
    y -= 28;
  }

  // Verification block: QR + code + URL
  const qrSize = 150;
  const qrY = 90;
  drawQr(page, input.verifyUrl, margin, qrY, qrSize);
  const infoX = margin + qrSize + 20;
  page.drawText(t(L.code), { x: infoX, y: qrY + qrSize - 20, size: 11, font: regular, color: rgb(0.35, 0.35, 0.35) });
  page.drawText(t(input.code, bold), { x: infoX, y: qrY + qrSize - 45, size: 20, font: bold, color: colour });
  page.drawText(t(L.scan), { x: infoX, y: qrY + qrSize - 75, size: 9, font: regular, color: rgb(0.35, 0.35, 0.35), maxWidth: W - infoX - margin, lineHeight: 12 });
  page.drawText(t(input.verifyUrl), { x: infoX, y: qrY + 30, size: 9, font: regular, color: colour, maxWidth: W - infoX - margin });

  return doc.save({ useObjectStreams: false, addDefaultPage: false, updateFieldAppearances: false });
}
