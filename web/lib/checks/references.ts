import { normCode } from "@/lib/verify/code";
import { DocumentIssue, MAX_ROWS } from "./input";

/** Read references as text. Extracting a URL never follows it. */
export function referenceCodes(text: string): string[] {
  const codes = new Set<string>();
  const decoded = text.replace(/%[0-9a-f]{2}/gi, x => String.fromCharCode(parseInt(x.slice(1), 16)));
  for (const match of decoded.matchAll(/\b(?:DPM|URA)\s*(?:-\s*)?([A-Z0-9]{4})\s*(?:-\s*)?([A-Z0-9]{4})\b/gi)) {
    // Undelimited ordinary prose such as "Diplomark code here" is not a reference.
    if (!/[-\d]/.test(match[0]) && match[0] !== match[0].toUpperCase()) continue;
    codes.add(normCode(match[0]));
    if (codes.size > MAX_ROWS) throw new DocumentIssue("too_complex");
  }
  return [...codes];
}
