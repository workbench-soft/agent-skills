---
name: lyrics
description: 'Use before writing, editing or checking song lyrics or a poem to be sung, in any language and genre: "write lyrics", "write a song about", "fix these lyrics", "напиши текст песни", "сочини песню", "проверь текст песни". Plans an intricate plot with a twist, writes in a set metre with perfect rhymes and real native phrases, then checks language, rhyme, rhythm and plot on every line in passes until a full pass is clean. Writes the text only; audio goes to suno-song.'
---

# Write song lyrics

The agent MUST load `writing-style` for the answer around the lyrics. Inside
the lyrics the metre sets the line length, so the sentence and comma caps of
`writing-style` MAY break there. Its dash ban MUST still hold.

## Scope

- **Text only** the skill MUST end with the lyrics in the answer. The agent
  MUST NOT open Suno, start songfactory or make audio as part of this skill.
- **Audio** a request for the track itself, such as "make the song on Suno"
  or "generate the audio", MUST go to the `suno-song` skill once the lyrics
  are done. A plain "make me a song" MUST mean lyrics only, unless the person
  asks for audio.

## 1. Brief

- **Facts** the agent MUST take from the request the subject, genre, language,
  title and bans, such as "no death or violence". A gap SHOULD get a default,
  named in one line of the answer.
- **Better subject** the agent MAY swap the subject for one that fits the
  title better, and MUST say why in one line.
- **Bans** each ban MUST hold in every line, the twist included.

## 2. Plot

- **Twist** the plot MUST hold a turn the listener doesn't see coming, set up
  in the first verse and paid off by the end. An everyday plot MUST NOT be
  used.
- **Real facts** the agent SHOULD build the turn from true facts of the
  subject, so it reads as earned. Tesla heard pulses in threes in 1899, and
  the song reveals them as a future "Testing, one, two, three".
- **Planted detail** the turn SHOULD give new meaning to a detail from the
  first verse. Saying the twist outright in verse 1 MUST NOT happen.
- **Title** the title SHOULD carry a second meaning the plot pays off, such
  as "Megaherz": megahertz, and German Herz, heart.
- **Each part moves** a verse MUST add a step of the story. The chorus holds
  the hook, the bridge turns, and the last chorus SHOULD change in light of
  the turn.

## 3. Form

- **Each language** before the plan, the agent MUST read the section of the
  lyric's language in [references/languages.md](references/languages.md), or
  its "Any other language" section, and apply it on every pass.
- **Metre** the agent MUST pick a syllable count and a stress pattern per
  part and keep it, counted the way the language counts. Lines in the same place of each verse MUST match, so one
  melody fits every verse.
- **Perfect rhyme** the stressed vowel and each sound after it MUST match, by
  ear. A slant rhyme MAY appear only when the person asks for one.
- **Pronunciation** a rhyme MUST hold in the standard pronunciation of the
  language. An English rhyme MUST hold in British and American speech, so
  "rain" and "again" don't pair.
- **Fresh pairs** a word MUST NOT rhyme with itself, and a rhyme pair SHOULD
  NOT come back outside the chorus.
- **Genre** the parts SHOULD fit the genre. Melodic death metal gets growled
  verses, a clean bridge and a chanted breakdown.

Each part MUST open with its tag alone on a line, and the other lines MUST
hold only sung words, with numbers as words:

```text
[Verse 1]
Above the town of Colorado Springs
he made the sky do strange and brilliant things.
```

## 4. Language

- **Real phrases** each phrase MUST be one that native speakers use: real
  idioms and word pairings. An invented phrase MUST go, however pretty it is.
- **Articles and agreement** each article, preposition, case ending and
  agreement MUST be checked as a native speaker would say it: "above Colorado
  Springs", not "above the Colorado Springs".
- **One language** the lyric MUST stay in its language unless the person asks
  for a mix. A calque from English MUST go.
- **Grammar** tenses MUST agree across the story, and the mood MUST be right:
  "as if the voice were near".
- **Word order** lines MUST keep spoken word order. An inversion made for a
  rhyme, such as "a tower tall", MUST be rewritten.
- **Repeats** a content word SHOULD NOT come back by accident in nearby lines.
  The chorus and a deliberate echo MAY repeat.
- **No stacked words** a word MUST NOT repeat as filler inside a line or a
  part, the title included: "Kinetic, kinetic" MUST go. The title MAY sound
  once per chorus, and the lines around it MUST carry new words.

Each Bad phrase below MUST become its Good twin:

| Bad                    | Good                          |
| ---------------------- | ----------------------------- |
| took the eastern train | took the eastbound train      |
| a world on air         | voices travel through the air |
| no Martian ever called | it wasn't Mars that called    |
| le amour               | l'amour                       |
| faire du sens          | avoir du sens                 |

## 5. Check loop

The agent MUST check the lyric in passes until a full pass finds no defect:

1. The agent MUST lay the lyric out as numbered lines, each with its rhyme
   letter and syllable count.
2. Each pass MUST check every line, the lines the last fix left alone
   included, for language, rhyme, rhythm and plot.
3. Rhythm MUST be checked by counting syllables the way the language counts
   them and marking the stresses of each line, not by reading it aloud in the head.
4. Plot MUST be checked as a whole: each step present, the bans kept, the
   turn set up and paid off.
5. Each defect MUST get a fix that keeps the rhyme, the metre and the plot.
   After the fixes, the next pass MUST start again at line 1.

- **Rollback** a fix that brings more defects than it removes MUST go back.
- **Stop** the loop MUST end only on a clean pass. After 6 passes the agent
  SHOULD send the best version and name the defects left.

## 6. Answer

- **Opening** the answer MUST open with the subject pick and the twist, in one
  or two sentences.
- **Lyrics** the lyrics MUST follow in full, with their tags. The numbered
  layout of the check MUST stay out of the answer.
- **Pass log** after the lyrics, a list SHOULD name what the passes fixed,
  one bullet per kind of fix.
- **Facts** a plot built on real events SHOULD end with a short list of the
  facts it uses.
- **Suno style line** the answer SHOULD end with one suggested Suno style
  line, genre, voice, tempo and mood, so `suno-song` can take it:

```text
Style: melodic death metal, growled verses, clean bridge, 140 bpm, dark and urgent
```
