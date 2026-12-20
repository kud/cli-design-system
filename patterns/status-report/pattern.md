---
status: draft
surface: inline
composes: [heading-tiers, pill, table, receipt]
sequence: 01
no-color: twins
ascii: pending
non-tty: 01-report
keyboard: none
---

# Status report

The state of a set of things, answer first. For any read-only command that lists what it found.

## Intent

The reader asked "is anything wrong?". The one row that needs them is the brightest thing on screen, and the last line answers the question in a sentence with the command that fixes it. A report changes nothing, so it never asks and never spins after the first frame.

## Components

| Component | Role |
| --- | --- |
| `heading-tiers` | the command, the environment, the count; constants live here, not on every row |
| `pill` | `PROD` |
| `table` | one row per thing, per-column `─` rules in `muted`, the state as glyph plus word |
| `receipt` | the answer: what needs attention, what's fine, the next command |

## Frames

| Frame | Shows | Regions (line → component) |
| --- | --- | --- |
| `01-report` | one stale secret among three | 1 `heading-tiers`, 3–7 `table`, 9 `receipt` |

`01-report-no-color` is its `NO_COLOR` twin.

## States

`warning` and `done` from the tokens, worded for the domain (`stale`, `fresh`). The worst state sets the receipt's glyph.

## Degradation

- `NO_COLOR`: the twin. The stale row still stands out by its glyph and word, and by its bold age.
- No TTY: the same frame; a report has no motion to drop.
- An empty set: the receipt says so (`○ No secrets · acme add to start`) and the command exits 0.

## To become stable

Cases for `heading-tiers`, `table` and `receipt`, then ASCII-glyph and 40-column frames (the table's truncation rule decides which column gives way).
