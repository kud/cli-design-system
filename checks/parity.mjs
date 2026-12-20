import { readFileSync, writeFileSync } from "node:fs"

const root = new URL("../", import.meta.url)
const { parity, spec } = JSON.parse(readFileSync(new URL("implementations.json", root)))

export const renderParity = () => {
  const lines = [
    "---",
    "title: Parity",
    "description: Every component, its counterpart in each kit, and where they diverge.",
    "---",
    "",
    `Generated from \`implementations.json\` (spec ${spec}) by \`npm run parity\`. Edit the JSON, never this file.`,
    "",
    "Spec status: a version (`v0.2.0`) means a full spec and cases; `planned` is shared vocabulary waiting for its spec; `kind-specific` is documented but not required of every implementation; `deprecated` should go. Accessibility lists each kit's known gaps against [`foundations/accessibility.md`](../foundations/accessibility.md); `not audited` means nobody has checked yet.",
  ]
  for (const group of [...new Set(parity.map((row) => row.group))]) {
    lines.push("", `## ${group}`, "", "| Component | Spec | shui | ink-ui | Divergence | Accessibility |", "| --- | --- | --- | --- | --- | --- |")
    for (const row of parity.filter((r) => r.group === group))
      lines.push(`| ${row.component} | ${row.spec} | ${row.shui} | ${row.inkUi} | ${row.notes} | ${row.accessibility} |`)
  }
  return lines.join("\n") + "\n"
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL("docs/parity.mdx", root), renderParity())
  console.log(`docs/parity.mdx: ${parity.length} components`)
}
