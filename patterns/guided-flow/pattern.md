---
status: draft
surface: inline
composes: [heading-tiers, pill, key-value-fields, confirm, timeline, spinner, motion-policy, receipt, error-block]
sequence: 01 → 02 → (03 | 04)
no-color: twins
ascii: pending
non-tty: 03-done, 04-failed
keyboard: confirm
---

# Guided flow

Confirm, run the steps, end on a receipt. The shape of any command that changes something in more than one step.

## Intent

The reader agrees to one thing, watches it happen in one place, and leaves with a sentence that says what changed and what to run next. Nothing scrolls away that they needed: the question, the steps and the outcome all stay in scrollback.

## Components

| Component | Role in the flow |
| --- | --- |
| `heading-tiers` | the command and its environment, once, at the top |
| `pill` | `PROD`, `STALE`: the class of the target and its state |
| `key-value-fields` | the subject line: what is about to change |
| `confirm` | the one question; the answer replaces `y/N` in place |
| `timeline`, `spinner`, `motion-policy` | one row per step, a spinner in the icon slot of the step in flight |
| `receipt` | the closing line on success |
| `error-block` | the closing lines on failure |

## Frames

| Frame | Shows | Regions (line → component) |
| --- | --- | --- |
| `01-confirm` | the question, before an answer | 1 `heading-tiers`, 3 `key-value-fields`, 5 `confirm` |
| `02-running` | step 2 in flight, step 3 pending | 5 `confirm`, 7–9 `timeline` |
| `03-done` | every step done, the receipt | 7–9 `timeline`, 11 `receipt` |
| `04-failed` | step 2 failed, step 3 skipped, the error | 7–9 `timeline`, 11–13 `error-block` |

Each frame has a `-no-color` twin, because the pills print `[PROD]` and `[STALE]` there.

## States

Steps move `pending → running → done | failed`; a step after a failure is `skipped`, never left pending. The confirm turns from `asking` to `done` with the answer in `secondary`. No state is added here.

## Keyboard

`y` confirms, `n`, `enter` on the default or `esc` cancels; the default is the capital in `y/N`. `ctrl-c` during the steps stops after the step in flight and still prints a receipt saying what changed. `--yes` skips the question for scripts.

## Degradation

- `NO_MOTION`, no TTY, `TERM=dumb` or a screen reader: no spinner and no redraw. Only `03-done` or `04-failed` prints, so each has to stand on its own.
- `NO_COLOR`: the `-no-color` frames. Glyphs and words carry every state.
- Piped without a TTY: the confirm cannot be asked. The command needs `--yes`, or prints usage and exits 2.
- 40 columns (`03-done.40` and its twin): key-value fields and the confirm question wrap at a word, with a two-cell indent; the timeline already fits; the receipt follows its own 40-column rule. The other frames are pending at 40.

## To become stable

Cases for `heading-tiers`, `key-value-fields`, `confirm`, `timeline`, `spinner`, `receipt` and `error-block`, then ASCII-glyph frames and the remaining 40-column frames.
