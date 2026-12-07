# AnalyseMe Validation and Smoke Testing

Once dependencies are installed, validation runs offline and does not require live SonarQube/SonarCloud credentials.

## Default validation

Run from the repository root with Node.js 22.19.0 or later. CI uses 22.19.0:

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

The tests mock Sonar API responses and use local scanner stand-ins. They do not submit an analysis or require an installed SonarScanner. Do not add live Sonar credentials to default tests. CI runs the same validation chain; the Pi smoke test below is separate.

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
- `/analyseme help` returns setup text and lists the five read tools and `analyseme_run_scan`. The smoke script checks the help text and the five read-tool names, not the scan-tool name.
- `/analyseme` returns masked read-only configuration/status output.
- Placeholder Sonar values are used; no live Sonar credentials or network access are required.
- The placeholder token is not printed.

The smoke script checks help and status output, not the live tool registry, and does not run a scan. Separately, `test/public-surface-contract.test.mjs` imports the extension entry from `package.json` and uses a fake `ExtensionAPI` to verify `/analyseme`, both lifecycle hooks, and all six tool registrations with schemas and prompt guidance. Checking the registry through Pi itself, rather than the fake API, remains a follow-up.

For an interactive check, start Pi from the repository root:

```bash
PI_SKIP_VERSION_CHECK=1 PI_TELEMETRY=0 pi --no-extensions -e .
```

Run `/analyseme` to check the read-only status panel and `/analyseme help` to check the setup guidance. Neither command should print a token.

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

## Optional live Sonar smoke test

Only run this manually when you intentionally want to test reads against a real SonarQube/SonarCloud instance. This procedure does not validate submission: do not invoke `analyseme_run_scan`, which [submits a new analysis](APPLICATION_SPEC.md#submit-a-new-analysis).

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

- The read tools send GET requests and do not change issues, hotspot status, assignments, comments, or project settings. No scanner should start.
- Check that the raw `SONARQUBE_TOKEN` does not appear in command output, tool output, details, logs, or screenshots.
- When rendered output is truncated, check for a notice and truncation metadata. See [Interpreting results and failures](APPLICATION_SPEC.md#interpreting-results-and-failures).
