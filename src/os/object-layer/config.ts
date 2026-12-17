import layers from "../../definitions/object-layers.json";
import type { FocusTarget, KpiDatum, LayoutRow, ObjectData, ObjectLayerConfig } from "./types";

/**
 * object-layers.json: `types` maps an object type to its layer config. A tab's layout is
 * either inline rows or the name of an entry in `sharedLayouts` (reused by several types).
 */
type RawConfig = Omit<ObjectLayerConfig, "layouts"> & { layouts: Record<string, LayoutRow[] | string> };
type RawFile = { sharedLayouts: Record<string, LayoutRow[]>; types: Record<string, RawConfig> };

const raw = layers as unknown as RawFile;

const configs: Record<string, ObjectLayerConfig> = Object.fromEntries(
  Object.entries(raw.types).map(([type, cfg]) => [
    type,
    {
      ...cfg,
      layouts: Object.fromEntries(
        Object.entries(cfg.layouts).flatMap(([tab, layout]) => {
          const rows = typeof layout === "string" ? raw.sharedLayouts[layout] : layout;
          return rows ? [[tab, rows]] : [];
        }),
      ),
    },
  ]),
);

export const getObjectLayerConfig = (objectType: string | undefined) =>
  objectType ? configs[objectType] : undefined;

export const KPI_WIDGET_PREFIX = "kpi-";

/** Display title of an object: a literal title from data, or a translated titleKey. */
export const objectTitle = (data: ObjectData, t: (key: string) => string) =>
  data.title ?? (data.titleKey ? t(data.titleKey) : "");

/** Reads a (possibly dotted) source path such as "relationships.edges" from an object's data. */
export function getSource(data: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((v, key) => (v && typeof v === "object" ? (v as Record<string, unknown>)[key] : undefined), data);
}

/** Finds a widget (or a single KPI card) by id anywhere in an object type's layouts. */
export function resolveFocusTarget(
  config: ObjectLayerConfig | undefined,
  data: ObjectData | undefined,
  widgetId: string | undefined,
): FocusTarget | undefined {
  if (!config || !data || !widgetId) return undefined;
  for (const rows of Object.values(config.layouts)) {
    for (const row of rows) {
      if (row.kind === "widgets") {
        const widget = row.widgets.find((w) => w.id === widgetId);
        if (widget) return { kind: "widget", widget };
      } else if (widgetId.startsWith(KPI_WIDGET_PREFIX)) {
        const kpis = (getSource(data, row.source) ?? []) as KpiDatum[];
        const kpi = kpis.find((k) => KPI_WIDGET_PREFIX + k.id === widgetId);
        if (kpi) return { kind: "kpi", kpi };
      }
    }
  }
  return undefined;
}
