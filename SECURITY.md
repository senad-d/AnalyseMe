# Security Policy

AnalyseMe is a Pi extension for SonarQube/SonarCloud analysis retrieval. Its read tools are strictly read-only; the optional `analyseme_run_scan` tool runs the local `sonar-scanner` CLI and submits a new analysis to the configured Sonar server.

## Supported versions

Security fixes target the latest published version of [`@senad-d/analyseme`](https://www.npmjs.com/package/@senad-d/analyseme).

## Security model

AnalyseMe read behavior is intentionally read-only:

- It reads configuration from environment variables and optionally local `.env`.
- It sends read-only HTTP requests to the configured SonarQube/SonarCloud endpoint.
- It returns project summary, active issue lists, issue locations, source snippets where available, security hotspot details, and Sonar rule/hotspot metadata to the Pi agent.
- It does not mutate Sonar issues, hotspot status, assignments, comments, project settings, or repositories.
- It does not send telemetry.

`analyseme_run_scan` is the only tool that submits a new analysis:

- It launches a local scanner in the project directory. Use a trusted scanner executable and project configuration; the child process inherits Pi's environment.
- AnalyseMe supplies the configured Sonar URL and token to the scanner as `SONAR_HOST_URL` and `SONAR_TOKEN`, not as command-line arguments. It rejects the scanner properties `sonar.host.url`, `sonar.token`, `sonar.login`, and `sonar.password` in tool input.
- The tool does not directly edit files or call APIs to change finding or project settings. The scanner can write local work files, and processing a new analysis can change the findings the service reports.

See the [scan contract](docs/APPLICATION_SPEC.md#submit-a-new-analysis) for inputs and result handling.

## Credentials

Configuration variables:

- `SONARQUBE_URL` — SonarQube/SonarCloud endpoint.
- `SONARQUBE_TOKEN` — API token.
- `SONARQUBE_ORGANIZATION` — optional SonarCloud organization.
- `SONARQUBE_PROJECT_KEY` — optional default project key; tools may also resolve `sonar.projectKey` from `sonar-project.properties`.
- `SONARQUBE_BRANCH` — optional branch analysis scope.
- `SONARQUBE_PULL_REQUEST` — optional pull request analysis scope; mutually exclusive with branch.
- `SONARQUBE_ALLOW_INSECURE_HTTP` — optional explicit opt-in for local/trusted-development `http://` Sonar URLs only.
- `SONARQUBE_SCANNER_PATH` — optional scanner executable override; see [scanner selection](docs/APPLICATION_SPEC.md#submit-a-new-analysis).

AnalyseMe must never print, log, persist, or return the raw token in tool content, tool details, TUI output, errors, tests, or documentation examples. `/analyseme` shows token presence only in masked form.

## Local files

`.env` is for local convenience only and is ignored by git. AnalyseMe reads `.env`, `sonar-project.properties`, and GitHub Actions context variables when needed, but it does not write `.env` or other configuration files. `.git/config` may be inspected only for diagnostics/suggestions and is not used as an automatic Sonar project key.

## Network access

AnalyseMe builds read requests for the configured SonarQube/SonarCloud origin and sends them using Node `fetch` with abort support. It does not shell out for API calls. Non-TLS `http://` Sonar URLs are rejected by default. For local or trusted development only, opt in with `SONARQUBE_ALLOW_INSECURE_HTTP=true` (also accepts `1`, `yes`, or `on`, case-insensitively). `/analyseme` warns that HTTP sends the token without TLS.

For analysis submission, the scanner, not the extension's read client, makes the network requests.

Default tests use mocked `fetch`; live Sonar credentials are not required for validation.

## Data handling

Sonar issue messages, hotspot messages, file paths, source snippets, and rule metadata may contain project-sensitive information. AnalyseMe strips terminal control sequences from Sonar-derived strings and bounds large fields before returning content or structured details. It returns retrieved Sonar data only through normal Pi command/tool output and does not persist it outside normal Pi session/tool result storage.

## Reporting a vulnerability

Open a private security advisory or contact the maintainer through the repository security process. Do not include real Sonar tokens, private source code, or sensitive scan data in public issues.

## For implementers

Before changing runtime behavior, read:

- [Application specification](docs/APPLICATION_SPEC.md)
- [Structure guide](docs/STRUCTURE.md)
- [Contributing guide for repository development](https://github.com/senad-d/analyseme/blob/main/CONTRIBUTING.md)

Do not weaken the read-only boundary of the read tools without an explicit design decision; `analyseme_run_scan` is the only sanctioned write path and must stay limited to submitting analyses.
