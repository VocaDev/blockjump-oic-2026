# Idea 1: Certificate SaaS (C1)

Status: **lead idea, not locked.** Shaped by UIBM's reply and the [certificates landscape](LANDSCAPE.md). The full list is in [ALL-IDEAS.md](ALL-IDEAS.md). Rules and tools: [REGISTRY.md](REGISTRY.md).

## One line

**From an English course to a UIBM diploma: one scan tells you if it's real or forged.**

Albanian: *"Nga kursi i anglishtes deri te diploma e UIBM-së: një skanim të thotë a është e vërtetë apo e falsifikuar."*

## The problem (checked ✅)

- Kosovo has **no central register and no instant check** for diplomas or course certificates; people use notarised paper copies ✅ (WeBER brief, Dec 2025).
- **KEK, Dec 2024:** HR had to send **471 candidates'** diplomas to schools to check by hand; one school said the documents "were not issued by this institution" ✅.
- **Prizren, Aug 2026:** an unaccredited centre allegedly issued ~1,679 vocational diplomas at ~€300 each ✅.
- **Visas:** fake German-language certificates top the police list of forged visa documents (2023) ✅.
- **UIBM:** its SMU verifies by the graduate's **personal number**. UIBM's coordinator (26 Nov) calls C1 "shumë relevante dhe e nevojshme" (very relevant and needed) and offers to work with us.
- A course certificate today (for example a friend's English course) is a paper anyone can photocopy or remake.

## The product

A SaaS where **course providers, academies, training centres and universities** issue their certificates. We make them **unforgeable** (not uncopyable): a photocopy still points to the real holder, a changed name or grade turns red, an invented one isn't found.

1. **Provider joins.** We check its AKK accreditation (or university status); it gets its own signing key in our app.
2. **Issues a certificate** (one, or a CSV batch). We sign it, register it in the Compellio Registry, and produce a PDF and a print layout with **QR + short code**. The provider keeps its stamp and signature on paper.
3. **Anyone scans**, no login, no wallet, in **Albanian / English / German**:
   - 🟢 valid · 🔴 forged, edited or revoked · 🟠 dated later than it claims
   - "was the provider accredited **on that date**?"
   - the holder's name, to match with the ID card; extra fields only if the graduate shares them.
4. **HR bulk check:** upload a list of codes and get a table of green/red (the KEK case).
5. **Revoke or correct** = a new version; the history stays readable, even if the provider closes.

## Compellio Registry use (works with the local limits)

| Record | Versions | Private parts | Search |
|---|---|---|---|
| `ISSUER` per provider | accredited → suspended → restored | contact details | unique issuer tag |
| `CERT` per certificate | issued → corrected → revoked | name, ID number, grade as salted fingerprints | issuer tag + code, filtered in the app |

- Each version's checksum sits on-chain; the check page reads it straight from the record's contract, so nobody has to trust us.
- Built-in hidden fields, `DELETE` and field search don't work locally, so we hide fields in our app, never demo delete, and search by unique tags. One write at a time, so we queue.
- Demo video on the Etherlink Shadownet testnet, so the timestamps prove something to outsiders. See [REGISTRY.md](REGISTRY.md).

## Why blockchain (for a sceptical judge)

Many issuers (UIBM, private centres, language schools) and no shared register. A normal database run by us would only move the trust to us. With checksums on a public chain, **even we can't quietly change or backdate a certificate**, and proof survives if a provider (or we) shut down.

## Who pays

- **Providers** pay per certificate or monthly (they gain credibility and save phone calls); **checking is free**.
- **Pilot:** UIBM (diplomas and certificates), then private trainers and language schools.
- **Competitors:** Accredible ($45/month, has blockchain) ✅, Sertifier (free to 25, $750/year for 500) ✅; no local competitor found. Prices read 26 Nov 2026, details in [LANDSCAPE.md](LANDSCAPE.md).
- **Our edge:** paper-first QR, Albanian, AKK issuer check, "valid on that date", local pilot, priced for small Kosovo providers.

## 2-minute demo

1. KEK story on screen: "471 diplomas checked by hand."
2. UIBM issues a diploma; a language school issues a B2 certificate; both printed with QR.
3. Employer scans the paper: green, name matches the ID.
4. Forger edits the grade on a PDF: red. Invented certificate: not found.
5. A suspended training centre: "valid today, but not on 16 Oct".
6. HR uploads 30 codes: 29 green, 1 red in seconds.
7. Close: UIBM's interest, price, "built on Compellio Registry".

## Honest limits

- A dishonest accredited provider can still certify someone who never attended.
- The local Registry signs with one wallet, so issuer identity comes from each provider's key in our app (say so in the report).
- Challenge 1 is probably the most crowded track (a guess).

## Next

- [ ] Reply to UIBM's coordinator: meeting, a sample document without personal data, letter of interest by 10 Dec.
- [ ] 2-3 private providers (language school, ICT academy) for a second letter.
- [ ] Day-1 Registry test (needs Docker installed).
