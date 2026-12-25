# Timeline

One rail with steps on it, a question, and an ending that states the outcome. Status `v0.6.0`.

## Purpose

Reach for a timeline when a command runs from top to bottom and exits, leaving its log in the scrollback: preview, ask, run a few steps, report. A screen you stay in (picking, navigating, watching) is not a timeline.

```text
┌  Release 1.4.0
│
✓  done       Check · 212 tests
│
│             Changes since 1.3.0
│             - Lists accept a trailing comma
│
◇  answered   Publish 1.4.0? yes
│
✓  done       Publish
│
✓  done       1.4.0 is published.
```

## Anatomy

A timeline opens at `┌` with a title (`start`), records entries along one continuous rail (`step`, `note`, `confirm`, `secret`, mid-run `skipped`, and `plan` updates), and closes on the last glyph (`end`).

```text
<glyph>  <word padded to 11 cells><text>
```

| Part    | Value                                                                                                          |
| ------- | -------------------------------------------------------------------------------------------------------------- |
| `glyph` | stands **on the rail**, in column 1 (0-indexed column 0); the rail runs between glyphs and nothing else breaks it |
| gutter  | two spaces after the glyph                                                                                     |
| `word`  | the state word, lower case (`casing.statusWords`), padded with trailing spaces to 11 cells                     |
| `text`  | starts in column 15 (14 cells before it: 1 glyph + 2 spaces + 11 word cells)                                   |

Every glyph, spinner frames included, is one cell wide so the rail never jogs. Nerd Font icons are often drawn wider, so a timeline never uses them.

Without UTF-8 (ASCII mode), the rail is `/` and `|` instead of `┌` and `│`, and the detail separator `·` becomes `-`.

## States

A state is always a glyph **and** a word, never colour alone.

| State        | Unicode        | ASCII          | Colour role | Means                                                           |
| ------------ | -------------- | -------------- | ----------- | --------------------------------------------------------------- |
| `running`    | spinner + word | spinner + word | `accent`    | happening now, drawn in a terminal only                         |
| `done`       | `✓ done`       | `+ done`       | `success`   | finished                                                        |
| `stopped`    | `✗ stopped`    | `x stopped`    | `error`     | failed or interrupted                                           |
| `skipped`    | `- not run`    | `- not run`    | `muted`     | never started, either skipped mid-run or after an earlier stop  |
| `asking`     | `◆ your turn`  | `* your turn`  | `accent`    | a question waiting for an answer                                |
| `answered`   | `◇ answered`   | `o answered`   | `muted`     | a question, then its answer: `yes` or `no` in bold              |
| `unanswered` | `- no answer`  | `- no answer`  | `muted`     | a question nobody answered, then why                            |
| `pending`    | `○` + label    | `.` + label    | `muted`     | a step still to come, dimmed under the live line                |

A `pending` row has no word: it is not a state yet, only the road ahead. Its label starts in column 15 like every other entry.

## Operations

A conforming kit provides these operations (named idiomatically for its language):

| Operation | Role                                                                                                |
| --------- | --------------------------------------------------------------------------------------------------- |
| `start`   | opens the rail with `┌` (or `/`), the title, and an optional list of announced steps                |
| `step`    | runs a step live on the rail and settles it as `done` or `stopped` (with optional detail or reason) |
| `skip`    | records a mid-run `skipped` (`- not run`) entry for a step and removes it from the pending plan     |
| `note`    | prints stateless text (such as a file list or proposed message) beside the rail                     |
| `confirm` | asks a yes/no question on the rail (`◆ your turn` → `◇ answered` or `- no answer`)                  |
| `secret`  | asks for a hidden one-line answer on the rail with echo off                                         |
| `plan`    | replaces the remaining announced steps mid-run                                                      |
| `end`     | flushes any remaining announced steps as `not run` and closes the rail with `done`, `stopped` or `skipped` |

## Lines

- **One empty rail line between any two entries**: the title, steps, notes, questions, another program's output, the ending. Never two in a row. The one exception is consecutive `skipped` (`not run`) entries, which follow each other without a gap so a long list of them does not push the failure off the screen.
- **A finished step leaves one entry**: its label, then `·` and a short detail if it has one. A step too small to matter can leave none.
- **A failed step gives its reason** in the same place (after `·`, and on continuation lines under column 15 when multi-line). Every announced step that never started follows as `not run`.
- **A mid-run `skipped` entry** lets a caller mark an individual step as `skipped` (`- not run`) while the timeline continues — for example when a precondition is already met or an optional step does not apply. It prints `- not run` followed by the step's label (and `·` plus an optional reason), removes the matching `id` or label from the pending plan if it was announced, and continues the run. Consecutive `skipped` entries pack without a blank rail line between them; a non-skipped entry before or after keeps the usual single empty rail line.
- **A note** is text with no state, such as a file list or a proposed message. It stays right of the rail, aligned with the text of the steps (column 15). Below 54 columns that leaves it fewer than 40 columns, so it starts two spaces after the rail instead (column 4). Empty lines at its start and end are dropped.
- **The ending** is the last glyph on the rail (`done`, `stopped` or `skipped`), drawn like a step, with its text in bold and never dimmed, `not run` included. The rail starts at `┌` and stops there. It says what changed, or that nothing did. The caller writes that sentence, and it is drawn once. Announced steps that never ran are listed before it, whatever the ending.

## Wrapping

- Text wraps on spaces, under the column where it started. A word that does not fit starts the next line. Only a word longer than a whole line is cut.
- The rail is drawn on every continuation line. After the ending there is no rail, so its continuation lines are indented only.
- In a note, a line that starts with `- ` or `* ` continues under its text, not under its bullet.
- Colour inside wrapped text never leaks onto the rail.
- A width of zero or unknown counts as 80. Below 24 columns nothing is promised.
- Finished lines belong to the scrollback and are not redrawn when the window changes size. The live line is cut to one row, so a narrower window cannot break it.

## The live step

Only the current step is live, and only in a terminal. Its spinner turns on the rail, where the finished step's glyph will be, and the finished line replaces it.

**Output from another program** is captured, never written over a live line. The caller can print it untouched between two steps, without the rail, because it has its own format. The rail goes on after it.

**A step that needs the terminal**, such as a signing passphrase, pauses the live line: nothing is drawn while it runs, the program has the keyboard and the screen to itself, and the finished line comes after it. This is asked for per step, because a timeline cannot guess it.

### Pending tail

The announced steps that have not started yet are drawn under the live line, dimmed, as `pending` rows: the plan, shrinking as the run goes. The live line is a running step, or a question still waiting.

```text
◆  your turn  KeePass password (hidden)
│
○             Paste it here
○             Test it
```

- One empty rail line between the live line and the rows, none between the rows.
- At most five rows. Past that, the fifth reads `and N more`.
- Each row is cut to one line, like the live line.
- Not drawn when output is piped, or in a window under 12 rows.
- Cleared with the live line, so it never reaches the scrollback, and never drawn under a note or a finished entry. When the run stops, the same steps follow as `not run`.

### Step identity and replanning

A step is announced as `id:Label`. The label is the plan (`Test it`), the finished line says what happened (`Tested the new token · it works`), and the `id` ties them together so settling or skipping by `id` removes the planned entry. An entry with no `id`, or whose part before the colon is not one word, is its own `id`.

The plan can be replaced mid-run via `plan`: what was pending is dropped, and the new labels become both the pending tail and the entries listed as `not run` if the run stops.

## Asking

### Confirm

- The question appears once everything above it is printed.
- `y` and `n` answer at once, in either case. Other keys do nothing.
- **Enter means no**, shown as `(y/N)`. A command can opt into yes for one question, shown as `(Y/n)`.
- Keys typed before the question was on screen do not answer it.
- Ctrl-C, closed input, no terminal and any error are all a no, whatever Enter means.
- `◆ your turn` is only for a question still waiting. Once answered, the line is replaced by `◇ answered`, with `yes` or `no` after the question, in bold.
- When nobody answered, the line reads `- no answer`, then `interrupted` after the question for Ctrl-C, or `could not ask` when it could not be drawn. An error never looks like the person's own answer.
- With no terminal, nothing is asked and no question is drawn. A command that can go ahead without asking offers a flag, and says so in its ending.
- After a no, the steps that are left follow as `not run`.

### Secret

A secret, such as a password, is asked on the rail as `◆ your turn` and its label, with the steps still to come under it. It reads one line with echo off and the line discipline left canonical, the shape a terminal watches for before it turns on secure keyboard entry. Nothing typed is drawn, not even stars.

- Once answered, the line is cleared: what the command draws next takes its place — the step the answer was for, or a note and the same question again.
- Ctrl-C reads `- no answer` with `interrupted`, then follows the Ctrl-C rules. Closed input reads `- no answer` with `no input`. When it cannot be asked, `could not ask`.
- With no terminal, nothing is asked and nothing is drawn.

## Ctrl-C

The current step is finished as `stopped`, with `interrupted` as its reason (or an active question finishes as `- no answer` with `interrupted`). The rest follow as `not run`, the ending follows, the cursor is restored, and the command exits 130. The caller hears about it first, so it can stop its own work and write the ending. Without a sentence from the caller it reads `Interrupted.` A second Ctrl-C quits at once.

## Degradation

| Condition                                    | Output                                                                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| colour on, Unicode glyphs, TTY               | full rail (`┌`, `│`), Unicode state glyphs, colour by role, live spinner and pending tail                                                   |
| `NO_COLOR`, or colour depth `none`           | same glyphs, words and layout; no escape codes at all                                                                                       |
| `ASCII` glyph set (no UTF-8)                 | `/` and `|` for the rail, `-` instead of `·`, ASCII state glyphs (`+`, `x`, `-`, `*`, `o`, `.`)                                             |
| not a `TTY` (piped output) or `TERM=dumb`    | same words on the same lines; no colour, no spinner, no cursor codes, no live line or pending tail, no wrapping; prompts are not asked      |
| `NO_MOTION`, `REDUCE_MOTION` or screen reader | no spinner animation; settled lines print in place without redrawing frames                                                                 |
| narrow terminal                              | below 54 columns, notes align two spaces after the rail instead of column 15; below 24 columns nothing is promised; under 12 rows no pending tail |

## Not yet specified

Declared, not yet specified: styled-run cases (`.styled.txt`), nested or parallel steps, a list to pick from on the rail, a heavier rail for risky moments, and a still glyph for a running step when motion is off.

## Do and don't

- Do: always close the rail with `end`, stating what changed or that nothing did.
- Do: announce the plan up front when steps are known so failures and declines show what was left undone.
- Do: capture child-process output and print it between steps, never over a live line.
- Don't: use a timeline for a full-screen interactive view you stay in.
- Don't: use Nerd Font icons on the rail; wider glyphs break column alignment.
- Don't: draw two empty rail lines in a row, or add blank rail lines between consecutive `not run` rows.
- Don't: turn a prompt error or Ctrl-C into `answered no`; use `- no answer` with the cause.

## Cases

[`cases/`](cases): twelve final-screen plain cases covering the happy path, ASCII fallback, declined confirmation, narrow wrapping, early failure, Ctrl-C during a step and at a question, unaskable prompt, piped output, notes at 40 and 54 columns, and mid-run replanning (`id:Label` + `plan`).

Each case has:

- `<case>.md`: the input environment as flat front-matter (`colour`, `glyphs`, `ground`, `columns`, `tty`, `exit`) and the scenario description.
- `<case>.<columns>.txt`: the expected plain final screen once the command has exited, with trailing spaces trimmed and one trailing newline.

The live line, spinner and pending tail are transient and never appear in a final-screen case; kits verify them with dynamic tests.

Unless a case says otherwise, the shared scenario defaults are: title `Release 1.4.0`, announced steps `Check`, `Build`, `Publish`, question `Publish 1.4.0?` between `Build` and `Publish`, Enter means no, 80 columns, a TTY, Unicode glyphs, and no colour.
