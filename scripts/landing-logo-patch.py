"""Swaps the logo in the landing screenshots (web/public/landing/*.webp) for the one the current build draws.

Use it when ONLY the logo changed: the real-stack pictures keep their data (DPM- code, chain block, seeded holders), and the
logo tile is replaced by a crop of the same spot from a local MOCK build. For anything else, retake them with
scripts/landing-shots.mjs on the real stack (the mock build shows a "demo mode" banner and different holders).
Only 6 of the 8 images show the logo; the two phone-share-* crops start below the header and are left alone.

Needs: Python with `playwright` (system Edge, nothing to download) and Pillow.
  cd web && NEXT_PUBLIC_API_MOCK=1 npx next build && NEXT_PUBLIC_API_MOCK=1 npx next start -p 3459
  python scripts/landing-logo-patch.py          # BASE_URL=http://localhost:3459 by default
The framing is the same as landing-shots.mjs: phone 375 x 750 css px at 2x, laptop 1440 x 900 at 1x, languages sq and en.
"""
import io, json, os
from playwright.sync_api import sync_playwright
from PIL import Image

BASE = os.environ.get("BASE_URL", "http://localhost:3459")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web", "public", "landing")
PAD = 4  # css px around the logo tile, enough to cover the soft edge of the old one
# (image name, path, viewport w, h, device scale factor, needs login)
TARGETS = [
    ("phone-valid", "/v/MOCK-VALID", 375, 750, 2, False),
    ("laptop-valid", "/v/MOCK-VALID", 1440, 900, 1, False),
    ("laptop-dashboard", "/issuer", 1440, 900, 1, True),
]

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    for lang in ("sq", "en"):
        for name, path, w, h, dsf, login in TARGETS:
            c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=dsf)
            c.add_init_script(f"localStorage.setItem('ura_lang', '{lang}')")
            if login:
                r = c.request.post(f"{BASE}/api/auth/demo", data=json.dumps({"role": "issuer_admin"}), headers={"content-type": "application/json"})
                assert r.ok, r.text()
            pg = c.new_page()
            pg.goto(f"{BASE}{path}?lang={lang}", wait_until="networkidle"); pg.wait_for_timeout(2500)
            box = pg.locator(".u-logo svg:visible").first.bounding_box()
            clip = {"x": box["x"] - PAD, "y": box["y"] - PAD, "width": box["width"] + 2 * PAD, "height": box["height"] + 2 * PAD}
            crop = Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert("RGB")
            c.close()
            dest = os.path.join(OUT, f"{name}-{lang}.webp")
            im = Image.open(dest).convert("RGB")
            im.paste(crop, (round(clip["x"] * dsf), round(clip["y"] * dsf)))
            im.save(dest, "WEBP", quality=90, method=6)
            print(os.path.basename(dest), im.size, os.path.getsize(dest) // 1024, "KB", "logo at", [round(v) for v in (box["x"], box["y"], box["width"])])
    b.close()
