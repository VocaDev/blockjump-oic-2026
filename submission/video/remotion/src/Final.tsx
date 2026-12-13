import React from "react";
import { AbsoluteFill, Sequence, OffthreadVideo, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { SCENES, FPS, Scene, Seg } from "./scenes";
import { QR_N, QR_D } from "./qrPath";

const NAVY = "#0b1025";
const fontCss = `
@font-face{font-family:Geist;src:url(${staticFile("fonts/Geist-Variable.woff2")});font-weight:100 900}
@font-face{font-family:"JetBrains Mono";src:url(${staticFile("fonts/JetBrainsMono-SemiBold.woff2")});font-weight:600}
`;
const f = (s: number) => Math.round(s * FPS);

// ---- captions: just the words, white, light black box, bottom middle ----
const chunkText = (t: string, max = 58): string[] => {
  const words = t.split(" "); const out: string[] = []; let cur = "";
  const sentences = t.match(/[^.!?:]+[.!?:]?\s*/g) ?? [t];
  for (const s of sentences) {
    for (const w of s.trim().split(" ")) {
      if ((cur + " " + w).trim().length > max) { out.push(cur.trim()); cur = w; } else cur = (cur + " " + w).trim();
    }
    if (/[.!?]$/.test(cur) && cur.length > 24) { out.push(cur); cur = ""; }
  }
  if (cur) out.push(cur.trim());
  return out.length ? out : words.length ? [t] : [];
};
const Caption: React.FC<{ text: string; len: number }> = ({ text, len }) => {
  const frame = useCurrentFrame();
  const chunks = chunkText(text);
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let t = 0; const tNow = frame / FPS; let shown = "";
  for (const c of chunks) { const d = (c.length / total) * (len + 0.1); if (tNow >= t && tNow < t + d) shown = c; t += d; }
  if (!shown) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 86, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(0,0,0,.5)", color: "#fff", font: "500 44px/1.15 Geist, sans-serif", padding: "12px 28px 14px", borderRadius: 12, maxWidth: 1500, textAlign: "center" }}>{shown}</div>
    </div>
  );
};
const Chip: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(0.5), f(0.9)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", top: 86, right: 56, opacity: o, background: "rgba(11,16,37,.86)", color: "#fff", font: "600 30px/1.1 'JetBrains Mono', monospace", padding: "12px 20px", borderRadius: 10, border: "2px solid #315ce8" }}>{text}</div>;
};

const Clips: React.FC<{ segs: Seg[] }> = ({ segs }) => {
  let start = 0;
  return <AbsoluteFill style={{ background: NAVY }}>{segs.map((s, i) => {
    const d = f((s.to - s.from) / s.rate); const el = (
      <Sequence key={i} from={start} durationInFrames={d}>
        <OffthreadVideo src={staticFile(`clips/${s.clip}.mp4`)} startFrom={f(s.from)} endAt={f(s.to)} playbackRate={s.rate} muted style={{ width: 1920, height: 1080 }} />
      </Sequence>); start += d; return el; })}</AbsoluteFill>;
};

const Intro: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Sequence from={0} durationInFrames={f(8.75)}><OffthreadVideo src={staticFile("clips/ai-intro.mp4")} playbackRate={0.8} muted style={{ width: 1920, height: 1080 }} /></Sequence>
    <Sequence from={f(8.75)}><Img src={staticFile("img/intro-last.png")} style={{ width: 1920, height: 1080 }} /></Sequence>
  </AbsoluteFill>
);

const TextCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(1000px 650px at 50% 45%, #15205a 0%, ${NAVY} 70%)`, color: "#fff", fontFamily: "Geist, sans-serif", alignItems: "center", justifyContent: "center" }}>{children}</AbsoluteFill>
);
const FadeUp: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(at), f(at + 0.6)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>{children}</div>;
};
const Honest = () => (
  <TextCard>
    <FadeUp at={0.3} style={{ font: "700 74px/1.2 Geist, sans-serif", textAlign: "center", maxWidth: 1400, letterSpacing: "-0.02em" }}>In this demo, one wallet signs the chain writes, and the regulator role is us.</FadeUp>
    <FadeUp at={1.4} style={{ marginTop: 44, font: "400 34px/1.3 Geist, sans-serif", color: "#8fb2ff", textAlign: "center" }}>School keys are platform-held in pilot mode. Demo data is synthetic.</FadeUp>
  </TextCard>
);
const Adoption = () => (
  <TextCard>
    <div style={{ display: "flex", gap: 40, marginTop: -80 }}>
      {[["1", "Schools and training providers issue", "Assumed: free tier, then per certificate"], ["2", "Graduates share", "One link or QR, no app"], ["3", "Employers check for free", "Single code or a whole Excel list"]].map(([n, h, s], i) => (
        <FadeUp key={n} at={0.5 + i * 1.4} style={{ width: 520, background: "rgba(255,255,255,.06)", border: "2px solid #315ce8", borderRadius: 24, padding: "40px 36px" }}>
          <div style={{ font: "600 40px/1 'JetBrains Mono', monospace", color: "#5ce1ff", marginBottom: 22 }}>{n}</div>
          <div style={{ font: "700 46px/1.15 Geist, sans-serif", letterSpacing: "-0.01em" }}>{h}</div>
          <div style={{ font: "400 32px/1.3 Geist, sans-serif", color: "#8fb2ff", marginTop: 16 }}>{s}</div>
        </FadeUp>))}
    </div>
    <FadeUp at={6.8} style={{ marginTop: 56, font: "500 38px/1.3 Geist, sans-serif", color: "#eef2ff" }}>First target: course providers in Kosovo · Next: school-held keys, Etherlink mainnet</FadeUp>
  </TextCard>
);
const Mark = () => (
  <svg width="140" height="140" viewBox="0 0 40 40">
    <rect width="40" height="40" rx="10" fill="#1b2a6b" />
    <g transform="translate(0.25 0.75)">
      <path d="M8 6h13l7 7v18H8z" fill="#eef2ff" stroke="#eef2ff" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M21 6v7h7" fill="#8fb2ff" stroke="#8fb2ff" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12.5 17h7M12.5 22h3" fill="none" stroke="#1b2a6b" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26" cy="27" r="7.5" fill="#5ce1ff" stroke="#1b2a6b" strokeWidth="2.4" />
      <path d="M22.4 27.2l2.6 2.7 4.8-5.4" fill="none" stroke="#070b1f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);
const End = () => (
  <TextCard>
    <div style={{ display: "flex", alignItems: "center", gap: 130, paddingBottom: 40 }}>
      <div style={{ width: 1000, display: "flex", flexDirection: "column", gap: 26 }}>
        <FadeUp at={0.2} style={{ display: "flex", alignItems: "center", gap: 30 }}><Mark /><div style={{ font: "700 120px/1 Geist, sans-serif", letterSpacing: "-0.03em" }}>Diplomark</div></FadeUp>
        <FadeUp at={0.5} style={{ font: "700 78px/1.05 Geist, sans-serif", letterSpacing: "-0.02em", color: "#eef2ff", marginTop: 14 }}>Scan it. Try it yourself.</FadeUp>
        <FadeUp at={0.8} style={{ font: "400 38px/1.3 Geist, sans-serif", color: "#8fb2ff" }}>The live demo. No account needed.</FadeUp>
        <FadeUp at={1.1} style={{ font: "600 60px/1.1 'JetBrains Mono', monospace", color: "#5ce1ff" }}>diplomark.onrender.com</FadeUp>
        <FadeUp at={1.4} style={{ font: "500 40px/1.2 Geist, sans-serif", color: "#eef2ff" }}><span style={{ color: "#8fb2ff", marginRight: 16 }}>BlockJump 2026 · Challenge 1</span>Team BlockChainers</FadeUp>
      </div>
      <FadeUp at={0.5} style={{ width: 480, height: 480, padding: 18, background: "#fff", borderRadius: 28 }}>
        <svg viewBox={`-4 -4 ${QR_N + 8} ${QR_N + 8}`} width={444} height={444} shapeRendering="crispEdges"><path fill="#070b1f" d={QR_D} /></svg>
      </FadeUp>
    </div>
  </TextCard>
);

export const Final: React.FC = () => {
  let start = 0;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <style>{fontCss}</style>
      <Audio src={staticFile("music.wav")} volume={0.1} />
      {SCENES.map((s: Scene) => {
        const from = f(start); const d = f(s.dur); start += s.dur;
        return (
          <Sequence key={s.id} from={from} durationInFrames={d}>
            {s.kind === "clips" && <Clips segs={s.segs!} />}
            {s.kind === "intro" && <Intro />}
            {s.kind === "honest" && <Honest />}
            {s.kind === "adoption" && <Adoption />}
            {s.kind === "end" && <End />}
            {s.chip && <Chip text={s.chip} />}
            {s.voice?.map((vv) => (
              <Sequence key={vv.file} from={f(vv.at)} durationInFrames={f(vv.len + 0.3)}>
                <Audio src={staticFile(`vo/${vv.file}.mp3`)} volume={1} />
                {!s.nocap && <Sequence durationInFrames={f((vv.capLen ?? vv.len) + 0.3)}><Caption text={vv.text} len={vv.capLen ?? vv.len} /></Sequence>}
              </Sequence>))}
          </Sequence>);
      })}
    </AbsoluteFill>
  );
};
