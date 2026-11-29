# Lyrics

## What it does for the person

The person asks for song lyrics on a subject. The agent plans an intricate
plot with a twist, writes the song in a set metre with perfect rhymes and
phrases native speakers use, then checks every line in passes until a full
pass finds no defect. Any agent on the machine gets the skill, since
`install.sh` links each skill into every agent's skills folder.

## User flows

1. The person asks for lyrics: a subject, a genre, a title, bans such as no
   death or violence.
2. The agent loads `lyrics`, fills the gaps with defaults and may swap the
   subject for a better fit.
3. It plans the plot: a turn set up in the first verse and paid off by the
   end, built from real facts of the subject.
4. It writes the parts in one metre per part, with perfect rhymes.
5. It checks language, rhyme, rhythm and plot on every line, fixes each
   defect and starts the pass again, until a pass is clean.
6. It answers with the subject pick and the turn, the lyrics, a short log
   of what each pass fixed, and a suggested Suno style line.
7. It stops there. A request for the audio goes to `suno-song`.

## How it works: modules, files, data

- **`skills/lyrics/SKILL.md`** the steps: brief, plot, form, language, the
  check loop, the answer.
- **`skills/lyrics/references/languages.md`** verse rules for each language.
- **No script** the checks need an ear for the language, so the agent runs
  them. songfactory's lyrics tile runs the same loop through Claude.

## Changes

### 2026-11-29 First version

- **Why** the person had an agent write "Megaherz", a melodic death metal song
  about Tesla, and check it in passes until the English, the rhymes, the metre
  and the plot held. The person wants the same rules each time they ask for
  lyrics, in any agent.
- **Rules** taken from that session: real phrases only, correct articles and
  prepositions, rhymes that hold in British and American speech, no accidental
  repeats, a twist planted early, every line checked on every pass, a worse
  fix rolled back.

### 2026-11-29 Every language

- **Why** the person writes lyrics in French and other languages too, and
  wants each one as exact as the English rules make an English song.
- **Rules** `references/languages.md` holds verse rules for English, French,
  Russian, German, Spanish, Italian and Portuguese: how to count, what
  rhymes, and the grammar to check, such as French elision and agreement.
  Any other language gets a section that asks for its own poets' tradition.
- **SKILL.md** the form, language and check loop rules now speak of the
  lyric's language, with English as one case of it.

### 2026-11-29 Text only

- **Why** the person asked "make me a song using a skill", and the agent
  wrote the lyric, then made the track on Suno unasked. The person wants
  `lyrics` to write and output the text, and a separate skill for Suno.
- **Rules** a new Scope section ends the skill at the lyrics and bans Suno
  and audio inside it. A request for the track goes to `suno-song`, and a
  plain "make me a song" means lyrics only. The answer ends with one
  suggested Suno style line for `suno-song` to take.
