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
| 2 | Publiko | C3 | Private, tamper-evident results lists: each student finds their row with a private code; silent edits show as new versions. | ⚪ off shortlist 5 Dec |
| 3 | Zarfi | C3 | Sealed exam papers with signed handovers and per-copy variant IDs, so a leaked photo points to the copy. | ⚪ off shortlist 5 Dec |
| 4 | Pastër | C2 | Fresh-milk passport: litres from farms vs litres needed for the output. Teammate review recommends it first (PR #1). | ⚪ off shortlist 5 Dec |
| 5 | NotaGjurmë | C3 | Signed grade history: every grade and later change is a version; the nightly check flags database edits. Removed from the shortlist by the team lead, 29 Nov; could be Publiko phase 2. | ⚪ |
| 6 | StafiKyç | C1 | In tenders the engineer signs that he works for this bidder; past clients sign references. Removed from the shortlist by the team lead, 29 Nov; could become Ura's tender mode. | ⚪ |
| 7 | Tender file check | C1 | Committee scans each document in a bid and sees if it was valid on the deadline date. Combines Ura + CertPass + StafiKyç. Added by a teammate (PR #1) as the backup to Pastër; not scored yet, so ⚪. | ⚪ |
| 8 | OraZero | C3 | Incident clock for financial firms: the Central Bank checks its 4-hour reporting rule itself. Plan in [ORAZERO.md](ORAZERO.md). | 🟢 Top 3 (5 Dec) |
| 9 | CertPass | C2 | Product passport whose test certificates come from the certifier's own record; "valid on shipping day?" is answered. | ⚪ |
| 10 | Trungu | C2 | Timber passport for the EU deforestation rule; real law, but wood is only €5M of Kosovo's EU exports. | ⚪ |
| 11 | ReleaseSeal | C3 | Release evidence and flaw clock for software exporters; Rekor already does the core. | ⚪ |
| 12 | AccessTrail | C3 | Sealed access grants and hourly log fingerprints for IT exporters; no local abuse case, overlaps OraZero. | ⚪ |
| 13 | ArkivSeal | C3 | Freeze archive boxes so "old" forged documents can't appear later; buyer is the government. | 🟢 now Gjurma e Pronës (teammate, PR #3) |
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
| 30 | Pranimi | C3 | Vendor and client co-sign the exact build tested and accepted; a swapped build turns red. | ⚪ honorable mention; buyers mostly abroad |
| 31 | Origjinali | C3 | Full write-up: [C3-NEW-IDEAS.md](C3-NEW-IDEAS.md). Newsrooms and public figures register originals (SHA-256 + perceptual hash); anyone uploads a viral clip and sees "aired by RTK, unchanged", "changed here" or "not in register". Cases: RTK/KTV deepfake health scams (Feb 2026), AI election fakes (Jun 2026). | ⚪ |
| 32 | IBAN-Roja | C3 | Supplier bank account as a versioned record; a payer sees "this IBAN was added 2 hours ago" before paying. Against invoice fraud; hook: Kosovo's SEPA application and EU Verification of Payee. | ⚪ |
| 33 | Vula Zyrtare | C3 | Institutions register each official SMS/email campaign and case number; citizens check if "Police" really sent it. Cases: fake police emails (Nov 2025), fake traffic-fine SMS (Jun 2026). Better as an Origjinali feature. | ⚪ |
| 34 | Kopja e Pastër | C3 | Nightly Merkle root of backups anchored; after ransomware, shows the last clean backup and whether "leaked" files are real. Case: KFC Kosova (Aug 2026). Overlaps KutiaZezë and Rikthimi. | ⚪ |
