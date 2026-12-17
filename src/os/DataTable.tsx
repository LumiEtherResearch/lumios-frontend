import type { MouseEvent, ReactNode } from "react";

export type Column<Row> = {
  key: string;
  header: string;
  width?: string;
  render: (row: Row) => ReactNode;
  /** Narrow utility column (e.g. a row's copy button): no header text shown. */
  isAction?: boolean;
};

type DataTableProps<Row> = {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Column headers are kept for screen readers but hidden visually (as in the design). */
  showHeader?: boolean;
  className?: string;
  /**
   * Makes rows clickable with the mouse. Keyboard / screen reader users reach the same
   * action through a link or button inside the row, so this is a pointer shortcut only.
   */
  onRowAction?: (row: Row) => void;
  /** Shown in a single full-width row when there are no rows. */
  emptyLabel?: string;
};

export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  showHeader = false,
  className,
  onRowAction,
  emptyLabel,
}: DataTableProps<Row>) {
  const onClick = (row: Row) =>
    onRowAction
      ? (e: MouseEvent<HTMLTableRowElement>) => {
          if ((e.target as HTMLElement).closest("button, a, input, [role='button']")) return;
          onRowAction(row);
        }
      : undefined;

  return (
    <table
      className={`os-table ${showHeader ? "os-table--header" : ""} ${onRowAction ? "os-table--interactive" : ""} ${className ?? ""}`}
    >
      <colgroup>
        {columns.map((c) => (
          <col key={c.key} style={c.width ? { width: c.width } : undefined} />
        ))}
      </colgroup>
      <thead className={showHeader ? undefined : "visually-hidden"}>
        <tr>
          {columns.map((c) => (
            <th key={c.key} scope="col" className={c.isAction ? "os-table__action" : undefined}>
              {c.isAction ? <span className="visually-hidden">{c.header}</span> : c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)} onClick={onClick(row)}>
            {columns.map((c) => (
              <td key={c.key} className={c.isAction ? "os-table__action" : undefined}>
                {c.render(row)}
              </td>
            ))}
          </tr>
        ))}
        {rows.length === 0 && emptyLabel && (
          <tr className="os-table__empty">
            <td colSpan={columns.length}>{emptyLabel}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** Coloured dot + label used for severity / status cells. */
export function StatusDot({ tone, label }: { tone: string; label: string }) {
  return (
    <span className={`os-status tone-text-strong--${tone}`}>
      <span className={`os-status__dot tone-bg--${tone}`} aria-hidden="true" />
      {label}
    </span>
  );
}
