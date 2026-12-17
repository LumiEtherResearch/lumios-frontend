import type { IconName } from "../icons/Icon";
import type { Tone } from "../tones";
import type { ReferenceSpec } from "../reference";

export type LayerTab = { id: string; labelKey: string; icon: IconName };

/** How one field of a row is rendered (table cells and attribute values share this). */
export type CellConfig =
  | { kind: "text"; field: string }
  | { kind: "icon-text"; field: string; iconField: string }
  | { kind: "badge"; field: string; labelPrefix: string; tones: Record<string, Tone> }
  | {
      kind: "status-icon";
      field: string;
      labelPrefix: string;
      icons: Record<string, { icon: IconName; tone: Tone }>;
    }
  /** `day` is "today" / "yesterday" or an ISO date (yyyy-mm-dd). */
  | { kind: "day-time"; field: string; dayField: string }
  /** Coloured dot + label; tone from `tones[value]` or from another field. */
  | { kind: "status-dot"; field: string; labelPrefix?: string; tones?: Record<string, Tone>; toneField?: string }
  /** Translated label of an enumerated value. */
  | { kind: "label"; field: string; labelPrefix: string }
  /** `templateKey` receives the value as {{value}}. */
  | { kind: "template"; field: string; templateKey: string }
  /** Link that opens another object's Level 2 layer; label = row[field], id = row[idField ?? field]. */
  | { kind: "object-link"; field: string; objectType?: string; typeField?: string; idField?: string; iconField?: string }
  /** Link-style button (UI only); shows `toastKey` when pressed. */
  | { kind: "link-button"; labelKey: string; toastKey: string }
  /** Buttons shown while row[field] === `when`; pressing one sets row[field] = action.value (local mock state). */
  | {
      kind: "row-actions";
      field: string;
      when: string;
      actions: { id: string; labelKey: string; value: string; icon: IconName; tone: Tone; toastKey: string }[];
    };

export type TableColumnConfig = { key: string; headerKey: string; width?: string } & CellConfig;
export type AttributeFieldConfig = { key: string; labelKey: string } & CellConfig;

/** Copy-to-chat reference settings (see os/reference.ts). */
export type ReferenceConfig = ReferenceSpec;

/** Makes table rows open an object's Level 2 layer. */
export type RowLinkConfig = { objectType?: string; typeField?: string; idField: string };

export type TableOptions = {
  columns: TableColumnConfig[];
  /** `values` fixes the option order; otherwise options are the distinct values in the rows. */
  filters?: { field: string; labelKey: string; allKey: string; labelPrefix?: string; values?: string[] }[];
  search?: { fields: string[]; labelKey: string; placeholderKey: string };
  rowLink?: RowLinkConfig;
  reference?: ReferenceConfig;
  /** Shown when filters leave no rows. */
  emptyKey?: string;
};

/** Per-widget overrides for the Level 3 focus view (merged over the built-in focus defaults). */
export type FocusOptions = Record<string, unknown>;

type WidgetBase = { id: string; titleKey: string; source: string; focus?: FocusOptions };

export type WidgetConfig =
  | (WidgetBase & {
      type: "line-chart";
      options?: {
        area?: boolean;
        xLabelAlign?: "edges" | "center";
        yAxisLine?: boolean;
        strokeWidth?: number;
        height?: number;
        gutter?: number;
      };
    })
  | (WidgetBase & { type: "donut"; options: { centerLabelKey: string } })
  | (WidgetBase & { type: "table"; options: TableOptions })
  | (WidgetBase & { type: "bar-list"; options?: { labelWidth?: number } })
  | (WidgetBase & { type: "attributes"; options: { fields: AttributeFieldConfig[]; columns?: number } })
  | (WidgetBase & { type: "tags" })
  | (WidgetBase & { type: "timeline"; options: { labelPrefix: string; events: Record<string, { icon: IconName; tone: Tone }> } })
  | (WidgetBase & { type: "relationship-graph"; options: { relationPrefix: string; kindPrefix: string } })
  | (WidgetBase & {
      type: "risk-matrix";
      options: {
        likelihoodField: string;
        impactField: string;
        idField: string;
        size: number;
        /** Score (likelihood × impact) bands, highest first. */
        bands: { min: number; tone: Tone }[];
      };
    });

export type WidgetType = WidgetConfig["type"];

/** What a focus-view widget id resolves to. KPI cards use ids of the form "kpi-<kpiId>". */
export type FocusTarget =
  | { kind: "widget"; widget: WidgetConfig }
  | { kind: "kpi"; kpi: KpiDatum };

export type LayoutRow =
  | { kind: "kpis"; source: string }
  | { kind: "widgets"; columns: string; widgets: WidgetConfig[] };

export type ObjectLayerConfig = {
  icon: IconName;
  subtitleKey: string;
  tabs: LayerTab[];
  /** Reference ([type:id] + summary) copied from the header; fields are read from `data.attributes`. */
  reference?: Omit<ReferenceConfig, "idField"> & { idField?: string };
  /** Keyed by tab id; tabs without a layout show a placeholder. */
  layouts: Record<string, LayoutRow[]>;
};

/** Data for one object: a title (or titleKey) plus the sources referenced by the layout. */
export type ObjectData = { titleKey?: string; title?: string } & Record<string, unknown>;

/* Shapes of the data sources each widget kind expects. */
export type CountRule = { source: string; where: Record<string, string> };
/** `count` rules (summed, after local row updates) replace `value` when present. */
export type KpiDatum = { id: string; labelKey: string; value: number; icon: IconName; tone: Tone; count?: CountRule[] };
export type SeriesDatum = { id: string; labelKey: string; tone: Tone; points: number[] };
export type TrendDatum = { xLabels: string[]; yMin?: number; yMax: number; yStep: number; series: SeriesDatum[] };
export type SegmentDatum = { id: string; labelKey?: string; label?: string; value: number; tone: Tone };
export type RowDatum = { id: string } & Record<string, string>;
export type GraphNodeDatum = { id: string; type: string; objectId: string; label: string; kind: string; icon: IconName };
export type GraphEdgeDatum = { id: string; from: string; to: string; relation: string };
export type GraphDatum = { center: string; nodes: GraphNodeDatum[]; edges: GraphEdgeDatum[] };
export type TimelineDatum = { id: string; event: string; detail?: string; day: string; time: string };
