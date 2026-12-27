# Tabs

A strip of views over the same screen, one of them active. Status `v0.7.0`: the collapsed form. The strip itself is drawn by both kits and described here; its styled cases come later.

## Purpose

Reach for tabs when one screen holds several lists the reader moves between and each can say how much it holds. Full screen only: a strip that scrolls away is a heading.

## Anatomy

The strip, when it fits:

```
<label> <count>  <label> <count>  <label> <count>
───────
```

Collapsed, when it does not:

```
‹ <label> <count> ›                 <place> · <warning tab> · <warning tab>
  ───────
```

| Part | Value |
| --- | --- |
| `label` | the active one bold in `accent`, the others `dim` |
| `count` | how much the tab holds; `(2)` in plain text. A tab that warns carries the warning glyph and its number inside its count: `(2 ⚠ 1)` |
| gap | two cells between tabs |
| rule | glyph literal `rule`, in `accent`, under the active label and no wider than it |
| `‹`, `›` | the arrows of the collapsed form, `dim`; `<` and `>` in ASCII. Both are always drawn: the strip is a ring, so each leads somewhere |
| `place` | `tab 3 of 7`, `dim`, flush with the right edge |
| `warning tab` | a tab the reader cannot see that warns: its label `dim`, then the `warning` glyph and its number in `warning` |
| ` · ` | between the parts of the trail, `dim` |

## Width

Tabs measure themselves against the width they are given; there is no breakpoint. A strip that fits is drawn whole, at any width.

When the strip does not fit, it collapses to the active tab, and the trail at the right edge says what the hidden tabs would have: where the reader is, and which tabs need them. Two cells at least separate the tab from the trail. What gives way, in this order, as the room shrinks:

1. the word `tab`: `3 of 7`;
2. the warning tabs, from the last: counted instead of named, `+1 ⚠` after the ones still named, `⚠ 2 tabs` when none is;
3. the place, which goes before a warning is lost: `QA ⚠ 1` says more than `3 of 7`;
4. the warnings, when not even their count fits: the place comes back alone;
5. the trail, whole;
6. the label, cut with the `ellipsis` literal.

The place is never `3/7`: a slash inside a count already means "a sample of". The active tab's own warning is in its count and is not repeated in the trail. A trail is dropped part by part, never cut mid-word.

A kit may fold a tab to its icon and count before collapsing, where its tabs carry icons. Folding is kind-specific and not part of these cases.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | the same text; the active tab is told by the rule under it, and collapsed by being the only one |
| ASCII glyph set | `<` `>` for the arrows, `-` for the rule, `!` for the warning |
| not a TTY | nothing: tabs belong to a full screen, and a full screen needs a terminal |
| width unknown | the strip, whole: a kit never collapses on a guess |

## Keyboard

`←` and `→` (and `h`, `l`) move to the previous and next tab and wrap at both ends. Collapsed or not, the keys are the same: the arrows on screen are what the keys do.

## Cases

The tabs are in [`cases/tabs.json`](cases/tabs.json); a case names its set, its active tab and its `columns`.

| Case | Shows |
| --- | --- |
| `strip` | the whole strip, a wide terminal |
| `collapsed` | 45 columns, nothing warning |
| `collapsed-warning` | a hidden tab warns |
| `collapsed-active-warns` | the active tab warns: not repeated |
| `collapsed-word-gives-way` | steps 1 and 2 |
| `collapsed-place-gives-way` | step 3 |
| `collapsed-place-alone` | step 4 |
| `collapsed-bare` | step 5 |

## Not yet specified

Styled cases, ASCII and Unicode-glyph cases, the cut label (step 6), groups and their divider, markers, the folded form.

## Do and don't

- Do: give every tab a count when any has one, so the strip reads as one row of figures.
- Do: mark a tab that needs the reader with `warning`; it is the one thing a collapsed strip keeps of a hidden tab.
- Don't: shorten labels to make a strip fit. The collapsed form keeps the label whole and loses the tabs the reader is not on.
- Don't: scroll the strip sideways. A tab half off the edge reads as a rendering fault.
