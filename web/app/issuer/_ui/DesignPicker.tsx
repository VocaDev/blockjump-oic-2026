"use client";
import { useEffect, useRef, useState } from "react";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { prepareBackground } from "@/lib/templates/background";
import { defaultLayout, fieldNames, type FieldName, type TemplateInfo, type TemplateLayout } from "@/lib/templates/layout";
import { PdfPreview } from "./PdfPreview";
import { DropZone, Field } from "./kit";
import { useLang } from "./lang";
import { errorText } from "./hooks";

async function request(path: string, init?: RequestInit) {
  const response = await fetch(path, { cache: "no-store", ...init });
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.error?.message ?? response.statusText);
  }
  return response;
}

const labels = {
  holderName: ["Emri i nxënësit", "Student name"], programme: ["Programi", "Programme"],
  grade: ["Nota", "Grade"], issuedOn: ["Data e lëshimit", "Issue date"],
  expiresOn: ["Afati i vlefshmërisë", "Expiry date"], code: ["Kodi i verifikimit", "Verification code"], qr: ["Kodi QR", "QR code"],
} as const;
type Draft = { id?: string; name: string; file?: File; background: Uint8Array | null; layout: TemplateLayout };

export function DesignPicker({ selected, onSelect, onEditChange }: { selected: string; onSelect: (id: string, item?: TemplateInfo) => void; onEditChange: (editing: boolean) => void }) {
  const { L } = useLang();
  const [items, setItems] = useState<TemplateInfo[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [active, setActive] = useState<FieldName>("holderName");
  const [preview, setPreview] = useState<{ bytes: Uint8Array; version: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const version = useRef(0);
  const editing = draft !== null;
  useEffect(() => { onEditChange(editing); }, [editing, onEditChange]);

  useEffect(() => {
    let live = true;
    request("/api/templates").then(r => r.json()).then((list: TemplateInfo[]) => {
      if (live) setItems(list);
    }).catch(e => { if (live) setError(errorText(e)); });
    return () => { live = false; };
  }, []);

  const layout = draft?.layout;
  const background = draft?.background;
  useEffect(() => {
    if (!background || !layout) { setPreview(null); return; }
    let live = true;
    const timer = setTimeout(() => {
      renderCertificatePdf({
        code: "DPM-DEMO-DEMO", holderName: "BlockChainers", programme: "Nursing Assistant (Level 4)",
        grade: "9", issuedOn: "2026-12-12", expiresOn: "2028-12-12", issuerName: "Universiteti Isa Boletini",
        verifyUrl: window.location.origin + "/v/DPM-DEMO-DEMO",
      }, { background, layout }).then(bytes => {
        if (live) setPreview({ bytes, version: ++version.current });
      }).catch(e => { if (live) { setPreview(null); setError(errorText(e)); } });
    }, 160);
    return () => { live = false; clearTimeout(timer); };
  }, [background, layout]);

  async function upload(file: File) {
    setBusy(true); setError("");
    try {
      const clean = await prepareBackground(new Uint8Array(await file.arrayBuffer()));
      setDraft(d => d && ({ ...d, file, background: clean, name: d.name || file.name.replace(/\.pdf$/i, "") }));
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function edit() {
    const item = items.find(t => t.id === selected);
    if (!item) return;
    setBusy(true); setError("");
    try {
      const bytes = await (await request("/api/templates/" + item.id)).arrayBuffer();
      setDraft({ ...item, background: new Uint8Array(bytes) });
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function save() {
    if (!draft?.name.trim() || !draft.background) return;
    setBusy(true); setError("");
    try {
      let response: Response;
      if (draft.id) {
        response = await request("/api/templates/" + draft.id, { method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: draft.name, layout: draft.layout }) });
      } else {
        if (!draft.file) return;
        const body = new FormData();
        body.append("background", draft.file); body.append("name", draft.name); body.append("layout", JSON.stringify(draft.layout));
        response = await request("/api/templates", { method: "POST", body });
      }
      const item: TemplateInfo = await response.json();
      setItems(current => [item, ...current.filter(t => t.id !== draft.id)]);
      onSelect(item.id, item); setDraft(null);
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function archive() {
    if (!draft?.id || !window.confirm(L("Hiqeni këtë model nga lista? Certifikatat e lëshuara ruhen.", "Remove this design from the list? Issued certificates keep their design."))) return;
    setBusy(true); setError("");
    try {
      await request("/api/templates/" + draft.id, { method: "DELETE" });
      setItems(current => current.filter(t => t.id !== draft.id)); onSelect(""); setDraft(null);
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  function move(values: Partial<TemplateLayout[FieldName]>) {
    setDraft(d => d && ({ ...d, layout: { ...d.layout, [active]: { ...d.layout[active], ...values } } }));
  }

  return <section className="u-card">
    <h2 className="u-h2" style={{ marginBottom: 14 }}>{L("Modeli i certifikatës", "Certificate design")}</h2>
    {!draft ? <div className="u-row">
      <select className="u-input" style={{ maxWidth: 350 }} aria-label={L("Modeli i certifikatës", "Certificate design")} value={selected} disabled={busy} onChange={e => onSelect(e.target.value, items.find(item => item.id === e.target.value))}>
        <option value="">{L("Modeli standard Diplomark", "Standard Diplomark design")}</option>
        {items.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <button className="u-btn ghost small" disabled={busy} onClick={() => { setError(""); setDraft({ name: "", background: null, layout: defaultLayout }); }}>{L("Shto model PDF", "Add PDF design")}</button>
      {selected && <button className="u-btn ghost small" disabled={busy} onClick={edit}>{L("Përshtat modelin", "Edit design")}</button>}
    </div> : <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      {!draft.id && <DropZone accept="application/pdf,.pdf" disabled={busy} onFile={upload} title={L("Zgjidhni modelin e zbrazët PDF të shkollës", "Choose the school’s blank PDF design")} hint={L("Një faqe, deri në 4 MB", "One page, up to 4 MB")} />}
      <Field label={L("Emri i modelit", "Design name")}>{attrs => <input {...attrs} className="u-input" value={draft.name} maxLength={100} onChange={e => setDraft({ ...draft, name: e.target.value })} />}</Field>
      {draft.background && <div className="u-split">
        <div onPointerDown={e => {
          if (!(e.target instanceof HTMLCanvasElement)) return;
          const rect = e.target.getBoundingClientRect();
          move({ x: Math.round((e.clientX - rect.left) / rect.width * 100), y: Math.round((e.clientY - rect.top) / rect.height * 100) });
        }} style={{ cursor: "crosshair", minWidth: 0 }}>
          {preview && <PdfPreview key={preview.version} bytes={preview.bytes} label={L("Modeli me të dhëna shembull", "Design with sample student details")} />}
        </div>
        <div>
          <Field label={L("Fusha për pozicionim", "Field to position")}>{attrs => <select {...attrs} className="u-input" value={active} onChange={e => setActive(e.target.value as FieldName)}>
            {fieldNames.map(k => <option key={k} value={k}>{L(labels[k][0], labels[k][1])}</option>)}
          </select>}</Field>
          <p className="u-muted">{L("Klikoni në pamje për të vendosur fushën ose ndryshoni pozicionin më poshtë.", "Click the preview to place the selected field, or adjust its position below.")}</p>
          {(["x", "y", "size"] as const).map(k => {
            const min = k !== "size" ? 0 : active === "qr" ? 60 : 6;
            const max = k !== "size" ? 100 : active === "qr" ? 190 : 60;
            const label = k === "x" ? L("Nga e majta (%)", "From left (%)") : k === "y" ? L("Nga lart (%)", "From top (%)") : L("Madhësia", "Size");
            return <Field key={k} label={label}>{attrs => <input {...attrs} className="u-input" type="number" min={min} max={max} value={draft.layout[active][k]}
              onChange={e => move({ [k]: Math.min(max, Math.max(min, Number(e.target.value))) })} />}</Field>;
          })}
        </div>
      </div>}
      <div className="u-actions">
        <button className="u-btn" disabled={!draft.background || !draft.name.trim() || !preview} onClick={save}>{L("Ruaj dhe përdor modelin", "Save and use design")}</button>
        <button className="u-btn ghost" onClick={() => { setDraft(null); setError(""); }}>{L("Anulo", "Cancel")}</button>
        {draft.id && <button className="u-btn ghost" onClick={archive}>{L("Hiq modelin", "Archive design")}</button>}
      </div>
    </fieldset>}
    {error && <p className="u-alert err" role="alert">{error}</p>}
  </section>;
}
