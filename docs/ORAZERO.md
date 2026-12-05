# OraZero (C3, Cybersecurity)

> **Update, 5 Dec 2026: what changes with the local Registry**
>
> - Hide private fields in the app (salted hashes), not with the Registry's built-in hidden fields.
> - No `DELETE` demo, because it does nothing locally. A correction or revocation is a new version.
> - Search by unique tags, then filter in the app.
> - Per-person signatures are added in the app, because the local Registry signs with one wallet.
> - Send canonical JSON so the checksums match.
> - Chain versions start at 0, Registry versions at 1.
> - Film the demo on the Etherlink Shadownet testnet.
> - BCBCTI is an optional add-on (it is on the cut list below).

✅ = source page or file read. Other ideas: [PROMISING-IDEAS.md](PROMISING-IDEAS.md). Research: [RESEARCH.md](RESEARCH.md). Registry notes: [REGISTRY.md](REGISTRY.md).

Status: Top 3 (5 Dec). Not locked.

## Pitch

**OraZero:** a cyber-incident clock for Kosovo banks and financial firms that nobody can reset. The incident timeline and evidence go into the Compellio Registry, so the Central Bank (CBK) can check the 4-hour reporting rule itself without seeing customer data.

## Why it is strong

- **A rule forces it:** CBK Regulation on Information Systems and Cyber Risk Management, approved 29 Aug 2025, compliance from **1 Jun 2026** (Art 67) ✅. Art 31.10: report to the CBK **within 4 h of discovery**, interim report within 72 h, final within 30 days ✅.
- **Covers** (Art 1.2/1.11) banks, microfinance, non-bank FIs, insurers, pension funds and crypto operators ✅. Excluded: FX-only firms and insurance intermediaries.
- **The CBK form asks for exactly this:** Annex 1 is signed by the CISO and asks for "time of incident and time of discovery", sent to dmsi@bqk-kos.org ✅. Annex 2 Q16 asks for the chain of custody and Q17 for the evidence incl. logs ✅.
- **Second clock:** the payment-provider rule (29 Jun 2026, Art 4) ✅ gives 24 h from discovery to classify, then 4 h *from classification as major* to report, 3 working days for the interim (only if not recovered), and 20 working days after return to normal for the final.
- **70% of the score:** the timeline *is* the Registry version history, so `PUT`, version `GET` and `find` do real work (but see the local Registry limits in [REGISTRY.md](REGISTRY.md)). **30%:** a rule in force, a budget (finance), a named signer (CISO) and verifier (CBK). It also fixes the lowest jury score of an earlier hackathon, opportunity size 7.0 ✅.
- **Beats:** SAGE Clock (no Kosovo deadline, vague buyer), Gati (Compellio's AlmaMint turf; needs 3 issuers in 19 days), Trungu (small export value, see [RESEARCH.md](RESEARCH.md)).

## Why blockchain

The untrusted party is the reporting firm itself and anyone with admin rights in it: under pressure the easy fix is to start the 4-hour clock later or lose a log line. Each version's checksum sits on a public chain that neither the bank, we nor Compellio can rewrite.

**Honest limit:** the chain proves a record existed *no later than* a time; the hourly log seals catch a late-opened incident.

## Registry map

| Record | Versions | Hidden (`_sd`) | Searched by |
|---|---|---|---|
| Incident `INC-{fi}-{n}` | detected → classified → 2 approvals → 4 h report → 72 h → 30 d → closed | IPs, hosts, impact, names | status, category, deadline state |
| Log seal `LOG-{sys}-{day}` | one fingerprint per hour | none | batch root |
| Evidence `EVD-{inc}-{n}` | collected → handed over → analysed | location, handlers | incident, sha256 |

The verifier page reads `checksum(v)` and `total()` straight from each record's contract ✅, so it trusts neither us nor Compellio. Salts are generated but not held by the Registry ✅: we store them. Only fingerprints and form fields leave the bank.

## Demo (2:00)

1. Art 31.10 on screen: "4 hours. Today the proof is an email."
2. 02:14, mock bank: SAGE flags a password-guessing attack; hourly log seals already ticking.
3. Incident created, analyst + CISO approve (versions), CBK form sealed: "4 h met, 1 h 52 m".
4. A rogue admin moves discovery to 04:30, deletes a log line → the QR verifier turns red. (Never demo `DELETE`: with the local Registry it does nothing, so show the red from the edited record instead.)
5. CBK view: only the required fields; `find` "open past 72 h" → 1 hit.
6. Evidence handed to forensics = new version (Annex 2 Q16). Close on the letter, the price, DORA.

## MVP (~19 days, build freeze 10 Dec; exams 5 and 8 Dec)

- **Must:**
  - a stand-in Registry with the same interface from day 1
  - 3 record types
  - two-person approval
  - both clocks
  - hourly log sealer (1 min = 1 h in the demo)
  - CBK form PDF with QR + verifier page
  - CBK view with 2 `find` queries
  - tamper script for the video
- **Cut:** real log connectors, email to CBK, multi-firm login, BCBCTI, AI triage, mobile, e-signatures.
- **SAGE reuse:** new repo; SAGE only sends one JSON alert to a webhook, credited in the README. Keep AI out of the core: Art 61.13 says AI in critical functions "should require prior regulatory approval" ✅. Get written OK from the teammates who built SAGE.

## Buyer and money

- **Signer:** the CISO (Art 4.8 requires one, though a firm may decide not to appoint one under Art 3 if it ensures enough expertise ✅), with the compliance head.
- **Price idea:** ~€400/month small firm, ~€1,200/month bank, + €1,500 setup, Registry credits included. Later: Western Balkans, EU DORA (same 4 h shape; Luxembourg is a DORA market).
- **Letter of interest before 13 Dec** (non-binding, "evaluate a 3-month pilot in Q1 2027", draft in Albanian attached). Doors, best odds first:
  1. small firms without group IT (microfinance, insurers, pension trust KPST)
  2. domestic banks
  3. the Kosovo Banking Association, for a call and quote
  4. a UMIB information-security professor and UMIB alumni in bank IT
  5. Kutia only for intros
  6. contacts from the earlier hackathon, for a practitioner quote
- **Schedule:** 15 asks with a 60-second mock-up by Fri 27 Nov · follow-up 2 Dec · 3 calls by 6 Dec · letter by 10 Dec. No letter = named practitioner quotes, said honestly.

## Risks

1. Registry gaps (checksum formula, block time per version, whether `find` covers hidden fields). → Build on the stand-in; run a 5-call test the first hour with the real Registry.
2. No named letter. → 15 parallel asks, small firms first; never claim a letter we don't have.
3. "A timestamp service would do" / "recycled" / "banks won't send data out". → Half a page on why RFC 3161 or write-once storage falls short; a new-vs-reused table; only fingerprints leave the bank.

## Still to check

- Bank count (11 banks, 8 foreign-owned, per CBK May 2025 report): ❓ not reached.
- Registry details above; DORA timings; UMIB eligibility; reuse rules for the earlier hackathon code; jury and sponsors.
