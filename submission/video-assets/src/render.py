"""Render an HTML animation to an H.264 MP4, frame by frame (deterministic, no screen recording).

Needs what is already on the laptop: Python Playwright (it drives the system Edge) and ffmpeg on PATH.
Usage (from the repo root):  python submission/video-assets/src/render.py intro 7
                             python submission/video-assets/src/render.py outro 10
Writes submission/video-assets/<name>.mp4 (1920x1080, 30 fps).
"""
import subprocess, sys, pathlib
from playwright.sync_api import sync_playwright

name, seconds = sys.argv[1], float(sys.argv[2])
here = pathlib.Path(__file__).resolve().parent
out = here.parent / f"{name}.mp4"
fps = 30
frames = round(seconds * fps)

ff = subprocess.Popen(
    ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-vcodec", "png", "-i", "-",
     "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)],
    stdin=subprocess.PIPE)

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_context(viewport={"width": 1920, "height": 1080}).new_page()
    pg.goto((here / f"{name}.html").as_uri())
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(500)
    for i in range(frames):
        t = i / fps * 1000
        pg.evaluate("t => document.getAnimations().forEach(a => { a.pause(); a.currentTime = t; })", t)
        ff.stdin.write(pg.screenshot(type="png"))
    b.close()
ff.stdin.close()
ff.wait()
print(out, out.stat().st_size, "bytes,", frames, "frames")
