# Video assets

All clips are 1920x1080, 30 fps, H.264, no audio. They are rendered from the HTML in `src/` with `python submission/video-assets/src/render.py <name> <seconds>` (Python Playwright with Edge, and ffmpeg on the PATH).

| File | Length | What it is |
|---|---|---|
| `intro.mp4` | 7 s | Default intro: an illustrated hand passes a fake diploma, big red X, Diplomark logo and tagline. |
| `ai-intro.mp4` | 7 s | **Drop-in alternative to `intro.mp4`** (same length, same ending). The AI still, a slow 4 % push-in, the red X drawn from 3.0 s, then at 4.5 s the logo and tagline. |
| `outro.mp4` | 10 s | Next steps from the report roadmap (not built yet), the live URL and the team name, with the honest "one wallet, regulator is us" line. |
| `ai-intro-still.png` | - | The still used by `ai-intro.mp4`: generated with ChatGPT image generation (Sora is shut down and ChatGPT has no built-in video generator). No real people or institutions; the diploma has no readable text, names, logos or flags. |

Use either `intro.mp4` or `ai-intro.mp4`, not both. Every app shot in the video stays a real screen recording of the live site; AI is only for the intro mood shot. If the submission asks, say that the opening shot was generated with AI.
