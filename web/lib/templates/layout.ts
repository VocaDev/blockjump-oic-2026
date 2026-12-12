export type Position = { x: number; y: number; size: number };
// x and y are percentages from the top-left to the centre of each field.
// Text sizes are points on a page whose shorter edge measures 595 pt.
export const defaultLayout = {
  holderName: { x: 50, y: 40, size: 26 },
  programme: { x: 50, y: 49, size: 18 },
  grade: { x: 50, y: 57, size: 14 },
  issuedOn: { x: 28, y: 68, size: 12 },
  expiresOn: { x: 70, y: 68, size: 12 },
  code: { x: 50, y: 89, size: 12 },
  qr: { x: 82, y: 84, size: 96 },
} satisfies Record<string, Position>;
export type FieldName = keyof typeof defaultLayout;
export type TemplateLayout = Record<FieldName, Position>;
export const fieldNames = Object.keys(defaultLayout) as FieldName[];
export type TemplateInfo = { id: string; name: string; layout: TemplateLayout };
export type PdfTemplate = { background: Uint8Array; layout: TemplateLayout };
export const MAX_BACKGROUND = 4 * 1024 * 1024;

export function validLayout(value: unknown): value is TemplateLayout {
  if (!value || typeof value !== "object") return false;
  const layout = value as Partial<TemplateLayout>;
  return fieldNames.every((k) => {
    const p = layout[k];
    return p && Number.isFinite(p.x) && p.x >= 0 && p.x <= 100 &&
      Number.isFinite(p.y) && p.y >= 0 && p.y <= 100 &&
      Number.isFinite(p.size) && p.size >= (k === "qr" ? 60 : 6) && p.size <= (k === "qr" ? 190 : 60);
  });
}
