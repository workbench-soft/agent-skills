# A title on each tab the person acts in

## What it does for the person

The person keeps about 100 tabs in 5 Chrome profiles. A tab where an agent
waits for them carries a title such as
`>>> Claude Code: sign in as account-02 <<<`, so Chrome tab search,
Ctrl+Shift+A, finds it at once and the title says who asked and what to do.

## How it works

- **Skill** `guide-on-site` sets `document.title` through `javascript_tool`
  once the page loads and keeps it with a 500 ms timer, since single-page
  apps such as chatgpt.com reset the title.
- **Format** `>>> <AGENT>: <ACTION> <<<`, within 60 characters, with no
  secret, email or token the person hasn't already given the agent.
- **Message** the agent quotes the exact title, points to Ctrl+Shift+A and
  names the Chrome profile when it knows it. When the script fails, the
  message gives the full URL and the text to search for.

## Changes

### 2026-12-11 first version

- **Why** an agent renamed a ChatGPT tab to `>>> SIGN IN HERE <<<`, and the
  owner found it at once among 100 tabs in 5 profiles. The owner asked for
  the agent's name and the step in the title.
- **Changes** `guide-on-site`, `README.md`, `docs/features.md`,
  `CHANGELOG.md`.
