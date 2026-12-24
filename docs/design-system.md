# Design system on the voice page

The voice test page in `skills/voice-test/ui/` is the one web page this repo
owns. It reads sizes from the shared tokens and keeps its own colors.

## Shared controls

Play, Stop, All, None, Retry loading voices and Check playback status use the
shared button from `web-button.css`. `base.css` gives it the page's colors and
round corners.

## Controls that stay local

| Control                | Reason                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Line and Who choices   | The shared segmented control exists for React only, and this page has no framework         |
| Voices button          | It opens the voice panel and shows the count, like a select. The shared select needs React |
| Language list          | Native `select`. The shared one needs React                                                |
| Voice search           | Native search field. The shared one needs React                                            |
| Voice and group checks | Native checkboxes, the group one with a mixed state. The shared one needs React            |
| Pitch                  | Native range. The catalog has no slider                                                    |
| Cards and event log    | Plain containers. The shared card needs React                                              |

The progress pane in `mods/progress/` draws text through the Claude Code
interface, which sets its own colors and type. No shared component applies.
