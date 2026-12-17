import { useSyncExternalStore } from "react";

/** One object the user opened in a Level 2 layer. */
export type RecentObject = { type: string; id: string; title: string; href: string };

const KEY = "lumios.recentObjects";
const MAX = 20;
const listeners = new Set<() => void>();
let cache: RecentObject[] | null = null;

const read = (): RecentObject[] => {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as RecentObject[]) : [];
  } catch {
    cache = [];
  }
  return cache;
};

const emit = () => listeners.forEach((fn) => fn());

/** Moves (or adds) an object to the front of the recent list. */
export function recordRecentObject(item: RecentObject) {
  const next = [item, ...read().filter((r) => !(r.type === item.type && r.id === item.id))].slice(0, MAX);
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full / unavailable: keep the in-memory list */
  }
  emit();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
};

/** Most recently opened objects, newest first. */
export function useRecentObjects(limit = 5): RecentObject[] {
  const all = useSyncExternalStore(subscribe, read);
  return all.slice(0, limit);
}
