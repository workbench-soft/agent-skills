# Complete a reviewed suite

The agent MUST inspect the original test and its reachable setup before changing a reviewed file. It MUST retain the CLI's failure until the case is resolved.

| Case                                               | Required action                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Custom renderer or imported fixture                | Read its implementation and render the same real UI in a separate async test.               |
| SSR markup comparison                              | Use the shared SSR harness with the original renderer, then retain the comparison test.     |
| File-level tests                                   | Add one independent audit to that file-level suite.                                         |
| Nested suite                                       | Give the rendered child its own audit and preserve inherited hooks.                         |
| Parameterized UI or conditional registration       | Add an unconditional rendered suite or audit that cannot run zero times.                    |
| Fake timers, teardown or branching setup           | Build an owned fixture with observable readiness and cleanup; preserve the behavioral test. |
| Existing skipped, conditional or non-awaited audit | Repair the independent audit so its matcher must execute and be awaited.                    |
| Pure processing, metadata or backend logic         | Keep the original logic test; investigate the classifier instead of inventing UI.           |
| Unknown imported behavior or native mocks          | Inspect actual imports and runner setup; keep uncertainty failing until proven.             |

The agent MUST check the installed CLI before using any setup-file option. If that release cannot read required runner setup, the agent MUST investigate the shared tool or write a valid independent rendered audit when the suite actually renders UI.

## Review the generated diff

- **Setup** the new test MUST create its own real state or use the suite's owned hook. It MUST NOT depend on an earlier behavioral test.
- **Assertions** the original test and assertions MUST remain. A copied setup action MUST NOT send a live message, purchase, upload or modify a remote repository.
- **Lifetime** timers, globals, temporary documents, contexts and service replies MUST be restored or closed even when scanning fails.
- **Visible content** labels and meaningful content MUST remain visible. The agent MUST NOT add test-only styles, disable rules, catch audit failures or retry until a scan passes.
- **Discovery** every authored frontend root MUST stay in the directory gate, including new files. A review list MUST NOT become an exclusion list.

## Prove repeatability

The agent MUST run `check` after resolving reviews and compare file bytes before and after a second `apply`. A green directory check MUST accompany passing runtime tests; either result alone is insufficient.

The agent SHOULD include a negative control when changing the shared generator or checker. Missing, skipped, conditional and non-awaited audits MUST remain failures, and safe logic-only suites MUST remain unchanged.

The agent MUST report any remaining unavailable browser or native run as pending. It MUST continue other authorized implementation work and resume the required validation when the environment permits it.
