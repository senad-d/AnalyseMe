<p align="center">
  <img alt="AnalyseMe logo" src="img/icon.png" width="128">
</p>

<p align="center">
  <a href="https://pi.dev"><img alt="pi package" src="https://img.shields.io/badge/pi-package-6f42c1?style=flat-square" /></a>
  <a href="https://www.npmjs.com/package/@senad-d/analyseme"><img alt="npm" src="https://img.shields.io/npm/v/%40senad-d%2Fanalyseme?style=flat-square" /></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" /></a>
</p>

# AnalyseMe

AnalyseMe is a [Pi](https://pi.dev) extension that lets you and your coding agent check an analyzed project's health and inspect findings in context.

<table align="center">
  <tr>
    <th>AnalyseMe demo</th>
  </tr>
  <tr>
    <td align="center">
      <img src="img/demo.gif" alt="Inspecting analysis findings with AnalyseMe in Pi" title="AnalyseMe demo" width="760">
    </td>
  </tr>
</table>

> **Security:** Pi packages run with your full system permissions. Use a trusted analysis service and keep your token out of chat and version control. See [Security](SECURITY.md).

## Table of Contents

- [Quick Start](#quick-start)
- [Inspect a project](#inspect-a-project)
- [If no results appear](#if-no-results-appear)
- [Application documentation](#application-documentation)
- [Installation](#installation)
- [Development and Validation](#development-and-validation)
- [Update and Uninstall](#update-and-uninstall)
- [Publishing](#publishing)
- [License](#license)

---

## Quick Start

1. With Pi installed, install AnalyseMe:

   ```bash
   pi install npm:@senad-d/analyseme
   ```

2. From the repository you want to inspect, start Pi:

   ```bash
   pi
   ```

3. Enter `/analyseme help` in Pi to look up the exact setting names. Help works without credentials or network access. Enter `/analyseme` to see what is already configured locally.
4. Set your SonarQube or SonarCloud HTTPS address, a token with read access, and a default project key if the repository doesn't supply one. Set the organization if your project requires it. Use a local `.env` in the repository, or export the settings and restart Pi from that shell. Nonblank environment settings take precedence over `.env`.
5. Open `/analyseme` again. **Ready** means the local configuration has the required settings and a default project key. It does not mean the service is reachable, the project exists remotely, or the token has access. The status view is read-only. Press `q` to close it.

---

## Inspect a project

Ask Pi for the project summary, then use a key from the list to open a specific finding. For example:

```text
Use AnalyseMe to summarize this project's quality gate and metrics, list the first 10 active issues, then open the first issue by its returned key. Show me the file, line, and any rule guidance available. Do not run a scan.
```

To inspect a security hotspot instead, ask Pi to list hotspots that need review, then open one by its hotspot key and show any available source context and security guidance. Hotspots are reviewed separately from active issues.

The read tools retrieve existing results; they don't analyze your current working tree. To inspect a specific branch or pull request, tell Pi which one to use for the summary, list, and detail. Use a branch **or** a pull request, not both.

You don't need a scanner to read results. Only ask Pi to run `analyseme_run_scan` when you intend to submit a new analysis. See [Submit a new analysis](docs/APPLICATION_SPEC.md#submit-a-new-analysis) for permissions, scanner setup, and when to expect fresh results.

---

## If no results appear

| What you see | What to try |
| --- | --- |
| **Needs setup** in `/analyseme` | Fix the missing or invalid settings shown in the status view. Use `/analyseme help` to check their names. |
| **Needs project** in `/analyseme` | Set a default project key, or give Pi the project key to use for the request. The key may differ from the repository name. |
| The service denies access | Check that your token can read the requested project. |
| The list returns no findings | Check the selected scope, warnings, and pagination. A page can be empty after filtering out issues that no longer need action or hotspots that no longer need review. |
| Results still show the previous analysis after a scan | Wait for the service to finish processing the submitted analysis, then ask Pi to read the summary again. |

---

## Application documentation

- [What AnalyseMe does](docs/PROJECT_DEFINITION_BRIEF.md) — what you can learn about a project and its findings.
- [Application specification](docs/APPLICATION_SPEC.md) — command behavior, tool inputs and outputs, and how to interpret results.
- [How AnalyseMe works](docs/STRUCTURE.md) — where data comes from and what happens on a read or a scan.
- [Structured results for programmatic callers](docs/APPLICATION_SPEC.md#structured-results-for-programmatic-callers) — how to read tool data and distinguish a failed scan from a tool error.

---

## Installation

| Scope | Command | Notes |
| --- | --- | --- |
| Global | `pi install npm:@senad-d/analyseme` | Loads in every trusted Pi project. |
| Project-local | `pi install npm:@senad-d/analyseme -l` | Writes to `.pi/settings.json` in the current project. |
| One run | `pi -e npm:@senad-d/analyseme` | Try without changing settings. |
| Git | `pi install git:github.com/senad-d/analyseme@<tag>` | Pin a tag or commit. |
| Local checkout | `npm run dev` | Use the checkout’s Pi dependency and load AnalyseMe without discovering other extensions. |

Source checkout:

```bash
git clone https://github.com/senad-d/analyseme.git
cd analyseme
npm ci --ignore-scripts
npm run validate
npm run dev
```

---

## Development and Validation

Use Node.js 22.19.0 or later. Run `npm run validate` for the same offline checks as CI. Run `npm run smoke:pi` separately to check that Pi loads the extension and renders help and status with placeholder settings. See [Validation and smoke testing](docs/VALIDATION.md) for prerequisites, the checks included in CI, and the optional live read test.

For repository conventions, see [Contributing](https://github.com/senad-d/analyseme/blob/main/CONTRIBUTING.md).

---

## Update and Uninstall

```bash
pi update --extensions                    # update eligible packages, not Pi itself
pi update npm:@senad-d/analyseme          # update AnalyseMe only
pi remove npm:@senad-d/analyseme          # remove global install
pi remove npm:@senad-d/analyseme -l       # remove project-local install
```

---

## Publishing

AnalyseMe publishes to npm as `@senad-d/analyseme`. For the workflow with npm provenance and the separate local release script, see the [maintainer publishing instructions](https://github.com/senad-d/analyseme/blob/main/CONTRIBUTING.md#publishing).

---

## License

MIT
