# Verify the authored suite inventory

## Problem

A passing accessibility discovery command can omit files selected by the real runner.
Released discovery excludes nested folders such as `api` even inside frontend source.
The generated-test workflow needs an independent list of the expected authored suites.

## Required workflow

1. Read each runner's configuration and record its collected test-file paths.
2. Identify the complete authored frontend roots from the application source.
3. Compare the runner's selected authored files with the codemod's discovered files.
4. Investigate missing or extra files before treating coverage as complete.
5. Keep unresolved inventory differences failing in local checks and required CI.

The comparison uses repository-relative paths for each runner and environment.
Matching counts cannot establish matching files. Directory names do not prove that
a source file belongs to a backend. Real SSR output can come from a server folder.

## Released tool support

Read the pinned package's documented API before using a discovery option.
Use a whole authored-root declaration only after a verified release supports it.
The declaration adds every eligible test below that root and retains normal source checks.

For older releases, record the omitted paths and keep acceptance blocked.
Do not rename files, copy an unreleased tool or replace directory checks with an allowlist.
Do not remove suites from the runner to make the two lists agree.

## Verification

Exercise the instructions against an actual runner inventory containing nested API helpers.
Confirm that a passing subset is rejected and that complete discovery includes both helpers.
Run skill metadata, keyword, prose, Markdown and installer checks.
Keep the active skill unchanged until the reviewed repository update is delivered.
