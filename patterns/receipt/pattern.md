---
status: draft
surface: inline
composes: [receipt, status-message]
sequence: 01 | 02 | 03 | 04
no-color: unchanged
ascii: pending
non-tty: 01-changed, 02-nothing-to-do, 03-partial, 04-after-full-screen
keyboard: none
---

# Receipt

The closing line, in its four shapes. Every command that does something ends on one.

## Intent

One sentence: what changed, what's left, the next command. The glyph and the verb give the outcome, the bold part is the answer, and the next command sits last in `muted` so it is there without shouting.

## Components

| Component | Role |
| --- | --- |
| `status-message` | the glyph and verb that open the line |
| `receipt` | the sentence: outcome, answer, what's left, next command |

## Frames

These are alternatives, not a sequence.

| Frame | Shows | Exit |
| --- | --- | --- |
| `01-changed` | everything done | 0 |
| `02-nothing-to-do` | an empty result, said plainly | 0 |
| `03-partial` | some done, the rest named, how to finish | 1 |
| `04-after-full-screen` | printed inline after leaving a picker without acting | 0 |

Each is one line, region 1 `receipt`.

## States

`done` for changed, `pending` (`○`) for nothing done, `warning` for partial. A full failure is not a receipt: it is an error block.

## Degradation

- `NO_COLOR`: the text does not change, so there are no twins.
- 40 columns: the next command is the last thing to give way; the what's-left clause truncates with `…` first.

## To become stable

Specs and cases for `receipt` and `status-message`.
