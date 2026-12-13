"""Real screen recording of headless Edge via CDP screencast -> ffmpeg (Playwright's own recorder needs a bundled ffmpeg we don't have).
Frames are timestamped; idle stretches can be cut with rec.cut_start()/cut_end(). A visible cursor + click ring is injected into the page."""
import base64, subprocess, pathlib, time, shutil
from playwright.sync_api import sync_playwright

CURSOR_JS = r"""
(()=>{ if(window.__cur) return; window.__cur=1;
const add=()=>{ if(!document.body){return setTimeout(add,30)}
 const c=document.createElement('div'); c.id='__cursor';
 c.style.cssText='position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);transition:none';
 c.innerHTML='<svg width="34" height="34" viewBox="0 0 24 24"><path d="M3 2l7 18 2.6-7.4L20 10z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 document.body.appendChild(c);
 const st=document.createElement('style'); st.textContent='@keyframes __ring{from{transform:translate(-50%,-50%) scale(.3);opacity:.9}to{transform:translate(-50%,-50%) scale(1.6);opacity:0}}'; document.head.appendChild(st);
 const pos=(x,y)=>{c.style.transform=`translate(${x-4}px,${y-2}px)`; window.__cx=x; window.__cy=y};
 if(window.__cx!=null) pos(window.__cx,window.__cy);
 addEventListener('mousemove',e=>pos(e.clientX,e.clientY),true);
 addEventListener('mousedown',e=>{ const r=document.createElement('div');
   r.style.cssText=`position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:90px;height:90px;border-radius:50%;border:5px solid #5ce1ff;background:rgba(92,225,255,.25);z-index:2147483646;pointer-events:none;animation:__ring .6s ease-out forwards`;
   document.body.appendChild(r); setTimeout(()=>r.remove(),700)},true);
};
add();})();
"""

class Rec:
    def __init__(self, outdir):
        self.out = pathlib.Path(outdir).resolve(); self.out.mkdir(parents=True, exist_ok=True)
        self.p = sync_playwright().start()
        self.b = self.p.chromium.launch(channel="msedge", headless=True)
        self.ctx = self.b.new_context(viewport={"width":1920,"height":1080}, device_scale_factor=1, locale="en-US", accept_downloads=True)
        self.ctx.add_init_script(CURSOR_JS)
        self.page = self.ctx.new_page()
        self.cdp = self.ctx.new_cdp_session(self.page)
        self.frames = None; self.paused = False; self.off = 0.0; self.pause_t = None
        self.cdp.on("Page.screencastFrame", self._frame)
        self.mx, self.my = 960, 540

    def _frame(self, ev):
        try: self.cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})
        except Exception: pass
        if self.frames is None or self.paused: return
        self.frames.append((ev["metadata"]["timestamp"] - self.off, base64.b64decode(ev["data"])))

    def start(self, name):
        self.name = name; self.frames = []; self.paused = False; self.off = 0.0
        self.cdp.send("Page.startScreencast", {"format":"jpeg","quality":92,"maxWidth":1920,"maxHeight":1080,"everyNthFrame":1})
        self.page.wait_for_timeout(400)

    def cut_start(self):
        if self.paused: return
        self.paused = True; self.pause_t = time.time()
    def cut_end(self):
        if not self.paused: return
        # shift later timestamps back by the paused wall time (screencast timestamps are epoch seconds)
        self.off += time.time() - self.pause_t; self.paused = False

    def stop(self, tail=0.8):
        self.page.wait_for_timeout(int(tail*1000))
        self.cdp.send("Page.stopScreencast")
        fr = self.frames; self.frames = None
        d = self.out / f"_{self.name}"; shutil.rmtree(d, ignore_errors=True); d.mkdir()
        lines = []
        for i,(t,jpg) in enumerate(fr):
            (d/f"{i:05d}.jpg").write_bytes(jpg)
        t0 = fr[0][0]
        for i,(t,_) in enumerate(fr):
            dur = (fr[i+1][0]-t) if i+1 < len(fr) else tail
            lines.append(f"file '{d.as_posix()}/{i:05d}.jpg'\nduration {max(dur,0.001):.4f}")
        lines.append(f"file '{d.as_posix()}/{len(fr)-1:05d}.jpg'")
        (d/"list.txt").write_text("\n".join(lines))
        mp4 = self.out / f"{self.name}.mp4"
        subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",str(d/"list.txt"),"-vf","fps=30,scale=1920:1080,format=yuv420p",
                        "-c:v","libx264","-preset","medium","-crf","18","-movflags","+faststart",str(mp4)], check=True)
        shutil.rmtree(d, ignore_errors=True)
        dur = float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(mp4)]).decode())
        print(f"[{self.name}] {dur:.1f}s  {len(fr)} frames  {mp4}", flush=True)
        return dur

    # human-ish helpers
    def move(self, x, y, steps=28, pause=150):
        self.page.mouse.move(x, y, steps=steps); self.mx, self.my = x, y; self.page.wait_for_timeout(pause)
    def click(self, loc, pause_before=500, after=600):
        loc.scroll_into_view_if_needed(); self.page.wait_for_timeout(350)
        box = loc.bounding_box()
        if box["y"] > 940 or box["y"] < 60:
            self.page.evaluate("([y])=>scrollBy({top:y-400,behavior:'smooth'})", [box["y"]]); self.page.wait_for_timeout(900); box = loc.bounding_box()
        x, y = box["x"]+box["width"]/2, box["y"]+box["height"]/2
        self.move(x, y); self.page.wait_for_timeout(pause_before)
        self.page.mouse.down(); self.page.wait_for_timeout(60); self.page.mouse.up()
        self.page.wait_for_timeout(after)
    def type(self, loc, text, delay=60):
        self.click(loc, 250, 150); loc.press_sequentially(text, delay=delay); self.page.wait_for_timeout(250)
    def scroll(self, dy, ms=2500):
        self.page.evaluate("""([d,t])=>new Promise(res=>{const s=scrollY,t0=performance.now();(function f(n){const p=Math.min((n-t0)/t,1);scrollTo(0,s+d*(p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2));p<1?requestAnimationFrame(f):res()})(t0)})""", [dy, ms])
    def highlight(self, loc, ms=1800, pad=8, color="#ffcc00"):
        loc.scroll_into_view_if_needed(); b = loc.bounding_box()
        self.page.evaluate("([b,pad,color,ms])=>{const d=document.createElement('div');d.style.cssText=`position:fixed;left:${b.x-pad}px;top:${b.y-pad}px;width:${b.width+2*pad}px;height:${b.height+2*pad}px;border:4px solid ${color};border-radius:10px;box-shadow:0 0 0 9999px rgba(0,0,0,.28);z-index:2147483645;pointer-events:none`;document.body.appendChild(d);setTimeout(()=>d.remove(),ms)}", [b,pad,color,ms])
        self.page.wait_for_timeout(ms+200)
    def wait(self, ms): self.page.wait_for_timeout(ms)
    def close(self): self.b.close(); self.p.stop()
