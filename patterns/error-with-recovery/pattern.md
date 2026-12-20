---
status: draft
surface: inline
composes: [error-block]
sequence: 01 | 02
no-color: unchanged
ascii: pending
non-tty: 01-failed, 02-misused
keyboard: none
---

# Error with recovery

What failed, why, the next command, and the raw cause last. On stderr, in place, said once.

## Intent

A failure is still an answer. The reader learns what didn't happen and why in the first line, gets the one command that moves them forward, and keeps the raw cause for a search or a bug report. Nothing friendly hides the clue.

## Components

| Component | Role |
| --- | --- |
| `error-block` | the whole pattern: a headline (`✗`, what, why), `→ run:` with the next command in default foreground, the raw cause in `muted` |

The error block is not specified yet, and neither kit has one. This pattern is its brief.

## Frames

| Frame | Shows | Exit | Regions (line → component) |
| --- | --- | --- | --- |
| `01-failed` | the work could not happen | 1 | 1–3 `error-block` |
| `02-misused` | the command was called wrongly | 2 | 1–3 `error-block` |

The same block closes a guided flow that fails part-way: see `guided-flow/frames/04-failed`.

## States

`failed` only. Whatever already changed is said in the headline (`, old one still live`), never left to the reader to infer.

## Degradation

- `NO_COLOR`: the text does not change, so there is no twin. `✗` and the headline's words carry the state.
- Screen readers: the lines read in order as sentences: what, why, what to run, the raw cause.
- Piped: stderr stays separate from stdout, so a caller's `| jq` never parses an error.

## To become stable

A spec and cases for `error-block`.
