import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

import { EXTENSION_STATUS_KEY } from "../constants.ts";

export function registerAnalyseMeLifecycle(pi: ExtensionAPI): void {
  pi.on("session_start", clearAnalyseMeStatus);
  pi.on("session_shutdown", clearAnalyseMeStatus);
}

function clearAnalyseMeStatus(_event: unknown, ctx: ExtensionContext): void {
  if (!ctx.hasUI) return;

  ctx.ui.setStatus(EXTENSION_STATUS_KEY, undefined);
}
