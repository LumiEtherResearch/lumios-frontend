import type { ReactNode } from "react";
import type { Tone } from "./tones";

/** Small pill label tinted by tone. */
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`os-badge os-badge--${tone}`}>{children}</span>;
}
