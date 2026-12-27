# Tree

A hierarchical listing of parent and child items such as an epic over its issues or a directory tree. Status `v0.8.0`.

## Purpose

Tree draws nested items with aligned box-drawing connectors in `dim`. A collapsed branch prints `+N` beside its label so a folded branch never reads as a leaf. Tree is presentational; a helper flattens visible rows in reading order so hosts can drive a cursor over it cleanly.

## Anatomy

```
src
├─ components
│  ├─ button.tsx
│  └─ modal.tsx
└─ theme (+3)
```

Connectors use `glyph-roles.json` literals (`├─`, `└─`, `│`) in Unicode and `|-`, `\`-`, `|` in ASCII.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | connectors and `+N` folded counts remain intact |
| ASCII glyph set | `|-`, `\`-`, and `|` keep identical column alignment |
| not a TTY, or `TERM=dumb` | plain text with no escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `nested` | expanded nested branch alongside a folded sibling |
| `ascii` | 7-bit ASCII tree connectors with aligned columns |

## Not yet specified

Styled run cases and interactive expand/collapse keybindings.
