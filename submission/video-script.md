# Diplomark: 2-minute demo video script (T4, Tringa)

**Length:** 1:55 target, 2:00 hard limit. **Target network:** Etherlink Shadownet (chain 127823) if rehearsed. For a local recording, label Anvil 31337 on screen and show the local record history. Only show an explorer link or claim a public transaction after verifying the receipt.
**Screens:** laptop (issuer, accreditor, employer) + a phone on mobile data for a verified public URL, or a desktop code check for the local-only rehearsal. Record the screen at 1920×1080; phone via screen mirroring.
**Voice:** English, calm, one sentence per action. Albanian subtitles optional.
**Never say or show in a headline:** "token", "mint", "blockchain verified". Chain details only in the Advanced panel.
**Must be said on camera (plan T8):** "The demo regulator is us; one wallet signs all writes."
Follows the 6-step demo story (`scripts/story.test.mjs`), step by step. If A8/T6 are cut, drop beat 6 and give its 15 s to beat 4.

| # | Time | Story step | What is on screen | What is said |
|---|---|---|---|---|
| 0 | 0:00–0:08 | Hook | Title card: "Diplomark: certificates anyone can check with one scan". Then a printed certificate. | "This certificate came with a job application. Was this exact PDF issued by the school, and is it still current?" |
| 1 | 0:08–0:30 | **Issue** | `/login` → choose "Shkolla ose kursi" in local demo mode, or sign in with the staff account on the hosted app → `/issuer/issue`: select a saved school design, then enter holder **Arta K.**, programme *Nursing Assistant (Level 4)*, grade, date → **Issue**. Result: code `DPM-…`, QR, "read back from the chain ✓". Download the PDF. | "Staff at Demo College A issue a certificate to Arta. Diplomark writes it to the Compellio Registry as a record and reads it back from the chain before it says 'issued'. The PDF carries a QR code." |
| 2 | 0:30–0:40 | **QR** | Phone camera scans the QR on the printed PDF → `/v/DPM-…` opens. No login. | "An employer scans the QR with any phone. No app, no account." |
| 3 | 0:40–0:55 | **Valid** | Green card "Valid: Demo College A was accredited on the day this was recorded". Tap **Advanced**: TAR id, v1, SHA-256 = checksum on chain ✓, block time, explorer link → opens the Shadownet explorer for 2 s. | "Green. The browser itself re-computed the fingerprint and compared it with the chain. Here is the record, the version, and the block time on the public Shadownet chain." |
| 4 | 0:55–1:20 | **Verdict changes** | (a) Open the PDF in an editor, change the grade, save, drop it on the verify page → red **Not valid**: "The file does not match the record." (b) Issuer opens another certificate → **Revoke**, reason "issued in error" → verify it: red **Revoked** with reason and time; Versions shows v1 still readable. (c) A corrected certificate: amber **Changed**. | "A forger edits the grade: red, the file does not match. The college revokes another certificate: red, with the reason and the time, and the first version stays readable. A corrected one shows amber." |
| 5 | 1:20–1:40 | **Valid on the day** | `/accreditor` → suspend **Demo College B**. Verify **B1** (recorded before): green + "Issuer today: suspended since …". Verify **B2** (recorded after): red **Issuer not accredited on the day**, Advanced shows the hash still matches. | "The accreditor suspends Demo College B. A certificate recorded before stays valid and says the college is suspended today. One recorded after is red, even though its fingerprint matches. The demo regulator is us; one wallet signs all writes." |
| 6 | 1:40–1:52 | **Bulk** | `/login` → "Punëdhënësi" → `/employer`: upload a 5-row Excel file → per-row results + name match → **Export for Excel** → "Saved checks" → "Activity log" shows the check. | "An employer checks a whole list at once: verdict and name match per row, saved, and logged." |
| 7 | 1:52–1:58 | Close | Language switch SQ → EN → DE on the verify page, then the end card: repo URL, hosted verify URL (if T7 is done), team names. | "In Albanian, English and German. Diplomark: one scan, in Kosovo and abroad." |

For a mobile-data scan, film on the live Render app after completing [the hosted setup](../docs/HOSTED-DEMO.md). Use the same permanent URL for issuing and scanning. If the team uses a static Vercel verifier, export and redeploy after each filmed write before recording its verification shot. Claim mobile verification abroad only after a successful mobile-data scan.

## Shot list / prep (night before)
- [ ] Shadownet seed done (A9); note the codes of B1, B2, the revoked and the corrected certificate from the seed log.
- [ ] One certificate PDF printed for the QR shot; one copy edited (grade changed) on the desktop for beat 4a.
- [ ] 5-row Excel file on the desktop (columns `code` and `holder_name`; `.xlsx` or `.csv` both read) with one valid, one revoked, one changed, one wrong name, one unknown code.
- [ ] Browser zoom 125 %, notifications off, demo accounts only, no real names anywhere.
- [ ] Phone on mobile data (not Wi-Fi) for beat 2.
- [ ] Rehearse once with a stopwatch; cut words before cutting beats.

## Upload
- `submission/video.mp4` (H.264, ≤ 2:00) + unlisted upload; check the link plays logged out (Z16 row 15).
