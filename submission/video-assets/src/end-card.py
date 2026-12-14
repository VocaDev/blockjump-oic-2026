"""Export the finished outro end card as a 1920x1080 PNG (all animations at their end state).
Usage (from the repo root): python submission/video-assets/src/end-card.py   -> submission/video-assets/outro-end-card.png"""
import pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
out = here.parent / "outro-end-card.png"
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_context(viewport={"width": 1920, "height": 1080}).new_page()
    pg.goto((here / "outro.html").as_uri())
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(500)
    pg.evaluate("document.getAnimations().forEach(a => { a.pause(); a.currentTime = 9500; })")
    pg.screenshot(path=str(out))
    b.close()
print(out)
