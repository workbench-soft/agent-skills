# Compare authored test files

The agent MUST prove that discovery covers the files selected by the actual runner before accepting generated-test coverage.

## Collect independent lists

1. The agent MUST read each selected runner's config and setup selection. The agent MUST keep each environment's file list distinct.
2. The agent MUST collect test-file paths with that runner's supported listing command or collected test report. The expected list MUST NOT come from the codemod's filters.
3. The agent MUST identify authored frontend roots from the application source. A nested folder's name MUST NOT decide whether its tests belong to frontend code.
4. The agent MUST collect the pinned codemod's discovered paths for those complete roots and modes. The agent MUST read the installed CLI or discovery API documentation first.
5. The agent MUST normalize paths relative to the repository while retaining file case and runner identity. The agent MUST preserve both original lists as evidence.

## Check the differences

- **Missing paths** the agent MUST list every runner-selected authored test absent from codemod discovery. Any missing path MUST block acceptance even when `check` exits 0.
- **Extra paths** the agent MUST investigate discovered authored tests absent from the selected runner. The agent MUST resolve their runner or mode before claiming rendered coverage.
- **Nested source** the agent MUST check frontend helpers below backend-like folder names, such as `src/lib/api/events.test.ts`. Real SSR tests below a server folder MUST also remain visible.
- **Counts** the agent MUST compare path sets. Equal totals MUST NOT hide different files.
- **New files** the agent MUST keep the comparison in required CI. The comparison MUST use current runner discovery rather than a historical file allowlist.

## Handle installed tool limits

- **Supported release** the agent MAY declare a complete authored root when the pinned reviewed package documents `--authored-root`. The agent MUST inspect every eligible test below that root and repeat the path comparison.
- **Older release** the agent MUST record omitted paths and keep coverage failing until a reviewed supported release is available. The agent MUST NOT copy an unpublished tool to obtain a passing result.
- **Scope** the agent MUST preserve generated-path and symlink checks. The agent MUST keep separate backend packages outside the authored frontend scope.
- **Assertions** the agent MUST preserve existing tests and runner registration. The agent MUST NOT rename folders or remove suites to make the lists agree.
