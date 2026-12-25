import { inPreviewFrame } from "./PreviewFrame";

/* Refreshing the Admin refreshes the open Presentation as well. */

const channel =
  typeof BroadcastChannel === "undefined"
    ? null
    : new BroadcastChannel("noel-refresh");
const presentation = window.location.pathname.startsWith("/presentation");

/** startAfresh: builds the page anew without loading it again. */
export function shareRefresh(startAfresh: () => void) {
  if (!channel) return;
  if (presentation) {
    // The preview is a part of the Admin, and is loaded again with it.
    if (inPreviewFrame) return;
    channel.onmessage = () => {
      // Loading the page again would drop it out of full screen, and only a press on that
      // screen could bring it back. (The desktop app and F11 keep theirs.)
      if (document.fullscreenElement) startAfresh();
      else window.location.reload();
    };
    return;
  }
  const [visit] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  if (visit?.type === "reload") channel.postMessage("refresh");
}
