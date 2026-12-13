# Final demo video

`diplomark-demo-final.mp4`: the 2-minute demo (1920x1080, 30 fps, H.264, AAC 48 kHz, about -15 LUFS).

- `remotion/`: the Remotion project that assembles it (`npm install`, then `npx remotion render src/index.ts Final out/final-raw.mp4`). Timeline in `src/scenes.ts`, captions and cards in `src/Final.tsx`. The voice files `public/vo/vo-*.mp3` were made with edge-tts, voice `en-US-AndrewMultilingualNeural`, `--rate=-3%` (lines in `../video-final-script.md`). The recordings in `public/clips/` and the music bed are not committed.
- `recording/`: the Playwright scripts that recorded the real screen clips of https://diplomark.onrender.com (headless Edge, frames captured over CDP and joined with ffmpeg). `rec.py` is the recorder; `run1.py` to `run5.py` are the flows (school issue, employer check, edited PDF, revoke, suspension, Excel). Each issue or revoke is a real chain write on the demo wallet.
- Real recordings in the cut: school login, issue, explorer transaction, verify page, Advanced panel, changed-byte PDF, revoke and version 1, suspended-school pages, Excel bulk check. The phone scan is Arianit's recording. The intro stills are AI-generated generic images (no real school, person or certificate).
