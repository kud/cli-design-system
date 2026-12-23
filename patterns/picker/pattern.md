---
status: draft
surface: fullscreen
composes: [full-screen-page, heading-tiers, pill, divider, multiple-choice, key-hints-footer, receipt]
sequence: 01 → 02
no-color: twins
ascii: pending
non-tty: none
keyboard: list
---

# Picker

Choose, then leave a receipt inline. What a bare command opens on a TTY when it needs a choice the flags didn't give.

## Intent

The reader stays here only as long as it takes to pick. One cursor row, selection shown by a glyph, keys declared at the bottom. Leaving always prints a line inline, because the alternate screen takes everything on it when it closes.

## Components

| Component | Role |
| --- | --- |
| `full-screen-page` | the alternate screen and its frame |
| `heading-tiers`, `pill` | the command, what is being chosen, the environment |
| `divider` | the rules above the list and above the footer |
| `multiple-choice` | the list: pointer (`accent`) and bold on the cursor row only, `●` (`success`) ticked, `○` (`muted`) not; a secondary column (a provider, an owner) in `secondary` |
| `key-hints-footer` | the keys, declared, never invented per tool |
| `receipt` | the inline line left after leaving |

## Frames

| Frame | Shows | Regions (line → component) |
| --- | --- | --- |
| `01-choose` | one of three ticked, cursor on it | 1 `heading-tiers`, 2 `divider`, 3–5 `multiple-choice`, 9 `divider`, 10 `key-hints-footer` |
| `02-cancelled` | the line left inline after `esc` | 1 `receipt` |

`01-choose-no-color` is its `NO_COLOR` twin.

Accent marks two things on this screen, never more: the pointer and a production pill. A list whose rows carry an environment fills the pill on the cursor row only (the [pill's](../../components/pill/spec.md) adjacent-rows rule); the other rows show the word in inked bold (`text`, an explicit foreground), and a non-production environment is `muted` text. A group heading that says secrets were exposed is in `error`, the same role the list view uses for them. On a bar-framed screen the title, step indicator and key hints follow the bar pair (`bar`, `barMuted`) in [the system's Bars rule](../../foundations/system.md#interaction-model).

On `enter` the picker hands over to a guided flow instead of `02-cancelled`.

## Keyboard

`↑` `↓` (and `k` `j`) move, `space` ticks, `enter` acts, `esc` or `q` cancels, `ctrl-c` cancels too. Every key is in the footer. Focus is the pointer glyph plus bold, never a highlight colour alone; ticking is a glyph change (`○` to `●`). Leaving by any key restores the screen and prints the receipt inline.

## Degradation

- No TTY or `TERM=dumb`: the picker never opens. The command prints usage and exits 2.
- `NO_COLOR`: the twin. Pointer, ticks and bold carry focus and selection.
- 40 columns (`01-choose.40` and its twin): the page is 39 cells, the pill stays on the right of the heading, list columns close to two-cell gaps and then the last column truncates with `…`, and the key hints wrap between pairs, never inside one. `02-cancelled` follows the receipt's 40-column rule; its frame is pending.

## To become stable

Cases for `full-screen-page`, `heading-tiers`, `divider`, `multiple-choice`, `key-hints-footer` and `receipt`.
