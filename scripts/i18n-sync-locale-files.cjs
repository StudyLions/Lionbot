// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Make sure every website language has a file for every namespace
//          in public/locales/en. Missing files are created as {} (no values),
//          so the page shows English until the translation pipeline fills
//          them. Existing files are never changed. Nothing is translated here.
// Run: node scripts/i18n-sync-locale-files.cjs          (writes)
//      node scripts/i18n-sync-locale-files.cjs --check  (exit 1 if a file is missing)
// ============================================================
const fs = require("fs")
const path = require("path")
const { LOCALE_CODES, DEFAULT_LOCALE } = require("../lib/i18n/locales")

const root = path.resolve(__dirname, "..", "public", "locales")
const check = process.argv.includes("--check")
const namespaces = fs
  .readdirSync(path.join(root, DEFAULT_LOCALE))
  .filter((f) => f.endsWith(".json"))
  .sort()

const missing = []
for (const code of LOCALE_CODES) {
  if (code === DEFAULT_LOCALE) continue
  const dir = path.join(root, code)
  for (const file of namespaces) {
    const target = path.join(dir, file)
    if (fs.existsSync(target)) continue
    missing.push(path.relative(process.cwd(), target))
    if (!check) {
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(target, "{}\n")
    }
  }
}

if (check && missing.length) {
  console.error(`Missing locale files (run node scripts/i18n-sync-locale-files.cjs):\n  ${missing.join("\n  ")}`)
  process.exit(1)
}
console.log(check ? "All locale files present." : `Created ${missing.length} empty locale file(s).`)
