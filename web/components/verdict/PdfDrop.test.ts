import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PdfDrop } from "./PdfDrop";

const html = (neutral: boolean) =>
  renderToStaticMarkup(createElement(PdfDrop, { file: { name: "a.pdf", bytes: new Uint8Array() }, onFile: () => undefined, pdfResult: "match_latest", neutral }));

describe("PdfDrop result colour", () => {
  it("is green for a trusted record and neutral under a red verdict", () => {
    expect(html(false)).toContain("vr-ok");
    expect(html(true)).not.toContain("vr-ok");
    expect(html(true)).not.toContain("vr-bad");
  });
});
