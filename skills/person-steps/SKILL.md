---
name: person-steps
description: 'Use when a step is left that only the person can take: a login, a CAPTCHA, a secret, a payment, an admin prompt, a denied call, or when a TODO.md line or an answer sends the person to a page: "what do I have to do", "give me the script", "что мне сделать", "дай скрипт". Writes one script per task that does the rest itself, is safe to rerun, opens each page at its exact link, and hands over one line to run.'
---

# Hand a step to the person

The steps left for the person MUST reach them as one script, started by one
line. The agent MUST run each part it can before the handover. Two commands or
a list of clicks MUST NOT go to the person.

## Write the script

- **One file** each task MUST get one script in the repo of the work, shipped
  through `ship-change`: `scripts/person-steps/<task>.ps1` on Windows,
  `scripts/person-steps/<task>.sh` on macOS and Linux. A single command MAY go
  as that one line, with no file.
- **Does the rest** the script MUST run each step a tool can do: `gh`,
  `gcloud`, `wrangler`, the secret manager's CLI, the package manager, `mise`.
  A console page with no API MUST open through `Start-Process <url>` or
  `open <url>`.
- **Pauses** the script MUST stop only for a login, a secret, a CAPTCHA or a
  payment, with `Read-Host` or `read`, and say in one line what to do. A
  secret MUST go from a hidden prompt into the secret manager or
  `gh secret set` without a print.
- **Rerun** each step MUST check its state first and skip once done. The
  script MUST stop on the first error, through
  `$ErrorActionPreference = 'Stop'` or `set -eu`. The end MUST print each step
  as done or left.
- **Admin** a step that needs admin rights MUST raise itself inside the
  script, through `Start-Process powershell -Verb RunAs -Wait` or `sudo`.

## Send the person to a page

Each script, `TODO.md` line and answer that names a page MUST follow these:

- **Exact link** the page MUST carry its full deep URL, with each account,
  developer, project, app and section id in it, such as
  `https://play.google.com/console/u/8/developers/<dev>/app/<app>/app-content/testing-credentials`.
  A console home MUST NOT go to the person.
- **Ids first** the agent MUST find each id by API or CLI, from the repo, or
  in the person's Chrome. It MUST open the link once and check that it lands
  on the right page, in the right account.
- **Where to press** each button, field and menu MUST get its label as the
  page shows it and its place, such as "Save at the bottom right".
- **What to type** each field MUST say what to type and where the value comes
  from, such as "paste the password the script copied".
- **What it looks like** each step MUST say what the person sees once it
  worked, such as "the row shows Saved".

## Hand it over

The answer and `TODO.md` MUST give one fenced line in the person's shell, with
no value to fill in. The agent MUST parse the script first, with the second
line of each shape:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "<repo>\scripts\person-steps\<task>.ps1"
[ScriptBlock]::Create((Get-Content -Raw '<file>')) | Out-Null
```

```sh
sh "<repo>/scripts/person-steps/<task>.sh"
sh -n '<file>'
```

- **After the run** the agent MUST check the final state itself and take the
  done steps out of the script and `TODO.md`.
- **Refused by auto mode** these steps SHOULD go straight to the script
  without a first try: `rm -rf` of a folder, a delete of a remote tag,
  `gh secret delete`, a scheduled task, a write to `~/.claude/settings.json`,
  a link from an email, `gh repo archive`.
