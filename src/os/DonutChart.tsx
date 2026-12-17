import type { Tone } from "./tones";

export type DonutItem = { id: string; label: string; value: number; tone: Tone };

type DonutChartProps = {
  items: DonutItem[];
  centerValue: string;
  centerLabel: string;
  ariaLabel: string;
  formatPercent: (ratio: number) => string;
  size?: number;
  thickness?: number;
  /** Gap between segments, in px along the ring. */
  gap?: number;
};

/** SVG donut with a centre total and a legend showing each segment's share. */
export function DonutChart({
  items,
  centerValue,
  centerLabel,
  ariaLabel,
  formatPercent,
  size = 172,
  thickness = 29,
  gap = 2,
}: DonutChartProps) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="os-donut">
      <div className="os-donut__chart" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={ariaLabel}>
          <title>{ariaLabel}</title>
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {items.map((item) => {
              const len = (item.value / total) * c;
              const seg = (
                <circle
                  key={item.id}
                  className={`os-donut__seg tone-stroke--${item.tone}`}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  strokeWidth={thickness}
                  strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
                  strokeDashoffset={-offset}
                >
                  <title>{`${item.label}: ${formatPercent(item.value / total)}`}</title>
                </circle>
              );
              offset += len;
              return seg;
            })}
          </g>
        </svg>
        <div className="os-donut__center" aria-hidden="true">
          <span className="os-donut__value">{centerValue}</span>
          <span className="os-donut__label">{centerLabel}</span>
        </div>
      </div>
      <ul className="os-donut__legend">
        {items.map((item) => (
          <li key={item.id} className="os-donut__row">
            <span className={`os-donut__dot tone-bg--${item.tone}`} aria-hidden="true" />
            <span className="os-donut__name">{item.label}</span>
            <span className="os-donut__pct">{formatPercent(item.value / total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
