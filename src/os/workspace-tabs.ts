import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { IconName } from "./icons/Icon";
import type { OsApp, WorkspaceTab } from "./config";
import { readOpenTabs, subscribeOpenTabs, writeOpenTabs } from "./tab-storage";
import { formatReference, type ObjectRef } from "./reference";

/**
 * Browser-style workspace tabs. A tab is identified by a key:
 *   "<tabTypeId>"              a tab type declared for the app in apps.json (e.g. "decisions")
 *   "object:<type>:<id>"       an object opened as a tab (its Level 2 detail)
 */
const OBJECT_PREFIX = "object:";

export const objectTabKey = ({ type, id }: ObjectRef) => `${OBJECT_PREFIX}${type}:${id}`;

export function parseTabKey(key: string): { kind: "type"; typeId: string } | { kind: "object"; ref: ObjectRef } {
  if (!key.startsWith(OBJECT_PREFIX)) return { kind: "type", typeId: key };
  const rest = key.slice(OBJECT_PREFIX.length);
  const split = rest.indexOf(":");
  return { kind: "object", ref: { type: rest.slice(0, split), id: rest.slice(split + 1) } };
}

/** Route of the tab: tab types use their configured route; objects use /<app>/object/<type>/<id>. */
export function tabRoute(app: OsApp, key: string): string | undefined {
  const parsed = parseTabKey(key);
  if (parsed.kind === "type") return app.tabs.find((t) => t.id === parsed.typeId)?.route;
  return `${app.route}/object/${encodeURIComponent(parsed.ref.type)}/${encodeURIComponent(parsed.ref.id)}`;
}

export type OpenTab = {
  key: string;
  route: string;
  icon: IconName;
  /** Translation key (tab types) or literal label (objects). */
  labelKey?: string;
  label?: string;
  /** Full title shown as a tooltip (objects). */
  title?: string;
  type?: WorkspaceTab;
  ref?: ObjectRef;
};

export type ObjectTabInfo = (ref: ObjectRef) => { icon: IconName; title: string } | undefined;

const defaultKeys = (app: OsApp) => app.tabs.filter((t) => t.defaultOpen !== false).map((t) => t.id);

/**
 * Open tabs of an app (persisted through tab-storage), with the tab shown by the URL
 * always included: navigating to a tab that is not open (a link, Back/Forward) opens it.
 */
export function useWorkspaceTabs(app: OsApp, activeKey: string | undefined, objectInfo: ObjectTabInfo) {
  const saved = useSyncExternalStore(subscribeOpenTabs, () => readOpenTabs(app.id));
  const stored = useMemo(() => {
    const keys = saved ?? defaultKeys(app);
    // Drop tab types that no longer exist in config and objects that no longer resolve.
    return keys.filter((k) => {
      const p = parseTabKey(k);
      return p.kind === "type" ? app.tabs.some((t) => t.id === p.typeId) : Boolean(objectInfo(p.ref));
    });
  }, [saved, app, objectInfo]);

  // The active tab is removed only once the URL has moved on (see `close`), so the tab list
  // never loses its selected tab mid-navigation.
  const [closing, setClosing] = useState<string | undefined>();
  const pendingClose = closing && closing !== activeKey ? closing : undefined;
  const base = useMemo(() => (pendingClose ? stored.filter((k) => k !== pendingClose) : stored), [stored, pendingClose]);
  const keys = useMemo(() => (activeKey && !base.includes(activeKey) ? [...base, activeKey] : base), [base, activeKey]);

  useEffect(() => {
    if (pendingClose) setClosing(undefined);
    if (keys !== stored) writeOpenTabs(app.id, keys);
  }, [keys, stored, pendingClose, app.id]);

  const tabs = useMemo<OpenTab[]>(
    () =>
      keys.flatMap((key): OpenTab[] => {
        const route = tabRoute(app, key);
        const parsed = parseTabKey(key);
        if (!route) return [];
        if (parsed.kind === "type") {
          const type = app.tabs.find((t) => t.id === parsed.typeId)!;
          return [{ key, route, icon: type.icon, labelKey: type.labelKey, type }];
        }
        const info = objectInfo(parsed.ref);
        if (!info) return [];
        return [{ key, route, icon: info.icon, label: info.title, title: `${formatReference(parsed.ref)} ${info.title}`, ref: parsed.ref }];
      }),
    [keys, app, objectInfo],
  );

  /** Adds a tab at the end (no-op if already open). */
  const open = useCallback(
    (key: string) => {
      if (!stored.includes(key)) writeOpenTabs(app.id, [...stored, key]);
    },
    [stored, app.id],
  );

  /**
   * Closes a tab and returns the key to activate when it was the active one: the tab to its
   * right, else to its left (like a browser), or undefined when no tabs are left.
   */
  const close = useCallback(
    (key: string): string | undefined => {
      const current = tabs.map((t) => t.key);
      const index = current.indexOf(key);
      const remaining = current.filter((k) => k !== key);
      if (key === activeKey) setClosing(key); // removed after the caller navigates away
      else writeOpenTabs(app.id, stored.filter((k) => k !== key));
      return remaining[Math.min(index, remaining.length - 1)];
    },
    [tabs, stored, activeKey, app.id],
  );

  return { tabs, open, close };
}
