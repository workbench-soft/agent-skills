# Instructions and skills across agents

The shared checkout holds the rule files and `skills/`. Repository-specific
rules stay in each repository. Skills load when their descriptions match a task.

## Loading map

The installer prepares local files. Account and cloud sessions need their own
supported setup and access to the repositories they work on.

| Agent                                     | Shared instructions                                         | Skills                                                         | Repository instructions                            |
| ----------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------- |
| Codex local                               | `%USERPROFILE%\.codex\AGENTS.md`                            | `%USERPROFILE%\.agents\skills`                                 | Applicable `AGENTS.md` hierarchy                   |
| Claude Code local, including Desktop Code | `%USERPROFILE%\.claude\CLAUDE.md`                           | `%USERPROFILE%\.claude\skills`                                 | `CLAUDE.md` imports canonical `AGENTS.md`          |
| OpenCode                                  | Config directory `opencode/AGENTS.md`                       | `%USERPROFILE%\.agents\skills`                                 | Applicable `AGENTS.md` hierarchy                   |
| ChatGPT                                   | Enabled skill or project instructions with source locations | Account-enabled skills; authorized repository reads for others | Explicit source reads from the selected repository |
| Claude Desktop chat and Cowork            | Account or project/folder instructions                      | Account-enabled skills                                         | Explicit source reads where the session has access |

On POSIX systems, the user home replaces `%USERPROFILE%`. OpenCode's config
directory is `XDG_CONFIG_HOME`, or the user home's `.config` directory by default.
Codex's global instructions use `CODEX_HOME` when set, otherwise `.codex` in the user home.
The installer preserves user text around its managed instructions block.
Use `--context-only` or PowerShell `-ContextOnly` for only skills and rules.
This mode requires an existing clone and leaves hooks, permissions and MCP alone.

## Start a repository task

1. Identify the task's workspace, repository and folders before editing.
2. Read configured workspace conventions and applicable repository instructions.
   Read nested rules before entering their scope. Keep parent-repo-only rules local.
3. Use the client's skill list. Without one, read metadata in configured skill
   folders or the remote [catalog](../skills/index.json).
4. Read the matching skill bodies and required references. Reuse unchanged
   context instead of rereading or concatenating every skill.
5. Before drafting code, budget at most 100 physical lines for each handwritten
   module. Before each write or handoff, count the entire proposed file.
   Split by responsibility first if the result would exceed the cap.
6. Give delegated agents their scope, instruction paths, required skills and
   the 100-line limit.

The catalog contains names, descriptions and source paths. CI checks it against
the skill sources. `mise run skill-catalog` regenerates it after metadata edits.
Read a remote catalog and its selected sources at the same repository revision.

For any repository change, the session MUST load [split-work](../skills/split-work/SKILL.md)
before editing. Delegated agents MUST receive the same rule. A cloud client
without a local install MUST load the skill through its configured source.

## Configure cloud sessions

An enabled context skill or a project's instructions can point to the shared
rules and the target repository. The session also needs an authorized connector,
repository checkout or uploaded source files. Keep private sources private.

Use a short entry instruction such as:

> Before repository work, read the configured workspace conventions and applicable
> `AGENTS.md` files. Discover skills by their descriptions, then load only matching
> bodies and required references. Pass applicable context to delegated agents.
> Report any source you cannot access rather than claiming it was loaded.

Install skills through each account's supported controls. A local CLI link does
not install a ChatGPT or Claude account skill. Open sessions can retain older
context; verify the sources in the session doing the work.

## Verify discovery

- **Claude Code** inspect `/memory`, `/skills` and `/context` in the repository.
- **Codex and OpenCode** ask for the active repository, applicable instruction
  sources and relevant skill names. Check the source paths the session actually reads.
- **ChatGPT and Claude chat** verify the enabled context skill or project guidance.
  Have the session read the target repository's rules through its authorized access.
- **Nested work** repeat from a package folder. Check the nested rules and keep
  workspace maintenance rules out of unrelated child repos.
- **Failures** distinguish inaccessible sources, missing installation and stale
  context. Finding a file does not prove a session has loaded it.

## Product references

- [Codex instructions](https://developers.openai.com/codex/guides/agents-md)
  and [skills](https://developers.openai.com/codex/skills).
- [Claude Code memory](https://code.claude.com/docs/en/memory)
  and [skills](https://code.claude.com/docs/en/skills).
- [OpenCode instructions](https://opencode.ai/docs/instructions/)
  and [skills](https://opencode.ai/docs/skills/).
- [Skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude)
  and [Cowork](https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork).
