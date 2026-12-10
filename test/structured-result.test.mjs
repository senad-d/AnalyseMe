import assert from "node:assert/strict";
import test from "node:test";

import analyseMeExtension from "../src/extension.ts";
import { analyseMeVerdict, STRUCTURED_RESULT_SCHEMA, withStructuredResult } from "../src/structured-result.ts";

test("analyseMeVerdict is an error only for a scan that did not succeed", () => {
  assert.equal(analyseMeVerdict({ succeeded: false }), "error");
  assert.equal(analyseMeVerdict({ succeeded: true }), "success");
  assert.equal(analyseMeVerdict({ issues: [] }), "success");
  assert.equal(analyseMeVerdict(undefined), "success");
});

test("withStructuredResult publishes JSON details with the verdict", async () => {
  const wrapped = withStructuredResult(
    { name: "t", execute: async () => ({ content: [], details: { succeeded: false, skipped: undefined } }) },
    analyseMeVerdict,
  );
  assert.deepEqual((await wrapped.execute()).structuredContent, { succeeded: false, result: "error" });
});

test("every AnalyseMe tool declares the structured result", () => {
  const tools = [];
  const pi = new Proxy({}, {
    get(_target, property) {
      if (property === "registerTool") return (tool) => tools.push(tool);
      return () => undefined;
    },
  });
  analyseMeExtension(pi);
  assert.equal(tools.length, 6);
  for (const tool of tools) assert.equal(tool.outputSchema, STRUCTURED_RESULT_SCHEMA, `${tool.name} has no outputSchema`);
});
