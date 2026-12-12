import { degrees, PDFDocument } from "pdf-lib";
import { MAX_BACKGROUND } from "./layout";

/** Embed the visible artwork on a clean page, respecting the crop box and rotation.
 * Fields are subsequently placed in the same top-left coordinates shown in the editor. */
export async function prepareBackground(bytes: Uint8Array): Promise<Uint8Array> {
  if (bytes.length > MAX_BACKGROUND) throw new Error("Choose a PDF of 4 MB or less.");
  let source: PDFDocument;
  try {
    source = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch {
    throw new Error("Choose a readable PDF without a password.");
  }
  if (source.getPageCount() !== 1) throw new Error("The certificate design must contain one page.");
  const [page] = source.getPages();
  const { x, y, width, height } = page.getCropBox();
  if (![width, height].every((v) => Number.isFinite(v) && v >= 72 && v <= 3600))
    throw new Error("Use a design between 1 and 50 inches on each side.");
  const turn = ((page.getRotation().angle % 360) + 360) % 360;
  const rotated = turn === 90 || turn === 270;
  const clean = await PDFDocument.create({ updateMetadata: false });
  const output = clean.addPage(rotated ? [height, width] : [width, height]);
  if (source.getForm().getFields().length) source.getForm().flatten();
  if (page.node.Contents()) {
    const artwork = await clean.embedPage(page, { left: x, bottom: y, right: x + width, top: y + height });
    output.drawPage(artwork, {
      rotate: degrees(-turn),
      x: turn === 180 ? width : turn === 270 ? height : 0,
      y: turn === 90 ? width : turn === 180 ? height : 0,
    });
  }
  return clean.save({ useObjectStreams: false });
}
