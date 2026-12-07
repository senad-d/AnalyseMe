# Contributing to AnalyseMe

AnalyseMe is a TypeScript Pi extension for reading SonarQube/SonarCloud results and explicitly submitting a new analysis with a local scanner.

## Current behavior and design

- [Application specification](docs/APPLICATION_SPEC.md) — `/analyseme`, the five read tools, and the explicit scan tool.
- [Structure guide](docs/STRUCTURE.md) — how command, tool, and lifecycle registrations work.
- [Implementation guidelines](specs/spec-guidelines.md) and [TUI design standard](specs/spec-configuration-tui-design-standard.md) — conventions for changes.
- [Implementation backlog](specs/spec-tasks.md) — follow-up work. Implement one task at a time.

The [original architecture plan](specs/spec-architecture.md) is historical, not a description of the current runtime.

## Requirements

- Node.js `>=22.19.0`
- npm
- Pi for smoke testing

## Development workflow

```bash
npm ci --ignore-scripts
npm run validate
```

See [Validation and smoke testing](docs/VALIDATION.md) for individual checks and the isolated Pi smoke test.

## Pull request checklist

- Keep changes focused.
- Update README/docs when behavior changes.
- Add tests for implemented behavior.
- Do not commit secrets, `.env`, `.pi/`, `node_modules/`, generated reports, coverage, or package tarballs.
- Do not mark task checkboxes complete unless the task is actually implemented and validated.
- Keep Sonar API behavior read-only unless an explicit approved design decision changes that boundary.

## Security expectations

- Never print or log `SONARQUBE_TOKEN`.
- Keep the implemented `/analyseme` TUI read-only.
- Do not write `.env` from runtime code.
- Do not call Sonar mutation APIs.
- Do not use shell commands for Sonar HTTP requests. Keep scanner execution explicit and separate from the read tools; see the [security policy](SECURITY.md).

## Publishing

Use the manually dispatched [Publish to npm](.github/workflows/publish.yml) workflow for a release with provenance. Update `CHANGELOG.md` and the package version in `package.json` and `package-lock.json` before dispatching it from the default branch. The workflow uses npm trusted publishing in the GitHub `npm` environment. Choose `latest` (the default), `next`, or `beta` as the dist-tag. The workflow checks that the npm version and remote `v<version>` tag are new, runs `npm run validate`, publishes, then creates and pushes the Git tag.

The [local publish script](scripts/publish-npm.mjs) is a separate path without the workflow's provenance option. Use it only from a clean working tree after updating `CHANGELOG.md`:

```bash
npm login
npm whoami
node scripts/publish-npm.mjs
```

The script prompts for a new version, validates the checkout, runs `npm version` to update the manifests and make a release commit and tag, and publishes before asking whether to push. Don't use both paths for the same version.
