# Contributing to AnalyseMe

AnalyseMe is a TypeScript Pi extension for inspecting existing SonarQube/SonarCloud findings and submitting a new analysis with a local scanner on request.

## Current behavior and design

- [Application specification](docs/APPLICATION_SPEC.md) — `/analyseme`, the five read tools, and the explicit scan tool.
- [Structure guide](docs/STRUCTURE.md) — command, tool, and lifecycle registration and runtime data flow.
- [Implementation guidelines](specs/spec-guidelines.md) and [TUI design standard](specs/spec-configuration-tui-design-standard.md) — conventions for changes.
- [Implementation backlog](specs/spec-tasks.md) — follow-up work. Implement one task at a time.

The [original architecture plan](specs/spec-architecture.md) is historical, not a description of the current runtime.

## Requirements

- Node.js `>=22.19.0`
- npm
- Pi for smoke testing (the repository installs it as a development dependency)

## Development workflow

```bash
npm ci --ignore-scripts
npm run validate
```

In a fresh clone, enable the local pre-commit hook from the repository root:

```bash
git config core.hooksPath .githooks
```

The hook runs lint, then the offline test suite if lint passes. You can run it directly without changing Git configuration:

```bash
./.githooks/pre-commit
```

See [Validation and smoke testing](docs/VALIDATION.md) for individual checks and the separate, isolated Pi smoke test. For releases, see [Publishing](#publishing) below.

## Pull request checklist

- Keep changes focused.
- Update README/docs when behavior changes.
- Add tests for implemented behavior.
- Do not commit secrets, `.env`, `.pi/`, `node_modules/`, generated reports, coverage, or package tarballs.
- Do not mark task checkboxes complete unless the task is actually implemented and validated.
- Keep inspection read-only and analysis submission confined to the explicit scan tool.

## Security expectations

Follow the [security policy](SECURITY.md) for credentials, local files, and network access. Keep the `/analyseme` status view read-only, use Node `fetch` for Sonar API reads, and keep scanner execution explicit and separate from the read tools.

## Publishing

Use the manually dispatched [Publish to npm](.github/workflows/publish.yml) workflow for a release with provenance. Update `CHANGELOG.md` and the package version in `package.json` and `package-lock.json` before dispatching it from the default branch. The workflow uses npm trusted publishing in the GitHub `npm` environment. Choose `latest` (the default), `next`, or `beta` as the dist-tag. The workflow checks that the npm version and remote `v<version>` tag are new, runs `npm run validate`, publishes with provenance, then creates and pushes the annotated `v<version>` tag.

The [local publish script](scripts/publish-npm.mjs) is a separate path without the workflow's provenance option. Update and commit `CHANGELOG.md` first: the script requires a clean working tree. It also requires npm installed alongside Node and a Git executable at `/usr/bin/git`, `/opt/homebrew/bin/git`, or `/usr/local/bin/git`:

```bash
npm login
npm whoami
node scripts/publish-npm.mjs
```

The script prompts for a new version, validates the checkout, runs `npm version` to update the manifests and make a release commit and tag, and publishes before asking whether to push the branch and tag. Don't use both paths for the same version.
