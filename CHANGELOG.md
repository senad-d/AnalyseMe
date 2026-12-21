# Changelog

All notable changes to AnalyseMe will be documented in this file.

## [0.2.2] - 2026-12-21

- The packaged guides now explain structured tool results, scan outcomes, scope selection and how to run AnalyseMe from a checkout.

## [0.2.1] - 2026-12-16

- The documentation now distinguishes reading existing findings from submitting a scan and explains what scanner results and validation checks confirm.
- The packaged guides now distinguish reading findings from submitting a scan and explain how to validate and publish AnalyseMe.
- The packaged guide, application specification and architecture now explain how to inspect a finding and when a scan submits new analysis.

## 0.2.0

### Added

- All AnalyseMe tools expose structured results to programmatic Pi callers, including an explicit verdict for scanner failures.
- Added `analyseme_run_scan`: runs the local `sonar-scanner` CLI in the project directory and submits the analysis to the configured Sonar server, with optional `properties`, `waitForQualityGate`, and `timeoutSeconds` inputs, scanner log tail output, and dashboard and Compute Engine task links when available in `report-task.txt`.
- Added `SONARQUBE_SCANNER_PATH` to point `analyseme_run_scan` at a scanner binary that is not on `PATH`.

### Fixed

- Reject oversized Sonar responses promptly, even if stream cancellation stalls.
- Check supported scanner install managers concurrently while preserving suggestion order, and clear Pi lifecycle status synchronously.

### Security

- `analyseme_run_scan` passes the Sonar URL and token to the scanner only through its environment (`SONAR_HOST_URL`, `SONAR_TOKEN`), never on the command line, redacts the token from scanner log output, and rejects `sonar.host.url`, `sonar.token`, `sonar.login`, and `sonar.password` from tool input.

## 0.1.0 - Unreleased

### Added

- Added safe configuration loading from environment variables and local `.env` with token masking and URL validation.
- Added project-key resolution from explicit tool input, `SONARQUBE_PROJECT_KEY`, and `sonar-project.properties`; `.git/config` remotes remain diagnostics only.
- Added branch/pull-request scope resolution from explicit input, env/`.env`, and GitHub Actions context.
- Added a read-only SonarQube/SonarCloud HTTP client using `fetch` with abort support and redacted errors.
- Added endpoint builders for project summary, issues, rules, source context, and security hotspot APIs.
- Added response mapping and truncation helpers for project summaries, issue details, and hotspot details.
- Added `analyseme_get_project_summary`.
- Added `analyseme_list_issues` with active issue filtering.
- Added `analyseme_get_issue` with source context where available and Sonar-provided rule guidance.
- Added `analyseme_list_security_hotspots`.
- Added `analyseme_get_security_hotspot` with source context where available and Sonar-provided security guidance.
- Added `/analyseme help` setup and usage output.
- Added `/analyseme` read-only configuration/status rendering with masked token presence.
- Added lightweight session status lifecycle hooks.

### Security

- Kept all Sonar interactions read-only.
- Redacted Sonar tokens from command output, tool output, details, and errors.
- Kept default validation offline with mocked Sonar API responses.

### Prepared

- Prepared the Pi extension project as `@senad-d/analyseme`.
- Added the approved project definition brief.
- Added architecture, guidelines, implementation task specs, and configuration TUI design standard.
- Removed template example runtime registrations.

### Documentation

- Added validation and smoke-test instructions for offline checks, isolated Pi loading, package contents, and optional live Sonar testing.
