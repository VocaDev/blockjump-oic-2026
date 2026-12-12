import { createHash } from "node:crypto";
import { inflateSync } from "node:zlib";
import { PDFDocument, PDFName, PDFRawStream, degrees } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { prepareBackground } from "./background";
import { defaultLayout, validLayout } from "./layout";
import { archiveTemplate, createTemplate, findTemplate, listTemplates, reviseTemplate } from "./store";

const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const input = {
  code: "URA-7K2M-9QXD", holderName: "Arta K.", grade: "9.3", programme: "Applied Maths",
  issuedOn: "2026-12-12", expiresOn: "2028-12-12", issuerName: "School A", verifyUrl: "https://example.org/v/URA-7K2M-9QXD",
};

async function design() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([700, 500]);
  page.drawText("School artwork", { x: 200, y: 250 });
  page.setCropBox(20, 30, 640, 450);
  page.setRotation(degrees(90));
  return prepareBackground(await doc.save());
}

async function pageCommands(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  return doc.context.enumerateIndirectObjects().flatMap(([, stream]) => {
    if (!(stream instanceof PDFRawStream) || stream.dict.get(PDFName.of("Filter")) !== PDFName.of("FlateDecode")) return [];
    return [inflateSync(stream.getContents()).toString("latin1")];
  }).join("\n");
}

describe("reusable school designs", () => {
  it("keeps the visible page, prints student details and produces a distinct repeatable fingerprint per certificate", async () => {
    const background = await design();
    const template = { background, layout: defaultLayout };
    const original = await renderCertificatePdf(input, template);
    const doc = await PDFDocument.load(original);
    expect(doc.getPageCount()).toBe(1);
    expect(doc.getPage(0).getSize()).toEqual({ width: 450, height: 640 });
    const content = await pageCommands(original);
    for (const text of ["School artwork", input.holderName, input.programme, input.grade, input.issuedOn, input.expiresOn, input.code]) {
      expect(content).toContain(Buffer.from(text).toString("hex").toUpperCase());
    }
    expect(sha(await renderCertificatePdf(input, template))).toBe(sha(original));
    for (const change of [{ grade: "10" }, { holderName: "Diona L." }, { code: "URA-ABCD-2345", verifyUrl: "https://example.org/v/URA-ABCD-2345" }])
      expect(sha(await renderCertificatePdf({ ...input, ...change }, template))).not.toBe(sha(original));
    expect(await pageCommands(await renderCertificatePdf({ ...input, expiresOn: undefined }, template)))
      .not.toContain(Buffer.from(input.expiresOn).toString("hex").toUpperCase());
    const moved = { ...defaultLayout, qr: { ...defaultLayout.qr, x: 20 } };
    expect(sha(await renderCertificatePdf(input, { background, layout: moved }))).not.toBe(sha(original));
  });

  it("accepts blank pages and rejects multi-page files, unreadable PDFs and invalid placement", async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    await expect(prepareBackground(await doc.save())).resolves.toBeInstanceOf(Uint8Array);
    doc.addPage();
    await expect(prepareBackground(await doc.save())).rejects.toThrow(/one page/);
    await expect(prepareBackground(new Uint8Array([0, 1]))).rejects.toThrow(/readable PDF/);
    expect(validLayout(defaultLayout)).toBe(true);
    expect(validLayout({ ...defaultLayout, grade: { x: 20, y: -1, size: 12 } })).toBe(false);
    expect(validLayout({ ...defaultLayout, qr: { x: 50, y: 50, size: 9 } })).toBe(false);
  });

  it("scopes all operations by school and keeps archived revisions for corrections", async () => {
    const original = await createTemplate(null, "A", "Math", defaultLayout, await design());
    expect(await listTemplates(null, "B")).not.toContainEqual(original);
    expect(await findTemplate(null, "B", original.id, true)).toBeNull();
    expect(await reviseTemplate(null, "B", original.id, "New", defaultLayout)).toBeNull();
    expect(await archiveTemplate(null, "B", original.id)).toBe(false);
    const layout = { ...defaultLayout, code: { ...defaultLayout.code, x: 28 } };
    const updated = await reviseTemplate(null, "A", original.id, "Math v2", layout);
    expect(updated?.id).not.toEqual(original.id);
    expect(await listTemplates(null, "A")).toContainEqual(updated);
    expect(await findTemplate(null, "A", original.id)).toBeNull();
    expect((await findTemplate(null, "A", original.id, true))?.layout).toEqual(defaultLayout);
    expect(await archiveTemplate(null, "A", updated!.id)).toBe(true);
    expect(await findTemplate(null, "A", updated!.id)).toBeNull();
  });
});
