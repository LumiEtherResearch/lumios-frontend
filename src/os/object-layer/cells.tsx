import { Button, Link } from "react-aria-components";
import { Badge } from "../Badge";
import { StatusDot } from "../DataTable";
import { Icon } from "../icons/Icon";
import { formatDayTime, type Translate } from "../format";
import type { ObjectNav } from "../object-nav";
import { patchRow } from "../row-store";
import { showToast } from "../toast-queue";
import type { CellConfig, RowDatum } from "./types";

export type CellContext = {
  t: Translate;
  locale: string;
  size: "panel" | "focus";
  nav: ObjectNav | null;
  /** Row-store scope and source, for cells that edit their row (row-actions). */
  scope: string;
  source: string;
};

/** Renders one configured field of a row (used by table cells and attribute values). */
export function renderCell(c: CellConfig, row: RowDatum, ctx: CellContext) {
  const { t, locale, size, nav } = ctx;
  const value = "field" in c ? (row[c.field] ?? "") : "";
  const iconSize = size === "focus" ? 34 : 28;
  switch (c.kind) {
    case "text":
      return value;
    case "icon-text":
      return (
        <span className="odl-cell odl-cell--icon-text">
          <Icon name={row[c.iconField] as never} size={iconSize} strokeWidth={1.4} />
          <span>{value}</span>
        </span>
      );
    case "badge":
      return <Badge tone={c.tones[value] ?? "neutral"}>{t(c.labelPrefix + value)}</Badge>;
    case "status-icon": {
      const meta = c.icons[value];
      return (
        <span className="odl-cell odl-cell--status">
          {meta && <Icon name={meta.icon} size={iconSize - 2} strokeWidth={1.8} className={`tone-text--${meta.tone}`} />}
          <span>{t(c.labelPrefix + value)}</span>
        </span>
      );
    }
    case "day-time":
      return formatDayTime(row[c.dayField] ?? "", value, t, locale);
    case "status-dot": {
      const tone = c.toneField ? row[c.toneField] : (c.tones?.[value] ?? value);
      return <StatusDot tone={tone} label={c.labelPrefix ? t(c.labelPrefix + value) : value} />;
    }
    case "label":
      return t(c.labelPrefix + value);
    case "template":
      return t(c.templateKey, { value });
    case "object-link": {
      const type = c.objectType ?? (c.typeField ? row[c.typeField] : "");
      const id = row[c.idField ?? c.field];
      const icon = c.iconField ? (
        <Icon name={row[c.iconField] as never} size={iconSize - 4} strokeWidth={1.4} className="os-objlink__icon" />
      ) : null;
      if (!nav || !type || !id || nav.isCurrent?.(type, id)) {
        return (
          <span className="odl-cell odl-cell--link">
            {icon}
            <span>{value}</span>
          </span>
        );
      }
      return (
        <Link href={nav.href(type, id)} routerOptions={nav.routerOptions} className="os-objlink odl-cell odl-cell--link">
          {icon}
          <span>{value}</span>
        </Link>
      );
    }
    case "link-button":
      return (
        <Button className="os-linkbtn" onPress={() => showToast(t(c.toastKey, { id: row.id }), "info")}>
          <span>{t(c.labelKey)}</span>
          <Icon name="external" size={17} strokeWidth={1.7} />
        </Button>
      );
    case "row-actions": {
      if (value !== c.when) return <span className="os-actions__none">{t("table.actions.none")}</span>;
      return (
        <span className="os-actions">
          {c.actions.map((a) => (
            <Button
              key={a.id}
              className={`os-actionbtn os-actionbtn--${a.tone}`}
              onPress={() => {
                patchRow(ctx.scope, ctx.source, row.id, { [c.field]: a.value });
                showToast(t(a.toastKey, { id: row.id }), a.tone);
              }}
            >
              <Icon name={a.icon} size={18} strokeWidth={2} />
              <span>{t(a.labelKey)}</span>
            </Button>
          ))}
        </span>
      );
    }
  }
}
