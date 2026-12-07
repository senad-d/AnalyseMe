# Security Policy

AnalyseMe is a Pi extension for SonarQube/SonarCloud analysis retrieval. Its read tools are strictly read-only; the optional `analyseme_run_scan` tool runs the local `sonar-scanner` CLI and submits a new analysis to the configured Sonar server.

## Supported versions

Security fixes target the latest published version.

## Security model

AnalyseMe read behavior is intentionally read-only:

- It reads configuration from environment variables and optionally local `.env`.
- It sends read-only HTTP requests to the configured SonarQube/SonarCloud endpoint.
- It returns project summary, active issue lists, issue locations, source snippets where available, security hotspot details, and Sonar rule/hotspot metadata to the Pi agent.
- It does not mutate Sonar issues, hotspot status, assignments, comments, project settings, or repositories.
- It does not send telemetry.

The only write path is `analyseme_run_scan`:

- It starts a local scanner in the project directory to submit analysis. The scanner can write local work files, including `.scannerwork/`. The extension does not edit source or configuration or directly change issue or hotspot state.
- AnalyseMe supplies the configured Sonar URL and token in the scanner environment (`SONAR_HOST_URL`, `SONAR_TOKEN`), not as command-line arguments. The tool rejects `sonar.host.url`, `sonar.token`, `sonar.login`, and `sonar.password` in extra properties. Do not put credentials in any extra property: the scanner arguments are returned in tool details.
- The scanner runs without a shell and inherits Pi's process environment. Use a trusted scanner executable and project configuration; the child is not sandboxed. See [scan setup and results](docs/APPLICATION_SPEC.md#submit-a-new-analysis).

## Credentials

Configuration variables:

- `SONARQUBE_URL` — SonarQube/SonarCloud endpoint.
- `SONARQUBE_TOKEN` — API token.
- `SONARQUBE_ORGANIZATION` — optional SonarCloud organization.
- `SONARQUBE_PROJECT_KEY` — optional default project key; tools may also resolve `sonar.projectKey` from `sonar-project.properties`.
- `SONARQUBE_BRANCH` — optional branch analysis scope.
- `SONARQUBE_PULL_REQUEST` — optional pull request analysis scope; mutually exclusive with branch.
- `SONARQUBE_ALLOW_INSECURE_HTTP` — optional explicit opt-in for local/trusted-development `http://` Sonar URLs only.
- `SONARQUBE_SCANNER_PATH` — optional process environment setting for the scanner executable. It is not read from `.env`.

AnalyseMe must never print, log, persist, or return the raw token in tool content, tool details, TUI output, errors, tests, or documentation examples. `/analyseme` shows token presence only in masked form.

## Local files

`.env` is for local convenience only and is ignored by git. AnalyseMe reads `.env`, `sonar-project.properties`, and GitHub Actions context variables when needed, but it does not write `.env` or other configuration files. `.git/config` may be inspected only for diagnostics/suggestions and is not used as an automatic Sonar project key.

## Network access

The read client builds GET requests against the configured SonarQube/SonarCloud origin. It uses Node `fetch` with abort support, not a shell command. AnalyseMe rejects non-TLS `http://` Sonar URLs by default. For local or trusted development only, opt in with `SONARQUBE_ALLOW_INSECURE_HTTP=true`; `/analyseme` warns that the token will travel without TLS. The scanner, not the read client, makes the requests for analysis submission.

Default tests use mocked `fetch`; live Sonar credentials are not required for validation.

## Data handling

Sonar issue messages, hotspot messages, file paths, source snippets, and rule metadata may contain project-sensitive information. AnalyseMe strips terminal control sequences from Sonar-derived strings and bounds large fields before returning content or structured details. It returns retrieved Sonar data only through normal Pi command/tool output and does not persist it outside normal Pi session/tool result storage.

## Reporting a vulnerability

Open a private security advisory or contact the maintainer through the repository security process. Do not include real Sonar tokens, private source code, or sensitive scan data in public issues.

## For implementers

Before changing runtime behavior, read:

- [Application specification](docs/APPLICATION_SPEC.md)
- [Structure guide](docs/STRUCTURE.md)
- [Implementation guidelines](https://github.com/senad-d/analyseme/blob/main/specs/spec-guidelines.md)

Do not weaken the read-only boundary of the read tools without an explicit design decision; `analyseme_run_scan` is the only sanctioned write path and must stay limited to submitting analyses.
