# Steps

A vertical sequence of steps showing where each one stands: an install, a deploy, or a set of checks. Status `v0.8.0`.

## Purpose

Reach for Steps when a view already knows the stages of a process and renders their live states together (for example, a PR's health checks or a deployment pipeline). Unlike a streaming timeline, Steps is presentational: the host holds the array of states and re-renders as they change.

## Anatomy

```
  ✓ Build application        1.2s
  ⠋ Run test suite
  ⚠ Check bundle budget      +4 KB
  ✗ Publish artefact         403
  - Notify channel           skipped
  ◌ Clean temporary files
```

| State | Glyph (Unicode) | Glyph (ASCII) | Role |
| --- | --- | --- | --- |
| `success` | `✓` | `+` | `success` |
| `running` | spinner frame | ASCII spinner | `info`, label bold |
| `warning` | `⚠` | `!` | `warning` |
| `error` | `✗` | `x` | `error` |
| `skipped` | `-` | `-` | `muted`, label dim |
| `pending` | `◌` | `.` | `pending`, label dim |

Six distinct shapes ensure every state reads without colour. An optional trailing `detail` renders in `muted`.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | six distinct glyphs carry every state with no escape codes |
| ASCII glyph set | `+`, `x`, `!`, `-`, `.` and an ASCII frame replace Unicode marks |
| not a TTY, or `NO_MOTION=1` | the running step holds a still frame instead of spinning |

## Cases

| Case | Shows |
| --- | --- |
| `mixed` | all six states in Unicode with trailing details |
| `ascii` | 7-bit ASCII marks with motion off |

## Not yet specified

Styled run cases and live spinner frame timing.
