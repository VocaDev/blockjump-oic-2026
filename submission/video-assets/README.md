# Video assets

All clips are 1920x1080, 30 fps, H.264, no audio. They are rendered from the HTML in `src/` with `python submission/video-assets/src/render.py <name> <seconds>` (Python Playwright with Edge, and ffmpeg on the PATH).

| File | Length | What it is |
|---|---|---|
| `intro.mp4` | 7 s | Default intro: an illustrated hand passes a fake diploma, big red X, Diplomark logo and tagline. |
| `ai-intro.mp4` | 7 s | **Drop-in alternative to `intro.mp4`** (same length, same ending). Three AI stills with quick crossfades and short English captions: print (0-1.8 s, "Printed at home."), handover (1.8-3.6 s, "Handed to HR."), handshake with the big red X slamming over it (3.6-4.8 s, "Hired on a fake diploma."), then the Diplomark logo and tagline (4.8-7 s). |
| `outro.mp4` | 10 s | Next steps from the report roadmap (not built yet), an end card ("Scan it. Try it yourself.", a QR code to the landing page https://diplomark.onrender.com/, the URL and the team name; also as `outro-end-card.png`, made with `src/end-card.py`), with the honest "one wallet, regulator is us" line. |
| `ai-intro-2-handover.png` | - | Still 2 of `ai-intro.mp4`: a hand slides a diploma across an HR desk. Generated with ChatGPT image generation (Sora is shut down and ChatGPT has no built-in video generator). No real people or institutions; the diploma has no readable text, names, logos or flags. |
| `ai-intro-1-print.png` | - | Still 1 of `ai-intro.mp4`, 1672x941: at night, hands take a freshly printed diploma out of a home inkjet printer under a desk lamp. Same generation rules. |
| `ai-intro-3-handshake.png` | - | Still 3 of `ai-intro.mp4`, 1672x941: handshake across the desk, diploma with gold seal on the desk. Faces out of frame, same office and colours. |

Use either `intro.mp4` or `ai-intro.mp4`, not both. Every app shot in the video stays a real screen recording of the live site; AI is only for the intro mood shot. If the submission asks, say that the opening shot was generated with AI.
