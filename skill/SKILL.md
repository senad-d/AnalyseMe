---
name: sonarqube-to-tasks
description: Generate SonarQube/SonarCloud remediation task spec files from AnalyseMe issue details only. Use when asked to turn Sonar issues into markdown tasks, max 20 issues per file.
---

# SonarQube Task Spec

<purpose>
Create one markdown task per active Sonar issue. Use Sonar issue details for Why/How. Do not inspect source code. One output file holds up to 20 issues.
</purpose>

<workflow>
Start at page 1 and process one server page at a time:

1. Call `analyseme_list_issues` with `limit: 20`, `page: <n>`, and only user-provided `projectKey`, `organization`, `branch`, or `pullRequest`.
   - If the project key cannot be resolved or the result is for the wrong project, ask for `projectKey` and optional `organization`, then stop.
   - Use the issue keys in the list output. An empty filtered page does not mean the project has no active issues. If a warning says the issues array is missing or rows were skipped, or truncation hides issue keys, report the page as incomplete; do not guess the missing keys.
2. For each issue returned on that page, call `analyseme_get_issue` with the issue key and the same project, organization and scope inputs. Use only the returned guidance for Why and How.
3. Write one spec file for each page with issues. Use `specs/spec-sonarqube-issues.md` if pagination confirms there is only one server page; otherwise use `specs/spec-sonarqube-issues-<n>.md`, where `<n>` is the page number. Do not write an empty file.
4. Use the printed page number, page size and server total to decide whether to continue. If the total is available, request the next page while `page × page size < server total`. This is the total before local filtering. If the total is unavailable, continue when **Active issues shown** + **Excluded from this page** + **Malformed rows skipped** equals the page size (use zero if no skipped rows are reported). If no issues were found across all pages and that was unexpected, ask the user to confirm the project and organization.
5. In the final response, list the created files and the number of issues written. Note incomplete results rather than claiming that all issues were processed.
</workflow>

<format>
# <Project> tasks — batch <n>

This task spec was generated from active SonarQube issues.

- Sonar project: `<project key>`
- Organization: `<organization, if known>`
- Active issues in this batch: <number written>

### 1. <task name>

- [ ] Resolve Sonar issue `<issue key>`: <exact Sonar message>.

#### Why
<copy or tightly condense Sonar issue root cause / potential impact from `analyseme_get_issue`>

#### How
<copy or tightly condense Sonar issue how-to-fix guidance from `analyseme_get_issue`>

#### Where
- `<file path>:<line>`
- Rule: `<rule key>`
- Type/severity: `<type>; <severity/impact>`

#### Acceptance criteria
- The flagged Sonar issue is remediated at the listed location.
- Intended behavior is preserved.
- Tests passing.

</format>

<rules>
- One task per Sonar issue.
- Title describes the remediation, not just the Sonar message.
- Use exact issue keys, messages, locations, rules, type, and severity from AnalyseMe.
- Base `Why` and `How` on `analyseme_get_issue` Sonar-provided guidance.
- Keep copied Sonar guidance concise enough for a task file; do not paste full long rule documentation.
</rules>

<do_not_do>
- Do not read source files.
- Do not call `analyseme_get_project_summary`.
- Do not run tests.
- Do not run lint/typecheck/format commands.
- Do not run git commands.
- Do not run shell validation/counting commands.
- Do not edit unrelated files.
- Do not update changelog files.
- After processing the last page and writing any remaining spec file, do not call more tools.
</do_not_do>
