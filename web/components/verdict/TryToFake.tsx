"use client";
// "Try to fake it": a labelled demonstration under a green result. Browser only, no network, no download.
// It reads the record text (or the dropped PDF) the page already holds, edits a copy in memory and re-runs the same
// hash comparison. It has its own state and never writes to the page's verdict.
import { useState } from "react";
import { Check, FlaskConical, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { fakeFile, fakeRecord, type FakeOutcome } from "@/lib/verify/fake";
import { describeChange, fakeText } from "./fake-text";

export type FakeSource =
  | { mode: "record"; raw: string; expected: string }
  | { mode: "file"; bytes: Uint8Array; expected: string; programme?: string };

const short = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;

export function TryToFake({ source }: { source: FakeSource }) {
  const { lang } = useI18n();
  const x = fakeText(lang);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [out, setOut] = useState<FakeOutcome | null>(null);

  async function run() {
    setState("busy");
    try {
      setOut(source.mode === "record" ? await fakeRecord(source.raw, source.expected) : await fakeFile(source.bytes, source.expected, source.programme));
      setState("done");
    } catch { setState("error"); }
  }

  if (state === "idle" || state === "busy" || state === "error")
    return (
      <div className="vr-row" style={{ marginBottom: 16 }}>
        <button type="button" className="vr-btn ghost small" onClick={run} disabled={state === "busy"}>
          <FlaskConical size={15} aria-hidden /> {state === "busy" ? x.running : x.btn}
        </button>
        {state === "error" && <span role="alert" style={{ color: "var(--err)", fontSize: 13 }}>{x.fail}</span>}
      </div>
    );

  return (
    <section className="vr-card vr-fake" aria-label={x.title} data-testid="try-to-fake">
      <h2><FlaskConical size={18} aria-hidden /> {x.title}</h2>
      <p className="vr-banner" role="note" style={{ marginBottom: 12 }}><b>{x.label}</b></p>
      <p style={{ marginTop: 0 }}>{x.lead}</p>
      <p><b>{describeChange(lang, out!.change)}</b></p>
      <div className="vr-fake-grid">
        <FakeSideBox title={x.original} ok text={x.originalOk} hash={out!.original.sha256} chain={out!.original.expected} x={x} />
        <FakeSideBox title={x.edited} ok={false} text={x.editedBad} hash={out!.edited.sha256} chain={out!.edited.expected} x={x} />
      </div>
      <div className="vr-row" style={{ marginTop: 12 }}>
        <button type="button" className="vr-btn ghost small" onClick={() => { setState("idle"); setOut(null); }}>{x.close}</button>
      </div>
    </section>
  );
}

function FakeSideBox({ title, ok, text, hash, chain, x }: { title: string; ok: boolean; text: string; hash: string; chain: string; x: ReturnType<typeof fakeText> }) {
  return (
    <div className={`vr-fake-side ${ok ? "ok" : "bad"}`} data-match={ok ? "yes" : "no"}>
      <b>{ok ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />} {title}: {text}</b>
      <dl>
        <dt>{x.hash}</dt><dd className="vr-mono">{short(hash)}</dd>
        <dt>{x.chain}</dt><dd className="vr-mono">{short(chain.replace(/^0x/i, ""))}</dd>
      </dl>
    </div>
  );
}
