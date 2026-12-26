# Command palette

A launcher: a query line over a list of commands, one cursor, `enter` runs the row under it. Status `v0.6.0`.

## Purpose

Reach for a command palette when the reader knows roughly what they want and the tool has more commands than a menu can show: a bare command that opens on its own command tree, or a `ctrl+k` layer over a full-screen tool. Typing must find the right row first; the list is there for the reader who does not know the name yet.

It is not a [picker](../../patterns/picker/pattern.md): nothing is ticked, and leaving runs one command or none.

## Anatomy

```
 › <query>
 ────────────────────────────────────────────
  <GROUP>
 ❯ <name>    <description>             <trail>
   <name>    <description>             <trail>

 ────────────────────────────────────────────
 <key hints>                         <counter>
```

| Part | Value |
| --- | --- |
| prompt | `›` in `accent`, then the query; a placeholder in `muted` while it is empty |
| rules | one under the prompt, one above the footer, in `dim`, inset by one cell each side |
| group heading | the group's name in capitals, bold on the default foreground, drawn only while the query is empty; a blank row parts one group from the next |
| pointer | the `pointer` glyph in `accent`, on the cursor row only |
| name | the command; bold on the cursor row and nowhere else |
| description | what the command does, in `muted` |
| trail | where the command lives (an umbrella, a path), in `muted`, flush with the right margin |
| key hints | the keys, declared by the host, key in the default foreground and word in `muted` |
| counter | in `muted`, at the right of the footer line |

Accent marks two things on this screen: the prompt and the pointer. A heading is a plain bold word: hue is kept for state.

## Rows

A row is one line, in three columns.

- **Name.** Every description starts in the same column, two cells after the widest name of the whole list, not of the rows shown: the column does not move while a query narrows the list.
- **Description.** It takes the room the other two leave. One that does not fit ends in the `ellipsis` glyph; it never wraps, so a row budget is a count of rows.
- **Trail.** Right-aligned. While the list is grouped, the heading already names the group, so the trail carries only what lies below it (`account`); in a flat list it carries the whole path (`config › account`). Under 60 columns it is not drawn and the description keeps the room.

On a full page the row area keeps its height when a query leaves fewer rows, so the footer stays on the bottom edge. A layer over another screen shrinks to its rows instead.

## Ranking

While a query is typed the list is flat, best match first. A command's name decides before anything said about it.

| Rank | The query | `log` finds |
| --- | --- | --- |
| 1 | is the name | `log` |
| 2 | starts the name | `logs`, `login` |
| 3 | is inside the name | `changelog` |
| 4 | is inside a keyword or the group's name | `audit`, keyed `log` |
| 5 | is inside the description | `events`, "Search the event log" |
| 6 | has its letters in the name, in order | `lookup-org` |

- Matching ignores case and the spaces around the query.
- Letters in order are followed through the name only. Across a description they match almost anything, and the list stops narrowing.
- Inside a rank the tool's own order stands. A tool settles its ties by the order it lists its commands in, a daily command before a nested setting, say.
- An empty query shows every command, grouped.

## Match emphasis

The cells that earned a row its rank are underlined and bold: a shape and a weight, never a tint alone. They are marked in the column that earned the rank: the name for ranks 1, 2, 3 and 6, the description for rank 5. A keyword is not drawn, so at rank 4 the trail is marked when it holds the query, and otherwise nothing is.

This is the one bold outside the cursor row. It covers the matched cells only; the cursor row is still the only row whose whole name is bold, and it carries the pointer.

## Counter

Idle, the counter is the cursor's position in the list (`1 of 12`). While a query narrows the list it counts the matches against every command (`6 of 12`, `0 of 12`). A layer over another screen may leave it out until its list scrolls.

## Keyboard

Typing edits the query, and the cursor returns to the first row each time it changes. `↑` `↓` move the cursor; letters never do, they are the query. `enter` runs the cursor row. `esc` goes back one level: with a query it empties the query and the palette stays, with none it leaves. The footer says which: `esc clear` while there is a query, `esc quit` (or `esc close` for a layer) once there is none. `ctrl-c` leaves at once. With no row to run, `enter` does nothing.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | the same text. The pointer still marks the cursor row and the order still says which row matched best; with no escape codes at all, bold and underline go too, so no cell is marked |
| ASCII glyph set | the pointer and the prompt are `>`, the rules `-`, the ellipsis `...`; the host declares its hints in ASCII (`up/down`, `enter`) |
| not a TTY, or `TERM=dumb` | the palette never opens: the command prints its usage and exits 2 |
| under 60 columns | no trail; the description ends in the ellipsis sooner; the name is never cut while the description still has room to give |

## Not yet specified

Declared, not yet specified: styled cases (the run notation has no underline yet), a case under 60 columns (cases are 80 columns wide for now), the bordered layer, row markers, the empty state's error tone, a light ground.

## Do and don't

- Do: keep a description to what the command does. Its flags belong to its usage, not to its row.
- Do: give every command a description. A bare name in a list of described ones reads as broken.
- Don't: tint the matched letters without underlining them. A hue alone is not a mark.
- Don't: wrap a description onto a second line. Cut it.
- Don't: say the count twice, in the list and in the footer.

## Cases

[`cases/`](cases): the same twelve invented commands ([`commands.json`](cases/commands.json)) in four states. Each case has:

- `<case>.md`: the input as flat front-matter (`query`, `rows`, `colour`, `glyphs`, `ground`) and a sentence of intent.
- `<case>.80.txt`: the expected plain output at 80 columns, the primary contract. The file ends with one newline that is not part of the output, and no line ends in spaces.

In every case the palette is a full page 80 columns wide, the name column is as wide as the widest of the twelve names, and the trail is the command's `path` while the list is grouped and `group › path` once it is flat.
