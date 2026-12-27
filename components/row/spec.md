# Row

One line of a report that prints as it happens: what happened, to what, and what the reader needs to know about it. Status `v0.7.0`.

## Purpose

Reach for a row when a command reports item by item and cannot wait for the last one to size a table: a sync, a check, a status. The reader scans the tags down the left edge and stops where one is not like the others.

A row is not a [key-value field](../../docs/parity.md): a field states a value, a row states an outcome. It is not a table row either: its columns are fixed before the first one prints.

## Anatomy

```
  <tag>     <name>                       <detail>
                                         → <fix>
```

| Part | Value |
| --- | --- |
| indent | `spacing.indent`, two cells |
| `tag` | the outcome, a lower-case word or one state glyph, painted in the variant's role; padded to the tag column (9 cells unless the caller sets it) |
| `name` | the thing, bold; padded to the name column (28 cells unless the caller sets it) |
| `detail` | optional; what the reader needs to know, in `muted`. Where the detail is the news rather than its context (`missing`, `3 of 9 not backed up`), the caller may ask for it in the variant's role instead |
| `fix` | optional, repeatable; the next step, on a line of its own behind the arrow (`→`, `->` in ASCII), in `muted` |
| command | a fix that starts with `run: ` is a command: the arrow and `run:` are `muted`, the command is plain, so it is the part the eye lands on |

One cell separates the columns. A tag or a name longer than its column pushes what follows; it is never cut.

## Variants

The variant is the tag's colour role: `success`, `error`, `warning`, `info`, `muted`. The word carries the meaning (`added` against `differs`); the colour only repeats it.

## Width

A row asks its terminal for the width. Down a pipe there is none, and one row is one line, however long.

| Condition | Output |
| --- | --- |
| everything fits | one line; a row that fits is drawn the same at every width |
| the detail does not fit its column | it breaks at a word and hangs under its own first word |
| a fix in words does not fit | it breaks at a word and hangs under its first word, past the arrow |
| a fix that is a command does not fit | it is left whole: a command is copied, and half of one is worse than a long line |
| 60 columns or more (`width.narrow`) | each fix starts under the detail it answers |
| under 60 columns | each fix starts under the name, where a command has room to stay whole |
| the detail column is under 16 cells (`width.wrapMin`) and the detail does not fit | the name stands alone; the detail and the fixes go under it, at the name's column |

Nothing is ever broken inside a word, and nothing is cut: a row is a report, and a report that drops its reason is wrong.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | the same text, no escape codes |
| ASCII glyph set | `->` for the arrow; a caller's glyph tag is the caller's to swap |
| not a TTY | the wide form, never wrapped |

## Cases

Inputs are in [`cases/rows.json`](cases/rows.json), keyed by case. A case's `columns` is the width the row was told.

| Case | Shows |
| --- | --- |
| `fits` | one line |
| `wrapped` | a detail hanging under itself at 80 |
| `fix`, `fix-two` | fixes under the detail; a fix in words wrapping |
| `narrow-fix`, `narrow-fix-ascii` | 45 columns: the fix under the name |
| `narrow-wrapped` | 45 columns: the detail still in its column |
| `narrow-under` | 40 columns, default columns: the detail under the name |

## Not yet specified

Styled cases (the tag's role, bold name, muted detail), the 16-colour depth, and a glyph tag's own swap under ASCII.

## Do and don't

- Do: keep the detail to what the reader needs to act; the fix is where the action goes.
- Do: write a command as `run: <command>`, complete, so it can be pasted as it stands.
- Don't: paint every detail. A report where each row is loud has no row that is; keep the variant's colour for the rows that need the reader.
- Don't: put the fix after a dash on the detail (`missing — run: …`). On a narrow terminal the command is the part that falls off the line.
- Don't: pad a row by hand to line it up with the kit's. Set the column widths.
