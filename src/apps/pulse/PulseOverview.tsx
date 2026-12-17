import { useMemo } from "react";
import { useLocation } from "react-router";
import { Link } from "react-aria-components";
import { useTranslation } from "@refinedev/core";
import {
  BarList,
  CopyReferenceButton,
  DataTable,
  KpiCard,
  LineChart,
  Panel,
  StatusDot,
  resolveReference,
  summarize,
  useObjectNav,
  type Column,
  type IconName,
  type Tone,
} from "../../os";
import data from "../../mock/pulse-overview.json";
import type { LayerOpenState } from "../AppRoute";
import "./pulse.css";

type Finding = (typeof data.recentFindings)[number];

export function PulseOverview() {
  const { translate: t, getLocale } = useTranslation();
  const nf = useMemo(() => new Intl.NumberFormat(getLocale()), [getLocale]);
  const { pathname } = useLocation();
  const nav = useObjectNav();
  const openState: LayerOpenState = { fromWorkspace: true };
  const reference = data.recentFindingsReference;

  const columns: Column<Finding>[] = [
    {
      key: "title",
      header: t("pulse.recent.col.finding"),
      width: "48%",
      render: (r) =>
        nav ? (
          <Link href={nav.href(reference.objectType, r.id)} routerOptions={nav.routerOptions} className="os-objlink os-objlink--quiet">
            {r.title}
          </Link>
        ) : (
          r.title
        ),
    },
    { key: "env", header: t("pulse.recent.col.environment"), width: "32%", render: (r) => r.environment },
    {
      key: "severity",
      header: t("pulse.recent.col.severity"),
      render: (r) => <StatusDot tone={r.severity} label={t(`severity.${r.severity}`)} />,
    },
    {
      key: "reference",
      header: t("reference.column"),
      width: "56px",
      isAction: true,
      render: (r) => {
        const ref = resolveReference(reference, r);
        return ref && <CopyReferenceButton reference={ref} summary={summarize(r, reference.summary, t, getLocale())} />;
      },
    },
  ];

  return (
    <div className="pulse-overview">
      <h1 className="pulse-overview__title">{t("pulse.overview.title")}</h1>

      <div className="pulse-overview__kpis">
        {data.kpis.map((k) => {
          const object = "object" in k ? k.object : undefined;
          return (
            <KpiCard
              key={k.id}
              label={t(k.labelKey)}
              value={nf.format(k.value)}
              icon={k.icon as IconName}
              tone={k.tone as Tone}
              href={object ? `${pathname}/object/${object.type}/${object.id}` : undefined}
              routerOptions={object ? { state: openState } : undefined}
            />
          );
        })}
      </div>

      <div className="pulse-overview__charts">
        <Panel title={t("pulse.trends.title")} className="pulse-overview__trends">
          <LineChart
            ariaLabel={t("pulse.trends.title")}
            xLabels={data.trends.xLabels}
            yMax={data.trends.yMax}
            yStep={data.trends.yStep}
            series={data.trends.series.map((s) => ({
              id: s.id,
              label: t(s.labelKey),
              tone: s.tone as Tone,
              points: s.points,
            }))}
          />
        </Panel>
        <Panel title={t("pulse.severity.title")} className="pulse-overview__severity">
          <BarList
            formatValue={(v) => nf.format(v)}
            items={data.severity.map((s) => ({
              id: s.id,
              label: t(s.labelKey),
              value: s.value,
              tone: s.id as Tone,
            }))}
          />
        </Panel>
      </div>

      <Panel title={t("pulse.recent.title")} className="pulse-overview__recent">
        <DataTable
          columns={columns}
          rows={data.recentFindings}
          rowKey={(r) => r.id}
          onRowAction={nav ? (r) => nav.open(reference.objectType, r.id) : undefined}
        />
      </Panel>
    </div>
  );
}
