# Security Policy

AnalyseMe is a Pi extension for SonarQube/SonarCloud analysis retrieval. Its read tools are strictly read-only; the optional `analyseme_run_scan` tool runs the local `sonar-scanner` CLI and submits a new analysis to the configured Sonar server.

## Supported versions

Security fixes target the latest published version of [`@senad-d/analyseme`](https://www.npmjs.com/package/@senad-d/analyseme).

## Security model

AnalyseMe read behavior is intentionally read-only:

- It reads configuration from environment variables and optionally local `.env`.
- It sends read-only HTTP requests to the configured SonarQube/SonarCloud endpoint.
- It returns project summaries, active issues, security hotspots needing review, and keyed finding details, including source snippets and Sonar guidance where available.
- It does not mutate Sonar issues, hotspot status, assignments, comments, project settings, or repositories.
- It does not send telemetry.

`analyseme_run_scan` is the only tool that submits a new analysis:

- It starts a local scanner in the project directory. The scanner can write local work files, including under `.scannerwork/`. The extension does not edit source or configuration or directly change finding state or project settings. Processing a new analysis can change the findings the service reports.
- AnalyseMe supplies the configured Sonar URL and token in the scanner environment (`SONAR_HOST_URL`, `SONAR_TOKEN`), not as command-line arguments. The tool rejects `sonar.host.url`, `sonar.token`, `sonar.login`, and `sonar.password` in extra properties. Do not put credentials in any extra property: the scanner arguments are returned in tool details.
- The scanner runs without a shell and inherits Pi's process environment. Use a trusted scanner executable and project configuration; the child is not sandboxed.

See [scan setup and results](docs/APPLICATION_SPEC.md#submit-a-new-analysis) for inputs and result handling.

## Credentials

Configuration variables:

- `SONARQUBE_URL` — SonarQube/SonarCloud endpoint.
- `SONARQUBE_TOKEN` — API token.
- `SONARQUBE_ORGANIZATION` — optional SonarCloud organization.
- `SONARQUBE_PROJECT_KEY` — optional default project key; tools may also resolve `sonar.projectKey` from `sonar-project.properties`.
- `SONARQUBE_BRANCH` — optional branch analysis scope.
- `SONARQUBE_PULL_REQUEST` — optional pull request analysis scope; mutually exclusive with branch.
- `SONARQUBE_ALLOW_INSECURE_HTTP` — optional explicit opt-in for local/trusted-development `http://` Sonar URLs only.
- `SONARQUBE_SCANNER_PATH` — optional scanner executable override in the process environment, not `.env`. See [scanner selection](docs/APPLICATION_SPEC.md#submit-a-new-analysis).

AnalyseMe must never print, log, persist, or return the raw token in tool content, tool details, TUI output, errors, tests, or documentation examples. `/analyseme` shows token presence only in masked form.

## Local files

`.env` is for local convenience only and is ignored by git. AnalyseMe can read `.env` and `sonar-project.properties` in Pi’s working directory. When detecting a scope from GitHub Actions context, it can read the event JSON file named by `GITHUB_EVENT_PATH`. The extension does not edit these files or other configuration. `.git/config` may be inspected only for diagnostics/suggestions and is not used as an automatic Sonar project key.

## Network access

The read client builds GET requests against the configured SonarQube/SonarCloud origin. It uses Node `fetch` with abort support, not a shell command. AnalyseMe rejects non-TLS `http://` Sonar URLs by default. For local or trusted development only, opt in with `SONARQUBE_ALLOW_INSECURE_HTTP=true` (also accepts `1`, `yes`, or `on`, case-insensitively). `/analyseme` warns that HTTP sends the token without TLS.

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
- [Implementation guidelines](https://github.com/senad-d/analyseme/blob/main/specs/spec-guidelines.md)

Do not weaken the read-only boundary of the read tools without an explicit design decision; `analyseme_run_scan` is the only sanctioned write path and must stay limited to submitting analyses.
