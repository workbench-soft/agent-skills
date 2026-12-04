# Generate accessibility tests with the shared codemod

## Outcome

An agent applies the released accessibility codemod to an existing frontend.
Each rendered suite gets its own asynchronous `is accessible` test.
The test awaits `toBeAccessible()` without options and preserves existing checks.

The skill belongs in the shared `agent-skills` repository so the same workflow
works across applications. The shared package continues to own the transform.

## Workflow

1. Read the target repository's rules, runner setup and existing test roots.
2. Install or verify the released development dependency and matcher setup.
3. Preview each DOM or browser directory and inspect proposed tests and reviews.
4. Apply supported transformations, then complete real fixtures for reviewed UI.
5. Run directory discovery, generated tests, browser audits and normal checks.
6. Run the transform again and verify that the second application changes no file.
7. Deliver through the target repository's reviewed PR and release rules.

## Generated tests

The codemod reuses proven setup from an existing suite. The agent reviews copied
navigation and interactions before running them because those steps can reach
external services. Existing behavioral assertions and logic tests remain intact.

The skill teaches the actual `wbs-a11y preview`, `apply` and `check` commands.
It explains that a review makes the CLI fail and prevents writing that file.
Other supported files can still be changed by the same apply command.
The agent reads the diff and reports unresolved cases without weakening the gate.

An SSR fixture uses the shared isolated document harness and actual rendered
markup. A browser fixture uses the production build, styles and real UI states.
DOM structure audits do not prove browser contrast or native accessibility.
Native interfaces retain the appropriate platform audit.

## Boundaries

Use complete authored frontend test directories, including nested and file-level
suites. Keep non-UI processing, non-UI server logic and generated deployment output outside the
rendered-suite requirement. Classifier uncertainty remains a failing review.

Preserve contrast checks, meaningful visible output and resource ownership.
Do not hide content, disable rules, swallow failures, invent a passing interface
or substitute a file allowlist for directory discovery. Tests intercept only
declared service operations and cannot send real messages or alter live data.

## Files and verification

`skills/add-a11y-tests/SKILL.md` contains the ordered workflow.
References cover matcher integration and cases the codemod cannot infer.
The skill calls the released CLI directly and adds no second codemod.

Validate frontmatter, links, prose limits, required keywords and installer
discovery. Exercise preview, apply, check and a second apply with representative
DOM, browser, pure-logic and unsupported fixtures. Run normal repository checks
and obtain independent review before merging. Keep hosted browser or platform
checks open if the local environment cannot run them.

## Delivery

Add the skill to the README and feature documentation with a changelog entry.
Verify PR checks and main after merge, then verify the installer exposes the
complete skill and references. Report only the delivery steps actually observed.
