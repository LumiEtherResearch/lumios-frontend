import type { ReactNode } from "react";

export type Attribute = { id: string; label: string; value: ReactNode };

/** Key / value list laid out in one or more columns. */
export function AttributeList({ items, columns = 1 }: { items: Attribute[]; columns?: number }) {
  return (
    <dl className="os-attrs" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {items.map((a, i) => (
        <div key={a.id} className={`os-attrs__row ${i < columns ? "os-attrs__row--first" : ""}`}>
          <dt className="os-attrs__label">{a.label}</dt>
          <dd className="os-attrs__value">{a.value}</dd>
        </div>
      ))}
    </dl>
  );
}
