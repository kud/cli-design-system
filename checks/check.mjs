import { readFileSync, readdirSync, existsSync } from "node:fs"
import { renderParity } from "./parity.mjs"

const root = new URL("../", import.meta.url)
const read = (path) => readFileSync(new URL(path, root), "utf8")
const failures = []
const fail = (message) => failures.push(message)

const tokens = JSON.parse(read("foundations/tokens.json"))
const roles = JSON.parse(read("foundations/glyph-roles.json"))

const glyphsPath = new URL("node_modules/@kud/glyphs/glyphs.json", root)
if (!existsSync(glyphsPath)) fail("@kud/glyphs is not installed: run npm install")
else {
  const json = JSON.parse(readFileSync(glyphsPath, "utf8"))
  const names = new Set(Object.keys(json.glyphs ?? json))
  for (const [role, name] of Object.entries(roles.roles))
    if (!names.has(name)) fail(`glyph role ${role}: "${name}" is not in @kud/glyphs`)
}

const lightness = (hex) => {
  const channel = (i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const y = 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2)
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y
}
const { roles: colorRoles, rules } = tokens.color
for (const [a, b] of rules.distinctByLightness) {
  const gap = Math.abs(lightness(colorRoles[a].hex) - lightness(colorRoles[b].hex))
  if (gap < rules.minLightnessGap) fail(`${a} and ${b} differ by L* ${gap.toFixed(1)}, under ${rules.minLightnessGap}`)
  // At 16 colours the hues are the theme's, so lightness can't be measured: the pair must at least not share an index.
  if (colorRoles[a].ansi16 === colorRoles[b].ansi16) fail(`${a} and ${b} share ansi16 ${colorRoles[a].ansi16}, so the 16-colour depth draws them alike`)
}
// At 256 colours, indices 0 to 15 are the terminal palette, which themes repaint: a ratio measured on
// their nominal hex is not what the reader sees. Roles, inks and fills use the fixed 16 to 255.
const PALETTE = 16
const cubeHex = (n) => {
  const level = (v) => (v ? 55 + v * 40 : 0)
  const rgb = n < 232 ? [Math.floor((n - 16) / 36), Math.floor((n - 16) / 6) % 6, (n - 16) % 6].map(level) : Array(3).fill(8 + (n - 232) * 10)
  return `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`.toUpperCase()
}
for (const [group, entries] of [["role", colorRoles], ["ink", tokens.color.ink]])
  for (const [name, value] of Object.entries(entries)) {
    if (value.ansi256 == null) continue
    if (value.ansi256 < PALETTE || value.ansi256 > 255) { fail(`${group} ${name}: ansi256 ${value.ansi256} is a palette index (0–15), which themes repaint; use 16–255`); continue }
    if (group === "ink" && cubeHex(value.ansi256) !== value.hex.toUpperCase()) fail(`ink ${name}: index ${value.ansi256} is ${cubeHex(value.ansi256)}, not ${value.hex}`)
  }
// Inked bold has to name a real foreground: an ink that falls back to the default (SGR 39) is repainted by a terminal's bold colour.
const inkedBold = tokens.emphasis.inkedBold
if (inkedBold) {
  const ink = colorRoles[inkedBold.defaultInk]
  if (!ink) fail(`emphasis.inkedBold.defaultInk "${inkedBold.defaultInk}" is not a colour role`)
  else if (ink.ansi256 == null || ink.ansi16 == null) fail(`emphasis.inkedBold.defaultInk "${inkedBold.defaultInk}" needs an ansi256 and an ansi16 index: a missing one falls back to SGR 39, which a terminal's bold colour repaints`)
}
for (const state of Object.values(tokens.states)) {
  if (!colorRoles[state.color]) fail(`state colour "${state.color}" is not a colour role`)
  if (state.glyph && !roles.roles[state.glyph]) fail(`state glyph "${state.glyph}" is not a glyph role`)
}

const RUN_LINE = /^(\{(fg=\d+)?( ?bg=\d+)?( ?b)?\}[^{}]+\{\/\}|[^{}]+)*$/
const checkRuns = (styled, path, depth) => {
  styled.split("\n").forEach((line, i) => {
    const at = `${path}:${i + 1}`
    if (!RUN_LINE.test(line)) return fail(`${at}: not valid run notation`)
    if (depth === "ansi256")
      for (const [, attr, n] of line.matchAll(/(fg|bg)=(\d+)/g))
        if (+n < PALETTE) fail(`${at}: ${attr}=${n} is a palette index (0–15), which themes repaint; use 16–255`)
    const runs = [...line.matchAll(/\{([^}/][^}]*)\}[^{}]*\{\/\}/g)]
    for (let r = 1; r < runs.length; r++)
      if (runs[r][1] === runs[r - 1][1] && runs[r].index === runs[r - 1].index + runs[r - 1][0].length)
        fail(`${at}: two adjacent runs share {${runs[r][1]}}; merge them`)
    if (/ (\{\/\})?$/.test(line)) fail(`${at}: a line never ends in spaces, inside a run or out`)
  })
}
const checkPlainLines = (plain, path) =>
  plain.replace(/\n$/, "").split("\n").forEach((line, i) => {
    if (/ $/.test(line)) fail(`${path}:${i + 1}: trailing spaces`)
  })

const frontMatter = (text, file) => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text)
  if (!match) { fail(`${file}: no front-matter`); return {} }
  return Object.fromEntries(match[1].split("\n").map((line) => line.split(/:\s*/, 2)))
}

for (const component of readdirSync(new URL("components/", root))) {
  const dir = `components/${component}/cases/`
  if (!existsSync(new URL(`components/${component}/spec.md`, root))) fail(`${component}: no spec.md`)
  const seen = new Map()
  for (const file of readdirSync(new URL(dir, root)).filter((f) => f.endsWith(".md"))) {
    const name = file.slice(0, -3)
    const props = frontMatter(read(dir + file), dir + file)
    for (const key of ["colour", "glyphs", "ground"]) if (!props[key]) fail(`${dir}${file}: missing ${key}`)
    // A case is drawn at 80 columns unless it says otherwise: the narrow forms are cases too.
    const columns = props.columns ?? "80"
    if (!/^[1-9]\d*$/.test(columns)) { fail(`${dir}${file}: columns must be a number, got "${columns}"`); continue }
    const plainPath = `${dir}${name}.${columns}.txt`
    if (!existsSync(new URL(plainPath, root))) { fail(`${plainPath}: missing`); continue }
    const plain = read(plainPath)
    const unwrapped = new Set(
      (props["unwrapped-lines"] ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          if (!/^[1-9]\d*$/.test(s)) fail(`${dir}${file}: unwrapped-lines must list 1-based line numbers, got "${s}"`)
          return +s
        }),
    )
    plain.replace(/\n$/, "").split("\n").forEach((line, i) => {
      if (!unwrapped.has(i + 1) && [...line].length > +columns) fail(`${plainPath}:${i + 1}: ${[...line].length} columns, the case says ${columns}`)
    })
    if (!plain.endsWith("\n") || plain.endsWith("\n\n")) fail(`${plainPath}: must end with exactly one newline`)
    checkPlainLines(plain, plainPath)
    const env = `${props.colour}/${props.glyphs}/${props.ground}`
    const key = `${env}:${plain}`
    if (seen.has(key)) fail(`state collision in ${component}: ${seen.get(key)} and ${name} print the same plain text`)
    seen.set(key, name)
    const styledPath = `${dir}${name}.${columns}.styled.txt`
    if (existsSync(new URL(styledPath, root))) {
      const styled = read(styledPath).replace(/\n$/, "")
      checkRuns(styled, styledPath, props.colour)
      if (styled.replace(/\{[^}]*\}/g, "") !== plain.replace(/\n$/, "")) fail(`${styledPath}: its text differs from the plain case`)
    }
  }
}

// Contrast (WCAG 2.2): every text role on each enforced background, and every pill ink on its fill.
const luminance = (hex) => {
  const channel = (i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2)
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const { contrast: contrastRule } = rules
const waived = new Map(contrastRule.waivers.map((w) => [w.pair, w]))
const pairs = []
for (const [ground, bg] of Object.entries(tokens.color.backgrounds))
  for (const [role, value] of Object.entries(colorRoles))
    if (!contrastRule.nonText.includes(role)) pairs.push({ pair: `${role} on ${ground}`, ratio: contrast(value.hex, bg.hex), enforced: bg.enforced, ground })
// A full-screen bar draws its text on track: measure it on track's hex and on the fixed value of its 256-colour index.
const track = colorRoles.track
for (const role of contrastRule.onTrack ?? []) {
  if (!colorRoles[role]) { fail(`contrast.onTrack names "${role}", which is not a colour role`); continue }
  for (const ground of new Set([track.hex.toUpperCase(), cubeHex(track.ansi256)]))
    pairs.push({ pair: `${role} on track ${ground}`, ratio: contrast(colorRoles[role].hex, ground), enforced: true })
}
for (const [fill, ink] of Object.entries(contrastRule.pillInk))
  pairs.push({ pair: `${ink} on ${fill} (pill)`, ratio: contrast(tokens.color.ink[ink].hex, colorRoles[fill].hex), enforced: true })
const pending = {}
for (const { pair, ratio, enforced, ground } of pairs) {
  if (ratio >= contrastRule.minText) { if (waived.has(pair)) fail(`contrast waiver "${pair}" is stale: it now reaches ${ratio.toFixed(2)}:1`); continue }
  if (!enforced) { (pending[ground] ??= []).push(`${pair.split(" ")[0]} ${ratio.toFixed(2)}`); continue }
  if (waived.has(pair)) continue
  fail(`contrast: ${pair} is ${ratio.toFixed(2)}:1, under ${contrastRule.minText}:1`)
}
for (const pair of waived.keys()) if (!pairs.some((p) => p.pair === pair)) fail(`contrast waiver "${pair}" names no pair`)
const notes = []
if (waived.size) notes.push(`contrast waived, open decisions: ${[...waived.keys()].join("; ")}`)
for (const [ground, list] of Object.entries(pending)) notes.push(`contrast on ${ground} (reported, not enforced): ${list.length} roles under ${contrastRule.minText}:1`)

// Component vocabulary: specified components, plus every row of the parity matrix by its short name.
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const parityRows = JSON.parse(read("implementations.json")).parity
const vocabulary = new Map()
for (const row of parityRows)
  for (const part of row.component.replace(/\s*\(.*\)$/, "").split(/,\s*/)) vocabulary.set(slug(part), row)
const specified = (name) => existsSync(new URL(`components/${name}/cases/`, root))

// Component specs: degradation declared for NO_COLOR, ASCII and no TTY; inputs declare their keys.
for (const component of readdirSync(new URL("components/", root))) {
  const specPath = `components/${component}/spec.md`
  if (!existsSync(new URL(specPath, root))) continue
  const spec = read(specPath)
  const degradation = /^## Degradation\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(spec)?.[1] ?? ""
  if (!degradation) fail(`${specPath}: no Degradation section`)
  for (const condition of ["NO_COLOR", "ASCII", "TTY"])
    if (degradation && !degradation.includes(condition)) fail(`${specPath}: Degradation does not cover ${condition}`)
  if (vocabulary.get(component)?.group === "Input" && !/^## Keyboard$/m.test(spec)) fail(`${specPath}: an input needs a Keyboard section`)
}

// Patterns: components composed into screens and flows, as ordered frames.
const glyphs = existsSync(glyphsPath) ? JSON.parse(readFileSync(glyphsPath, "utf8")) : {}
const glyphTable = glyphs.glyphs ?? glyphs
const nerd = (role) => String.fromCodePoint(parseInt(glyphTable[roles.roles[role]]?.nerd ?? "0", 16))
const roleGlyphs = new Set(Object.keys(roles.roles).map(nerd))
const caps = new RegExp(`[${nerd("pillCapLeft")}${nerd("pillCapRight")}]`)
const paletteIndices = new Set([...Object.values(colorRoles), ...Object.values(tokens.color.ink)].map((c) => c.ansi256).filter((n) => n != null))
const interactive = ["confirm", "multiple-choice", "single-choice", "text-input", "password", "email-input"]
const patternMeta = (text, file) => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text)
  if (!match) { fail(`${file}: no front-matter`); return {} }
  return Object.fromEntries(match[1].split("\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()]))
}
const list = (value) => (value ?? "").replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).filter(Boolean)

const patternsDir = new URL("patterns/", root)
for (const pattern of existsSync(patternsDir) ? readdirSync(patternsDir) : []) {
  const base = `patterns/${pattern}/`
  if (!existsSync(new URL(`${base}pattern.md`, root))) { fail(`${pattern}: no pattern.md`); continue }
  const doc = read(`${base}pattern.md`)
  const meta = patternMeta(doc, `${base}pattern.md`)
  const at = `${base}pattern.md`
  for (const key of ["status", "surface", "composes", "sequence", "no-color", "ascii", "non-tty", "keyboard"])
    if (!meta[key]) fail(`${at}: missing ${key}`)
  if (!["draft", "stable"].includes(meta.status)) fail(`${at}: status is draft or stable`)
  if (!["inline", "fullscreen"].includes(meta.surface)) fail(`${at}: surface is inline or fullscreen`)
  const composes = list(meta.composes)
  for (const name of composes) {
    if (specified(name)) continue
    const row = vocabulary.get(name)
    if (!row) fail(`${at}: composes "${name}", which is neither specified nor in implementations.json`)
    else if (meta.status === "stable") fail(`${at}: stable, but "${name}" has no cases yet (${row.spec})`)
  }
  for (const setting of ["no-color", "ascii"]) {
    if (!["twins", "unchanged", "pending"].includes(meta[setting])) fail(`${at}: ${setting} is twins, unchanged or pending`)
    if (meta[setting] === "pending" && meta.status === "stable") fail(`${at}: a stable pattern has no pending ${setting} frames`)
  }
  const needsKeys = meta.surface === "fullscreen" || composes.some((c) => interactive.includes(c))
  if (needsKeys && (meta.keyboard === "none" || !/^## Keyboard$/m.test(doc))) fail(`${at}: interactive, so it declares keyboard and has a Keyboard section`)

  const framesDir = new URL(`${base}frames/`, root)
  const files = existsSync(framesDir) ? readdirSync(framesDir) : []
  if (!files.length) fail(`${base}frames/: no frames`)
  const names = new Set()
  for (const file of files) {
    const m = /^(.+)\.(\d+)(\.styled)?\.txt$/.exec(file)
    const path = `${base}frames/${file}`
    if (!m) { fail(`${path}: frames are <name>.<columns>.txt or <name>.<columns>.styled.txt`); continue }
    const [, name, columns, styledSuffix] = m
    const text = read(path)
    if (!text.endsWith("\n") || text.endsWith("\n\n")) fail(`${path}: must end with exactly one newline`)
    if (styledSuffix) {
      const plainFile = `${base}frames/${name}.${columns}.txt`
      if (!existsSync(new URL(plainFile, root))) { fail(`${path}: no plain frame beside it`); continue }
      const styled = text.replace(/\n$/, "")
      checkRuns(styled, path, "ansi256")
      if (styled.replace(/\{[^}]*\}/g, "") !== read(plainFile).replace(/\n$/, "")) fail(`${path}: its text differs from the plain frame`)
      for (const [, , n] of styled.matchAll(/(fg|bg)=(\d+)/g)) if (!paletteIndices.has(+n)) fail(`${path}: index ${n} is not a colour role or an ink`)
      if (name.endsWith("-no-color")) fail(`${path}: a NO_COLOR frame has no styled twin`)
      continue
    }
    names.add(name)
    checkPlainLines(text, path)
    text.replace(/\n$/, "").split("\n").forEach((line, i) => {
      if ([...line].length > +columns) fail(`${path}:${i + 1}: ${[...line].length} columns, over ${columns}`)
      for (const ch of line) if (/[\uE000-\uF8FF]/.test(ch) && !roleGlyphs.has(ch)) fail(`${path}:${i + 1}: U+${ch.codePointAt(0).toString(16).toUpperCase()} is not a glyph role`)
    })
    if (name.endsWith("-no-color") && caps.test(text)) fail(`${path}: pill caps under NO_COLOR`)
  }
  for (const name of names) {
    if (name.endsWith("-no-color")) continue
    const hasCaps = caps.test(read(`${base}frames/${name}.80.txt`))
    if (hasCaps && meta["no-color"] === "unchanged") fail(`${at}: no-color is unchanged, but ${name} has pills, which change under NO_COLOR`)
    if (hasCaps && meta["no-color"] === "twins" && !names.has(`${name}-no-color`)) fail(`${base}frames/${name}: its text changes under NO_COLOR, so it needs ${name}-no-color`)
  }
  const nonTty = list(meta["non-tty"])
  if (nonTty.includes("none") && meta.surface !== "fullscreen") fail(`${at}: only a full-screen pattern prints nothing without a TTY`)
  for (const name of nonTty) if (name !== "none" && !names.has(name)) fail(`${at}: non-tty names ${name}, which is not a frame`)
}

if (read("docs/parity.md") !== renderParity()) fail("docs/parity.md is stale: run npm run parity")

if (failures.length) {
  for (const message of failures) console.error(`✗ ${message}`)
  process.exit(1)
}
for (const note of notes) console.log(`· ${note}`)
console.log("✓ spec checks pass")
