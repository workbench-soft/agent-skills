---
name: add-a11y-tests
description: 'Use to generate accessibility tests with the shared codemod: "add a11y tests", "apply the accessibility codemod", "добавь тесты доступности", "примени кодмод". Compares runner and codemod inventories, previews and applies wbs-a11y, completes real fixtures, checks repeatability and keeps directory coverage in CI.'
---

# Generate accessibility tests

## 1. Find the rendered suites

1. The agent MUST read the target repo's rules, accessibility spec, package scripts and runner configuration.
2. The agent MUST inspect existing DOM, SSR and browser tests, including setup files, nested suites and tests outside a describe.
3. The agent MUST record the starting diff and baseline checks, preserving existing edits and behavioral assertions.
4. The agent MUST choose complete authored frontend test directories. Proven logic tests MAY share those roots; backend packages and generated output MUST stay outside them.
5. The agent MUST keep native UI in the platform audit plan. A mocked native platform or a DOM check MUST NOT count as native acceptance.

## 2. Prepare the matcher

- **Dependency** the agent MUST use the repo's verified released `@workbench-soft/accessibility-checks` development dependency, with its immutable archive, checksum, source manifest and frozen lockfile.
- **Setup** the agent MUST read [matcher integration](references/integration.md) for the actual runner before generating tests.
- **Ownership** fixtures MUST own their documents, browser contexts, service responses and cleanup. They MUST use the real renderer and production styles.
- **Service calls** the agent MUST inspect copied setup and interactions before running them. Tests MUST intercept declared external operations and reject unexpected traffic.
- **CLI** the agent MUST read the installed package's README and command usage. It MUST use the installed CLI, without downloading an unpinned tool or assuming unreleased flags exist.

## 3. Compare the source inventory

- **Runner** the agent MUST read [inventory checks](references/inventory.md) and collect the real runner's authored test-file paths for each selected environment.
- **Discovery** the agent MUST compare those paths with the installed codemod's complete directory output. Matching counts or exit 0 MUST NOT substitute for matching files.
- **Omissions** the agent MUST keep missing authored suites failing acceptance, including suites under nested `api` or `server` folders.
- **Version** the agent MAY use a whole `--authored-root` declaration only when the pinned reviewed release documents support. Unsupported releases MUST retain the inventory failure.

## 4. Preview, then apply

The agent MUST select `dom` for DOM/SSR suites and `browser` for tests of a real browser page. The examples use `src` and `a11y`; the agent MUST replace those roots with the directories found above and use the repo's package runner.

The agent MUST preview each mode before applying it:

```sh
mise exec -- pnpm exec wbs-a11y preview dom src
mise exec -- pnpm exec wbs-a11y preview browser a11y
```

The agent MUST inspect proposed source and every review reason. The transform copies an existing test's setup before its first behavioral assertion or reuses inherited setup; the agent MUST check that the copied work creates a useful visible state and safe service calls.

The agent MUST apply supported changes after reviewing the preview:

```sh
mise exec -- pnpm exec wbs-a11y apply dom src
mise exec -- pnpm exec wbs-a11y apply browser a11y
git diff --check
git diff
```

The agent MUST give discovery commands a bounded execution time appropriate to the repository and record the duration. A timeout MUST be reported separately from a completed result, retain the full roots and trigger investigation of the tool; the agent MUST NOT repeatedly rerun a stalled command or claim its coverage passed.

The agent MUST interpret completed CLI results by command:

| Command   | Writes                                 | Meaning of exit 1                                                           |
| --------- | -------------------------------------- | --------------------------------------------------------------------------- |
| `preview` | No files                               | At least one case requires review; proposed source may still be printed.    |
| `apply`   | Supported files without review reasons | Reviewed files stay unchanged; other supported files may have been written. |
| `check`   | No files                               | A dedicated check is missing or a case still requires review.               |

The agent MUST treat usage or execution errors as failures. An apply command returning exit 1 MUST NOT be described as changing no files.

## 5. Complete cases requiring review

- **Real setup** the agent MUST read [review cases](references/review-cases.md) when the CLI cannot infer the fixture or classify a suite.
- **Dedicated test** each rendered suite MUST contain its own async `is accessible` test with an awaited, no-argument `toBeAccessible()` assertion.
- **Useful output** the test MUST render the actual component or page. Empty output, hidden content and invented passing markup MUST NOT satisfy the audit.
- **Coverage** the agent MUST preserve original assertions and the complete directory gate. It MUST NOT add a historical file allowlist or silence unresolved classifications.
- **Failures** the agent MUST repair product defects in production code. A suspected scanner defect MUST get a separate shared-package proof before consumer adoption.

## 6. Verify and deliver

The agent MUST repeat the inventory comparison after edits and run directory coverage for every selected mode:

```sh
mise exec -- pnpm exec wbs-a11y check dom src
mise exec -- pnpm exec wbs-a11y check browser a11y
```

1. The agent MUST run the generated tests and the repo's normal lint, type, test and build checks.
2. The agent MUST run real browser audits of supported themes, widths and interaction states with contrast and unresolved contrast failures retained.
3. The agent MUST apply the same codemod again and compare the resulting file bytes with the first result. The second application MUST add no tests or edits.
4. The agent MUST wire the inventory comparison and complete directory checks into required CI alongside applicable rendered audits.
5. The agent MUST follow the repo's reviewed delivery workflow and report changed suites, remaining review cases and observed validation. Local edits, green PR checks and verified delivery MUST remain distinct.
