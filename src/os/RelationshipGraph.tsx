import { useId } from "react";
import { Link, type LinkProps } from "react-aria-components";
import { Icon, type IconName } from "./icons/Icon";
import { useElementWidth } from "./useElementWidth";

export type GraphNode = { id: string; label: string; sublabel?: string; icon: IconName; href?: string };
export type GraphEdge = { id: string; from: string; to: string; label: string };

type RelationshipGraphProps = {
  centerId: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  ariaLabel: string;
  routerOptions?: LinkProps["routerOptions"];
  nodeHeight?: number;
};

type Placed = GraphNode & { x: number; y: number; side: "left" | "center" | "right" };

const ROW_GAP = 26;

/**
 * Node-link diagram of one object and its direct neighbours: objects pointing at it on the
 * left, objects it points at on the right (sides are balanced when one is much longer).
 * Neighbour nodes with an href are links (e.g. to their own detail layer).
 */
export function RelationshipGraph({ centerId, nodes, edges, ariaLabel, routerOptions, nodeHeight = 62 }: RelationshipGraphProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const markerId = useId();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const center = byId.get(centerId);

  const left: GraphNode[] = [];
  const right: GraphNode[] = [];
  const seen = new Set([centerId]);
  for (const e of edges) {
    const otherId = e.from === centerId ? e.to : e.from;
    const other = byId.get(otherId);
    if (!other || seen.has(otherId)) continue;
    seen.add(otherId);
    (e.from === centerId ? right : left).push(other);
  }
  while (Math.abs(left.length - right.length) > 1) {
    if (left.length > right.length) right.push(left.pop()!);
    else left.push(right.pop()!);
  }

  const rows = Math.max(1, left.length, right.length);
  const height = rows * (nodeHeight + ROW_GAP) - ROW_GAP + 24;
  // Leave at least ~180px between columns for edges and their labels.
  const nodeW = Math.max(150, Math.min(260, (width - 360) / 3));
  const columnY = (n: number, i: number) => (height - (n * (nodeHeight + ROW_GAP) - ROW_GAP)) / 2 + i * (nodeHeight + ROW_GAP);

  const placed = new Map<string, Placed>();
  if (center) placed.set(center.id, { ...center, side: "center", x: (width - nodeW) / 2, y: (height - nodeHeight) / 2 });
  left.forEach((n, i) => placed.set(n.id, { ...n, side: "left", x: 0, y: columnY(left.length, i) }));
  right.forEach((n, i) => placed.set(n.id, { ...n, side: "right", x: width - nodeW, y: columnY(right.length, i) }));

  const links = edges.flatMap((e) => {
    const a = placed.get(e.from);
    const b = placed.get(e.to);
    if (!a || !b) return [];
    // Draw left → right; the arrow marks the edge's "to" end.
    const [l, r] = a.x <= b.x ? [a, b] : [b, a];
    const p0 = { x: l.x + nodeW, y: l.y + nodeHeight / 2 };
    const p3 = { x: r.x, y: r.y + nodeHeight / 2 };
    const dx = Math.max(30, (p3.x - p0.x) / 2);
    const c1 = { x: p0.x + dx, y: p0.y };
    const c2 = { x: p3.x - dx, y: p3.y };
    const mid = { x: (p0.x + 3 * c1.x + 3 * c2.x + p3.x) / 8, y: (p0.y + 3 * c1.y + 3 * c2.y + p3.y) / 8 };
    return [{ ...e, d: `M${p0.x},${p0.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p3.x},${p3.y}`, mid, arrowAtEnd: b === r }];
  });

  return (
    <div ref={ref} className="os-graph" style={{ height }} role="group" aria-label={ariaLabel}>
      {width > 0 && (
        <>
          <svg className="os-graph__edges" width={width} height={height} aria-hidden="true">
            <defs>
              <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 Z" className="os-graph__arrow" />
              </marker>
            </defs>
            {links.map((l) => (
              <path
                key={l.id}
                d={l.d}
                className="os-graph__edge"
                markerEnd={l.arrowAtEnd ? `url(#${markerId})` : undefined}
                markerStart={l.arrowAtEnd ? undefined : `url(#${markerId})`}
              />
            ))}
          </svg>
          {links.map((l) => (
            <span key={l.id} className="os-graph__label" style={{ left: l.mid.x, top: l.mid.y }} aria-hidden="true">
              {l.label}
            </span>
          ))}
          {[...placed.values()].map((n) => {
            const style = { left: n.x, top: n.y, width: nodeW, height: nodeHeight };
            const body = (
              <>
                <span className="os-graph__icon" aria-hidden="true">
                  <Icon name={n.icon} size={22} strokeWidth={1.5} />
                </span>
                <span className="os-graph__text">
                  <span className="os-graph__name">{n.label}</span>
                  {n.sublabel && <span className="os-graph__kind">{n.sublabel}</span>}
                </span>
              </>
            );
            const cls = `os-graph__node os-graph__node--${n.side}`;
            return n.href && n.side !== "center" ? (
              <Link key={n.id} href={n.href} routerOptions={routerOptions} className={`${cls} os-graph__node--link`} style={style}>
                {body}
              </Link>
            ) : (
              <div key={n.id} className={cls} style={style} aria-current={n.side === "center" ? "true" : undefined}>
                {body}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
