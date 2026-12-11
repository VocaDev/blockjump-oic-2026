# web/lib/pdf (F2, owner: Flutura)

`renderCertificatePdf(input): Promise<Uint8Array>` in `certificate.ts` makes the certificate PDF with a QR that opens `verifyUrl`.

**Deterministic:** the same input gives the same bytes every time (needed because `pdfSha256` goes into the CERT TAR).
Creation/modification dates come from `issuedOn`, producer/creator are fixed, there is no random document id,
no object streams, only built-in Helvetica fonts, and the QR is drawn as vector squares.

**Dependencies** (already in the approved stack): `pdf-lib`, `qrcode`. Tests: `vitest`, plus dev-only `jsqr`, `pngjs`, `@types/qrcode`
(Arianit adds them to `web/package.json`).

**Checked on 11 Dec (vitest 5.1.2, pdf-lib 1.17.1, qrcode 1.5.4):** 8/8 tests pass; the PDF rendered with `pdftoppm`
decodes with jsQR to the exact `verifyUrl`.

Characters outside WinAnsi (e.g. Chinese) are reduced to their base letter or `?`; Albanian and German letters print fine.
