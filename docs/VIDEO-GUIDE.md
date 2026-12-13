# Video production guide: the 2-minute demo

For Arianit and his AI agent. Goal: a 2-minute video that looks like a short product presentation, not a raw screen recording. Builds on the shot list in issue #77 and `submission/video-script.md`; the voice-over lines are in `submission/voiceover.txt`.

Rules from #77 that still hold: record only after the #81 test passes, on a fresh stack from the final `main`; demo accounts only; real team certificates only with the person's consent and ID numbers blurred; no secrets, keys or tokens on screen; use the app name from `web/lib/brand.ts` (read it again before recording, it may change, see #41). In this guide the name is written `{APP}`.

Scoring reminder: 70 % is scope and functionality (it works, uses the Registry properly, matches the report), 30 % is user, market and innovation. So the video must prove "it works" with real UI first, and make the buyer story clear second. Polish helps; it never replaces a working demo.

## 1. What good demo videos do

Five pages read in full (organiser guides and blog posts, so treat any numbers as rough). Music is not covered by any of them: the advice on music below is our own.

| Point | What to do | Source |
|---|---|---|
| Open on the product or the pain, not a logo | First 5 s: show the problem or the result. No intro, no title-only card longer than 2 s. | [dev.to: 7 reasons your demo video feels longer](https://dev.to/mickeyhu/7-reasons-your-demo-video-feels-longer-than-it-is-2ppm), [Hackathon.com tips](https://tips.hackathon.com/article/creating-the-best-demo-video-for-a-hackathon-what-to-know) |
| Problem, solution, proof, ask | Roughly 15-20 s problem, the biggest block on the working product, 15-20 s impact and close. | [Reskilll: pitch in 3 minutes](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/), [AI Tinkerers](https://aitinkerers.org/docs/public/video_production_guide.md?markdown=1) |
| Show real, working UI | Judges look at the product, not slides or code. No terminal, no code editor, no half-built features. | [AI Tinkerers video guide](https://aitinkerers.org/docs/public/video_production_guide.md?markdown=1), [Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/) |
| Production quality is secondary, audio is not | A simple screen recording with clear sound is enough; a muffled voice hurts. Test the mic first. | [AI Tinkerers](https://aitinkerers.org/docs/public/video_production_guide.md?markdown=1), [Product Hunt: 5 pro tips](https://producthunt.com/stories/5-pro-tips-for-making-a-great-product-demo-video) |
| Captions add meaning | Many people watch muted. A caption says the "why" ("Nothing here is green"), not what is already visible. | [dev.to](https://dev.to/mickeyhu/7-reasons-your-demo-video-feels-longer-than-it-is-2ppm) |
| One promise, cut the rest | One main message (scan, check, trust). Cut a feature before you rush the others. Use realistic test data and show one failure case (our red forged PDF is exactly this). | [dev.to](https://dev.to/mickeyhu/7-reasons-your-demo-video-feels-longer-than-it-is-2ppm), [Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/) |
| Obey the limit | Read the rules; over-length videos are a classic mistake. Ours is a hard 2:00. | [Hackathon.com tips](https://tips.hackathon.com/article/creating-the-best-demo-video-for-a-hackathon-what-to-know), [Reskilll](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/) |
| Clear next step at the end | One call to action after the result has landed. | [dev.to](https://dev.to/mickeyhu/7-reasons-your-demo-video-feels-longer-than-it-is-2ppm), [Product Hunt](https://producthunt.com/stories/5-pro-tips-for-making-a-great-product-demo-video) |

Our own choices (not from the sources): voice-over is the main track; music is optional and very quiet, or none; one cut every 3-6 s inside a shot, never a static screen for more than 6 s; every shot has exactly one thing to look at.

Common mistakes to avoid: intro longer than 5 s; talking while the screen is busy loading (cut the wait); tiny text; many features fast instead of five features clearly; claims the report does not make; reading the UI aloud word for word.

(One more source was tried, a JetBrains judging-table post, but it refused the fetch, so it is not used.)

## 2. Storyboard (target 1:52, hard limit 2:00)

`{APP}` = brand name. The voice-over column is a draft: the final, shortened wording (about 256 words, with notes on lines that depend on unmerged PRs) is `submission/voiceover.txt`; use that for recording. Times are targets; if over, cut words first (rule from #77), then shot 8, then shot 7 line 3. Captions are short, big, on the lower third; Albanian subtitle option = the same lines in Albanian (section 4.5).

| # | Time | On screen | On-screen text | Voice-over (EN) | Animation |
|---|---|---|---|---|---|
| 1 | 0:00-0:09 | Two certificate PDFs side by side, identical. A red "?" appears over one. | "Which one is real?" | "A job application arrives with a certificate. It looks perfect. A fake looks exactly the same, and checking means calling the school and waiting. {APP} gives the answer with one scan." | Hard start on the image (no fade-in from black). Slow push-in on the pair; caption slides up. Then a quick wipe to the app. No invented statistics. |
| 2 | 0:09-0:27 | School login, issue form filled (demo student), Issue. Result: code, QR, the PDF, "read back from the chain". | "School issues and signs" | "A school signs in, fills in the certificate and presses Issue. {APP} makes the PDF with a QR code, signs it with the school's key, and writes a record to the Compellio Registry. It reads that record back from the chain before it says issued." | Zoom to the form fields while typing, zoom out on Issue, zoom to the QR and the "read back" line. Highlight box on the QR. |
| 3 | 0:27-0:40 | Animated diagram (section 3, recipe D): PDF, fingerprint, Registry record, chain. | "PDF → fingerprint → Registry record → chain" | "Here is what happens underneath. The PDF becomes a fingerprint. The fingerprint goes into a Registry record. The chain keeps it. Change one pixel of the file, and the fingerprint changes." | 12 s: four boxes appear one by one with arrows drawn between them; the fingerprint text "scrambles" into a new value on the last line. |
| 4 | 0:40-0:58 | Phone scans the QR (or open `/v/<code>`), the verify page with the five facts, chain check matching. Drop the original PDF: file matches. | "5 facts, 1 scan, no account" | "The employer scans the QR. No app, no account. Five facts appear: who issued it, what for, when, whether it is current, and whether the school was accredited on that day. Dropping the PDF checks the file itself, right in the browser." | Zoom on the five facts; highlight them one at a time (1-5 numbers pop in beside each). Short cut to the phone scan (one shot, 3 s). |
| 5 | 0:58-1:08 | Same PDF with one detail changed, dropped on the page: red "file differs". | "Edited? Red." | "Now a forger changes one detail. Drop the edited file: red. The file does not match the record. Nothing on the page is green." | Zoom to the red banner; quick highlight on the "file differs" line. Hold 2 s so the red lands. |
| 6 | 1:08-1:20 | A revoked certificate (red, with reason); a corrected one (amber, version 2) with version 1 still readable. | "Revoked: red. Corrected: v2, amber." | "Schools can revoke or correct. A revoked certificate shows red, with the reason. A correction shows version two in amber, and version one stays readable." | Cut between the two pages; zoom on the reason and on the versions list. |
| 7 | 1:20-1:35 | School page `/s/<issuer>` with the NUI; the Verifier opens the ARBK link and suspends; certificate recorded before still valid with one amber notice; new one "not accredited when recorded". If merged and tested: the school's email verification screen (Mailpit inbox link). | "NUI checked. Suspended schools can't issue valid ones." | "A Verifier checks each school's NUI against the official register, and can suspend it. Older certificates stay valid with a notice. New ones read not accredited when recorded. Schools also confirm their email address." | Zoom on the NUI; red/amber highlight on the two verdicts. The Mailpit inbox is a dev tool: show only the "verified" result in the app, not the mail client. |
| 8 | 1:35-1:52 | Language switch SQ, EN, DE; end card: `{APP}`, repo URL, team names, "Free for employers". | "Free for employers. Schools pay later. Next: one pilot." | "Checking is free for employers. Schools pay to issue and manage certificates. One honest limit: in this demo the regulator is us, and one wallet signs all writes. Albanian, English, German. Our next step: a pilot with one school and one employer. {APP}: scan, check, trust." | Language switch in 3 quick cuts (1 s each); end card with a slow fade; no prices. |

Optional shot "bulk check" (6 s, from #77 shot 7): employer uploads the CSV and sees per-row results. Voice-over line is at the end of `submission/voiceover.txt`. Add it only if you are under 1:50; otherwise skip.

Before you record, check against #81 and the merged state of `main`:
- Shot 7: the Verifier/NUI part is merged (#88). The school email verification and the school-held key (shot 2 says "signs it with the school's key") may not be merged yet. If they are not, drop the last sentence of shot 7 and keep "the school's key" as written (it is true either way). If the school-held key is merged and tested, say "the school's own key" instead.
- "Token", "mint" and "blockchain verified" stay out of the voice-over (#77). Chain detail lives in the Advanced panel.
- Every on-screen fact must match `submission/report.md`. No numbers that are not in it.
- Ask the team once if the voice should be a person (recommended) or an AI voice. Clipchamp's pricing page lists AI voiceovers as included on the free plan, but Albanian support was not confirmed, so record a human voice.

## 3. Animations that look good and stay calm

House style: dark text on a clean light card or the app's own look, one accent colour, the app's font (Geist). Slow ease-in-out (0.4-0.6 s), nothing bouncy, nothing spinning, no neon. One effect per shot.

| Effect | What it is | Free way to make it |
|---|---|---|
| Zoom and pan on the cursor area | Camera moves in on the form or the verdict, then back out. | **Live while recording:** Windows built-in Magnifier. Press Win and + to zoom in (it follows the mouse), Win and - to zoom out. Record with OBS "Display Capture" (not "Window Capture", which may not show the zoom). Rehearse: move the mouse slowly. See Microsoft Support, "Use Magnifier to make things on the screen easier to see" (not link-verified). **Or in the editor:** crop/scale on the clip with keyframes (DaVinci Resolve, section 3.2). |
| Highlight box | A rounded outline or soft yellow marker over the fact being said. | Easiest: put the highlight in the page itself, with a tiny script the agent writes (DevTools console, a CSS `outline` on the element, removed after 2 s). It then is in the recording, in the right place, with no editing. |
| Animated captions | Short text that slides up, stays 2-3 s, fades. | Clipchamp text and "AI subtitles" (free, 1080p, no watermark per its pricing page), or an HTML overlay page (below). Keep to one line, 36+ px at 1080p. |
| Title / end card | A static card with name, one line, repo URL. | One HTML file (recipe T) recorded in OBS, or Clipchamp text on a plain background. |
| 12 s explainer diagram | PDF, fingerprint, Registry record, chain. | Recipe D below. |
| Smooth cuts | One cut every 3-6 s, simple cut or a 0.3 s cross-fade. | Clipchamp or DaVinci Resolve default transitions; use only "cross-fade". |

### Recipe D: the 12-second diagram (HTML, no libraries)
Ask the agent for one file `video/diagram.html`, 1920x1080, plain HTML/CSS/JS, opened full screen in the browser (F11) and recorded with OBS.
- Four rounded boxes in a row: "PDF", "Fingerprint (SHA-256)", "Registry record", "Chain". Light background, one accent colour, the app font.
- Timeline: 0.0 s PDF fades in; 2.5 s arrow draws to the fingerprint box, a short hash string types in; 5.5 s arrow to the Registry box with "version 1"; 8.0 s arrow to "Chain" with "read back ✓"; 10.0 s the hash changes one character and a red "≠" appears: "one pixel changed, new fingerprint".
- Use CSS transitions or `requestAnimationFrame`; start on a click or after 2 s so you can press record first. Keep a "restart" key (R).
- Words on the diagram: no "token", no "mint", no "blockchain verified".

### Recipe T: title and end card
Same approach: `video/title.html`, `video/end.html`. End card content: `{APP}`, one line ("Scan, check, trust."), the repo URL, team names, "Free for employers". Read `{APP}` from `web/lib/brand.ts`; keep it in one variable at the top of each file so a rename is a one-line change.

### 3.1 Recommended pipeline (one, for a non-video person, 3-5 hours)
1. **Prepare** (45 min): fresh stack from `main` (`docker compose up -d --build`), demo data, the #81 test passed, the forged PDF and the CSV ready. Agent writes the HTML cards and diagram, and the small highlight script.
2. **Record the voice-over first** (30 min): Windows Voice Recorder or Clipchamp's recorder, one take per shot, from `submission/voiceover.txt`. Listen back once.
3. **Record the screen in shots** (60-90 min): [OBS Studio](https://obsproject.com) (free, open source GPL-2.0, Windows 10/11), canvas and output 1920x1080, 30 fps, one scene "Display Capture". One file per shot, 2-3 takes each. Use Windows Magnifier for the zoom moves. Record the HTML cards and the diagram the same way.
4. **Assemble** (60-90 min): [Microsoft Clipchamp](https://clipchamp.com/en/pricing/). Free plan, sign in with a Microsoft account: export up to 1080p with no watermark, AI subtitles and voice recording included (per the pricing page). Lay the shots in the storyboard order, put the voice-over under them, trim each clip to the voice, add captions (AI subtitles or text), export 1080p.
5. **Check** with section 5, upload per section 4.5.

Free-tier caveats (read before you start): Clipchamp's free plan needs a Microsoft account. We could not confirm from its pages that Clipchamp has a pan-and-zoom or an SRT import, which is why the zoom is done live with Magnifier and the Albanian subtitles are uploaded to YouTube instead. OBS is a recorder, not an editor.

### 3.2 Fallback
- **Fallback A (simplest, least editing):** one OBS recording per shot, no editor except a "join clips" step; voice-over live while recording, captions as text typed in the HTML cards, subtitle file uploaded to YouTube. You lose smooth voice timing but it is fast and hard to break.
- **Fallback B (if you want keyframe zoom in the editor):** [DaVinci Resolve (free version)](https://www.blackmagicdesign.com/products/davinciresolve): free download, exports up to UHD 60 fps, with an Edit page that has a keyframe editor and subtitle tools. It is a professional editor with a steep learning curve for a first-time user, and we could not confirm from its pages which of those tools are in the free version. Use it only if someone already knows it.
- **Fallback C (polished zoom, with a condition):** [Cap](https://cap.so/pricing): open source (mostly AGPLv3) screen recorder with a Studio Mode editor that includes zooms; native Windows build. Its free plan is "personal use"; commercial use needs a paid desktop licence (see its pricing and commercial-licence pages). A hackathon entry by a student team is arguably non-commercial, but that is a judgement call for the team, so only use Cap if the team is comfortable with that. Auto-captions are not included on the free plan.

Not recommended, with the reason:
- **Remotion** ([licence](https://www.remotion.dev/docs/license/pricing.md)): free for individuals and companies of up to 3 people. Our team has 4 members, so it is unclear whether we qualify; it is also code, not a GUI. Skip.
- **CapCut desktop**: the pricing page lists a free plan with basic tools and a paid Pro; whether the free export is watermarked or limited could not be confirmed from official pages. Do not rely on it.
- **Screenity**: free Chrome extension (GPL-3.0), but its auto-zoom is listed under the paid plan.
- **Canva video**: the official page could not be read in our check (403), so its free-plan limits are unconfirmed.

## 4. Recording setup

### 4.1 Screen and browser
- Display 1920x1080 at 100 % Windows scaling if possible. If scaling is 125 %/150 %, still capture the display at 1920x1080 in OBS (Settings, Video: base and output 1920x1080).
- Chrome in a fresh profile or Guest window: no bookmarks bar, no extensions icons, no tabs open except the demo. Hide the bookmarks bar (Ctrl+Shift+B). Dark/light as the app is.
- Browser zoom 125 % so text is readable on a phone (Ctrl and +). Check the shot at phone size (see section 5).
- Windows: clean desktop (or full-screen browser with F11), taskbar hidden, Focus Assist / Do Not Disturb on, close Teams, Slack, mail, WhatsApp, notifications off. Turn off the screensaver.
- Mouse: move slowly and in straight lines; pause 1 s before every click; no wiggling. Pointer size one step larger (Windows Settings, Accessibility, Mouse pointer).
- Demo data: synthetic students only (as in `docs/demo-files`). Real team certificates only with consent and personal ID numbers blurred (in the editor or by not showing that field).
- No secrets on screen: do not open `.env`, Render/Supabase dashboards, wallet or API keys, the terminal with env vars, or password managers. The Mailpit mail client is a dev tool: do not show other messages in the inbox.

### 4.2 Microphone
- A headset or phone earbuds mic is fine and better than the laptop mic. Mouth 10-15 cm away, a quiet room, a soft towel or a blanket nearby helps.
- Record a 10 s test and listen; peaks should not clip. Windows Settings, Sound, Input: set the volume so normal speech is around the middle of the meter.
- Calm pace, about 150 words per minute; smile slightly; leave a 0.5 s pause between sentences so you can cut. Do not read the UI aloud.

### 4.3 OBS settings (one time)
- Settings, Video: Base 1920x1080, Output 1920x1080, FPS 30.
- Settings, Output, Recording: format MKV or MP4, quality "High quality, medium file size" (or "Same as stream" if unsure). Use "Hybrid MP4" or remux MKV to MP4 afterwards (File, Remux Recordings).
- Source: Display Capture (full screen). Hide the cursor only if you add your own; otherwise keep it.

### 4.4 Export
- MP4, H.264 + AAC, 1920x1080, 30 fps, ~8 Mbps or the editor's "1080p" preset; length at most 2:00 (aim for 1:50-1:57); file under 200 MB.
- Burned-in captions in English (readable even if the video is muted).

### 4.5 Hosting and subtitles
- **YouTube unlisted** (recommended): free, reliable, plays logged out, and supports a subtitle upload. YouTube Help, "Add subtitles and captions": [support.google.com/youtube/answer/2734796](https://support.google.com/youtube/answer/2734796) (upload an `.srt` file as Albanian or German subtitles in YouTube Studio).
- Write the Albanian SRT from the voice-over lines (the agent can translate them; read it once yourself). Keep line lengths short, at most 2 lines per cue, cue 2-4 s.
- **Google Drive** is the fallback: set sharing to "Anyone with the link", and test in a private window. Drive plays video but has no subtitle upload.
- Also keep `submission/video.mp4` out of the repo unless the organiser wants a file; in #77 the MP4 goes into `submission/` through a PR, so ask Genti before committing a large file.
- Put the link into the "Demo video" field of `submission/report.md` and in the submission form. Do not add it before the video is final.

## 5. Checklist before upload

- [ ] Length is 2:00 or less on the exported file (check the file, not the timeline).
- [ ] Opens on the problem or the product in the first 5 s, no logo-only intro.
- [ ] Every shot shows real, working UI from the final `main`, after the #81 test.
- [ ] Text readable on a phone: play the video on a phone at arm's length; captions 36+ px at 1080p, body text on screen at least what you can read there.
- [ ] No secrets, keys, tokens, API keys, `.env`, dashboards, wallet seed, passwords on screen; no real ID numbers, and any real certificate is shown only with consent and the ID blurred.
- [ ] No personal names other than demo students and the team (and only with their OK).
- [ ] The app name is the one in `web/lib/brand.ts` at recording time, in the voice-over and on the end card.
- [ ] "Token", "mint", "blockchain verified" do not appear in the voice-over or captions.
- [ ] The stated limit is said once: "the regulator is us, one wallet signs all writes".
- [ ] Facts on screen match `submission/report.md` (five facts, versions, NUI, languages, free for employers, schools pay later, no prices, no invented numbers).
- [ ] Voice is clear, no clipping, no background noise, voice louder than any music (or no music).
- [ ] Audio and picture are in sync at the start and the end.
- [ ] The uploaded link opens in a private window while logged out, plays to the end, and has the Albanian subtitle track (if added).
- [ ] The link is in the report's "Demo video" field and in the submission form.
- [ ] A copy of the final MP4 is saved in a second place.
- [ ] Genti has seen the draft before it is submitted.

## 6. Lessons from our EDTH win

What worked and what the jury marked down at our earlier hackathon (where we won a track), reduced to structure and pacing. No content from that project is reused here.

- **Open on one concrete scene**, not a claim. Our best-scored part was the pitch, and it opened on a single person in a single situation. So shot 1 is "a job application arrives with a certificate".
- **Shape: problem about 15 s, working product about 60 % of the time, then numbers, limits and the ask about 30 s.** The storyboard follows it (shots 2-7 are the product).
- **Numbers first, and only measured ones.** We have few: five facts, five verdicts, three languages. Do not add statistics the report does not contain; no market figures.
- **Every number must match everywhere.** The jury noted that numbers in the demo did not match the slides. Before recording, grep the voice-over, captions, app screens and `submission/report.md` for the same figures and wording (versions, verdict names, "five facts").
- **One specific ask at the end**, not "contact us": a pilot with one school and one employer, which is also what the report proposes. The lowest score last time was "size of the opportunity", so do not invent market size; say what is unknown.
- **Say the limits yourself, short and once.** "The regulator is us, one wallet signs all writes" and "demo data is synthetic". Jurors rewarded honesty and criticised results that came only from data we built.
- **Show what happens when the system cannot decide.** They asked what the person does when the tool is wrong or unsure. If time allows, add 3 s on the verifier's "cannot complete the check" state (chain unreachable) instead of leaving only the happy path and the red forgery.
- **One voice, rehearsed aloud, timed at about 140-150 words per minute**, and keep about 10 s spare. Plan the cut order in advance (here: bulk line, then the email sentence, then shot 6 line 2).
- **Keep words consistent.** One term per thing on screen and in speech (certificate, record, verdict, school, Verifier). Never "demo" in the voice-over; say what is shown.
- **Do not change numbers or wording after the last check.** The mismatch we were criticised for came from a late edit; freeze the voice-over and captions before the final recording.

## 7. Sources

Research sources, 5 pages read in full (12 Dec 2026): [Hackathon.com](https://tips.hackathon.com/article/creating-the-best-demo-video-for-a-hackathon-what-to-know), [AI Tinkerers video guide](https://aitinkerers.org/docs/public/video_production_guide.md?markdown=1), [dev.to: 7 reasons](https://dev.to/mickeyhu/7-reasons-your-demo-video-feels-longer-than-it-is-2ppm), [Product Hunt: 5 pro tips](https://producthunt.com/stories/5-pro-tips-for-making-a-great-product-demo-video), [Reskilll: pitch in 3 minutes](https://blogs.reskilll.com/hackathon-demo-presentation-tips-pitch-3-minutes-win-2026/).

Tool pages (official): [OBS Studio](https://obsproject.com), [Clipchamp pricing](https://clipchamp.com/en/pricing/), [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve), [Cap pricing](https://cap.so/pricing), [Remotion licence](https://www.remotion.dev/docs/license/pricing.md), [CapCut pricing](https://www.capcut.com/pricing), [Screenity](https://screenity.io), [YouTube Help: subtitles](https://support.google.com/youtube/answer/2734796).
