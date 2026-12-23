# Pill

A short label drawn as one object: the word on a filled ground, between two rounded caps. Status `v0.4.1`, the first component with full conformance cases.

## Purpose

Reach for a pill when the word **is** the information and should read as a single object rather than more prose: an event that just happened to the thing (`MERGED`, `FAILED`, `NEW`) or the class it belongs to (`EPIC`, `PROD`).

An environment is a pill only when it is production: `PROD` takes the `accent` pill, the one thing to notice. Every other environment (`QA`, `STAGING`, `DEV`) is upper-case text in `muted`, not a pill, `muted` or otherwise: a fill says "look", and a non-production environment is context. There is no quieter pill than `muted`: a darker grey fill (240, say) is not a variant.

A reference the reader is meant to follow (a ticket key, a repo name) is not a pill. Leave it dim: a fill gives a breadcrumb a weight it hasn't earned, and once everything is a pill none of them is.

## Anatomy

```
<cap-left><word><cap-right>
```

| Part                    | Value                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `cap-left`, `cap-right` | glyph roles `pillCapLeft`, `pillCapRight`, painted in the fill as foreground                        |
| `word`                  | the label, UPPERCASE (`casing.pills`), painted with the ink as foreground on the fill as background |
| width                   | `len(word) + 2` in every configuration, so a caller can price it before drawing                     |

No trailing newline: a pill is inline and composes inside a line.

## Variants

The fill is the variant's colour role. The ink is chosen per variant in the spec, so no implementation has to measure contrast.

| Variant   | Fill (role) | ansi256 | Ink     | Use                                                   |
| --------- | ----------- | ------- | ------- | ----------------------------------------------------- |
| `success` | `success`   | 79      | `black` | an event that went well                               |
| `error`   | `error`     | 203     | `black` | an event that failed                                  |
| `warning` | `warning`   | 220     | `black` | needs attention, not broken                           |
| `info`    | `info`      | 117     | `black` | neutral news                                          |
| `accent`  | `accent`    | 208     | `black` | the one thing to notice (an environment, a live flag) |
| `muted`   | `muted`     | 247     | `black` | a quiet classification                                |
| `group`   | `group`     | 176     | `black` | a class or grouping                                   |

Ink values are `color.ink` in `tokens.json`: at 256 colours `black` is index 16 and `white` is index 231; at the 16-colour depth they fall back to ANSI 0 and 15.

Every solid variant takes black ink, because every fill is light enough that black reaches 4.5:1 and white does not: on `error` black is 6.7:1 where white was 3.2:1, on `group` 8.7:1 against 2.4:1, and on `muted` 7.8:1 against 2.7:1. `npm test` checks each ink on its fill (`rules.contrast.pillInk`), with no waiver.

Both inks come from the fixed 6×6×6 colour cube, never the terminal palette: indices 0 to 15 are the palette, which themes repaint. Under Catppuccin Mocha "black" 0 is `#45475A`, which drops `FAILED` on the `error` fill to 2.9:1 (and `muted`, `group` and `accent` under 4:1), and "bright white" 15 is a light grey. Index 16 stays `#000000` and 231 stays `#FFFFFF` whatever the theme, so the ratios `npm test` measures are the ones the reader sees. `white` stays in `color.ink` for tones and fills that need a light ink.

## Degradation

| Condition                                    | Output                                           |
| -------------------------------------------- | ------------------------------------------------ |
| colour on, Nerd Font glyphs                  | `<cap>WORD<cap>`, filled                         |
| `NO_COLOR`, or colour depth `none`           | `[WORD]`, no escape codes at all                 |
| ASCII glyph set (no caps available)          | `[WORD]`, painted in the fill role as foreground |
| not a TTY, or `TERM=dumb`, colour not forced | as `NO_COLOR`: `[WORD]`                          |

The plain text keeps the same width (`len + 2`) in every row, so a row laid out for one never shifts in another.

## Not yet specified

Declared, not yet specified: tones (`soft`, `outline`, `tonal`), light ground, truecolour and 16-colour cases. They land as cases in later versions.

## Do and don't

- Do: one solid pill per row at most, for the row's news.
- Do: let the word carry the meaning; it must still read under `NO_COLOR`.
- Don't: two pills that differ only by colour (`[OK]` in green, `[OK]` in red). The state collision check fails this.
- Don't: stack solid pills on adjacent rows of a list. They merge into one slab and the eye reads a block, not two tags. Keep the fill for the cursor row and use inked bold elsewhere: the same word, upper case, bold in the `text` role with an explicit foreground (`emphasis.inkedBold`, never bare bold, which a terminal's bold colour may repaint to look like the accent), padded to the pill's width (`len + 2`) so the column doesn't shift as the cursor moves.
- Don't: a pill for a non-production environment. It is `muted` upper-case text (see Purpose).
- Don't: a raw colour number or hue name as the variant. Variants are roles.

## Cases

[`cases/`](cases): one per variant in three configurations (`nerd`, `no-color`, `ascii`). Each case has:

- `<case>.md`: the input as flat front-matter (`variant`, `text`, `colour`, `glyphs`, `ground`) and a sentence of intent.
- `<case>.80.txt`: the expected plain output, the primary contract. The file ends with one newline that is not part of the output.
- `<case>.80.styled.txt` (coloured cases only): the expected styled runs, compared as cells, never as raw escape bytes. See [the run notation](../../docs/styled-runs.md).
