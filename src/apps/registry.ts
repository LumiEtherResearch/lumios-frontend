import type { ComponentType } from "react";
import { PulseOverview } from "./pulse/PulseOverview";

/** Maps "<appId>/<tabId>" to the screen that renders it. Missing entries show a placeholder. */
export const views: Record<string, ComponentType> = {
  "pulse/overview": PulseOverview,
};
