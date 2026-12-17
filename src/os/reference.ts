import { formatDayTime, type Translate } from "./format";

/**
 * Copy-to-chat references. Every object has a stable reference of the form [type:id]
 * (e.g. [finding:FND-2026-0142]); the copied line is the reference plus a short summary:
 *   [finding:FND-2026-0142] Database response degradation — DB-PRD-002 — High — Today 11:47
 * This is the single place that builds them.
 */

export type ObjectRef = { type: string; id: string };

/** A field rendered as plain text in the summary. */
export type SummaryField = { field: string; labelPrefix?: string; dayField?: string; templateKey?: string };

/** Where to read the reference's type and id from a row / attribute record. */
export type ReferenceSpec = { objectType?: string; typeField?: string; idField: string; summary: SummaryField[] };

const SEPARATOR = " — ";

export const formatReference = ({ type, id }: ObjectRef) => `[${type}:${id}]`;

const REFERENCE_PATTERN = /^\[?\s*([a-z][a-z0-9-]*)\s*:\s*([^\]\s][^\]]*?)\s*\]?$/i;

/**
 * Reads a reference back from text: accepts "[type:id]", "type:id", or a whole copied
 * line ("[type:id] summary — …"), of which only the leading reference is used.
 */
export function parseReference(text: string): ObjectRef | undefined {
  const trimmed = text.trim();
  const bracketed = /^\[([^\]]+)\]/.exec(trimmed);
  const match = REFERENCE_PATTERN.exec(bracketed ? bracketed[1] : trimmed);
  return match ? { type: match[1].toLowerCase(), id: match[2] } : undefined;
}

export function resolveReference(spec: Omit<ReferenceSpec, "summary">, row: Record<string, unknown>): ObjectRef | undefined {
  const type = spec.objectType ?? (spec.typeField ? String(row[spec.typeField] ?? "") : "");
  const id = String(row[spec.idField] ?? "");
  return type && id ? { type, id } : undefined;
}

/** Turns summary fields of a row into display strings (empty values are skipped). */
export function summarize(row: Record<string, unknown>, fields: SummaryField[], t: Translate, locale: string): string[] {
  return fields
    .map((f) => {
      const value = row[f.field];
      if (value === undefined || value === null || value === "") return "";
      const text = String(value);
      if (f.dayField) return formatDayTime(String(row[f.dayField] ?? ""), text, t, locale, "reference.dayTime");
      if (f.labelPrefix) return t(f.labelPrefix + text);
      if (f.templateKey) return t(f.templateKey, { value: text });
      return text;
    })
    .filter(Boolean);
}

/** "[type:id] part — part — part" */
export function buildReferenceLine(ref: ObjectRef, summary: string[]): string {
  const parts = summary.filter(Boolean).join(SEPARATOR);
  return parts ? `${formatReference(ref)} ${parts}` : formatReference(ref);
}

/** Copies text to the clipboard; falls back to a hidden textarea where the async API is unavailable. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}
