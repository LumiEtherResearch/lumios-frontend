import type { Tone } from "./tones";

export type RiskPoint = { id: string; likelihood: number; impact: number };

type RiskMatrixProps = {
  items: RiskPoint[];
  /** Grid size (3 → 3×3, 5 → 5×5). */
  size: number;
  /** Score (likelihood × impact) bands, highest `min` first. */
  bands: { min: number; tone: Tone }[];
  ariaLabel: string;
  likelihoodLabel: string;
  impactLabel: string;
  /** Accessible description of one cell, e.g. "Likelihood 4, impact 5: 1 risk (RSK-…)". */
  describeCell: (likelihood: number, impact: number, ids: string[]) => string;
};

const CELL = 64;
const GAP = 5;
const AXIS = 46;

/** Likelihood × impact heat grid; each cell shows how many risks sit in it. */
export function RiskMatrix({ items, size, bands, ariaLabel, likelihoodLabel, impactLabel, describeCell }: RiskMatrixProps) {
  const toneFor = (score: number) => bands.find((b) => score >= b.min)?.tone ?? "low";
  const grid = size * CELL + (size - 1) * GAP;
  const width = AXIS + grid;
  const height = grid + AXIS;
  const levels = Array.from({ length: size }, (_, i) => i + 1);

  return (
    <div className="os-matrix">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel}>
        <title>{ariaLabel}</title>
        <text className="os-matrix__axis-title" transform={`translate(12 ${grid / 2}) rotate(-90)`} textAnchor="middle">
          {impactLabel}
        </text>
        <text className="os-matrix__axis-title" x={AXIS + grid / 2} y={height - 4} textAnchor="middle">
          {likelihoodLabel}
        </text>
        {levels.map((impact) =>
          levels.map((likelihood) => {
            const x = AXIS + (likelihood - 1) * (CELL + GAP);
            const y = (size - impact) * (CELL + GAP);
            const ids = items.filter((r) => r.likelihood === likelihood && r.impact === impact).map((r) => r.id);
            const tone = toneFor(likelihood * impact);
            return (
              <g key={`${likelihood}-${impact}`}>
                <rect
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  rx={7}
                  className={`os-matrix__cell tone-fill--${tone} ${ids.length ? "os-matrix__cell--filled" : ""}`}
                >
                  <title>{describeCell(likelihood, impact, ids)}</title>
                </rect>
                {ids.length > 0 && (
                  <text className="os-matrix__count" x={x + CELL / 2} y={y + CELL / 2} textAnchor="middle" dominantBaseline="central">
                    {ids.length}
                  </text>
                )}
              </g>
            );
          }),
        )}
        {levels.map((l) => (
          <text key={`x${l}`} className="os-matrix__tick" x={AXIS + (l - 1) * (CELL + GAP) + CELL / 2} y={grid + 20} textAnchor="middle">
            {l}
          </text>
        ))}
        {levels.map((l) => (
          <text
            key={`y${l}`}
            className="os-matrix__tick"
            x={AXIS - 12}
            y={(size - l) * (CELL + GAP) + CELL / 2}
            textAnchor="end"
            dominantBaseline="central"
          >
            {l}
          </text>
        ))}
      </svg>
    </div>
  );
}
