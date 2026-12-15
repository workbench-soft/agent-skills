# Contributing

Issues and pull requests are welcome: a new skill, a fix to a rule, an agent
the installer misses.

- **One change per PR** with a line under `## Unreleased` in `CHANGELOG.md`.
- **Spec first** a new skill or a change to one starts as a file in `specs/`.
- **Skill shape** read `AGENTS.md`. It holds the structure, the size caps and
  the writing rules each skill follows.
- **Checks** run them before you push:

```sh
mise run lint
mise run test
```

Run `mise run e2e` separately to exercise the real installer in temporary
homes and Git clones. The full test task includes this suite.

Main CI runs the same checks. Optional PR checks follow the repository setting.
