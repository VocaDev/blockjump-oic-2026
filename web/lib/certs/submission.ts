import { PDFDocument } from "pdf-lib";
import type { NextRequest } from "next/server";
import { apiError, readJson } from "@/lib/api/server";
import { HttpError } from "./service";

const MAX_PDF = 10 * 1024 * 1024;
const MAX_FORM = MAX_PDF + 64 * 1024;

/** Keep JSON callers working and accept an issuer's original bytes alongside the same metadata. */
async function parseSubmission<T>(req: NextRequest): Promise<{ body: T | null; pdf?: Uint8Array }> {
  if (!req.headers.get("content-type")?.startsWith("multipart/form-data"))
    return { body: await readJson<T>(req) };

  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, "missing_pdf", "Choose a PDF file");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    size += part.value.byteLength;
    if (size > MAX_FORM) {
      await reader.cancel();
      throw new HttpError(413, "file_too_large", "Choose a PDF of up to 10 MB");
    }
    chunks.push(part.value);
  }

  try {
    const response = new Response(Buffer.concat(chunks), { headers: { "content-type": req.headers.get("content-type")! } });
    const form = await response.formData();
    const file = form.get("file");
    const metadata = form.get("metadata");
    if (typeof metadata !== "string" || !file || typeof file === "string")
      throw new HttpError(400, "missing_pdf", "Include the PDF and the certificate details");
    if (file.size > MAX_PDF) throw new HttpError(413, "file_too_large", "Choose a PDF of up to 10 MB");
    const pdf = new Uint8Array(await file.arrayBuffer());
    if (Buffer.from(pdf.subarray(0, 5)).toString("ascii") !== "%PDF-")
      throw new HttpError(400, "invalid_pdf", "Choose a readable, unencrypted PDF");
    const document = await PDFDocument.load(pdf, { updateMetadata: false });
    if (!document.getPageCount()) throw new Error("empty PDF");
    return { body: JSON.parse(metadata) as T, pdf };
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, "invalid_pdf", "Could not read the PDF or its details. Choose an unencrypted PDF.");
  }
}

export async function readSubmission<T>(req: NextRequest) {
  try {
    return await parseSubmission<T>(req);
  } catch (err) {
    if (err instanceof HttpError) return apiError(err.status, err.code, err.message);
    throw err;
  }
}
