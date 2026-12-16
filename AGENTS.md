# AGENTS.md

## Purpose

AnalyseMe is a terminal extension for developers who inspect existing SonarQube or SonarCloud findings, source context, and quality gates. It reads existing results without changing them and submits a new analysis only on explicit request.

## Commands

Run these from the repository root. See the [project model](.mission/project.yaml) for the stack and checks.

| Action | Command |
| --- | --- |
| Install dependencies | `npm ci --ignore-scripts` |
| Run the full test suite | `npm test` |
| Run one test file | `node --test test/structured-result.test.mjs` |
| Lint | `npm run lint` |
| Start locally and print extension help | `PI_SKIP_VERSION_CHECK=1 PI_TELEMETRY=0 npm run dev -- --no-session -p '/analyseme help'` |

## Layout

- `.changeset/` — release notes for individual changes.
- `.githooks/` — optional local pre-commit hook.
- `.github/` — repository automation and contribution templates.
- `.mission/` — project model.
- `dev-shims/` — development-only compatibility code.
- `docs/` — current behavior, structure, and validation guides.
- `img/` — README images and demo.
- `scripts/` — validation, smoke testing, and publishing scripts.
- `skill/` — reusable guidance for using AnalyseMe.
- `specs/` — implementation standards, backlog, and historical plans.
- `src/` — extension registration, analysis integration, and terminal UI.
- `test/` — automated tests and fixtures.

## Rules

- Avoid nesting functions.
- See the [local `.env` policy](SECURITY.md#local-files) for credentials and [`.env.example`](.env.example) for tracked settings.
- Never hand-edit `package-lock.json`, `node_modules/`, `coverage/`, or generated package archives.
- Read the [implementation and release discipline](specs/spec-guidelines.md#implementation-and-release-discipline) before starting or closing a task.

### Task golden standard example:
```
### 1. <task_name>

- [ ] <task_description>

#### Why
<why>

#### How
<how>

#### Where
<where>

#### Acceptance criteria
- <criteria_list>
```

## Documents

- [README](README.md) — start here for installation and use.
- [Contributing](CONTRIBUTING.md) — read before making or releasing changes.
- [Project model](.mission/project.yaml) — check command, ownership, or stack details.
- [Project brief](docs/PROJECT_DEFINITION_BRIEF.md) — check project scope and intended users.
- [Application specification](docs/APPLICATION_SPEC.md) — check intended behavior and result contracts.
- [Structure guide](docs/STRUCTURE.md) — trace registration and runtime data flow.
- [Glossary](CONTEXT.md) — look up project terminology.
- [Implementation guidelines](specs/spec-guidelines.md) — check conventions before changing code.
- [Implementation backlog](specs/spec-tasks.md) — look up follow-up tasks and their acceptance criteria.
- [Terminal UI design standard](specs/spec-configuration-tui-design-standard.md) — consult before changing the configuration panel.
- [Validation guide](docs/VALIDATION.md) — run the full checks or smoke tests.
- [Check registry](docs/testing.md) — find focused checks and the paths they cover.
- [Security policy](SECURITY.md) — check credential handling and reporting.
- [Code of conduct](CODE_OF_CONDUCT.md) — read before participating in project discussions.