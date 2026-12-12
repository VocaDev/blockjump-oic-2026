import { Unzip, UnzipInflate } from "fflate";
import type { CheckInput } from "@/lib/api/types";
import { tableColumns } from "./csv";
import { DocumentIssue, MAX_FILE_BYTES, MAX_ROWS } from "./input";
import { referenceCodes } from "./references";

/** Only inflate the Office XML parts we read, budgeting actual output even for streaming ZIP entries. */
function officeParts(bytes: Uint8Array, wanted: RegExp): Map<string, string> {
  if (bytes.length > MAX_FILE_BYTES) throw new DocumentIssue("too_large");
  const parts = new Map<string, string>();
  let entries = 0;
  let total = 0;
  const zip = new Unzip(entry => {
    if (++entries > 2048) throw new DocumentIssue("too_complex");
    if (!wanted.test(entry.name)) return;
    if ((entry.originalSize ?? 0) > 4_000_000) throw new DocumentIssue("too_complex");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const chunks: string[] = [];
    let size = 0;
    entry.ondata = (error, chunk, final) => {
      if (error) throw error;
      size += chunk.length;
      total += chunk.length;
      if (size > 4_000_000 || total > 12_000_000) throw new DocumentIssue("too_complex");
      chunks.push(decoder.decode(chunk, {stream: !final}));
      if (final) {
        if (parts.has(entry.name)) throw new DocumentIssue("unreadable");
        parts.set(entry.name, chunks.join(""));
      }
    };
    entry.start();
  });
  zip.register(UnzipInflate);
  for (let i = 0; i < bytes.length; i += 4096) zip.push(bytes.subarray(i, i + 4096), i + 4096 >= bytes.length);
  return parts;
}

function xml(part?: string): Document {
  if (!part || /<!DOCTYPE/i.test(part)) throw new DocumentIssue("unreadable");
  const doc = new DOMParser().parseFromString(part, "application/xml");
  if (!doc.documentElement || doc.getElementsByTagName("parsererror").length) throw new DocumentIssue("unreadable");
  return doc;
}

const elements = (node: Document | Element, local: string) => Array.from(node.getElementsByTagNameNS("*", local));
const texts = (node: Element, local: string) => elements(node, local).map(e => e.textContent ?? "").join("");
const relId = (el: Element) => Array.from(el.attributes).find(a => a.localName === "id")?.value ?? "";

function links(xmlPart?: string) {
  const byId = new Map<string, string>();
  if (!xmlPart) return byId;
  for (const e of elements(xml(xmlPart), "Relationship")) {
    if (e.getAttribute("Type")?.endsWith("/hyperlink")) byId.set(e.getAttribute("Id") ?? "", e.getAttribute("Target") ?? "");
  }
  return byId;
}

export function wordReferences(bytes: Uint8Array): string[] {
  const parts = officeParts(bytes, /^word\/(?:_rels\/)?(?:document|header\d+|footer\d+|footnotes|endnotes)\.xml(?:\.rels)?$/);
  if (!parts.has("word/document.xml")) throw new DocumentIssue("unreadable");
  const found = new Set<string>();
  for (const [path, part] of parts) {
    if (path.endsWith(".rels")) continue;
    const doc = xml(part);
    const text = elements(doc, "p").map(p => texts(p, "t") + " " + texts(p, "instrText"));
    const targets = links(parts.get(path.replace("word/", "word/_rels/") + ".rels"));
    for (const el of elements(doc, "hyperlink")) text.push(targets.get(relId(el)) ?? "");
    for (const code of referenceCodes(text.join("\n"))) found.add(code);
    if (found.size > MAX_ROWS) throw new DocumentIssue("too_complex");
  }
  return [...found];
}

function column(ref: string): number {
  const letters = /^[A-Z]{1,3}(?=\d+$)/i.exec(ref)?.[0].toUpperCase();
  if (!letters) return -1;
  return [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
}

export function workbookRows(bytes: Uint8Array): CheckInput[] {
  const parts = officeParts(bytes, /^xl\/(?:workbook\.xml|sharedStrings\.xml|worksheets\/(?:_rels\/)?[^/]+\.xml(?:\.rels)?)$/);
  if (!parts.has("xl/workbook.xml")) throw new DocumentIssue("unreadable");
  const shared = parts.get("xl/sharedStrings.xml");
  const strings = shared ? elements(xml(shared), "si").map(si => texts(si, "t")) : [];
  const result: CheckInput[] = [];
  let cells = 0;
  for (const [path, part] of parts) {
    if (!/^xl\/worksheets\/[^/]+\.xml$/.test(path)) continue;
    const sheet = xml(part);
    const targets = links(parts.get(path.replace("worksheets/", "worksheets/_rels/") + ".rels"));
    const cellLinks = new Map(elements(sheet, "hyperlink").map(el => [el.getAttribute("ref"), targets.get(relId(el)) ?? ""]));
    let columns: ReturnType<typeof tableColumns> | null = null;
    for (const row of elements(sheet, "row")) {
      const values = new Map<number, string>();
      let next = 0;
      for (const cell of elements(row, "c")) {
        if (++cells > 30_000) throw new DocumentIssue("too_complex");
        const ref = cell.getAttribute("r") ?? "";
        const col = ref ? column(ref) : next;
        next = col + 1;
        if (col < 0 || col >= 16_384) throw new DocumentIssue("unreadable");
        const v = texts(cell, "v");
        const type = cell.getAttribute("t");
        const value = type === "s" ? strings[Number(v)] ?? "" : type === "inlineStr" ? texts(cell, "t") : v;
        const link = cellLinks.get(ref) || texts(cell, "f");
        const code = link ? referenceCodes(link) : [];
        values.set(col, code.length ? [value, ...code].join(" ") : value);
      }
      if (![...values.values()].some(v => v.trim())) continue;
      if (!columns || columns.code < 0) {
        const indexes = [...values.keys()];
        const header = tableColumns([...values.values()]);
        if (header.code >= 0) {
          columns = {code: indexes[header.code], name: indexes[header.name] ?? -1};
          continue;
        }
      }
      const source = columns ? values.get(columns.code) ?? "" : [...values.values()].join(" ");
      const holderName = columns ? (values.get(columns.name) ?? "").trim() : "";
      const codes = referenceCodes(source);
      if (columns && !codes.length) result.push({code: source.trim(), holderName});
      for (const code of codes) result.push({code, holderName});
      if (result.length > MAX_ROWS) throw new DocumentIssue("too_complex");
    }
  }
  return result;
}
