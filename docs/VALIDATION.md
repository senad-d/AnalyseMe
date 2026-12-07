# AnalyseMe Validation and Smoke Testing

Default validation is offline and does not require live SonarQube/SonarCloud credentials.

## Default validation

Run from the repository root with Node.js 22.19.0 (the version used by CI):

```bash
npm ci --ignore-scripts
npm run validate
```

This runs:

- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm run test`
- `npm run check`
- `npm run check:pack`

The tests mock Sonar API responses and exercise scan execution with local scanner stand-ins. They do not submit an analysis and do not require live Sonar credentials or an installed SonarScanner. CI runs the same `npm run validate` chain. The Pi smoke test below is separate.

## Package contents check

Run:

```bash
npm run check:pack
```

`package.json` lists the files intended for distribution. `check:pack` prints the actual dry-run contents and rejects environment files at the package root, `.pi/`, planning specs, `node_modules/`, local caches, generated reports and coverage directories, tarballs, and certain OS/editor artifacts.

## Isolated Pi smoke test

Run the offline smoke script from the repository root with `pi` available on `PATH`:

```bash
npm run smoke:pi
```

The script runs `/analyseme help` and `/analyseme` in Pi's print mode from a temporary directory. It sets `PI_SKIP_VERSION_CHECK=1` and `PI_TELEMETRY=0`, disables extension discovery with `--no-extensions`, loads the checkout explicitly with `-e`, and uses `--no-session`.

Expected result:

- Pi loads the local AnalyseMe extension without other configured extensions.
- `/analyseme help` lists all six tools. The smoke script checks help text and the five read-tool names; it does not assert the scan-tool name.
- `/analyseme` returns masked read-only configuration/status output.
- Placeholder Sonar values are used; no live Sonar credentials or network access are required.
- The placeholder token is not printed.

The smoke test checks command output, not Pi's tool registry. `test/public-surface-contract.test.mjs` imports the extension entry declared in `package.json` and uses a fake `ExtensionAPI` to check registration of `/analyseme`, the lifecycle hooks, and all six tools (five reads and one scan), including tool schemas and prompt guidance.

## Configuration TUI conformance

`test/config-tui.test.mjs` covers wide, narrow, and tiny rendering, line-width safety, selected-row markers, semantic theme roles, and injected Pi keybinding navigation/close behavior. The `/analyseme` panel intentionally adapts the generic editable configuration TUI standard for a read-only status panel:

- it omits edit, search, Tab pane switching, and save/cancel flows;
- it keeps `↑↓ section  q quit` help text because keyboard input only changes the selected section or closes the panel;
- it uses category descriptions in the footer rather than editable-setting descriptions;
- it keeps header counters as item counts (`2 items`) instead of editable position counters (`1/2`).

These deviations are deliberate because `/analyseme` never writes configuration, repository files, Sonar state, or `.env`.

## Sonar API compatibility fixture matrix

The offline fixture matrix lives under `test/fixtures/sonar-api/` and is exercised by `test/sonar-compatibility-fixtures.test.mjs`.

- `sonarqube-10.6-core.json`: quality gate, measures, issue search/detail, rule `descriptionSections`, issue snippets, hotspot search/detail, source context, flows, secondary locations, and pagination.
- `sonarqube-9.9-fallbacks.json`: rule `htmlDesc`, `/api/sources/show` fallback, `textRange.startLine`, and colon-containing project keys.
- `sonarcloud-current-hotspots.json`: SonarCloud-style hotspot search/detail with top-level security guidance, source arrays, author/assignee metadata, flows, secondary locations, and pagination.

Known unsupported or unverified variants: live server compatibility across every SonarQube/SonarCloud release, private plugin-specific fields, deprecated mutation endpoints, and payloads that omit required issue or hotspot keys.

For an interactive smoke check, run:

```bash
PI_SKIP_VERSION_CHECK=1 PI_TELEMETRY=0 pi --no-extensions -e .
```

Then try:

```text
/analyseme
/analyseme help
```

Expected result:

- `/analyseme` shows read-only masked configuration/status output.
- `/analyseme help` shows setup guidance.
- No token value is printed.

## Optional live Sonar smoke test

Only run this manually when you intentionally want to read from a real SonarQube/SonarCloud instance. This procedure does not validate submission: do not call `analyseme_run_scan` during the read smoke test.

Set placeholders locally without printing secret values:

```bash
export SONARQUBE_URL="https://sonarcloud.io"
export SONARQUBE_TOKEN="replace-with-token"
export SONARQUBE_ORGANIZATION="your-organization"
export SONARQUBE_PROJECT_KEY="your-project-key"
```

Then start Pi in isolation:

```bash
PI_SKIP_VERSION_CHECK=1 PI_TELEMETRY=0 pi --no-extensions -e .
```

Ask the agent to use AnalyseMe tools, for example:

```text
Use analyseme_get_project_summary for the configured project without running a scan.
Use analyseme_list_issues with limit 5, then use analyseme_get_issue with a returned issue key if available.
Use analyseme_list_security_hotspots with limit 5, then use analyseme_get_security_hotspot with a returned hotspot key if available.
```

Safety expectations:

- The read tools issue GET requests; no scanner should start, and the reads do not change finding state or project settings.
- Check that the raw `SONARQUBE_TOKEN` is not shown in command output, tool output, details, logs, or screenshots.
- If output is truncated, look for a notice and truncation metadata. See [Interpreting results and failures](APPLICATION_SPEC.md#interpreting-results-and-failures).
