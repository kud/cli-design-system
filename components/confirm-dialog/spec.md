# Confirm dialog

A modal confirmation dialog for destructive or high-impact actions, composed on `Layer` with explicit confirm and cancel choices. Status `v0.8.0`.

## Purpose

Inline prompts use `ConfirmInput`; full-screen apps that need confirmation over an active screen open a `ConfirmDialog` inside `LayerHost`. For destructive actions (`tone="danger"`), the dialog defaults focus to Cancel so an accidental Enter never destroys data, marks the prompt with the warning glyph, and pairs the label with clear action words rather than colour alone.

## Anatomy

```
╭─ ⚠ Delete branch? ────────────────────╮
│                                       │
│ Delete feat/old-api from origin?      │
│ This cannot be undone.                │
│                                       │
│   [Cancel]   Delete                   │
│                                       │
│ ←→ choose  ⏎ confirm  esc cancel      │
╰───────────────────────────────────────╯
```

## Keyboard

| Key | Action |
| --- | --- |
| `←`, `→`, `Tab` | move focus between Cancel and Confirm |
| `y` / `Y` | confirm immediately (optional shortcut, disabled when `tone="danger"` requires explicit selection) |
| `n` / `N`, `Esc`, `Backspace` | cancel and close the dialog |
| `Enter` | trigger the focused action (Cancel by default on `tone="danger"`) |

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | bracketed focused button and warning glyph carry state with no escape codes |
| ASCII glyph set | `!` replaces `⚠` and ASCII box corners replace rounded borders |
| not a TTY, or `TERM=dumb` | full-screen modal requires a TTY; CLI callers must honour `--yes` or exit 2 without a TTY |

## Cases

| Case | Shows |
| --- | --- |
| `danger` | destructive confirmation with Cancel focused by default |
| `ascii` | 7-bit ASCII rendering of the confirmation dialog |

## Not yet specified

Styled run cases and custom third-button actions.
