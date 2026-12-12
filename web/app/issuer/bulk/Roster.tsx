"use client";
import { useState } from "react";
import { useLang } from "../_ui/lang";
import { Field } from "../_ui/kit";
import { rowErrors, type CsvRow } from "./csv";

type Student = { holderName: string; holderDob: string; grade: string };
const blank = (): Student => ({ holderName: "", holderDob: "", grade: "" });
const sampleNames = ["Arta K.", "Blerim S.", "Diona L.", "Elion M.", "Ema P.", "Endrit J.", "Era B.", "Ilir G.", "Lira R.", "Sara N."];

export function Roster({ onReview }: { onReview: (rows: CsvRow[]) => void }) {
  const { L } = useLang();
  const today = new Date().toLocaleDateString("sv-SE");
  const [programme, setProgramme] = useState("");
  const [issuedOn, setIssuedOn] = useState(today);
  const [expiresOn, setExpiresOn] = useState("");
  const [students, setStudents] = useState<Student[]>(() => Array.from({ length: 10 }, blank));
  function preview() {
    const rows = students.flatMap((student, i) => {
      if (!Object.values(student).some(v => v.trim())) return [];
      const body = { ...student, holderName: student.holderName.trim(), grade: student.grade.trim(), programme: programme.trim(), issuedOn, ...(expiresOn ? { expiresOn } : {}) };
      return [{ row: i + 1, body, errors: rowErrors(body, today) }];
    });
    onReview(rows);
  }

  return <section className="u-card">
    <div className="u-grid2" style={{ marginBottom: 18 }}>
      <Field label={L("Programi i klasës", "Class programme")}>{a => <input {...a} className="u-input" maxLength={200} value={programme} onChange={e => setProgramme(e.target.value)} />}</Field>
      <Field label={L("Data e lëshimit", "Issue date")}>{a => <input {...a} className="u-input" type="date" max={today} value={issuedOn} onChange={e => setIssuedOn(e.target.value)} />}</Field>
      <Field label={L("Vlen deri më", "Valid through")} optional>{a => <input {...a} className="u-input" type="date" min={issuedOn} value={expiresOn} onChange={e => setExpiresOn(e.target.value)} />}</Field>
    </div>
    <div style={{ overflowX: "auto" }}>
      <table className="u-table">
        <thead><tr><th>#</th><th>{L("Emri i nxënësit", "Student name")}</th><th>{L("Datëlindja", "Date of birth")}</th><th>{L("Nota", "Grade")}</th></tr></thead>
        <tbody>{students.map((s, i) => <tr key={i}><td>{i + 1}</td>
          {(["holderName", "holderDob", "grade"] as const).map((k, j) => <td key={k}>
            <input className="u-input" type={k === "holderDob" ? "date" : "text"} maxLength={k === "grade" ? 20 : 200}
              aria-label={L(["Emri", "Datëlindja", "Nota"][j], ["Student name", "Date of birth", "Grade"][j]) + " " + (i + 1)}
              value={s[k]} onChange={e => setStudents(students.map((old, index) => index === i ? { ...old, [k]: e.target.value } : old))} />
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="u-actions">
      <button className="u-btn" disabled={!students.some(s => Object.values(s).some(v => v.trim()))} onClick={preview}>{L("Kontrollo klasën", "Review class")}</button>
      <button className="u-btn ghost" disabled={students.length >= 50} onClick={() => setStudents([...students, blank()])}>{L("Shto nxënës", "Add student")}</button>
      {!programme && !expiresOn && students.every(s => Object.values(s).every(v => !v)) && <button className="u-btn ghost" onClick={() => {
        setProgramme("Nursing Assistant (Level 4)");
        setStudents(sampleNames.map((holderName, i) => ({ holderName, holderDob: "2000-06-" + String(i + 1).padStart(2, "0"), grade: String(8 + i % 3) })));
      }}>{L("Përdor 10 nxënës shembull", "Use 10 sample students")}</button>}
    </div>
  </section>;
}
