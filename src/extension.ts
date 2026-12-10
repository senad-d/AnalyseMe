import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

import { registerAnalyseMeCommand } from "./commands/analyseme.ts";
import { registerAnalyseMeLifecycle } from "./events/lifecycle.ts";
import { registerGetIssueTool } from "./tools/get-issue.ts";
import { registerGetSecurityHotspotTool } from "./tools/get-security-hotspot.ts";
import { registerListIssuesTool } from "./tools/list-issues.ts";
import { registerListSecurityHotspotsTool } from "./tools/list-security-hotspots.ts";
import { registerProjectSummaryTool } from "./tools/project-summary.ts";
import { registerRunScanTool } from "./tools/run-scan.ts";
import { analyseMeVerdict, withStructuredResults } from "./structured-result.ts";

/**
 * AnalyseMe extension entry point.
 *
 * Runtime status: the read-only command, five read-only Sonar tools, the local
 * scan tool, and lightweight lifecycle cleanup hooks are implemented and
 * registered here. Keep this file small: import feature modules and call their
 * register* functions here after the feature is implemented and tested.
 */
export default function analyseMeExtension(host: ExtensionAPI) {
  // Every tool publishes its details as the structured result; the rest of `pi` is unchanged.
  const pi = withStructuredResults(host, analyseMeVerdict);
  registerProjectSummaryTool(pi);
  registerListIssuesTool(pi);
  registerGetIssueTool(pi);
  registerListSecurityHotspotsTool(pi);
  registerGetSecurityHotspotTool(pi);
  registerRunScanTool(pi);
  registerAnalyseMeCommand(pi);
  registerAnalyseMeLifecycle(pi);
}
