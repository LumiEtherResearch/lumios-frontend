import type { Tone } from "./tones";

export type BarItem = { id: string; label: string; value: number; tone: Tone };

type BarListProps = { items: BarItem[]; formatValue?: (v: number) => string };

/** Horizontal bar list; bar lengths are relative to the largest value. */
export function BarList({ items, formatValue = String }: BarListProps) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="os-barlist">
      {items.map((item) => (
        <li key={item.id} className="os-barlist__row">
          <span className="os-barlist__label">{item.label}</span>
          <span className="os-barlist__track">
            <span
              className={`os-barlist__bar tone-bg--${item.tone}`}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
            <span className="os-barlist__value">{formatValue(item.value)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
