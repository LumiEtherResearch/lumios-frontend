import { useId } from "react";
import { useElementWidth } from "./useElementWidth";
import type { Tone } from "./tones";

export type LineSeries = { id: string; label: string; tone: Tone; points: number[] };

type LineChartProps = {
  series: LineSeries[];
  /** Evenly spaced across the plot (first label at the left edge, last at the right). */
  xLabels: string[];
  yMin?: number;
  yMax: number;
  yStep: number;
  height?: number;
  ariaLabel: string;
  /** "edges": first/last labels align inside the plot; "center": every label is centred on its tick. */
  xLabelAlign?: "edges" | "center";
  /** Fill the area under each series with a soft gradient. */
  area?: boolean;
  /** Draw a vertical axis line at the left edge of the plot. */
  yAxisLine?: boolean;
  strokeWidth?: number;
  /** Horizontal space reserved for y-axis labels. */
  gutter?: number;
  formatY?: (v: number) => string;
};

/** Multi-series line/area chart with horizontal gridlines. Draws at 1:1 pixel scale. */
export function LineChart({
  series,
  xLabels,
  yMin = 0,
  yMax,
  yStep,
  height = 184,
  ariaLabel,
  xLabelAlign = "edges",
  area = false,
  yAxisLine = false,
  strokeWidth,
  gutter = 52,
  formatY = String,
}: LineChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const gid = useId();
  const M = { left: gutter, right: xLabelAlign === "center" ? 27 : 2, top: 12, bottom: 34 };
  const plotW = Math.max(0, width - M.left - M.right);
  const plotH = height - M.top - M.bottom;
  const span = yMax - yMin || 1;
  const y = (v: number) => M.top + plotH - ((v - yMin) / span) * plotH;
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax; v += yStep) ticks.push(v);
  const base = y(yMin);

  return (
    <div ref={ref} className="os-linechart">
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel}>
          <title>{ariaLabel}</title>
          {area && (
            <defs>
              {series.map((s) => (
                <linearGradient key={s.id} id={`${gid}-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className={`tone-stop--${s.tone}`} style={{ stopOpacity: "var(--chart-area-opacity-top)" }} />
                  <stop offset="1" className={`tone-stop--${s.tone}`} style={{ stopOpacity: "var(--chart-area-opacity-bottom)" }} />
                </linearGradient>
              ))}
            </defs>
          )}
          {ticks.map((v) => (
            <g key={v}>
              <line className="os-linechart__grid" x1={M.left} x2={M.left + plotW} y1={y(v)} y2={y(v)} />
              <text className="os-linechart__axis" x={M.left - (xLabelAlign === "center" ? 26 : 18)} y={y(v)} textAnchor="end" dominantBaseline="central">
                {formatY(v)}
              </text>
            </g>
          ))}
          {yAxisLine && <line className="os-linechart__axisline" x1={M.left} x2={M.left} y1={y(yMax)} y2={base} />}
          {xLabels.map((label, i) => {
            const last = xLabels.length - 1;
            const anchor = xLabelAlign === "center" ? "middle" : i === 0 ? "start" : i === last ? "end" : "middle";
            const x = M.left + (last === 0 ? 0 : (i / last) * plotW);
            return (
              <text key={label} className="os-linechart__axis" x={x} y={height - 6} textAnchor={anchor}>
                {label}
              </text>
            );
          })}
          {series.map((s) => {
            const n = s.points.length - 1;
            const pts = s.points.map((v, i) => [M.left + (n ? (i / n) * plotW : 0), y(v)] as const);
            const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
            return (
              <g key={s.id}>
                {area && (
                  <path
                    className="os-linechart__area"
                    fill={`url(#${gid}-${s.id})`}
                    d={`${d} L${pts[n][0].toFixed(1)},${base} L${pts[0][0].toFixed(1)},${base} Z`}
                  />
                )}
                <path
                  className={`os-linechart__line tone-stroke--${s.tone}`}
                  d={d}
                  style={strokeWidth ? { strokeWidth } : undefined}
                >
                  <title>{s.label}</title>
                </path>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
