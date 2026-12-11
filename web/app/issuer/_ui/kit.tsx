"use client";
// Small layout pieces shared by the issuer and accreditor pages (premium UI pass).
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { ArrowLeft, Check, UploadCloud } from "lucide-react";
import { useLang } from "./lang";

export function PageHeader({ eyebrow, title, sub, back, actions, children }: {
  eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; back?: { href: string; label: string }; actions?: ReactNode; children?: ReactNode;
}) {
  return (
    <>
      {back && <Link className="u-back" href={back.href}><ArrowLeft size={15} aria-hidden /> {back.label}</Link>}
      <div className="u-page-head">
        <div>
          {eyebrow && <p className="u-eyebrow">{eyebrow}</p>}
          <h1 className="u-h1">{title}</h1>
          {sub && <p className="u-sub" style={{ margin: 0 }}>{sub}</p>}
          {children}
        </div>
        {actions && <div className="u-row" style={{ gap: 8 }}>{actions}</div>}
      </div>
    </>
  );
}

/** Visual progress for a multi-step flow. `at` is 0-based; steps before it are done. */
export function Stepper({ steps, at }: { steps: string[]; at: number }) {
  const { L } = useLang();
  const n = Math.min(at + 1, steps.length);
  return (
    <ol className="u-stepper" aria-label={L(`Hapi ${n} nga ${steps.length}`, `Step ${n} of ${steps.length}`)}>
      {steps.map((s, i) => (
        <li key={s} className={i < at ? "done" : i === at ? "now" : ""} aria-current={i === at ? "step" : undefined}>
          <span className="u-step-dot" aria-hidden>{i < at ? <Check size={13} strokeWidth={3} /> : i + 1}</span>
          <span className="u-step-label">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/** Label + input slot + hint + inline error, wired with aria-describedby. */
export function Field({ label, hint, error, optional, children }: {
  label: string; hint?: ReactNode; error?: string; optional?: boolean; children: (a: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = useId();
  const { L } = useLang();
  const hintId = hint ? `${id}-h` : undefined;
  const errId = error ? `${id}-e` : undefined;
  const describedBy = [errId, hintId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`u-field ${error ? "bad" : ""}`}>
      <label htmlFor={id}><span>{label}{optional && <small> {L("(opsionale)", "(optional)")}</small>}</span></label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error ? <small className="u-field-err" id={errId}>{error}</small> : hint ? <small id={hintId}>{hint}</small> : null}
    </div>
  );
}

/** Drag-and-drop or click to pick one file. */
export function DropZone({ accept, disabled, onFile, title, hint }: { accept: string; disabled?: boolean; onFile: (f: File) => void; title: string; hint?: string }) {
  const [over, setOver] = useState(false);
  return (
    <label
      className={`u-drop ${over ? "over" : ""} ${disabled ? "off" : ""}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f && !disabled) onFile(f); }}
    >
      <span className="u-drop-ico" aria-hidden><UploadCloud size={22} /></span>
      <b>{title}</b>
      {hint && <span className="u-muted">{hint}</span>}
      <input type="file" accept={accept} className="u-sr" disabled={disabled} onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
    </label>
  );
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="u-progress" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}
