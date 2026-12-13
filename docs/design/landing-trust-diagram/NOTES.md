# Landing trust diagram (V1)

Mockup for the landing section "Siguria dhe autenticiteti". Genti picked V1. Open `diagram-v1.html` in a browser (fonts load from `assets/fonts/`, so keep the folder together). It is plain HTML, CSS and about 15 lines of JS. It is a drawing of the idea, not final code.

Screenshots: `diagram-v1-1440-start.png`, `-mid.png`, `-end.png`, `-reduced.png`, and `diagram-v1-375-end.png`.

## What it replaces

The bento in `web/app/_landing/Landing.tsx`, the section `id="siguria"` (lines 127-170 on main): one big chain card and four icon cards.

Files to touch:
- `web/app/_landing/Landing.tsx`: replace the `#siguria` block, drop the `s-bento` markup and any lucide imports that become unused.
- `web/app/_landing/landing.css`: replace the `.s-*` rules (lines 141-159) and the `#siguria` fit rules (lines 240-244). The CSS in the mockup is self-contained and uses the existing tokens.
- New `web/app/_landing/Diagram.tsx`, a client component. One `IntersectionObserver` (`rootMargin: "0px 0px -30% 0px"`) adds the `play` class to the wrapper. The replay button removes and re-adds it. Add the `js` class only when `prefers-reduced-motion` is not set. The `<script>` at the bottom of the mockup shows the mechanism.
- Strings are inline `L("sq","en")` pairs in the landing, so every string needs an English version too (not written yet).

## What it does

Four steps on one line, then a fork into three outcomes: E vlefshme, Nuk është skedari origjinal, E revokuar. It plays once when scrolled into view (about 8 s), then rests on the final state. "Shiko përsëri" replays it. With reduced motion it shows the final state and no button. At 375 px it is one vertical rail. No loops.

## Rules to keep

No sparkle or stars, no uppercase eyebrow, no icon-in-square card grid, no glow, no "ILUSTRIM" tag. The product name is Diplomark.

## Copy overclaims already fixed in the mockup

The old section said things the system does not do. Do not bring them back:
- "Diplomarku nuk është burim besimi; edhe një server i komprometuar nuk mund ta kalojë një falsifikim." Not true: if the browser cannot reach the chain RPC, it falls back to the platform's own `/api/rpc` pass-through (`lib/verify/chain.ts`), and the verification code itself is served by our server. What is true: the record text the server sends is re-hashed, so a server cannot change a record unnoticed. The mockup says only that the browser recomputes the fingerprint and compares it with the public registry.
- "Besimi nuk vjen nga serveri ynë. Vjen nga matematika." Too absolute. Who counts as a verified school is set by the Verifier role and written by the Registry wallet. The name check is answered by our server (the salt stays in our database). In the pilot the platform holds the school's signing key.
- "Nëse ndryshon edhe një shkronjë, gjurma nuk përputhet më." True only when the PDF is dropped. A QR or code alone checks the record, not the paper. The mockup says: "QR-ja kontrollon regjistrin; PDF-ja kontrollon edhe letrën."
- "Akreditimi i asaj dite". Stale. The model is now "verified" (NUI at ARBK plus email domain), and accreditation is optional. The mockup says: "Shkolla është e verifikuar: NUI-n dhe emailin e saj i kontrollon një verifikues." (The hero lead in `Landing.tsx` may still use the old wording. Worth a look.)
- "Emri, data e lindjes dhe nota nuk dalin në regjistrin publik." Needs care. Name and date of birth are a salted hash. The grade is bound only through the PDF hash. Programme, issue date and school are public. The mockup says: "Nuk ka emër, datëlindje apo notë."
- "Prova ... kudo dhe kurdo." Soft. Re-checking still needs the chain to be reachable. The mockup says: "sa kohë regjistri arrihet."
- The "ILUSTRIM" tag and the uppercase eyebrow are gone.

The footer states what it does not prove: "Çfarë nuk provon: që studenti e meritoi notën."

## Caveat: what the chain really stores

The diagram says "gjurma e dokumentit" to keep it simple. Precisely: the chain stores a checksum of the registry record, and that record includes the PDF's SHA-256 (`pdfSha256`), the holder hash, the programme, the issue date and the status (`lib/tar/index.ts`). It does not store the PDF hash on its own.

The precise answer for a blockchain judge: the verifier hashes the PDF in the browser, checks that it equals `pdfSha256` in the record, then hashes the record and checks that against the checksum on the chain. Change one letter in the PDF and the first check fails. Change the record and the second fails.

The two hashes in the mockup are real SHA-256 values of a demo text, not on-chain values. If asked, say "shembull" (example).

## Check before merging

- sq and en strings
- 375 px (no horizontal scroll)
- reduced motion shows the final state
- old section and unused CSS removed
- screenshot in the PR
