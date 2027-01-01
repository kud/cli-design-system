# Timeline

One rail with steps on it, optional notes and questions, and an ending that states the outcome. Status `v0.9.0`.

## Purpose

Reach for a timeline when a command runs from top to bottom and exits, leaving its log in the scrollback: a release, a commit, an install, a migration. A screen you stay in is not a timeline; a presentational list of known live states inside a full-screen view is [`Steps`](../steps/spec.md).

## Anatomy

```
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

The rail sits in column 0 (`┌` at the title, `│` between entries, stopping at the ending glyph). Every state glyph stands **on the rail** in the rail's own column, followed by two spaces and the state word padded to 11 cells, so entry text always starts in the 15th column (14 cells prefix). Nothing else interrupts the rail except raw output from another program.

## Operations

A timeline exposes nine operations over one linear run:

| Operation | Role |
| --- | --- |
| `start` | opens the rail with a title and optional announced steps (`label` or `id:Label`) |
| `step` | runs one step (with optional `id`, `detail`, `trace`, and `terminal` passthrough) and writes `done` or `stopped` |
| `skip` | marks a step as `not run` mid-run (with optional `id` and `reason`), removes any matching pending step, and continues |
| `plan` | replaces the announced steps still to come mid-run; an empty list clears them |
| `note` | writes text with no state beside the rail |
| `raw` | prints another program's captured output untouched, off the rail |
| `confirm` | asks a yes/no question on the rail |
| `secret` | reads one hidden line on the rail with echo off (optional `id` hides that pending step while asking) |
| `end` | lists any remaining unstarted announced steps as `not run` and closes the rail with `done`, `stopped`, or `skipped` |

## States

A state is always a glyph **and** a word, never colour alone.

| State | Unicode | ASCII | Role | Means |
| --- | --- | --- | --- | --- |
| `running` | spinner + word | spinner + word | `accent` | happening now, drawn in a terminal only |
| `done` | `✓  done` | `+  done` | `success` | finished |
| `stopped` | `✗  stopped` | `x  stopped` | `error`, bold | failed or interrupted |
| `skipped` | `-  not run` | `-  not run` | `muted` | never started, either skipped mid-run or after an earlier stop |
| `asking` | `◆  your turn` | `*  your turn` | `accent` | a question waiting for an answer |
| `answered` | `◇  answered` | `o  answered` | `accent` | a question, then its answer (`yes` or `no`, bold) |
| `unanswered` | `-  no answer` | `-  no answer` | `muted` | a question nobody answered, then why |
| `pending` | `○` + label | `.` + label | `muted` | a step still to come, dimmed under the live line |

A `pending` row has no state word: it is not a state yet, only the road ahead. Its label still starts in the 15th column like every other entry.

Every glyph, spinner frames included, is one cell wide so the rail never jogs. Nerd Font icons are often drawn wider, so a timeline never uses them even when the kit's glyph set is `nerd`.

Without UTF-8 (ASCII glyph set), the rail is `/` and `|` instead of `┌` and `│`, and `·` becomes `-`.

## Lines

- **One empty rail line between any two entries**: the title, steps, notes, questions, raw output from another program, and the ending. Never two in a row. The one exception is consecutive `skipped` (`not run`) entries, which pack without a blank rail line between them so a long list does not push a failure off the screen.
- **A finished step leaves one entry**: its label, then `·` (`-` in ASCII) and a short detail if it has one. A trivial step may omit its finished line when it succeeds (`trace: false`); a failure always shows.
- **A failed step gives its reason** in the same place, wrapping under the text column with the rail on every continuation line. Every announced step that never started follows as `not run` when the timeline ends.
- **A mid-run `skipped` entry** (`skip`) marks an individual step as `not run` while the timeline continues, with an optional `·` (`-` in ASCII) reason, and removes any matching `id` or label from the pending plan. Consecutive `skipped` entries pack without a blank rail line between them, including when a mid-run `skip` is immediately followed by trailing unstarted steps on `end`.
- **A note** is text with no state, such as a file list or a proposed commit message. It stays right of the rail in the same column as step text (column 15). Below 54 columns, where that leaves fewer than 40 cells, it starts two spaces after the rail instead. Empty lines at its start and end are dropped; internal blank lines remain as a bare rail line.
- **Raw output** from another program is captured, never written over a live line, and printed untouched off the rail between steps because it has its own format. The rail resumes after it.
- **The ending** is the last glyph on the rail (`done`, `stopped`, or `skipped`), drawn like a step, with its text in bold and never dimmed (`not run` included). The rail starts at `┌` and stops at the ending glyph. It says what changed, or that nothing did, drawn once. Announced steps that never ran are listed as `not run` before it, whatever the ending.

## Wrapping

- Text wraps on spaces under the column where it started. A word that does not fit starts the next line. Only a word longer than a whole line is cut.
- Wide characters (CJK, emoji) count as two cells.
- The rail is drawn on every continuation line. After the ending there is no rail, so its continuation lines are indented only (14 spaces).
- In a note, a line that starts with `- ` or `* ` continues under its text, not under its bullet.
- ANSI colour sequences and OSC 8 hyperlinks close before a wrap break and reopen on the next line so colour inside wrapped text never leaks onto the rail.
- A width of zero or unknown counts as 80. Below 24 columns nothing is promised.
- Finished lines belong to the scrollback and are not redrawn when the window changes size. The live line is cut to one row so a narrower window cannot break it.

## Live step and pending plan

Only the current step is live, and only in a terminal. Its spinner turns on the rail where the finished step's glyph will be, and the finished line replaces it.

A step that needs the terminal (such as a signing passphrase) pauses the live line: nothing is drawn while it runs, the subprogram has the keyboard and screen to itself, and the finished line follows once it exits. This is opted into per step (`terminal`), because a timeline cannot guess it.

### Pending tail

Announced steps that have not started yet are drawn under the live line (a running step or a waiting question), dimmed, as `pending` rows — the plan shrinking as the run progresses:

```
◆  your turn  KeePass password (hidden)
│
○             Paste it here
○             Test it
```

- One empty rail line between the live line and the pending rows, none between the rows.
- At most five rows. Past that, the fifth reads `and N more` (for example, `and 3 more`).
- Each row is cut to one line, like the live line.
- Not drawn when output is piped, or in a window under 12 rows.
- Cleared with the live line so it never reaches the scrollback, and never drawn under a note or a finished entry. When the run stops, the same steps follow as `not run`.

### `id:Label` and `plan`

A step is announced as `id:Label`. The label is the plan (`Test it`), the finished line says what happened (`Tested the new token · it works`), and `id` ties them together so starting, skipping, or finishing that step removes it from the pending plan. An entry with no `id`, or whose part before the colon is not a single word (`[A-Za-z0-9_.-]+`), is its own `id`.

`plan` replaces the pending list mid-run: what was pending is dropped, and the new labels are the ones drawn as pending and listed as `not run` if unstarted.

## Asking

### Confirm

- The question appears once everything above it is printed.
- `y` and `n` answer at once, in either case. Other keys (including arrows and modifier sequences) do nothing.
- **Enter means no** by default, shown as `(y/N)`. A command can opt into yes for one question, shown as `(Y/n)`.
- Keys typed before the question appeared on screen do not answer it.
- Ctrl-C, closed input, no terminal, CI, and any error are all a no, whatever Enter means.
- `◆  your turn` is only for a question still waiting. Once answered, the line is replaced by `◇  answered`, with `yes` or `no` after the question in bold.
- When nobody answered, the line reads `-  no answer`, then `interrupted` after the question for Ctrl-C, or `could not ask` when it could not be drawn. An error never looks like the person's own answer.
- With no terminal, nothing is asked and no question is drawn. A command that can go ahead without asking offers a flag (such as `--yes`) and says so in its ending.
- After a no, the steps that are left follow as `not run`.

### Secret (hidden answer)

A secret, such as a password, is asked on the rail as `◆  your turn` and its label, with the pending tail under it (passing `id` hides that pending step while asking without consuming it). It reads one line with echo off and the line discipline left canonical — the shape a terminal watches for before turning on secure keyboard entry. Nothing typed is drawn, not even stars.

- Once answered, the line is cleared so what the command draws next takes its place: the step the answer was for, or a note and the same question again.
- Ctrl-C prints `-  no answer` with `interrupted` and follows the Ctrl-C rules. Closed input prints `-  no answer` with `no input`. When it cannot be asked, `could not ask`.
- With no terminal, nothing is asked and nothing is drawn.

## Ctrl-C

The current step finishes as `stopped` with `interrupted` as its reason. The remaining announced steps follow as `not run`, the ending follows, the cursor is restored, and the command exits 130. The caller hears about it first (via interrupt hook or `AbortSignal`) so it can clean up and write the ending; without a sentence from the caller, it reads `Interrupted.`. A second Ctrl-C quits at once.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | the same plain text with no escape codes; one-cell glyphs and state words carry every state |
| ASCII glyph set | `/` and `|` for the rail, `+`, `x`, `-`, `*`, `o`, `.` for glyphs, `-` instead of `·` |
| Nerd Font glyph set | stays on Unicode glyphs; Nerd Font icons are often wider than one cell and would jog the rail |
| not a TTY, piped output, CI, or `TERM=dumb` | the same words on the same lines with no colour, spinner, cursor codes, wrapping, live line, or pending tail; nothing is asked and no question is drawn |
| `NO_MOTION=1`, `REDUCE_MOTION`, or screen reader | no spinner animation; live region holds a still frame or omits redraws |
| narrow width or short window | under 54 columns notes shift to two spaces after the rail; under 12 rows the pending tail is omitted; below 24 columns nothing is promised; width 0 or unknown counts as 80 |

## Cases

[`cases/`](cases) holds the 12 shared final-screen fixtures: what is left in the scrollback once the command has exited, without colour, with trailing spaces trimmed and one newline at the end. The live line, spinner, and pending tail are transient and are verified by each kit's tests rather than static scrollback fixtures.

Unless a case says otherwise: title `Release 1.4.0`, announced steps `Check`, `Build`, `Publish`, question `Publish 1.4.0?` between `Build` and `Publish` (Enter means no), 80 columns, TTY, Unicode glyphs.

| Case | Columns | What happens | Ending | Exit |
| --- | --- | --- | --- | --- |
| `normal` | 80 | `Check` done (`212 tests`), `Build` done (`4s`), answered `y`, `Publish` done | `done`, `1.4.0 is published.` | 0 |
| `ascii` | 80 | same as `normal`, without UTF-8 (ASCII glyph set) | `done`, `1.4.0 is published.` | 0 |
| `declined` | 80 | same as `normal`, answered `n` or Enter | `skipped`, `Nothing was published.` | 0 |
| `failed` | 40 | `Build` fails with `exit 1` and second line `src/index.ts: missing export` | `stopped`, `Nothing was published.` | 1 |
| `failed-early` | 80 | `Check` fails with `3 tests failed`; both remaining steps `not run` packed | `stopped`, `Nothing was published.` | 1 |
| `interrupted-step` | 80 | Ctrl-C while `Build` runs | `stopped`, `Nothing was published.` | 130 |
| `interrupted-question` | 80 | Ctrl-C at the question | `stopped`, `Nothing was published.` | 130 |
| `could-not-ask` | 80 | the question cannot be drawn | `skipped`, `Nothing was published.` | 0 |
| `piped` | 80 | output is not a TTY, so nothing is asked | `skipped`, `Nothing was published. Re-run with --yes.` | 0 |
| `notes` | 40 | title `Commit`, step `Commit`, 4-line note (shifted to 2 spaces after rail), 51-col raw line left unfolded, `Commit` done (`1a2b3c4`) | `done`, `1 commit created.` | 0 |
| `notes-aligned` | 54 | same as `notes` at 54 columns, the narrowest width where a note aligns with steps | `done`, `1 commit created.` | 0 |
| `plan-changed` | 80 | `check:Run the tests`, `build:Build it`, `publish:Publish it`; `Ran the tests` (`id: check`) done (`212 tests`), plan replaced with `build:Build it`, `sign:Sign it`, `publish:Publish it`, `Built it` (`id: build`) fails (`src/index.ts: missing export`) | `stopped`, `Nothing was published.` | 1 |

The note in `notes` and `notes-aligned` has four lines, the second empty:

```text
feat(parser): accept a trailing comma in every list

- keep the old error for a double comma, because scripts match on it
- see https://example.com/issues/a-very-long-address/that-cannot-fit/412
```

Its raw output is one line printed untouched:

```text
hook: lint passed, 12 files checked, nothing to fix
```

At 40 columns (`notes.40.txt`), the terminal folds that 51-column line, so the fixture holds it unfolded (`unwrapped-lines: 12`).

## Not yet specified

Styled run cases, nested or parallel steps, an inline picker on the rail, and a heavier rail for risky moments.

## Do and don't

- Do: announce the plan up front with `id:Label` so pending rows read as intent and finished rows state what happened.
- Do: capture a subprogram's output and print it with `raw`, or mark interactive subprograms with `terminal` so they never fight the live line.
- Do: close every run with `end` stating what changed (or that nothing did), and tell non-TTY callers which flag skips the prompt.
- Don't: use Nerd Font icons on the rail; wide glyphs break column alignment.
- Don't: draw a timeline for a full-screen view you stay in; use [`Steps`](../steps/spec.md) or a full-screen layout instead.
