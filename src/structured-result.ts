import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

/** A tool's own verdict on the call: Pi only marks a call failed when `execute` throws. */
export type ToolVerdict = "success" | "partial_success" | "error";

/**
 * Output schema of every tool: its details, plus `result`. A caller that runs tools from code
 * (Pi's `ctx.executeTool`, as a codemode script does) gets no `details`, only this.
 */
export const STRUCTURED_RESULT_SCHEMA = Type.Object(
  {
    result: Type.Union([Type.Literal("success"), Type.Literal("partial_success"), Type.Literal("error")]),
  },
  { additionalProperties: true },
);

type ToolLike = { execute: (...args: never[]) => Promise<{ details?: unknown }> | { details?: unknown } };

/** JSON only: Pi's structured content takes no `undefined`, and details are plain data. */
function jsonObject(details: unknown): Record<string, unknown> {
  if (typeof details !== "object" || details === null || Array.isArray(details)) return {};
  return JSON.parse(JSON.stringify(details)) as Record<string, unknown>;
}

/** The tool with its details published as the structured result, `result` added. */
export function withStructuredResult<T extends ToolLike>(tool: T, verdict: (details: unknown) => ToolVerdict): T {
  const execute = tool.execute as (...args: unknown[]) => Promise<{ details?: unknown }>;
  const structured = {
    ...tool,
    async execute(...args: unknown[]) {
      const result = await execute.apply(tool, args);
      return { ...result, structuredContent: { ...jsonObject(result.details), result: verdict(result.details) } };
    },
  };
  // Assigned, not spread: Pi versions before structured results do not type the field.
  return Object.assign(structured, { outputSchema: STRUCTURED_RESULT_SCHEMA }) as unknown as T;
}

/** `pi` whose `registerTool` publishes every tool's structured result. */
export function withStructuredResults(pi: ExtensionAPI, verdict: (details: unknown) => ToolVerdict): ExtensionAPI {
  function registerTool(tool: ToolLike): void {
    (pi.registerTool as (tool: unknown) => void)(withStructuredResult(tool, verdict));
  }
  return new Proxy(pi, {
    get(target, property, receiver) {
      return property === "registerTool" ? registerTool : Reflect.get(target, property, receiver);
    },
  });
}

/** analyseme_run_scan returns a failed, stopped or timed-out scan without throwing. */
export function analyseMeVerdict(details: unknown): ToolVerdict {
  return (details as { succeeded?: unknown } | null | undefined)?.succeeded === false ? "error" : "success";
}
