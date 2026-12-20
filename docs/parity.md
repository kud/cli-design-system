# Parity

Generated from `implementations.json` (spec 0.2.0) by `npm run parity`. Edit the JSON, never this file.

Spec status: a version (`v0.2.0`) means a full spec and cases; `planned` is shared vocabulary waiting for its spec; `kind-specific` is documented but not required of every implementation; `deprecated` should go.

## Feedback

| Component | Spec | shui | ink-ui | Divergence |
| --- | --- | --- | --- | --- |
| status message | planned | `shui message <type>`, `shui success\|error\|warning\|info`, `shui muted` | `StatusMessage` | Same shape, different colours (shui hard-codes ANSI 32/31/33/36). |
| badge | planned | `shui badge` | `Badge` | Colour drift as for status message. |
| pill | v0.2.0 | `shui pill` | `Pill` | Both pass the cases: fills by role, ink 0 or 231. ink-ui adds soft, outline and tonal tones; shui adds aliases (primary, major, minor, patch, danger, done) and raw 0–255 fills. |
| banner | planned | `shui banner` | `Banner` |  |
| alert (boxed, with a body) | planned | missing | `Alert` | Belongs in the shared vocabulary. |
| toast | kind-specific | missing | `Toast` (on `LayerHost`) | Full-screen only. |
| update banner | planned | missing | `UpdateBanner` |  |
| desktop notification | planned | missing | `notify` |  |
| error block (what, why, next command, raw cause) | planned | missing | missing | Hand-written everywhere today. |
| receipt (what changed, what's left, next command) | planned | partial: `shui timeline end`, `shui screen` leave receipt | partial: timeline `end()` | No standalone component on either side. |

## Layout

| Component | Spec | shui | ink-ui | Divergence |
| --- | --- | --- | --- | --- |
| heading tiers | planned | `shui section\|subtitle\|subsection`, `shui title*` | `Header` | ink-ui's Header is a screen header, not three inline tiers. |
| divider, spacer | planned | `shui divider\|hr\|spacer\|fence` | `Divider`, `Spacer` | shui's fence has no ink-ui counterpart. |
| box, panel | planned | `shui box` | `Panel` |  |
| record card | planned | `shui headline\|lead\|fields` | `Card` | shui's card is richer: headline with live spinner, lead, pills. |
| full-screen page | kind-specific | `shui screen` | `Page` | Both leave a receipt on exit. |
| tabs | planned | `shui tabs` | `Tabs`, `useTabs` |  |
| columns | planned | partial: column markup inside `shui multiselect` | `Columns` | shui has no general columns layout. |
| scroll view | kind-specific | missing | `ScrollView` |  |
| layers, modal | kind-specific | missing | `LayerHost`, `Layer` |  |
| key hints footer, key legend | planned | partial: inside the picker only | `FooterHints`, `KeyHelp`, `KeyLegend` |  |
| help, usage | planned | `shui usage` (byte-pinned fixtures) | missing | Its fixtures move here next. |

## Data

| Component | Spec | shui | ink-ui | Divergence |
| --- | --- | --- | --- | --- |
| table | planned | `shui table` | `Table`, `useTable` |  |
| row | planned | `shui row` | `SelectableRow` |  |
| key-value fields | planned | `shui fields` | `KeyValue` | Next after pill. |
| ordered and unordered list | planned | missing | `OrderedList`, `UnorderedList` |  |
| progress bar | planned | `shui progress` | `ProgressBar` |  |
| meter | planned | missing | `Meter` |  |
| hyperlink (OSC 8) | planned | `shui hyperlink`, `shui print-link` | `Link`, `hyperlink` |  |
| tree | planned | missing | missing | Glyphs already in `glyph-roles.json`. |
| diff | planned | missing | missing |  |
| sparkline | planned | missing | missing |  |

## Input

| Component | Spec | shui | ink-ui | Divergence |
| --- | --- | --- | --- | --- |
| confirm | planned | `shui confirm` | `ConfirmInput` |  |
| text input | planned | `shui input` | `TextInput` |  |
| password | planned | `shui password` | `PasswordInput` |  |
| email input | planned | missing | `EmailInput` |  |
| single choice | planned | `shui select`, `shui radio` | `Select` |  |
| multiple choice | planned | `shui multiselect` | `MultiSelect` |  |
| grouped picker with detail pane | kind-specific | `shui multiselect` (grouped, full screen) | missing | shui has the deepest version. |
| command palette, filter bar | kind-specific | missing | `CommandPalette`, `FilterBar` |  |
| switch, toggle | planned | missing | `Switch`, `Toggle`, `ToggleSwitch` |  |

## Motion

| Component | Spec | shui | ink-ui | Divergence |
| --- | --- | --- | --- | --- |
| spinner | planned | `shui spinner`, `shui loader` | `Spinner` | shui hand-types its frames; ink-ui takes them from a library. |
| timeline | planned | `shui timeline` | `createTimeline` | Shared fixtures exist; ink-ui lacks secret, plan and pending rows. Moves here next. |
| task steps | planned | `shui task-start\|task-done`, step counter | missing | Overlaps the timeline; candidate for retirement. |
| skeleton rows | planned | missing | `SkeletonBar`, `SkeletonRows` |  |
| loading screen | kind-specific | missing | `LoadingScreen` |  |
| terminal tab progress (OSC 9;4) | planned | inside `progress`, `spinner`, `timeline` | `useTerminalProgress` (not exported) |  |
| synchronised output | planned | missing | built into the renderer |  |
| motion policy (NO_MOTION, screen reader) | planned | missing | built in | shui ignores NO_MOTION. |
| typewriter, fade-in | deprecated | `shui typewriter\|fade-in` | missing | Break principle 4. |
