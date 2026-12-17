/**
 * Persistence for a user's open workspace tabs, per app. This is the only place that knows
 * where they are stored (localStorage today; Supabase user preferences later), so swapping the
 * backend means replacing `backend` below. Reads are synchronous from an in-memory cache.
 */

type TabsBackend = {
  load: (appId: string) => string[] | null;
  save: (appId: string, keys: string[]) => void;
};

const KEY_PREFIX = "lumios.tabs.";

const localBackend: TabsBackend = {
  load(appId) {
    try {
      const raw = localStorage.getItem(KEY_PREFIX + appId);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === "string") : null;
    } catch {
      return null;
    }
  },
  save(appId, keys) {
    try {
      localStorage.setItem(KEY_PREFIX + appId, JSON.stringify(keys));
    } catch {
      /* storage full or unavailable: keep the in-memory value */
    }
  },
};

const backend: TabsBackend = localBackend;
const cache = new Map<string, string[] | null>();
const listeners = new Set<() => void>();

/** Saved tab keys for an app, or null when the user has never changed them. */
export function readOpenTabs(appId: string): string[] | null {
  if (!cache.has(appId)) cache.set(appId, backend.load(appId));
  return cache.get(appId) ?? null;
}

export function writeOpenTabs(appId: string, keys: string[]) {
  cache.set(appId, keys);
  backend.save(appId, keys);
  listeners.forEach((l) => l());
}

export function subscribeOpenTabs(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
