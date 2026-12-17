# Token budget

## 2026-11-04 Short skill descriptions

- **Problem** a replay of 300 Claude Code sessions showed the skill list at about 9k tokens per session, the second cost after the deferred tool names. Browser screenshots made the largest share of MCP output.
- **Change** each skill description fits 480 characters, down from 1024. It keeps when the skill fires, the trigger phrases in English and Russian and what it produces. Long lists of steps and examples go. `scripts/check-skills.py` enforces the cap.
- **Result** all descriptions of `agent-skills` and `agent-skills-private` take 17.7k characters, down from 32.2k, about 3.6k tokens less per session.
- **Rule** `workflow.instructions.md` reads pages as text and takes a screenshot only for a visual check, at half scale.
- **Related** the MCP gateway in `agent-skills-private` `specs/mcp-gateway.md` hides the tool names of five local servers.

## 2026-12-08 Description budget acceptance

The unit suite must exercise the real frontmatter checker with descriptions of
479, 480 and 481 characters, both quoted and unquoted. The first two lengths
pass, and the last fails with the description budget diagnostic. Quote delimiters
do not count toward the budget. No installer or skill behavior changes.

## 2026-12-17 Shorter rules in every session

- **Problem** the shared rule files grew to 66 KB in every session. They
  repeated the merge and split rules, and rules for one job loaded for all of
  them. `feature-queue` asked to finish checks before a merge, against
  `ship-change`.
- **Guidance** Anthropic's notes for Opus 5.5 and OpenAI's for GPT-6.2 both ask
  for lean instruction files that hold only what the agent can't infer.
- **Change** [x] TB01: `workflow.instructions.md` and `code.instructions.md`
  state each rule once. Detail for one job moved to `person-steps` and
  `git-worktrees`. `tests/rules-budget.test.ts` caps each file.
- **Kept** merge first, GitHub protections, the advance yes and its limits,
  the markers and the key words.
- **Unverified** no run on GPT-6.2 Sol, since its workspace had no credits.
