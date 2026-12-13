# Diplomark final cut: voice-over script

Voice: Microsoft Edge neural voice `en-US-AndrewMultilingualNeural`, `--rate=-3%`. One file per line (`vo-01` to `vo-12`). Each shot is timed to its line. About 230 words, target length 1:50 to 2:00. Every caption on screen is the line itself.

What the lines claim, checked against the code and `submission/report.md`:
- The browser re-computes the SHA-256 of the certificate **record** and compares it with the **checksum stored on the chain**. The PDF's own SHA-256 fingerprint is a field inside that record, and the browser hashes a dropped PDF and compares it to that field (`web/lib/chain/`, verify page "Advanced (for auditors)" and "Check the paper too").
- Revoking or correcting adds a **new version**; earlier versions stay readable on the chain.
- One platform wallet signs every Registry write in this demo; the regulator (accreditor) role is played by the team; school keys are platform-held in pilot mode.
- Business model, only as in the report: schools and training providers pay to issue (assumption, untested: first 250 a year free, then about EUR 0.50 to 1 each); employer checks stay free; pilot target is Kosovo course providers.

| # | Shot (approx.) | Voice-over line |
|---|---|---|
| 01 | 0:00-0:08 AI intro: print, HR, red X, logo | Printed at home. / Handed to HR. / Hired on a fake diploma. / Every diploma, proven in one scan. (four short files `vo-01a` to `vo-01d`, each placed on its caption beat) |
| 02 | 0:08-0:22 School demo login, fill in, check, "confirmed by the chain" | A school signs in, fills in the details and checks the PDF. One click registers it with the Compellio Registry, and Diplomark reads it back from the chain before it says done. |
| 03 | 0:22-0:32 Real explorer, the write transaction | Here is the record on the public Etherlink Shadownet explorer, a Tezos layer-two test network. This transaction wrote this certificate. (The filmed transaction is the creation of this certificate's own contract: Success, block 7822626.) |
| 04 | 0:32-0:40 Phone scan, verify page Valid | Anyone can scan the QR code on the certificate. No app, no account: the check opens in the browser. |
| 05 | 0:40-0:50 Advanced panel + hash diagram | In Advanced, your browser hashes the record itself and compares it with the checksum on the chain. The PDF's fingerprint is inside that record. |
| 06 | 0:50-1:02 One byte changed, drop the PDF, red | Change a single byte of the PDF and drop it in. The fingerprint no longer matches the record, so it turns red: not the original file. |
| 07 | 1:02-1:14 Revoke click, Revoked, version 1 still there | A school can revoke a certificate. That adds a new version, and version one stays readable. Nothing is erased. |
| 08 | 1:14-1:22 Suspended school, before and after | A suspended school keeps its past: certificates recorded before the suspension stay valid, and anything recorded after is flagged. (Seeded demo data; the two seeded certificates were written two blocks apart, so the screen shows block numbers, 7817691 and 7817693.) |
| 09 | 1:22-1:32 Employer Excel check | Employers can check a whole Excel list at once: two valid, three need a look, each with its reason. |
| 10 | 1:32-1:38 Honest line, once | In this demo, one wallet signs the chain writes, and the regulator role is us. |
| 11 | 1:38-1:48 Adoption | Schools and training providers issue. Graduates share. Employers check for free. Our first target is course providers in Kosovo, then school-held keys and mainnet. |
| 12 | 1:48-1:58 End card, QR to the landing page | Scan it, and try it yourself. |

Audio only: in `vo-02` the names are respelled for the voice ("Com-pell-ee-oh", "Diplo-mark"); the captions keep the real spelling.

Caption rule: the line, split into two-line chunks of at most about 60 characters, white text on a 45% black rounded box, bottom centre.
