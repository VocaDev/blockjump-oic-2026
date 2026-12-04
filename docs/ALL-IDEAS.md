# All ideas

Every idea the team has raised, in one table. Shortlist with full cards: [PROMISING-IDEAS.md](PROMISING-IDEAS.md). Research: [RESEARCH.md](RESEARCH.md).

> **How it works**
>
> 1. Anyone adds an idea as a **new row** at the bottom (status ⚪ new).
> 2. The team discusses it.
> 3. Promising ideas get 🟢 and a full card in [PROMISING-IDEAS.md](PROMISING-IDEAS.md).
> 4. Dropped ideas get 🔴 plus a one-line reason. **Never delete rows.**

Status: ⚪ new or maybe · 🟢 promising · 🔴 dropped.

| # | Idea | Challenge | One line | Status |
|---|---|---|---|---|
| 1 | Ura (certificate bridge, ex Certificate SaaS) | C1 | Portal with two sides: issuers register certificates after the portal checks them; verifiers scan or bulk-check for free (valid, forged, revoked, backdated). Add-ons: German pack, CPD for health chambers. | 🟢 |
| 2 | Publiko | C3 | Private, tamper-evident results lists: each student finds their row with a private code; silent edits show as new versions. | 🟢 |
| 3 | Zarfi | C3 | Sealed exam papers with signed handovers and per-copy variant IDs, so a leaked photo points to the copy. | 🟢 |
| 4 | Pastër | C2 | Fresh-milk passport: litres from farms vs litres needed for the output. Teammate review recommends it first (PR #1). | 🟢 |
| 5 | NotaGjurmë | C3 | Signed grade history: every grade and later change is a version; the nightly check flags database edits. Removed from the shortlist by the team lead, 29 Nov; could be Publiko phase 2. | ⚪ |
| 6 | StafiKyç | C1 | In tenders the engineer signs that he works for this bidder; past clients sign references. Removed from the shortlist by the team lead, 29 Nov; could become Ura's tender mode. | ⚪ |
| 7 | Tender file check | C1 | Committee scans each document in a bid and sees if it was valid on the deadline date. Combines Ura + CertPass + StafiKyç. Added by a teammate (PR #1) as the backup to Pastër; not scored yet, so ⚪. | ⚪ |
| 8 | OraZero | C3 | Incident clock for financial firms: the Central Bank checks its 4-hour reporting rule itself. Plan in [ORAZERO.md](ORAZERO.md). | ⚪ |
| 9 | CertPass | C2 | Product passport whose test certificates come from the certifier's own record; "valid on shipping day?" is answered. | ⚪ |
| 10 | Trungu | C2 | Timber passport for the EU deforestation rule; real law, but wood is only €5M of Kosovo's EU exports. | ⚪ |
| 11 | ReleaseSeal | C3 | Release evidence and flaw clock for software exporters; Rekor already does the core. | ⚪ |
| 12 | AccessTrail | C3 | Sealed access grants and hourly log fingerprints for IT exporters; no local abuse case, overlaps OraZero. | ⚪ |
| 13 | ArkivSeal | C3 | Freeze archive boxes so "old" forged documents can't appear later; buyer is the government. | ⚪ |
| 14 | KutiaZezë | C3 | "Black box" for server and admin logs, anchored every 10-60 minutes; judges may say standard log tools suffice. | ⚪ |
| 15 | Gati | C1 | Germany-ready nurse dossier from three issuers; real route but needs three issuers to join. | ⚪ |
| 16 | Plain UMIB diploma checker | C1 | Dropped: a copy of what the university's own system already does (the upgrade lives in Ura, #1). | 🔴 |
| 17 | TezaLog | C1 | Dropped: a bought thesis is false from version 1, so the clock doesn't catch it. | 🔴 |
| 18 | FitSeal | C1 | Dropped: can't prove the person was present. | 🔴 |
| 19 | Kaska | C1 | Dropped: backdating of training certificates is unproven. | 🔴 |
| 20 | BugNotary | C3 | Dropped: no payer. | 🔴 |
| 21 | Election tally seal | C3 | Dropped: the cheaters make the first record, so sealing it freezes the false number. | 🔴 |
| 22 | Used-car mileage passport | C2 | Dropped: cars arrive already clocked, so the first local reading can be fake. | 🔴 |
| 23 | CBAM steel | C2 | Dropped: out of scope. | 🔴 |
| 24 | BanderolPass | C2 | Dropped: the state owns the medicine strips and plans its own tracking, so "why blockchain" is weak. | 🔴 |
| 25 | Furniture passport | C2 | Dropped: the EU rules are years away. | 🔴 |
| 26 | Threat-sharing ledger | C3 | Dropped: banks already use MISP, and there is little of our own work to show. | 🔴 |
| 27 | SAGE Clock | C3 | Merged into OraZero: same product, weaker hook. | 🔴 |
| 28 | PentestProof | C3 | Merged into OraZero: has a rule hook but no abuse case. | 🔴 |
| 29 | Filigran ID | C2 | Dropped: weakest "why blockchain", small market. | 🔴 |
| 34 | Bilanci Një | C1 or C3 | One set of financial statements a bank can verify: the auditor or licensed accountant seals the statements (salted hash per key line); the bank scans and sees "same as audited", "net profit does not match" or "restated in v2". Card: [TRINGA.md](TRINGA.md#4-ide-e-re-bilanci-një-pasqyra-financiare-e-vetme-që-banka-mund-ta-verifikojë). Numbered 34 because the C3 branch adds 30-33. | ⚪ |
| 35 | Dosja e Gjallë e Kandidatit | C1 | Driving-licence candidate file as one TAR: every lesson (co-confirmed by the candidate by QR/OTP), medical and first-aid certificate hash, test results and later revocation are versions. Cases: Operation PATENTA (May 2025), Mitrovica instructor arrest (Jan 2025). Card: [TRINGA.md#pjesa-b-tri-mega-ide-të-reja](TRINGA.md#pjesa-b-tri-mega-ide-të-reja). | ⚪ |
| 36 | SpecPass | C2 | Export-lot passport for Kosovo paprika, ground pepper and ajvar behind the new 381 barcode: farmer creates the lot, lab result, packing, shipment and recall are versions. Cases: 4 EU RASFF border rejections 2025-2026 (ochratoxin, carbofuran, nickel). Card: [TRINGA.md#pjesa-b-tri-mega-ide-të-reja](TRINGA.md#pjesa-b-tri-mega-ide-të-reja). | ⚪ |
| 37 | Gjurma e Pronës | C3 | Property paper trail: courts, archives, PAK and notaries register what they issue; one TAR per parcel and per archive register page; a notary drops a PDF and sees green, amber or red. Cases: Veternik €12M land (2025), PAK forgery network (Nov 2025), €1.58M fake-passport sale (Feb 2026). Extends ArkivSeal (#13). Card: [TRINGA.md#pjesa-b-tri-mega-ide-të-reja](TRINGA.md#pjesa-b-tri-mega-ide-të-reja). | ⚪ |
