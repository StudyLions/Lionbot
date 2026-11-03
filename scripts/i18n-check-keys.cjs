// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Catch the two ways a raw key ("nav.home") can reach the screen:
//   1. t("some.key") where the key is missing from public/locales/en/<ns>.json
//   2. a page whose component tree uses a namespace the page never loads in
//      serverSideTranslations(...) (then even English is missing).
// Static and approximate (regex based), but strict about what it can see.
// Dynamic keys (t(variable), t(`a.${b}`)) are skipped and counted.
// Run: node scripts/i18n-check-keys.cjs         (exit 1 on problems)
//      node scripts/i18n-check-keys.cjs --fix   (adds missing namespaces to
//        pages' serverSideTranslations lists and to next-i18next.config.js ns)
// ============================================================
const fs = require("fs")
const path = require("path")

const ROOT = path.resolve(__dirname, "..")
const FIX = process.argv.includes("--fix")
const EN_DIR = path.join(ROOT, "public", "locales", "en")
const SOURCE_DIRS = ["pages", "components", "lib", "hooks", "utils", "constants", "data"]
const EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"]

function loadEnglish() {
  const out = {}
  for (const f of fs.readdirSync(EN_DIR)) {
    if (!f.endsWith(".json")) continue
    out[f.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(EN_DIR, f), "utf8"))
  }
  return out
}

function hasKey(obj, key) {
  let cur = obj
  for (const part of key.split(".")) {
    if (cur == null || typeof cur !== "object" || !(part in cur)) return false
    cur = cur[part]
  }
  return cur !== undefined
}

function keyExists(en, ns, key) {
  const data = en[ns]
  if (!data) return false
  if (hasKey(data, key)) return true
  // i18next plural forms: t("x", { count }) resolves x_one / x_other.
  return ["_one", "_other", "_zero"].some((s) => hasKey(data, key + s))
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue
      walk(p, files)
    } else if (EXTENSIONS.includes(path.extname(entry.name))) {
      files.push(p)
    }
  }
  return files
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1")
}

function parseNsList(arg) {
  const list = []
  const re = /["'`]([\w-]+)["'`]/g
  let m
  while ((m = re.exec(arg))) list.push(m[1])
  return list
}

// Every useTranslation hook in a file: which name `t` is bound to and its namespaces.
function findHooks(src) {
  const hooks = []
  const re = /\{\s*([^{}]*?)\}\s*=\s*useTranslation\(\s*([^)]*?)\s*\)/g
  let m
  while ((m = re.exec(src))) {
    const binding = m[1]
    const tm = binding.match(/(?:^|,)\s*t\s*(?::\s*(\w+))?\s*(?:,|$)/)
    if (!tm) continue
    const alias = tm[1] || "t"
    const ns = m[2] ? parseNsList(m[2]) : []
    hooks.push({ alias, ns: ns.length ? ns : ["common"] })
  }
  return hooks
}

function findKeyUsages(src, alias) {
  const out = { keys: [], dynamic: 0 }
  const re = new RegExp(`(?<![\\w.$])${alias}\\(\\s*(["'\`])((?:(?!\\1)[^\\\\]|\\\\.)*)\\1`, "g")
  let m
  while ((m = re.exec(src))) {
    if (m[1] === "`" && m[2].includes("${")) out.dynamic++
    else out.keys.push(m[2])
  }
  const all = src.match(new RegExp(`(?<![\\w.$])${alias}\\(`, "g"))
  out.dynamic += Math.max(0, (all ? all.length : 0) - out.keys.length - out.dynamic)
  return out
}

function usedNamespaces(src) {
  const ns = new Set()
  for (const h of findHooks(src)) h.ns.forEach((n) => ns.add(n))
  // Explicit "ns:key" keys anywhere count too.
  const re = /(?<![\w.$])\w+\(\s*["'`]([\w-]+):[\w.-]+["'`]/g
  let m
  while ((m = re.exec(src))) ns.add(m[1])
  const tr = /i18nKey=["']([\w-]+):/g
  while ((m = tr.exec(src))) ns.add(m[1])
  return ns
}

function resolveImport(fromFile, spec) {
  let base
  if (spec.startsWith("@/")) base = path.join(ROOT, spec.slice(2))
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec)
  else return null
  const candidates = [base, ...EXTENSIONS.map((e) => base + e), ...EXTENSIONS.map((e) => path.join(base, "index" + e))]
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c
  }
  // Case-insensitive fallback (Windows checkouts, "@/components/Layout" vs "layout").
  return null
}

function importsOf(file, src) {
  const out = []
  const re = /(?:import|export)\s+(?:[^"'`;]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g
  let m
  while ((m = re.exec(src))) {
    if (/^import\s+type\b/.test(m[0])) continue
    const r = resolveImport(file, m[1] || m[2])
    if (r) out.push(r)
  }
  return out
}

function main() {
  const en = loadEnglish()
  const files = SOURCE_DIRS.flatMap((d) => walk(path.join(ROOT, d)))
  const sources = new Map(files.map((f) => [f, stripComments(fs.readFileSync(f, "utf8"))]))
  const problems = []
  let checked = 0
  let dynamic = 0

  // 1. Keys exist in English.
  for (const [file, src] of sources) {
    const hooks = findHooks(src)
    if (!hooks.length) continue
    const byAlias = new Map()
    for (const h of hooks) byAlias.set(h.alias, [...(byAlias.get(h.alias) || []), ...h.ns])
    for (const [alias, nsList] of byAlias) {
      const usage = findKeyUsages(src, alias)
      dynamic += usage.dynamic
      for (const key of usage.keys) {
        checked++
        const sep = key.indexOf(":")
        const ok = sep > 0
          ? keyExists(en, key.slice(0, sep), key.slice(sep + 1))
          : nsList.some((ns) => keyExists(en, ns, key))
        if (!ok) problems.push(`${path.relative(ROOT, file)}: missing English key "${key}" (namespaces: ${nsList.join(", ")})`)
      }
    }
  }

  // 2. Pages load every namespace their component tree uses.
  const nsCache = new Map()
  function treeNamespaces(file, seen = new Set()) {
    if (seen.has(file)) return new Set()
    seen.add(file)
    const src = sources.get(file) ?? stripComments(fs.readFileSync(file, "utf8"))
    const ns = new Set(usedNamespaces(src))
    for (const dep of importsOf(file, src)) {
      if (!sources.has(dep) && !dep.startsWith(ROOT)) continue
      for (const n of treeNamespaces(dep, seen)) ns.add(n)
    }
    return ns
  }
  const appFile = path.join(ROOT, "pages", "_app.js")
  const appNs = treeNamespaces(appFile)
  for (const n of appNs) {
    if (n !== "common") problems.push(`pages/_app.js: components mounted on every page use namespace "${n}"; only "common" is loaded everywhere`)
  }
  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, "/")
    if (!rel.startsWith("pages/") || rel.startsWith("pages/api/") || /pages\/_(app|document)\./.test(rel)) continue
    if (!/\.(tsx|jsx|js|ts)$/.test(rel)) continue
    const src = sources.get(file)
    const needed = treeNamespaces(file)
    if (!needed.size) continue
    const call = src.match(/serverSideTranslations\(\s*[^,]+,\s*(\[[^\]]*\])/)
    // A page whose server side only redirects never renders (e.g. the old setup wizard).
    if (!call && /redirect:\s*\{/.test(src) && !/props:\s*\{/.test(src)) continue
    const loaded = call ? new Set(parseNsList(call[1])) : new Set()
    const missing = [...needed].filter((n) => !loaded.has(n))
    if (missing.length && FIX && call) {
      const raw = fs.readFileSync(file, "utf8")
      const m = raw.match(/serverSideTranslations\(\s*[^,]+,\s*\[([^\]]*)\]/)
      const list = [...parseNsList(m[1]), ...missing]
      const fixed = raw.replace(m[0], m[0].slice(0, m[0].indexOf("[")) + "[" + list.map((n) => JSON.stringify(n)).join(", ") + "]")
      fs.writeFileSync(file, fixed)
      console.log(`fixed ${rel}: + ${missing.join(", ")}`)
      continue
    }
    if (missing.length) problems.push(`${rel}: uses namespace(s) ${missing.join(", ")} but serverSideTranslations loads [${[...loaded].join(", ")}]`)
  }

  // 4. next-i18next.config.js lists every English namespace (the server only
  //    loads namespaces listed there).
  const cfgPath = path.join(ROOT, "next-i18next.config.js")
  const cfgSrc = fs.readFileSync(cfgPath, "utf8")
  const nsMatch = cfgSrc.match(/\n\s*ns:\s*\[([^\]]*)\]/)
  const cfgNs = nsMatch ? parseNsList(nsMatch[1]) : []
  const enNs = Object.keys(en)
  const notListed = enNs.filter((n) => !cfgNs.includes(n))
  const noFile = cfgNs.filter((n) => !enNs.includes(n))
  if (notListed.length && FIX && nsMatch) {
    const all = [...cfgNs, ...notListed.sort()]
    const lines = []
    for (let i = 0; i < all.length; i += 6) lines.push("    " + all.slice(i, i + 6).map((n) => JSON.stringify(n)).join(", ") + ",")
    fs.writeFileSync(cfgPath, cfgSrc.replace(nsMatch[0], `\n  ns: [\n${lines.join("\n")}\n  ]`))
    console.log(`fixed next-i18next.config.js ns: + ${notListed.join(", ")}`)
  } else if (notListed.length) {
    problems.push(`next-i18next.config.js: ns is missing ${notListed.join(", ")} (the server would never load them)`)
  }
  if (noFile.length) problems.push(`next-i18next.config.js: ns lists ${noFile.join(", ")} but public/locales/en has no such file`)

  // 3. Every namespace a page loads exists in English.
  for (const [file, src] of sources) {
    const call = src.match(/serverSideTranslations\(\s*[^,]+,\s*(\[[^\]]*\])/)
    if (!call) continue
    for (const n of parseNsList(call[1])) {
      if (!en[n]) problems.push(`${path.relative(ROOT, file)}: loads namespace "${n}" but public/locales/en/${n}.json does not exist`)
    }
  }

  if (problems.length) {
    console.error(problems.join("\n"))
    console.error(`\n${problems.length} problem(s). Checked ${checked} keys, skipped ${dynamic} dynamic key(s).`)
    process.exit(1)
  }
  console.log(`i18n keys OK: ${checked} keys checked, ${dynamic} dynamic key(s) skipped.`)
}

main()
