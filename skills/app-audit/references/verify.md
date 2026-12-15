# Verify the branch

For each slice, the agent MUST run relevant targeted checks before merge where available. Full checks MUST run on main after merge; optional checks MUST NOT delay delivery.

## Checks

- **CI's checks** the agent MUST verify the applicable main lint, type check
  and test results for each merged slice.
- **Already red** a check that also fails on the default branch SHOULD be
  named in the report, and is left as it is.

## Build

- **Production** the agent MUST verify the merged slice's build with the repo's own command or CI result.
- **Size or speed claims** a fix that claims a gain MUST give the before and
  after numbers, in its commit or in the report.
- **Stable output** what two builds of the same code are meant to share, such
  as a cache version or a hash, SHOULD be built twice and compared.

## Run it

After merge, the agent MUST exercise the built app the way users receive it: the static output
behind a local server, the API on its dev database, the CLI with real
arguments. It MUST run from the worktree with its own free port, database and
emulator, and the user's copy keeps running.

- **Flows** the agent MUST open every changed flow in its browser tool, or
  through the `agent-browser` skill.
- **Console and size** the agent MUST look for console errors, and SHOULD use a
  phone-sized window for a mobile layout.
- **The fixed cases** the agent MUST try what the fixes targeted: the slow
  network, the second tap, the keyboard, reduced motion.
- **Screenshot** a fix that changes what a person sees SHOULD have one in the
  report.
- **Stop** each server and helper started here MUST stop before the report.

## A part with its own toolchain

- **Own tool** the agent MUST verify the relevant build and test results with
  Gradle, Xcode, cargo or the repo's other toolchain.
- **No SDK here** the agent MUST compile and test the parts it can, such as
  `javac` against the stub jars in the Gradle cache, and say so in the report.
- **Needs a device** unavailable device or account checks MUST be reported as
  unverified, not as a passed check.

## CI

The agent MUST NOT watch PR checks: each poll spends the gh login's shared
quota. Step 8 merges the PR at once. After the merge, the agent MUST read
main's checks once, and again at most every 10 minutes:

```bash
GH_PAGER=cat gh run list --branch main --commit <merge-sha> --json name,status,conclusion
```

A red main check MUST get a follow-up PR.
