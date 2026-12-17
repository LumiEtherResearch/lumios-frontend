import { UNSTABLE_ToastQueue as ToastQueue } from "react-aria-components";
import type { Tone } from "./tones";

export type ToastContentData = { message: string; tone: Tone };

export const toastQueue = new ToastQueue<ToastContentData>({ maxVisibleToasts: 3 });

/** Shows a brief confirmation toast (e.g. "Copied"). Needs <OsToastRegion /> mounted once. */
export function showToast(message: string, tone: Tone = "success", timeout = 2600) {
  toastQueue.add({ message, tone }, { timeout });
}
