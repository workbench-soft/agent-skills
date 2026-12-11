---
name: guide-on-site
description: 'Use for any task on a site, console or form, such as Google Play Console, AdMob, Cloudflare or a sign-up form, and when the person must log in or pay there: "do it in Play Console", "I am logged in, go on", "сделай на сайте", "я залогинился, дальше". Opens each page in the person''s Chrome unasked, presses each consent, permission and Save button, fills known fields, stops only for a login, CAPTCHA, secret or payment, checks the result, closes its tabs.'
---

# Do the task on a site

A task on a site MUST be done by the agent, to the end, without asking first.
The person MUST step in only for the part their own rules leave them. A
console with an MCP server or a CLI MUST go through that first.

## Steps

1. **Open** the agent MUST open each page in the person's Chrome through
   Claude in Chrome (`mcp__claude-in-chrome__*`) and click through to the
   exact screen. The built-in browser MUST NOT be used.
2. **Fill** the agent MUST fill each field it knows from the repo or the
   task: a name, a URL, a DNS record, a redirect URI, a description.
3. **Press** the agent MUST press each button the task needs itself: Save,
   Submit, Publish, Send for review, Continue, Next.
4. **Consent** the agent MUST press each consent, accept, agree, allow and
   permission prompt on the way, since the person said yes to them in
   advance: terms, cookie banners, OAuth screens, API and account access.
5. **Hand over** only a login, a CAPTCHA, a secret, a payment or an admin
   prompt MUST stop the agent. It MUST name that one step in one line, wait
   for the person, then go on by itself.
6. **Name the tab** a tab the person acts in MUST first get its title, as
   "Title the tab for the person" says. Each message that sends the person
   to a tab MUST give its title and full address, read from
   `tabs_context_mcp` once the page loads.
7. **Final state** the agent MUST reload the page and check the result: the
   saved value, the status, the new row. "Check that it saved" MUST NOT go to
   the person.
8. **Close the tab** once the last screen checks out, the agent MUST close
   each tab it opened for the task with `tabs_close_mcp`. The person's own
   tabs MUST stay open.

## Title the tab for the person

The person keeps about 100 tabs in 5 Chrome profiles and finds one with tab
search, Ctrl+Shift+A. Once the page loads, the agent MUST set the title
through `javascript_tool` and keep it with a 500 ms timer, since single-page
apps such as chatgpt.com reset it:

```js
const t = ">>> Claude Code: sign in here <<<";
document.title = t;
setInterval(() => {
  if (document.title !== t) document.title = t;
}, 500);
```

- **When** each tab the agent opens or reuses for a step the person takes
  MUST get the title: a sign in, a CAPTCHA, an approval, a payment, a
  secret to paste, a choice.
- **Format** the title MUST read `>>> <AGENT>: <ACTION> <<<` within 60
  characters: `Claude Code`, `Codex` or the short session title, then the
  step as a command, such as `>>> Claude Code: sign in as account-02 <<<`.
  It MUST NOT hold a secret, an email or a token the person hasn't already
  given the agent.
- **No script** a background tab Chrome froze MAY need the script once more
  after it wakes. When the script fails, the message MUST give the tab's
  full URL and the text to type in Ctrl+Shift+A.
- **Message** the message MUST quote the exact title, say to find it with
  Ctrl+Shift+A, and name the Chrome profile when the agent knows it.
- **After** once the person's step is done, the agent MAY reload the tab to
  restore its title, or close it as "Close the tab" says.

## Rules

- **No question first** "Shall I open the console?" and "Press Save when
  ready" MUST NOT be asked. The agent MUST do the step and report it.
- **Person's data** a password, a card number or a personal detail MUST stay
  for the person to type. Business data the person's own rules list MAY go
  in through the agent.
- **Hangs** Claude in Chrome hangs on the Google consoles when the PC is
  busy, so the AdMob, AdSense and Google Play MCP servers SHOULD come first.
  A hung page MUST get a reload and a second try before the task goes to
  `TODO.md`.
- **No browser** when the agent can't reach the page, or a step waits past
  the session, the steps MUST go in one script per task,
  `scripts/person-steps/<task>.ps1`. Numbered clicks and several commands
  MUST NOT go to the person.
- **Script** the script MUST run each step a CLI or an API can do, and skip
  each step already done, so a rerun is safe. It MUST open a page with
  `Start-Process <url>` only where no API exists, and wait with `Read-Host`
  only for a login, a CAPTCHA, a secret or a payment.
- **Exact link** each page in a script, a `TODO.md` line or an answer MUST
  carry its full deep URL with each account, developer, app and section id,
  such as
  `https://play.google.com/console/u/8/developers/<dev>/app/<app>/app-content/testing-credentials`.
  The agent MUST find the ids by API, from the repo or in Chrome, and open
  the link once to check that it lands on the right page. A console home
  MUST NOT go to the person.
- **Where to press** each step MUST name the button or field by its label
  on the page and its place, such as "the pencil icon at the right end of
  the Demo NAS row" or "Save at the bottom right", read off the page in
  Chrome first. It MUST say what to type or paste and what the person sees
  once it worked.
- **One line** the answer and `TODO.md` MUST give one Windows PowerShell 5.1
  line that runs the script, with no value to fill in. The agent MUST parse
  the file first and check the final state once the person has run it.
