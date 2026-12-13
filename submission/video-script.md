# Diplomark: 2-minute demo video, shot list

**Length:** exactly 2:00 with the optional shot 10, 1:51 without it. Hard limit 2:00. Cut words before you cut a shot.
**Filmed on the live site:** https://diplomark.onrender.com (demo-login buttons on `/login`, no password). Language: English voice-over, interface in English (click **EN**). No German.
**Structure (Genti's):** someone hands over a fake certificate, big X, landing page scrolls slowly, log in as a school and issue a certificate, then the employer side: check with the code, then with the phone QR, then future plans.
**Clips:** the intro and outro clips are ready in `submission/video-assets/`.
**Voice-over:** the lines below replace `submission/voiceover.txt` if that file exists. About 198 spoken words; the shots have room for pauses and typing.

Words to avoid in the voice-over: "token", "mint", "blockchain verified". Say "confirmed by the chain" and "read back from the chain".
Do not say the school holds its own key: on the live site the platform holds it (pilot). That is a next step, shown in the outro.

## Timeline

| # | Time | Shot | Secs |
|---|---|---|---|
| 1 | 0:00-0:07 | Intro clip: fake diploma, red X, logo | 7 |
| 2 | 0:07-0:22 | Landing page, slow scroll | 15 |
| 3 | 0:22-0:27 | Log in as a school | 5 |
| 4 | 0:27-0:48 | Issue a certificate | 21 |
| 5 | 0:48-0:55 | Proof: confirmed by the chain, explorer page | 7 |
| 6 | 0:55-1:09 | Employer: check with the code | 14 |
| 7 | 1:09-1:16 | Advanced panel: fingerprint equals chain checksum | 7 |
| 8 | 1:16-1:28 | Drop the PDF: matches; edited copy turns red | 12 |
| 9 | 1:28-1:41 | Phone: scan the QR | 13 |
| 10 | 1:41-1:50 | **Optional, cuttable:** revoke, goes red, v1 kept | 9 |
| 11 | 1:50-2:00 | Outro clip: next steps, URL, team | 10 |

If you cut shot 10 the video is 1:51: do not pad it, or give 3 s to shot 2 and 5 s to shot 9.

## Before you film

- Browser: Edge or Chrome, window 1920 wide (F11 for full screen), page zoom 100 %. Close other tabs, hide the bookmarks bar, notifications off, a clean desktop.
- First visit shows the site in **Albanian**: click **EN** on the landing page once and check it is still English on `/login` and `/v`.
- Open the site a few minutes early (the free host can be asleep on the first request).
- Cursor: Windows Settings, Accessibility, Mouse pointer and touch: pointer size 4-5 and a bright colour. Optional: Microsoft PowerToys "Mouse Highlighter" (official, Win+Shift+H) for a click ring. Move the mouse slowly, pause 1 s before each click.
- Demo codes for **viewing only** (they are on the landing page): valid `DPM-NN7J-NSC6`, revoked `DPM-24UE-A5JL`, changed `DPM-9RLH-MV9H`. **Never revoke or correct these.** Revoke or correct only certificates you issue during filming.
- The school's certificate list also holds QA and test rows from earlier checks. Do not linger on the list; the main flow does not need it.
- Have ready: the downloaded PDF of the certificate you issue, and an edited copy (see shot 8). Phone with a screen recorder on (shot 9). A second throwaway certificate if you film shot 10.
- No secrets on screen: do not open the Render, Supabase or wallet pages, no `.env`, no password manager.
- Cut the chain wait: after "Yes, issue and register" the write and read-back can take 10-15 s. Keep about 1 s of the spinner, then jump-cut to the Done screen.

## Shot list

### 1. Intro clip (0:00-0:07, 7 s)
- **Screen:** `submission/video-assets/intro.mp4` (a hand passes a generic fake diploma across a desk, a big red X, then the Diplomark logo and the line "Every diploma, proven in one scan.").
- **Caption:** none (the clip has its own graphics).
- **Voice-over:** "A fake certificate looks exactly like a real one."

### 2. Landing page (0:07-0:22, 15 s)
- **Clicks:** open `https://diplomark.onrender.com/` (EN selected). Hold on the top 3 s. Then scroll slowly (about 250 px per second) through "Try it now" and "How it works" down to the security section. Do **not** scroll to the bottom: the page is 7,000+ px tall.
- **Smooth scroll helper:** in DevTools (F12), Console, paste this, then press Enter; it scrolls 2,800 px in 11 s and stops. Close DevTools before recording the scroll, or run it before you press record:
  `(()=>{const s=scrollY,d=2800,t=11000,t0=performance.now();(function f(n){const p=Math.min((n-t0)/t,1);scrollTo(0,s+d*(p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2));if(p<1)requestAnimationFrame(f)})(t0)})()`
- **Caption:** "Free to check. No account." (bottom third, 3 s).
- **Voice-over:** "Diplomark gives every certificate a QR code that anyone can check. Free, no account, right in the browser."

### 3. Log in as a school (0:22-0:27, 5 s)
- **Clicks:** header **Sign in** (opens `/login`), then the demo button **School or course**. You land on `/issuer`.
- **Caption:** "Demo login, no password".
- **Voice-over:** "First, a school signs in."

### 4. Issue a certificate (0:27-0:48, 21 s)
- **Clicks:** sidebar **Issue certificate**. Fill **Full name** `Arta K.`, **Date of birth** `12 April 2002` (type it in your browser's date format), **Programme** `Nursing Assistant (Level 4)`, **Grade** `9` (issue date is already today). Click **Continue to check** (PDF preview and a details list appear). Click **Yes, issue and register**. Wait for the Done screen (cut the wait).
- **What to see on the Done screen:** "Registered on the Registry and confirmed by the chain."
- **Caption:** "The school registers it in the Compellio Registry".
- **Voice-over:** "The school fills in the certificate and checks the PDF. One click registers it in the Compellio Registry, and Diplomark reads it back from the chain before it says done."

### 5. Proof on the chain (0:48-0:55, 7 s)
- **Clicks:** on the Done screen click **Open certificate** (the page shows the QR, the PDF button and a **BLOCKCHAIN PROOF** panel). Open **Advanced (for auditors)** in that panel, then click **Explorer**; the Shadownet explorer page of the record opens. Hold 2 s on it, close the tab, go back.
- **Caption (lower third):** "Compellio Registry API · Etherlink Shadownet".
- **Voice-over:** "And here is the record on the public Etherlink Shadownet explorer."
- Also click **Download PDF** here (save it for shot 8) and **Copy code** (for shot 6).

### 6. Employer: check with the code (0:55-1:09, 14 s)
- **Clicks:** sign out (the icon at the bottom of the sidebar), on `/login` click the demo button **Employer** (you land on the bulk-check page; keep it 2 s). Sidebar **Public verification** (or go to `/v`). Paste the code, click **Check**. The verdict page shows **Valid**. Scroll slowly to "What this check tells you": **Issuer** (verified when recorded, with its NUI), **Award status**, **File**, **Name**, **Signed by the school**.
- **Editing:** jump-cut between sign-out, the employer login, `/v`, the paste and **Check**; show only the moments that matter.
- **Caption:** "5 checks, 1 code".
- **Voice-over:** "Now the employer: a bulk checker for whole lists, and a public check for one code. Five things come back: who issued it, its status, the file, the name, and the school's signature."

### 7. Advanced panel (1:09-1:16, 7 s)
- **Clicks:** scroll to **Advanced (for auditors)** and open it. Point at the **Certificate versions** table: "SHA-256 of the record bytes" equals "Checksum on chain", match ticked; and "read directly by your browser".
- **Caption:** "SHA-256 = checksum on the chain, read by the browser".
- **Voice-over:** "In Advanced, the browser itself re-computes the SHA-256 and compares it with the checksum on the chain."

### 8. The PDF: genuine matches, edited turns red (1:16-1:28, 12 s)
- **Clicks:** scroll back up to **Check the paper too** (after the Advanced panel in shot 7). Drag the downloaded PDF onto the drop box: "The file matches the latest version." Click **Remove file**, then drag in the edited copy: the verdict turns red, "Not the original file".
- **Make the edited copy** (PowerShell, in the folder with the PDF; it adds one byte, so the file looks identical but is no longer the registered one):
  `Copy-Item .\DPM-XXXX-XXXX.pdf .\edited.pdf; [IO.File]::AppendAllText("$PWD\edited.pdf","`n")`
  (Tested on the live site: the original matches, the edited copy shows "Not the original file".) For a visible change, you can instead click **Try to fake it** on the verdict page: it changes "Level 4" to "Level 5" in the browser and shows the two hashes differ. It sends nothing.
- **Caption:** "Edited file? Red."
- **Voice-over:** "Drop the original PDF and it matches. Change one byte and it turns red: not the original file."

### 9. Phone: scan the QR (1:28-1:41, 13 s)
- **The QR flow exists and was checked:** the QR on the issued certificate (the PDF and the certificate page) decodes to `https://diplomark.onrender.com/v/<code>` and that address returns the verdict page.
- **How to film it:** put the QR on the laptop screen (open the downloaded PDF at 100-150 % or use the certificate page; brightness full, no glare). On the phone, start the built-in **screen recorder**, open the **camera**, point it at the QR, tap the link banner; the verdict page opens in the phone browser (tap **EN** if it shows Albanian). Stop the recording and copy it to the laptop (USB cable or Google Drive). Use the phone recording as the shot; if the scan will not focus, try a printed page.
- **Caption:** "On a phone: scan, no app".
- **Voice-over:** "Or scan the QR on the certificate with a phone. The same page opens: no app, no account."

### 10. Optional (cuttable): revoke (1:41-1:50, 9 s)
- **Use a throwaway certificate you issued**, never a seed code. **Clicks:** school login, open the certificate, under **Public changes** click **Revoke**, type a reason ("issued by mistake"), click **Revoke** in the dialog. Then open its public check (**Verify on chain**): red **Revoked**, the reason shown, and in the versions list v1 is still there.
- **Caption:** "Revoked: red, with the reason. v1 stays readable."
- **Voice-over:** "A school can revoke a certificate. It turns red, with the reason, and version one stays readable."

### 11. Outro clip (1:50-2:00, 10 s)
- **Screen:** `submission/video-assets/outro.mp4`: four next steps taken from the report's roadmap (schools hold their own keys; Etherlink mainnet and more Registry nodes; official accreditation data, then a Europass and W3C export; pilots with Kosovo schools, employer checks stay free), then the end card: "Scan it. Try it yourself.", a QR code that opens the landing page (`https://diplomark.onrender.com/`), the URL `diplomark.onrender.com` and the team name BlockChainers. The still of the end card is `submission/video-assets/outro-end-card.png` (1920x1080). A line at the bottom says: "In this demo one wallet signs the chain writes, and the regulator role is us."
- **Voice-over:** "Next: schools holding their own keys, mainnet, official accreditation data, and pilots in Kosovo. Checking stays free for employers. Diplomark, by BlockChainers."

## Optional: AI-generated intro

Default stays the HTML intro and outro clips in `submission/video-assets/`. Use this only if the team wants a more cinematic opening.

**Ready to use:** `submission/video-assets/ai-intro.mp4` (7 s) is a drop-in alternative to `intro.mp4`. Three AI stills (made with ChatGPT image generation) tell a short story with quick crossfades and captions: a diploma printed at home (0-1.8 s, "Printed at home."), handed to HR (1.8-3.6 s, "Handed to HR."), a handshake with the big red X slamming over it (3.6-4.8 s, "Hired on a fake diploma."), then the Diplomark logo and tagline (4.8-7 s), ending like `intro.mp4`. Put it in shot 1 instead of `intro.mp4`; the voice-over and timeline do not change. Sora is not available, so the video prompt below is only for a tool that can make video; the still prompt is the one used for the handover image.

**Prompt 1: video, 5-6 s (ChatGPT / Sora).** Paste as it is:

> Cinematic close-up, 16:9, 5 to 6 seconds, soft natural window light, shallow depth of field. On a tidy office desk, a hand in a plain shirt cuff slides a cream-coloured diploma with a gold seal across the wooden desk toward an HR professional seated opposite. The HR person is seen from the shoulder and hands only, faces out of focus or out of frame. Neutral modern office, muted navy and warm wood colours. No readable text anywhere: the diploma shows only blurred generic lines and a plain gold seal, no names, no logos, no flags, no school or institution marks. Slow, calm camera move, slight push-in. No music, no captions, no watermark.

**Prompt 2: still image, fallback (ChatGPT image).** Paste as it is:

> Photorealistic still, 16:9, soft natural window light, shallow depth of field. On a tidy office desk, a hand in a plain shirt cuff holds a cream-coloured diploma with a gold seal, sliding it across the wooden desk toward an HR professional seated opposite. Only shoulders and hands of the HR person are visible, no face in focus. Neutral modern office, muted navy and warm wood tones. No readable text: the diploma shows only blurred generic lines and a plain gold seal. No names, no logos, no flags, no institution marks, no watermark. Leave the right third of the frame calm and uncluttered.

**If you make your own AI shot instead (in the editor):**
1. Trim to 4-5 s. For the still, add a slow zoom-in (3-5 %) over 5 s.
2. Add the big red X over the diploma (draw it as a shape, or reuse the X from `intro.mp4`) for about 1.5 s.
3. Finish with the Diplomark logo and the line "Every diploma, proven in one scan.": cut to the last 2 s of `submission/video-assets/intro.mp4`, or use the logo from `web/components/brand/Mark.tsx`. Total intro stays at 7 s so the timeline does not move.

**Rules.**
- AI only for the intro mood shot and, if you want, a soft background behind the outro text. **Every app shot (shots 2-10) must be a real screen recording of the live site.** The jury checks that the video matches the system.
- Never show a real school, ROI, a real person or a real certificate. Look at the generated frame before you use it: reject it if any readable text, logo, flag, face or name appears, and regenerate.
- Say nothing in the voice-over that the AI shot implies about a real event. The line stays: "A fake certificate looks exactly like a real one."
- Do not hide that the shot is generated if asked; a one-line note in the submission text is enough ("opening shot generated with AI").

## What was left out of 2:00

- The Verifier role, school NUI check and school email verification: not shown as their own shot. The NUI appears for a second in the "Issuer" check of shot 6. If you want it, cut shot 10 and use that 9 s for the Verifier page (`/accreditor`, **Suspend** on a school; do not suspend College A, which the seeded certificates use).
- Language switch (SQ and EN) and bulk upload: one sentence only (shot 6).
- Correction (version 2, amber): not shown; revoke is the optional beat.

## Voice-over, all lines (read it aloud once, aim for about 140 words a minute)

1. A fake certificate looks exactly like a real one.
2. Diplomark gives every certificate a QR code that anyone can check. Free, no account, right in the browser.
3. First, a school signs in.
4. The school fills in the certificate and checks the PDF. One click registers it in the Compellio Registry, and Diplomark reads it back from the chain before it says done.
5. And here is the record on the public Etherlink Shadownet explorer.
6. Now the employer: a bulk checker for whole lists, and a public check for one code. Five things come back: who issued it, its status, the file, the name, and the school's signature.
7. In Advanced, the browser itself re-computes the SHA-256 and compares it with the checksum on the chain.
8. Drop the original PDF and it matches. Change one byte and it turns red: not the original file.
9. Or scan the QR on the certificate with a phone. The same page opens: no app, no account.
10. (optional) A school can revoke a certificate. It turns red, with the reason, and version one stays readable.
11. Next: schools holding their own keys, mainnet, official accreditation data, and pilots in Kosovo. Checking stays free for employers. Diplomark, by BlockChainers.

## Filming tips (short)

- Highlighted cursor (see above) and slow, straight mouse moves; one click, one second of stillness, then the next.
- Browser window 1920 wide (or at least 1440), zoom 100 %, nothing else on screen. Do not show the browser's address bar when pasting codes if it shows anything but the site.
- Record each shot as its own clip (2-3 takes), then join them in the editor. Cut the chain wait. Cut dead time at the start and end of every take.
- Put the voice-over on top after the screen clips are joined; captions in the lower third, at least 36 px at 1080p.
- A name change: the app name lives in `web/lib/brand.ts` (`APP_NAME`); the intro and outro HTML in `submission/video-assets/src/` hold the name too, so re-render them with `python submission/video-assets/src/render.py intro 7` and `... outro 10` (needs Python Playwright with Edge, and ffmpeg on the PATH).
- Everything on screen must match `submission/report.md`: say only what the report says, and call next steps next steps.
