import appsConfig from "../definitions/apps.json";
import type { IconName } from "./icons/Icon";
import type { LayoutRow } from "./object-layer/types";

export type WorkspaceTab = {
  id: string;
  labelKey: string;
  icon: IconName;
  route: string;
  /** Heading shown at the top of a config-driven tab. */
  titleKey?: string;
  /** Mock/data source id the layout reads from (resolved by the app). */
  source?: string;
  /** Open by default for a user who has not changed their tabs; other types are added with "+". */
  defaultOpen?: boolean;
  /** Config-driven tab content; tabs with a dedicated view or no layout ignore it. */
  layout?: LayoutRow[];
};
export type OsApp = {
  id: string;
  labelKey: string;
  icon: IconName;
  route: string;
  brandIcon: IconName;
  tabs: WorkspaceTab[];
};

export const osApps = appsConfig.apps as unknown as OsApp[];
export const defaultRoute: string = appsConfig.defaultRoute;

export const findApp = (id: string | undefined) => osApps.find((a) => a.id === id);
