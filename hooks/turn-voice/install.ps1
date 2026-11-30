# Builds turn-voice.exe and adds its Claude Code hooks to ~/.claude/settings.json.
# install.ps1 at the repo root runs it. -Uninstall takes the hooks and the exe out.
param(
  [string]$Lang = "",
  # The phrase splits into Russian and English runs, each fetched apart. One multilingual
  # voice may read both, or two voices may share them.
  [string]$RuVoice = "de-DE-SeraphinaMultilingualNeural",
  [string]$EnVoice = "de-DE-SeraphinaMultilingualNeural",
  # Hz above or below each voice's own pitch, such as -10.
  [ValidateRange(-100, 100)][int]$RuPitch = 0,
  [ValidateRange(-100, 100)][int]$EnPitch = 0,
  # Percent faster than each voice's own speed, or slower below 0.
  [ValidateRange(-50, 100)][int]$Rate = 30,
  [switch]$Uninstall
)
$ErrorActionPreference = "Stop"

# install.sh reads $env:HOME, and CI points it at a temporary folder. $HOME stays the real profile.
$userHome = if ($env:HOME) { $env:HOME } else { $HOME }
$claude = Join-Path $userHome ".claude"
$settingsPath = Join-Path $claude "settings.json"
$exe = Join-Path $claude "hooks\turn-voice.exe"
$fetch = Join-Path $claude "hooks\turn-voice-fetch.py"

function Read-Settings {
  if (-not (Test-Path $settingsPath)) { return [pscustomobject]@{} }
  $text = [IO.File]::ReadAllText($settingsPath)
  if (-not $text.Trim()) { return [pscustomobject]@{} }
  return $text | ConvertFrom-Json
}

function Write-Settings($settings) {
  $json = $settings | ConvertTo-Json -Depth 32
  # Windows PowerShell writes a BOM with -Encoding UTF8, and some JSON readers choke on it.
  $utf8 = New-Object Text.UTF8Encoding $false
  # A settings.json that links into dotfiles is written through, so it stays a link.
  if ((Test-Path $settingsPath) -and ((Get-Item $settingsPath -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    [IO.File]::WriteAllText($settingsPath, $json, $utf8)
    return
  }
  # Claude Code rereads settings.json on each change. A full temp file moved in
  # place means it, or a crash mid write, never sees half the JSON.
  $tmp = "$settingsPath.turn-voice.tmp"
  [IO.File]::WriteAllText($tmp, $json, $utf8)
  if (Test-Path $settingsPath) { [IO.File]::Replace($tmp, $settingsPath, [NullString]::Value) }
  else { [IO.File]::Move($tmp, $settingsPath) }
}

# Takes out every hook group that runs turn-voice.exe, and leaves the rest.
function Remove-OwnHooks($settings) {
  if (-not $settings.PSObject.Properties["hooks"]) { return }
  foreach ($event in @($settings.hooks.PSObject.Properties)) {
    $kept = @($event.Value | Where-Object { -not ($_.hooks | Where-Object { $_.command -like "*turn-voice.exe" }) })
    if ($kept.Count -eq 0) { $settings.hooks.PSObject.Properties.Remove($event.Name) }
    else { $settings.hooks.($event.Name) = $kept }
  }
  if (-not @($settings.hooks.PSObject.Properties).Count) { $settings.PSObject.Properties.Remove("hooks") }
}

function New-Group($matcher, $mode, [bool]$async) {
  $hook = [ordered]@{ type = "command"; command = $exe; args = @($mode) + $voiceArgs }
  # Archiving ends the session, so that hook runs to the end before the tool does.
  if ($async) { $hook.async = $true } else { $hook.timeout = 20 }
  $group = [ordered]@{}
  if ($matcher) { $group.matcher = $matcher }
  $group.hooks = @([pscustomobject]$hook)
  return [pscustomobject]$group
}

# The args of the hooks already there: <mode> <lang> <ru voice> <en voice> <edge-tts> [<ru pitch> <en pitch>].
function Get-OwnArgs($settings) {
  if (-not $settings.PSObject.Properties["hooks"]) { return $null }
  foreach ($event in @($settings.hooks.PSObject.Properties)) {
    foreach ($group in @($event.Value)) {
      foreach ($hook in @($group.hooks)) {
        if ($hook.command -like "*turn-voice.exe" -and @($hook.args).Count -ge 2) { return @($hook.args) }
      }
    }
  }
  return $null
}

# Codex and Kimi Code take one command line, so a part with a space gets quotes.
# $voiceArgs set to $null takes their hooks out.
function Set-OtherAgents($voiceArgs) {
  $line = { param($mode) (@($exe, $mode) + $voiceArgs | ForEach-Object { if ($_ -match " ") { "`"$_`"" } else { $_ } }) -join " " }
  $utf8 = New-Object Text.UTF8Encoding $false
  $codex = Join-Path $userHome ".codex\hooks.json"
  if (Test-Path (Split-Path $codex)) {
    $json = if (Test-Path $codex) { [IO.File]::ReadAllText($codex) | ConvertFrom-Json } else { [pscustomobject]@{} }
    if (-not $json.PSObject.Properties["hooks"]) { $json | Add-Member -NotePropertyName hooks -NotePropertyValue ([pscustomobject]@{}) }
    foreach ($name in "Stop", "StopFailure") {
      $kept = @($json.hooks.$name | Where-Object { $_ -and -not ($_.hooks | Where-Object { $_.command -like "*turn-voice.exe*" }) })
      if ($null -ne $voiceArgs) {
        $mode = if ($name -eq "Stop") { "stop" } else { "fail" }
        $kept += [pscustomobject]@{ hooks = @([pscustomobject]@{ type = "command"; command = (& $line $mode); timeout = 10 }) }
      }
      $json.hooks.PSObject.Properties.Remove($name)
      if ($kept.Count) { $json.hooks | Add-Member -NotePropertyName $name -NotePropertyValue $kept }
    }
    [IO.File]::WriteAllText($codex, ($json | ConvertTo-Json -Depth 32), $utf8)
  }
  $kimi = Join-Path $userHome ".kimi-code\config.toml"
  if (Test-Path (Split-Path $kimi)) {
    $text = if (Test-Path $kimi) { [IO.File]::ReadAllText($kimi) } else { "" }
    # The block sits last, since [[hooks]] tables take each key after them.
    $text = ([regex]::Replace($text, "(?s)# agent-skills: turn-voice\r?\n.*?# agent-skills: end\r?\n?", "")).TrimEnd()
    if ($null -ne $voiceArgs) {
      $tables = foreach ($pair in @(@("Stop", "stop"), @("StopFailure", "fail"))) {
        "[[hooks]]`nevent = `"$($pair[0])`"`ncommand = '$(& $line $pair[1])'`ntimeout = 10"
      }
      $text = ($text + "`n`n# agent-skills: turn-voice`n" + ($tables -join "`n`n") + "`n# agent-skills: end").TrimStart()
    }
    [IO.File]::WriteAllText($kimi, $text + "`n", $utf8)
  }
}

if (-not (Test-Path $claude)) { return }
$settings = Read-Settings
# The root install.ps1 passes no voice or pitch, so the ones picked by hand stay.
$kept = Get-OwnArgs $settings
# A rebuild after a pull passes no language either.
if ($kept -and -not $Lang) { $Lang = $kept[1] }
if ($kept.Count -ge 4) {
  if (-not $PSBoundParameters.ContainsKey("RuVoice")) { $RuVoice = $kept[2] }
  if (-not $PSBoundParameters.ContainsKey("EnVoice")) { $EnVoice = $kept[3] }
  $hz = @($kept | Select-Object -Skip 5 | Where-Object { $_ -match "Hz$" })
  if (-not $PSBoundParameters.ContainsKey("RuPitch") -and $hz.Count -ge 2) { $RuPitch = [int]($hz[0] -replace "Hz$") }
  if (-not $PSBoundParameters.ContainsKey("EnPitch") -and $hz.Count -ge 2) { $EnPitch = [int]($hz[1] -replace "Hz$") }
  # A hook from before the rate has no % arg, so it gets the default.
  $pct = @($kept | Select-Object -Skip 5 | Where-Object { $_ -match "%$" })
  if (-not $PSBoundParameters.ContainsKey("Rate") -and $pct.Count) { $Rate = [int]($pct[0] -replace "%$") }
}
Remove-OwnHooks $settings

if ($Uninstall) {
  Write-Settings $settings
  Set-OtherAgents $null
  if (Test-Path $exe) { Remove-Item $exe -Force }
  if (Test-Path $fetch) { Remove-Item $fetch -Force }
  return
}

# Every Windows 10 and 11 ships this compiler with .NET Framework 4.
$csc = Join-Path $env:WINDIR "Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) {
  Write-Warning "turn-voice: .NET Framework 4 is missing, so the agent stays silent."
  return
}
New-Item -ItemType Directory -Force (Split-Path $exe) | Out-Null
# A hook still playing holds the exe. Windows lets a running exe be renamed, so it moves aside.
Get-ChildItem (Split-Path $exe) -Filter "turn-voice.old*.exe" -ErrorAction SilentlyContinue | ForEach-Object {
  try { Remove-Item $_.FullName -Force -ErrorAction Stop } catch { }
}
if (Test-Path $exe) {
  try { Remove-Item $exe -Force -ErrorAction Stop }
  catch { Rename-Item $exe ("turn-voice.old" + (Get-Random) + ".exe") }
}
& $csc /nologo /target:winexe /codepage:65001 "/out:$exe" (Join-Path $PSScriptRoot "turn-voice.cs") (Join-Path $PSScriptRoot "sound.cs") (Join-Path $PSScriptRoot "call.cs") (Join-Path $PSScriptRoot "playing.cs") (Join-Path $PSScriptRoot "fetch.cs")
if ($LASTEXITCODE -ne 0) { throw "turn-voice: csc failed with exit code $LASTEXITCODE" }
# The exe runs it with the Python of edge-tts, to fetch a phrase in one process.
Copy-Item (Join-Path $PSScriptRoot "fetch.py") $fetch -Force

# "рус" is spelled with char codes, since Windows PowerShell reads a script without a BOM as ANSI.
$rus = -join @([char]0x0440, [char]0x0443, [char]0x0441)
$voice = if ($Lang -match "^(ru|$rus)") { "ru" } else { "en" }
$voiceArgs = @($voice)

# edge-tts gives the free Microsoft neural voices. It goes through mise, and CI skips it,
# since mise keeps its global config outside the temporary HOME.
if (-not $env:CI -and (Get-Command mise -ErrorAction SilentlyContinue)) {
  # mise x puts uv on PATH for the pipx install only, so the person's global uv pin stays as it is.
  & mise x uv@0.9 -- mise use -g --quiet pipx:edge-tts@7.3.1 2>$null | Out-Null
  $tts = "$(& mise which edge-tts 2>$null)".Trim()
  if ($tts -and (Test-Path $tts)) {
    $voiceArgs += $RuVoice, $EnVoice, $tts
    # edge-tts takes a signed pitch such as +0Hz or -10Hz.
    if ($RuPitch -or $EnPitch) { $voiceArgs += ($RuPitch.ToString("+0;-0;+0") + "Hz"), ($EnPitch.ToString("+0;-0;+0") + "Hz") }
    # edge-tts takes a signed rate such as +30%. The hook finds it by the %.
    $voiceArgs += $Rate.ToString("+0;-0;+0") + "%"
  } else {
    Write-Warning "turn-voice: edge-tts is missing, so only the cues play."
  }
}

if (-not $settings.PSObject.Properties["hooks"]) {
  $settings | Add-Member -NotePropertyName hooks -NotePropertyValue ([pscustomobject]@{})
}
$own = [ordered]@{
  Stop = New-Group $null "stop" $true
  StopFailure = New-Group $null "fail" $true
  Notification = New-Group "permission_prompt" "ask" $true
  PreToolUse = @(
    (New-Group "AskUserQuestion" "ask" $true),
    (New-Group "mcp__ccd_session_mgmt__archive_session" "archive" $false)
  )
}
foreach ($name in $own.Keys) {
  $existing = if ($settings.hooks.PSObject.Properties[$name]) { @($settings.hooks.$name) } else { @() }
  $all = @($existing) + @($own[$name])
  if ($settings.hooks.PSObject.Properties[$name]) { $settings.hooks.$name = $all }
  else { $settings.hooks | Add-Member -NotePropertyName $name -NotePropertyValue $all }
}
Write-Settings $settings
Set-OtherAgents $voiceArgs
Write-Host "turn-voice: Claude Code, Codex and Kimi Code speak the end of each turn in $voice."
