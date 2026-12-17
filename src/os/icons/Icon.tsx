import type { ReactNode, SVGProps } from "react";

/**
 * Inline stroke icon set (24×24 grid, currentColor) — no icon library.
 */
const paths = {
  crosshair: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2v4.5M12 17.5V22M2 12h4.5M17.5 12H22" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.8 4.5 5.6v5.9c0 4.6 3.1 8.3 7.5 9.7 4.4-1.4 7.5-5.1 7.5-9.7V5.6L12 2.8Z" />
      <path d="M12 8.6v5.8M9.1 11.5h5.8" />
    </>
  ),
  nodes: (
    <>
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="4.6" cy="19" r="2.2" />
      <circle cx="19.4" cy="19" r="2.2" />
      <path d="M10.9 6.9 5.7 17.1M13.1 6.9l5.2 10.2M6.8 19h10.4" />
    </>
  ),
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m7.8 12.3 2.8 2.8 5.6-5.8" />
    </>
  ),
  plus: <path d="M12 4v16M4 12h16" />,
  home: (
    <>
      <path d="M3.2 11.2 12 3.6l8.8 7.6" />
      <path d="M5.6 9.3V20h4.6v-5.6h3.6V20h4.6V9.3" />
    </>
  ),
  window: (
    <>
      <rect x="3.5" y="7" width="13.5" height="13" rx="1.6" />
      <path d="M7 7V4.8c0-.7.6-1.3 1.3-1.3h10.9c.7 0 1.3.6 1.3 1.3v10.9c0 .7-.6 1.3-1.3 1.3H17" />
      <path d="M3.5 10.6H17" />
    </>
  ),
  more: (
    <>
      <circle cx="12" cy="5" r="1.2" fill="currentColor" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
      <circle cx="12" cy="19" r="1.2" fill="currentColor" />
    </>
  ),
  close: <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />,
  layers: (
    <>
      <path d="m12 3.5 8.5 4.3L12 12 3.5 7.8 12 3.5Z" />
      <path d="m3.5 12 8.5 4.2 8.5-4.2" />
      <path d="m3.5 16.2 8.5 4.3 8.5-4.3" />
    </>
  ),
  zoom: (
    <>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="m15.6 15.6 5 5M10.5 7.5v6M7.5 10.5h6" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.4 2.6 19.6h18.8L12 3.4Z" />
      <path d="M12 9.6v5" />
      <circle cx="12" cy="17.2" r=".6" fill="currentColor" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 1.8H4.4L6 16.5Z" />
      <path d="M10 20.4a2.1 2.1 0 0 0 4 0M12 3.2V5" />
    </>
  ),
  pulse: <path d="M2 12h3.6l1.8-4 2.4 10 3-15 2.6 13 1.8-4H22" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4.2" />
      <path d="M4 21c.6-4.2 3.8-6.6 8-6.6s7.4 2.4 8 6.6" />
    </>
  ),
  wallet: (
    <>
      <path d="M17.5 7V5.2c0-.7-.6-1.2-1.3-1.2H5.3C4.3 4 3.5 4.8 3.5 5.8V18c0 1.1.9 2 2 2h13.2c1 0 1.8-.8 1.8-1.8V8.8c0-1-.8-1.8-1.8-1.8H5.3" />
      <path d="M20.5 11h-4.2a1.9 1.9 0 0 0 0 3.8h4.2" />
    </>
  ),
  fingerprint: (
    <>
      <path d="M5.2 8.2A8 8 0 0 1 19.4 8" />
      <path d="M3.8 13.5c0-1.2.1-2.3.5-3.3M20.3 14.4c.1-1.3.1-2.6-.2-3.8" />
      <path d="M7 18.5c-.6-1.4-1-3.1-1-5a6 6 0 0 1 12 0c0 1.2-.1 2.4-.4 3.4" />
      <path d="M9.5 20.4c-.8-1.8-1.3-4-1.3-6.6a3.8 3.8 0 0 1 7.6 0c0 2.4-.4 4.5-1.2 6.4" />
      <path d="M12 13.8c0 3 .5 5.2 1.4 7" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="1.6" />
      <path d="m3.5 6.5 8.5 6.6 8.5-6.6" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="1.6" />
      <path d="M8 10.5V7.4a4 4 0 0 1 8 0v3.1M12 14.4v2.6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      <path d="M4 3.5 20 20.5" />
    </>
  ),
  "arrow-right": <path d="M4 12h15.5M13.5 6l6 6-6 6" />,
  building: (
    <>
      <path d="M3.5 20.5h17M5 20.5V9.2M19 20.5V9.2M3.8 8.6 12 3.6l8.2 5" />
      <path d="M3.8 8.6h16.4" />
      <path d="M8.5 12v1.6M12 12v1.6M15.5 12v1.6M8.5 16v1.6M12 16v1.6M15.5 16v1.6" />
    </>
  ),
  share: (
    <>
      <circle cx="17.5" cy="5.5" r="2.6" />
      <circle cx="6.2" cy="12" r="2.6" />
      <circle cx="17.5" cy="18.5" r="2.6" />
      <path d="m8.5 10.7 6.7-3.9M8.5 13.3l6.7 3.9" />
    </>
  ),
  bolt: <path d="M13.5 2.5 5 13.6h6.6l-1.1 7.9L19 10.4h-6.6l1.1-7.9Z" />,
  palette: (
    <>
      <path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8h2.1A4.3 4.3 0 0 0 21 10.7C21 6.4 17 3 12 3Z" />
      <circle cx="7.2" cy="11.4" r="1.1" />
      <circle cx="9.6" cy="7.4" r="1.1" />
      <circle cx="14.4" cy="7.2" r="1.1" />
      <circle cx="17.4" cy="10.6" r="1.1" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  list: (
    <>
      <path d="M9 6h11.5M9 12h11.5M9 18h11.5" />
      <circle cx="4.5" cy="6" r=".9" fill="currentColor" />
      <circle cx="4.5" cy="12" r=".9" fill="currentColor" />
      <circle cx="4.5" cy="18" r=".9" fill="currentColor" />
    </>
  ),
  "chart-line": (
    <>
      <path d="M3 20.5h18" />
      <path d="m3.5 16.5 5-5.5 3.5 3 5.5-7 3 2.5" />
      <path d="M17.5 4.5h3.5V8" />
      <path d="M5 20.5v-1.6M9 20.5v-3.2M13 20.5v-2.4M17 20.5v-4" strokeWidth="1.2" />
    </>
  ),
  "area-chart": (
    <>
      <rect x="3" y="3.5" width="18" height="17" rx="1.6" />
      <path d="m6 16.5 3.6-5 3 2.6 2.9-5.2 2.5 3" />
      <path d="M6 20.5v-2M9.6 20.5v-3M12.6 20.5v-2.4M15.5 20.5v-3.6" strokeWidth="1.2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.8V12l3.6 2.4" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" />
      <path d="M4.5 9.9c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8M4.5 14.2c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
    </>
  ),
  server: (
    <>
      <rect x="3.5" y="4" width="17" height="16" rx="1.6" />
      <path d="M3.5 8.5h17M8 4v4.5M16 4v4.5" />
      <path d="M7 12.5h2.5M11 12.5h2M14.8 12.5h2.2M7 16h2.5M11 16h2M14.8 16h2.2" />
    </>
  ),
  network: (
    <>
      <rect x="3.5" y="4" width="17" height="16" rx="1.6" />
      <path d="M3.5 8.5h17" />
      <path d="M7 12.5h4M7 16h4M13.5 12.5h3.5M13.5 16h3.5" />
    </>
  ),
  "arrow-up": <path d="M12 20.5V4M5.5 10.5 12 4l6.5 6.5" />,
  "arrow-down": <path d="M12 3.5V20M5.5 13.5 12 20l6.5-6.5" />,
  refresh: (
    <>
      <path d="M19.5 9.5A8 8 0 0 0 5.1 7.6L4 9" />
      <path d="M4 4.5V9h4.5" />
      <path d="M4.5 14.5a8 8 0 0 0 14.4 1.9L20 15" />
      <path d="M20 19.5V15h-4.5" />
    </>
  ),
  "close-layer": (
    <>
      <path d="M2.5 12h14M11 6l6 6-6 6" />
      <path d="M21 4v16" />
    </>
  ),
  expand: <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="12" height="12" rx="1.8" />
      <path d="M15.5 8.5V5.3c0-1-.8-1.8-1.8-1.8H5.3c-1 0-1.8.8-1.8 1.8v8.4c0 1 .8 1.8 1.8 1.8h3.2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.4 15.4 5.1 5.1" />
    </>
  ),
  "chevron-left": <path d="M14.5 6 8.5 12l6 6" />,
  "chevron-right": <path d="m9.5 6 6 6-6 6" />,
  "chevron-down": <path d="m6 9.5 6 6 6-6" />,
  power: (
    <>
      <path d="M12 3v8.5" />
      <path d="M7.1 6.2a7.5 7.5 0 1 0 9.8 0" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.5 7.5 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.4-2-1.6Z" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z" />
    </>
  ),
  external: (
    <>
      <path d="M13.5 4.5h6v6M19.5 4.5 11 13" />
      <path d="M17.5 13.5v5c0 .6-.4 1-1 1h-11c-.6 0-1-.4-1-1v-11c0-.6.4-1 1-1h5" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths | "pulse-brand";

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  strokeWidth?: number;
};

export function Icon({ name, size = 24, strokeWidth = 1.6, ...rest }: IconProps) {
  if (name === "pulse-brand") return <PulseBrandMark size={size} {...rest} />;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

/** Faceted four-point star used as the Pulse workspace brand mark. */
function PulseBrandMark({ size = 40, ...rest }: Omit<SVGProps<SVGSVGElement>, "name"> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false" {...rest}>
      <path className="brand-facet brand-facet--a" d="M20 1 25 15 20 20 15 15Z" />
      <path className="brand-facet brand-facet--b" d="M39 20 25 25 20 20 25 15Z" />
      <path className="brand-facet brand-facet--c" d="M20 39 15 25 20 20 25 25Z" />
      <path className="brand-facet brand-facet--d" d="M1 20 15 15 20 20 15 25Z" />
            <path className="brand-facet brand-facet--pulse" d="M6 22h7l2.5-5 3 9 3-11 2.5 7H34" fill="none" />
    </svg>
  );
}
