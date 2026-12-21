# Check registry

Commands run from the repository root after `npm ci --ignore-scripts`, using Node 22.19.0 (the CI version).
For the full validation chain and offline Pi smoke procedure, see [VALIDATION.md](VALIDATION.md).

| Check command | Scope | Behavior guarded |
| --- | --- | --- |
| `node --test test/public-surface-contract.test.mjs` | `package.json`, `src/extension.ts`, `src/commands/`, `src/events/`, `src/tools/` | The package entry point registers `/analyseme`, both lifecycle hooks and all six tools, including input schemas and prompt guidance. |
| `node --test test/structured-result.test.mjs` | `src/extension.ts`, `src/structured-result.ts` | All six registrations declare the shared output schema. The wrapper copies details into JSON and adds a verdict that can report an unsuccessful scan without throwing. See [Structured results for programmatic callers](APPLICATION_SPEC.md#structured-results-for-programmatic-callers). |
| `node --test --test-reporter=dot test/typescript-policy.test.mjs` | `package.json`, `package-lock.json` | TypeScript stays exactly pinned to the supported compiler in the manifest, lockfile request, and resolved version. Included in `npm test` and CI's `npm run validate`. Revisit this policy test with the Dependabot ignore when upstream supports newer compilers. |
