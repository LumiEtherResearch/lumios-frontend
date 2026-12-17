import type { ObjectData } from "../os";
import findings from "../mock/pulse-findings.json";
import risks from "../mock/pulse-risks.json";
import impact from "../mock/pulse-impact.json";
import decisions from "../mock/pulse-decisions.json";
import timeline from "../mock/pulse-timeline.json";
import watchlist from "../mock/pulse-watchlist.json";

/** Data sources for config-driven workspace tabs (the `source` of a tab in apps.json). */
const sources: Record<string, ObjectData> = {
  "pulse-findings": findings,
  "pulse-risks": risks,
  "pulse-impact": impact,
  "pulse-decisions": decisions,
  "pulse-timeline": timeline,
  "pulse-watchlist": watchlist,
};

export const getWorkspaceData = (source?: string): ObjectData | undefined => (source ? sources[source] : undefined);
