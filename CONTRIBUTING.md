# Contributing to AnalyseMe

AnalyseMe is a TypeScript Pi extension for inspecting existing SonarQube/SonarCloud findings and submitting a new analysis on request.

## Current status

Start with the [application specification](docs/APPLICATION_SPEC.md) for the public command and tools, and the [structure guide](docs/STRUCTURE.md) for registration, lifecycle hooks and runtime data flow.

For changes, see the [implementation guidelines](specs/spec-guidelines.md), [follow-up tasks](specs/spec-tasks.md) and [configuration TUI design standard](specs/spec-configuration-tui-design-standard.md). The [original architecture proposal](specs/spec-architecture.md) is historical.

## Requirements

- Node.js `>=22.19.0`
- npm
- Pi for smoke testing

## Development workflow

```bash
npm ci --ignore-scripts
npm run validate
```

Useful commands:

```bash
npm run typecheck
npm run lint
npm run test
npm run check:pack
pi --no-extensions -e .
```

See the [validation guide](docs/VALIDATION.md) for the separate Pi smoke test and the [publishing instructions](README.md#publishing) for release workflows.

## Pull request checklist

- Keep changes focused.
- Update README/docs when behavior changes.
- Add tests for implemented behavior.
- Do not commit secrets, `.env`, `.pi/`, `node_modules/`, generated reports, coverage, or package tarballs.
- Do not mark task checkboxes complete unless the task is actually implemented and validated.
- Keep inspection read-only and analysis submission confined to the explicit scan tool.

## Security expectations

Follow the [security policy](SECURITY.md) for credentials, local files and network access. Keep the `/analyseme` status view read-only and use Node `fetch`, not shell commands, for Sonar API requests.
