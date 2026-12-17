import { useState } from "react";
import { Panel } from "../Panel";
import { KpiCard } from "../KpiCard";
import { LineChart } from "../LineChart";
import { DonutChart } from "../DonutChart";
import { BarList } from "../BarList";
import { DataTable, type Column } from "../DataTable";
import { AttributeList } from "../AttributeList";
import { TagList } from "../TagList";
import { Timeline } from "../Timeline";
import { RiskMatrix } from "../RiskMatrix";
import { RelationshipGraph } from "../RelationshipGraph";
import { FilterBar } from "../FilterBar";
import { CopyReferenceButton } from "../CopyReferenceButton";
import { formatDayTime } from "../format";
import { useObjectNav } from "../object-nav";
import { resolveReference, summarize } from "../reference";
import { applyPatches, useRowStoreVersion } from "../row-store";
import { getSource, KPI_WIDGET_PREFIX } from "./config";
import { renderCell, type CellContext } from "./cells";
import { useWidgetFormat } from "./useWidgetFormat";
import type {
  GraphDatum,
  KpiDatum,
  LayoutRow,
  ObjectData,
  RowDatum,
  SegmentDatum,
  TimelineDatum,
  TrendDatum,
  WidgetConfig,
  WidgetType,
} from "./types";
import "./widgets.css";

/** "panel" = inside a layout (Level 2 layer or workspace tab); "focus" = enlarged in the Level 3 focus view. */
export type WidgetSize = "panel" | "focus";

/** Built-in focus-view sizing per widget type; a widget's own `focus` config overrides these. */
const FOCUS_DEFAULTS: Record<WidgetType, Record<string, unknown>> = {
  "line-chart": { height: 400, strokeWidth: 5, gutter: 104 },
  donut: { size: 358, thickness: 61, gap: 0 },
  table: {},
  "bar-list": {},
  attributes: {},
  tags: {},
  timeline: {},
  "relationship-graph": { nodeHeight: 72 },
  "risk-matrix": {},
};

type LayoutProps = {
  rows: LayoutRow[];
  data: ObjectData;
  /** Row-store scope: local edits (e.g. approvals) are kept per scope + source. */
  scope: string;
  /** "layer" = Level 2 Object Detail Layer; "workspace" = a Level 1 workspace tab. */
  variant?: "layer" | "workspace";
  onExpandWidget?: (widgetId: string) => void;
};

/** Renders a layout (rows of KPIs / widgets) from config against an object's data. */
export function WidgetLayout({ rows, data, scope, variant = "layer", onExpandWidget }: LayoutProps) {
  const { t, nf } = useWidgetFormat();
  useRowStoreVersion();

  const kpiValue = (k: KpiDatum) =>
    k.count
      ? k.count.reduce((sum, rule) => {
          const base = (getSource(data, rule.source) ?? []) as RowDatum[];
          const matches = applyPatches(scope, rule.source, base).filter((r) =>
            Object.entries(rule.where).every(([field, v]) => r[field] === v),
          );
          return sum + matches.length;
        }, 0)
      : k.value;

  return (
    <div className={`odl-layout odl-layout--${variant}`}>
      {rows.map((row, i) => {
        if (row.kind === "kpis") {
          const kpis = (getSource(data, row.source) ?? []) as KpiDatum[];
          return (
            <div key={i} className="odl-layout__kpis" style={{ gridTemplateColumns: `repeat(${kpis.length}, minmax(0, 1fr))` }}>
              {kpis.map((k) => (
                <KpiCard
                  key={k.id}
                  label={t(k.labelKey)}
                  value={nf.format(kpiValue(k))}
                  icon={k.icon}
                  tone={k.tone}
                  onPress={onExpandWidget ? () => onExpandWidget(KPI_WIDGET_PREFIX + k.id) : undefined}
                />
              ))}
            </div>
          );
        }
        return (
          <div key={i} className="odl-layout__row" style={{ gridTemplateColumns: row.columns }}>
            {row.widgets.map((w) => (
              <Panel
                key={w.id}
                title={t(w.titleKey)}
                className={`odl-widget odl-widget--${w.type}`}
                onExpand={onExpandWidget ? () => onExpandWidget(w.id) : undefined}
              >
                <WidgetContent widget={w} data={data} size="panel" scope={scope} />
              </Panel>
            ))}
          </div>
        );
      })}
    </div>
  );
}

type ContentProps = { widget: WidgetConfig; data: ObjectData; size: WidgetSize; scope?: string };

/** The body of a widget (chart / table / list …), without its panel chrome. */
export function WidgetContent({ widget, data, size, scope = "" }: ContentProps) {
  const { t, nf, pf, locale } = useWidgetFormat();
  const nav = useObjectNav();
  const title = t(widget.titleKey);
  const source = getSource(data, widget.source);
  const focus = size === "focus" ? { ...FOCUS_DEFAULTS[widget.type], ...widget.focus } : {};
  const ctx: CellContext = { t, locale, size, nav, scope, source: widget.source };

  switch (widget.type) {
    case "line-chart": {
      const trend = source as TrendDatum;
      return (
        <LineChart
          ariaLabel={title}
          xLabels={trend.xLabels}
          yMin={trend.yMin}
          yMax={trend.yMax}
          yStep={trend.yStep}
          formatY={(v) => nf.format(v)}
          series={trend.series.map((s) => ({ id: s.id, label: t(s.labelKey), tone: s.tone, points: s.points }))}
          {...widget.options}
          {...focus}
        />
      );
    }
    case "donut": {
      const segments = source as SegmentDatum[];
      const total = segments.reduce((s, x) => s + x.value, 0);
      return (
        <DonutChart
          ariaLabel={title}
          centerValue={nf.format(total)}
          centerLabel={t(widget.options.centerLabelKey)}
          formatPercent={(r) => pf.format(r)}
          items={segments.map((s) => ({ id: s.id, label: segmentLabel(s, t), value: s.value, tone: s.tone }))}
          {...focus}
        />
      );
    }
    case "bar-list": {
      const items = (source ?? []) as SegmentDatum[];
      return (
        <div style={widget.options?.labelWidth ? { ["--barlist-label-width" as string]: `${widget.options.labelWidth}px` } : undefined}>
          <BarList
            formatValue={(v) => nf.format(v)}
            items={items.map((s) => ({ id: s.id, label: segmentLabel(s, t), value: s.value, tone: s.tone }))}
          />
        </div>
      );
    }
    case "table":
      return <TableWidget widget={widget} rows={(source ?? []) as RowDatum[]} ctx={ctx} />;
    case "attributes": {
      const record = (source ?? {}) as RowDatum;
      return (
        <AttributeList
          columns={size === "focus" ? 2 : widget.options.columns}
          items={widget.options.fields
            .filter((f) => !("field" in f) || record[f.field] !== undefined)
            .map((f) => ({ id: f.key, label: t(f.labelKey), value: renderCell(f, record, ctx) }))}
        />
      );
    }
    case "tags":
      return <TagList tags={(source ?? []) as string[]} label={title} />;
    case "timeline": {
      // Newest first; events with the same timestamp keep their logical order, reversed.
      const events = ((source ?? []) as TimelineDatum[])
        .map((e, i) => ({ e, i }))
        .sort((a, b) => sortKey(b.e).localeCompare(sortKey(a.e)) || b.i - a.i)
        .map(({ e }) => e);
      return (
        <Timeline
          items={events.map((e) => {
            const meta = widget.options.events[e.event] ?? { icon: "clock" as const, tone: "soft" as const };
            return {
              id: e.id,
              icon: meta.icon,
              tone: meta.tone,
              title: t(widget.options.labelPrefix + e.event),
              detail: e.detail,
              time: formatDayTime(e.day, e.time, t, locale),
            };
          })}
        />
      );
    }
    case "relationship-graph": {
      const graph = source as GraphDatum;
      return (
        <RelationshipGraph
          ariaLabel={title}
          centerId={graph.center}
          routerOptions={nav?.routerOptions}
          nodes={graph.nodes.map((n) => ({
            id: n.id,
            label: n.label,
            sublabel: t(widget.options.kindPrefix + n.kind),
            icon: n.icon,
            href: nav ? nav.href(n.type, n.objectId) : undefined,
          }))}
          edges={graph.edges.map((e) => ({ id: e.id, from: e.from, to: e.to, label: t(widget.options.relationPrefix + e.relation) }))}
          {...focus}
        />
      );
    }
    case "risk-matrix": {
      const o = widget.options;
      const rows = (source ?? []) as RowDatum[];
      return (
        <RiskMatrix
          ariaLabel={title}
          size={o.size}
          bands={o.bands}
          likelihoodLabel={t("risks.matrix.likelihood")}
          impactLabel={t("risks.matrix.impact")}
          items={rows.map((r) => ({ id: r[o.idField], likelihood: Number(r[o.likelihoodField]), impact: Number(r[o.impactField]) }))}
          describeCell={(likelihood, impact, ids) =>
            t("risks.matrix.cell", { likelihood, impact, count: ids.length, ids: ids.join(", ") || t("risks.matrix.none") })
          }
        />
      );
    }
  }
}

const segmentLabel = (s: SegmentDatum, t: (k: string) => string) => (s.labelKey ? t(s.labelKey) : (s.label ?? s.id));

/** Newest first: today > yesterday > ISO dates (descending), then time. */
const sortKey = (e: TimelineDatum) => `${e.day === "today" ? "9999-99-99" : e.day === "yesterday" ? "9999-99-98" : e.day} ${e.time}`;

/** A configured table: optional search / filters, row links, copy-reference and row actions. */
function TableWidget({ widget, rows: baseRows, ctx }: { widget: Extract<WidgetConfig, { type: "table" }>; rows: RowDatum[]; ctx: CellContext }) {
  const { t, locale, nav } = ctx;
  const { columns: columnConfig, filters = [], search, rowLink, reference, emptyKey } = widget.options;
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  useRowStoreVersion();

  const rows = applyPatches(ctx.scope, widget.source, baseRows);
  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      filters.every((f) => !selected[f.field] || r[f.field] === selected[f.field]) &&
      (!q || !search || search.fields.some((field) => (r[field] ?? "").toLowerCase().includes(q))),
  );

  const columns: Column<RowDatum>[] = columnConfig.map((c) => ({
    key: c.key,
    header: t(c.headerKey),
    width: c.width,
    render: (row) => renderCell(c, row, ctx),
  }));
  if (reference) {
    columns.push({
      key: "__reference",
      header: t("reference.column"),
      width: ctx.size === "focus" ? "64px" : "56px",
      isAction: true,
      render: (row) => {
        const ref = resolveReference(reference, row);
        return ref ? <CopyReferenceButton reference={ref} summary={summarize(row, reference.summary, t, locale)} /> : null;
      },
    });
  }

  const openRow =
    rowLink && nav
      ? (row: RowDatum) => {
          const ref = resolveReference(rowLink, row);
          if (ref && !nav.isCurrent?.(ref.type, ref.id)) nav.open(ref.type, ref.id);
        }
      : undefined;

  const ALL = "__all";
  const hasControls = Boolean(search) || filters.length > 0;

  return (
    <>
      {hasControls && (
        <FilterBar
          search={
            search && {
              label: t(search.labelKey),
              placeholder: t(search.placeholderKey),
              value: query,
              onChange: setQuery,
            }
          }
          filters={filters.map((f) => {
            const values = f.values ?? [...new Set(rows.map((r) => r[f.field]).filter(Boolean))];
            return {
              id: f.field,
              label: t(f.labelKey),
              value: selected[f.field] ?? ALL,
              onChange: (v) => setSelected((s) => ({ ...s, [f.field]: v === ALL ? "" : v })),
              options: [
                { id: ALL, label: t(f.allKey) },
                ...values.map((v) => ({ id: v, label: f.labelPrefix ? t(f.labelPrefix + v) : v })),
              ],
            };
          })}
          status={t("table.showing", { shown: visible.length, total: rows.length })}
        />
      )}
      <DataTable
        columns={columns}
        rows={visible}
        rowKey={(r) => r.id}
        showHeader
        className="odl-table"
        onRowAction={openRow}
        emptyLabel={t(emptyKey ?? "table.empty")}
      />
    </>
  );
}
