# How the system fits together

The concepts every other file leans on: four layers, one interaction model, one set of states, and the rules frames follow.

## Four layers

| Layer | What it is | Lives in | Checked by |
| --- | --- | --- | --- |
| Foundations | colour roles, glyph roles, grid, motion, performance budgets, principles, accessibility | `principles.md`, `foundations/` | lightness gap, contrast, glyph roles exist in `@kud/glyphs` |
| Components | one thing a reader sees: pill, timeline, confirm, receipt | `components/<name>/spec.md`, `cases/` | cases: plain, styled, no state collision, degradation declared |
| Patterns | components composed into a screen or a flow, for one job | `patterns/<name>/pattern.md`, `frames/` | frame checks, below |
| Screens | a real tool's output | the tool's own repository, drawn by a kit | the kit renders from fixtures; never in this spec |

Each layer only uses the one above it. A pattern never introduces a colour, a glyph or a layout of its own. If a frame needs something no component has, that is a missing component, and it is specified here before any kit builds it.

A pattern may land as `status: draft` before its components are specified: the wireframes then drive the component backlog. It becomes `stable` only once every component it composes has cases, and every display setting that changes its text has a frame.

## Interaction model

- **Surface.** Inline by default: it prints, survives scrollback and ends on a receipt. Full screen only for something you stay in (picking, navigating, watching), and leaving it always prints a receipt inline.
- **Focus.** Full screen only: one cursor row, marked by the pointer glyph and bold. Only the cursor row is bold: the other rows stay at regular weight, so bold keeps meaning "here". Selection is a glyph, `○` in `muted` unticked and `●` in `success` ticked, never a highlight alone or a box (`□`, `■`). Keys are declared in a key-hints footer, never invented per tool, and there is always a way out.
- **Inked bold, opt-in.** Bold is bare by default: the terminal draws it, bold colour included, so a reader who set one (an orange, a bright white) keeps it. A kit also offers inked bold, asked for per use: bold with an explicit foreground, `text` (252) unless the caller names another role. Use it where a tool wants its own colour to win over the terminal's bold colour, say a name that must not compete with the accent. It never becomes a kit's default, and existing bold is never switched to it silently. Inked bold emits a real foreground, `38;5;N` at 256 colours or `38;2;R;G;B` in truecolour (at 16 colours, the role's `30`–`37` or `90`–`97`), never `39` or no colour: a terminal applies its bold colour to bold on the default foreground, and `39` is the default foreground, so bold with `39` is still repainted.
- **Bars.** A full screen may frame itself with a bar at the top (the command, and on the right a step indicator) and one at the bottom (the key hints), each a full-width row filled with `track`. On a bar, text is `bar` or `barMuted`, never a ground role: the title and every key in `bar` (the title bold), the words between keys and the steps not yet reached in `barMuted`, the current step in `bar`. A ground role such as `dim` drops under 4.5:1 on `track`.
- **One live region.** The spinner sits in the icon slot and becomes the result glyph in the same cell. Nothing else moves while it runs.
- **Narrow.** Every component declares what it does when it does not fit, and a cut it makes is its own, at a word: a terminal that wraps a line cuts it wherever the edge falls. A component that can measure what it draws against the width it has does that, with no breakpoint ([tabs](../components/tabs/spec.md) collapse when the strip does not fit, at whatever width that is). One that prints as it goes and cannot measure the whole takes its narrow form under `width.narrow`, 60 columns ([row](../components/row/spec.md)). Prose wraps at a word and hangs under its own first word; a column narrower than `width.wrapMin`, 16 cells, is not wrapped into, and what it held moves under the line. A command to copy is never broken. Down a pipe there is no width: nothing is wrapped.
- **Degradation.** Every frame has to read under `NO_COLOR`, with ASCII glyphs, without a TTY and at the 40-column floor. With `NO_MOTION`, no TTY or a screen reader, only the last frame prints, which is why the last frame of every pattern has to stand on its own.

## States

One vocabulary across every layer, from `foundations/tokens.json`: `done`, `failed`, `warning`, `info`, `pending`, `running` (a spinner), plus `skipped` from the glyph literals. Each is a glyph, a lower-case word and a colour role, in that order of importance. Patterns add no states: they only show transitions, such as `pending → running → done | failed`.

## Frames

A frame is a whole screen in the same two formats the cases use: `<name>.<columns>.txt`, the plain text, and an optional `<name>.<columns>.styled.txt` in [styled runs](../docs/styled-runs.md). Frames are numbered in the order they appear; `pattern.md` gives the sequence and its branches (`01 → 02 → (03 | 04)`).

- **The plain frame is the design.** At most as many columns as its name says, one trailing newline, no trailing spaces.
- **The styled frame paints the same cells.** Its text equals the plain frame, and every index it uses is a colour role or an ink.
- **No line ends in spaces,** inside a run or out. A padded label at the end of a line is trimmed, run included.
- **One plain frame per display setting that changes the text.** A pill prints `[PROD]` under `NO_COLOR`, so a frame with a pill has a `<name>-no-color.<columns>.txt` twin. A setting that leaves the text alone needs no twin, and `pattern.md` says so (`no-color: unchanged`). A draft may leave a setting `pending` while the components that would change it have no cases.
- **Invented content only.** Frames use a fictional tool (`acme`) and fictional data.

`pattern.md` front-matter declares `status`, `surface`, `composes`, `sequence`, how it handles `no-color` and `ascii` (`twins`, `unchanged` or `pending`), the frames that print without a TTY (`non-tty`), and `keyboard` (`none` for output-only patterns). An interactive pattern, any full screen or one that composes an input, also has a `## Keyboard` section.

Once a component is specified, the stronger check follows: each region's text must match one of that component's cases. It tightens itself as components arrive.
