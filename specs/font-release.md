# Font release

## One-pager

- **Problem** an agent can mistake a logo for a font or a public listing for a working store.
- **Fix** guide the agent from original lettering to a tested archive and a buyer link.
- **Risk** marketplace terms can change what a buyer receives.
- **Next** follow FR1 and verify discovery after installation.

## Scope and baseline

At `05c7d8f` the catalog has no font release workflow. A designer can supply artwork or editable masters.
The skill covers both. It adds guidance to the installer and no application code or hosted service.
App UI, latency and platform parity checks do not apply.

## Steps and decisions

1. **Build** preserve provenance and editable masters. Generate only the formats and character sets the designer needs.
2. **Check** test glyph mapping and shaping across styles. Render multilingual specimens and separate private sources from downloads.
3. **Distribute** check intake rules, account ownership and license compatibility before each submission.
4. **Verify** check a buyer page without admin privileges. Record seller review and payout blockers separately.

## Acceptance and verification

- [x] **FR1** add `skills/font-release/`, the catalog and the README entry. No dependency.
      Test a listing behind a closed storefront and a marketplace requiring a different license.
      Run the repository lint and test tasks. Check installed discovery after the merge.

## Continuation

WBS-101 owns FR1 on `wbs-101-font-release`. Plan f185b3f preceded [implementation](https://github.com/workbench-soft/agent-skills/pull/225).
The workspace register has an active editor. Track the separate register update in the PR.

## Changes

### 2026-12-29 WBS-101

The owner requested a reusable workflow for creating fonts and opening seller accounts.
The workflow keeps credentials and commercial source files out of public repositories.

Lint and skill checks passed. The seller guide separates store visibility from listing status.
It requires separate packages for conflicting licenses. Main checks follow merge.
