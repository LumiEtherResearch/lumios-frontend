import { useSyncExternalStore } from "react";

/**
 * Session-local edits to mock rows (e.g. approving a decision). Keyed by scope + source so
 * a change survives switching tabs, and every widget reading the same source sees it.
 */
type Patch = Record<string, string>;
const patches = new Map<string, Record<string, Patch>>();
const listeners = new Set<() => void>();
let version = 0;

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function patchRow(scope: string, source: string, rowId: string, patch: Patch) {
  const key = `${scope}::${source}`;
  const rows = { ...(patches.get(key) ?? {}) };
  rows[rowId] = { ...rows[rowId], ...patch };
  patches.set(key, rows);
  version++;
  listeners.forEach((fn) => fn());
}

export function applyPatches<Row extends { id: string }>(scope: string, source: string, rows: Row[]): Row[] {
  const p = patches.get(`${scope}::${source}`);
  return p ? rows.map((r) => (p[r.id] ? { ...r, ...p[r.id] } : r)) : rows;
}

/** Re-renders the caller whenever any row is patched. */
export const useRowStoreVersion = () => useSyncExternalStore(subscribe, () => version);
