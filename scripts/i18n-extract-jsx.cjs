// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Move visible English text in React pages/components into
//          next-i18next: JSX text, visible attributes (placeholder, title,
//          aria-label, alt, label...), <Layout SEO={{ title, description }}>,
//          string branches inside JSX ({x ? "On" : "Off"}) and toast / confirm
//          messages. The English text goes to public/locales/en/<ns>.json
//          under "<ComponentName>.<slug>", and the code calls t().
//
//          Safety rules (anything else is left as it is and reported):
//           - only inside React components (a hook is added at the top of the
//             component: const { t } = useTranslation("<ns>"));
//           - a component used as a plain function (items.map(Row)) is skipped;
//           - values put into a sentence ({{name}}) must be typed string or
//             number by the TypeScript checker; anything else splits the text;
//           - sentences with simple inline tags (<b>, <strong>, <code>, <a>...)
//             become one <Trans> string so translators see the whole sentence;
//           - text inside <code>, <pre>, <kbd>, <style>, <script> is not touched;
//           - files that already call useTranslation are skipped.
//          Uses the project's tsconfig and the installed TypeScript.
//
// Run: node scripts/i18n-extract-jsx.cjs [--dry] <files...>
//      Namespace per file: pages/dashboard/servers/[id]/x.tsx -> server-x,
//      pages/dashboard/x.tsx -> dashboard-x, shared components -> dashboard /
//      server, components mounted in pages/_app -> common (see nsForFile).
// ============================================================
const fs = require("fs")
const path = require("path")
const ts = require("typescript")

const ROOT = path.resolve(__dirname, "..")
const EN_DIR = path.join(ROOT, "public", "locales", "en")
const args = process.argv.slice(2)
const DRY = args.includes("--dry")
const NS_OVERRIDE = (args.find((a) => a.startsWith("--ns=")) || "").slice(5) || null
const files = args.filter((a) => !a.startsWith("--")).map((f) => path.resolve(ROOT, f))

const VISIBLE_ATTRS = new Set([
  "placeholder", "title", "alt", "aria-label", "aria-description", "aria-valuetext", "label", "description",
  "tooltip", "hint", "helperText", "helpText", "emptyMessage", "emptyText", "emptyTitle", "emptyDescription",
  "confirmLabel", "cancelLabel", "confirmText", "cancelText", "heading", "subtitle", "subheading", "message",
  "buttonText", "buttonLabel", "ctaLabel", "ctaText", "loadingText", "saveLabel", "badge", "caption",
])
const SEO_PROPS = new Set(["title", "description"])
const NO_TOUCH_TAGS = new Set(["code", "pre", "kbd", "style", "script", "samp"])
const INLINE_TAGS = new Set(["b", "strong", "em", "i", "u", "code", "span", "small", "a", "mark", "kbd", "sup", "sub", "s"])
const BRAND_ONLY = /^(LionBot|LionGotchi|LionGems?|LionHeart\+*|Leo|Discord|Anki|GitHub|Top\.gg|Stripe|Pomodoro|XP|ID|OK|N\/A)$/
const TOAST_OBJECTS = new Set(["toast"])
const TOAST_METHODS = new Set(["success", "error", "info", "warning", "message", "loading"])
const DIALOG_FUNCS = new Set(["alert", "confirm"])
// Only setters whose names say they hold a message. Values that look like codes
// ("not_found", "loading") are never touched.
const STATE_SETTER = /^set[A-Z]?\w*(Error|ErrorMessage|ErrorMsg|Message|Msg|Notice|Warning|Feedback|Hint)$/
const CODE_LIKE = /^[a-z0-9_.:\/-]+$/

const ENTITIES = { amp: "&", apos: "'", quot: '"', lt: "<", gt: ">", nbsp: " ", middot: "·", mdash: "—", ndash: "–", hellip: "…", rarr: "→", larr: "←", times: "×", copy: "©", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", bull: "•", trade: "™", reg: "®", deg: "°", plusmn: "±", check: "✓" }
function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    return ENTITIES[e] ?? m
  })
}
const hasLetters = (s) => /\p{L}/u.test(s)

// Babel's JSX whitespace rule: trim each line except where it touches the
// neighbouring code on the same line; drop empty lines; join with one space.
function cleanJsxText(raw) {
  const lines = raw.split(/\r\n|\n|\r/)
  let lastNonEmpty = 0
  lines.forEach((l, i) => { if (/[^ \t]/.test(l)) lastNonEmpty = i })
  let out = ""
  lines.forEach((line, i) => {
    const isFirst = i === 0
    const isLast = i === lines.length - 1
    let trimmed = line.replace(/\t/g, " ")
    if (!isFirst) trimmed = trimmed.replace(/^[ ]+/, "")
    if (!isLast) trimmed = trimmed.replace(/[ ]+$/, "")
    if (trimmed) {
      if (i !== lastNonEmpty) trimmed += " "
      out += trimmed
    }
  })
  return out
}

function camelSlug(text) {
  const words = text
    .normalize("NFKD")
    .replace(/[^\x00-\x7f]/g, "")
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 5)
  if (!words.length) return "text"
  const s = words.map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join("")
  return (/^[0-9]/.test(s) ? "n" + s : s).slice(0, 40)
}

function nsForFile(file, importers) {
  if (NS_OVERRIDE) return NS_OVERRIDE
  const rel = path.relative(ROOT, file).replace(/\\/g, "/")
  const pageNs = (p) => {
    let m = p.match(/^pages\/dashboard\/servers\/\[id\]\/(.+)\.tsx$/)
    if (m) return "server-" + (m[1] === "index" ? "overview" : m[1].replace(/\//g, "-"))
    m = p.match(/^pages\/dashboard\/(.+)\.tsx$/)
    if (m) {
      const name = m[1].replace(/\/index$/, "").replace(/\[listId\]/, "board").replace(/\//g, "-")
      return "dashboard-" + (name === "index" ? "overview" : name)
    }
    return null
  }
  const own = pageNs(rel)
  if (own) return own
  const users = importers(file)
  if (users.app) return "common"
  const pages = [...users.pages].map((p) => path.relative(ROOT, p).replace(/\\/g, "/"))
  const dashPages = pages.filter((p) => p.startsWith("pages/dashboard/"))
  if (dashPages.length === 1 && pages.length === 1) return pageNs(dashPages[0])
  if (dashPages.length && dashPages.every((p) => p.startsWith("pages/dashboard/servers/[id]/"))) return "server"
  return "dashboard"
}

// ---------- import graph (who imports a component) ----------
function buildImporters() {
  const exts = [".tsx", ".ts", ".jsx", ".js"]
  const all = []
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) { if (e.name !== "node_modules" && e.name !== "api" && !e.name.startsWith(".")) walk(p) }
      else if (exts.includes(path.extname(e.name))) all.push(p)
    }
  }
  for (const d of ["pages", "components", "lib", "hooks"]) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d))
  const deps = new Map()
  const resolve = (from, spec) => {
    let base
    if (spec.startsWith("@/")) base = path.join(ROOT, spec.slice(2))
    else if (spec.startsWith(".")) base = path.resolve(path.dirname(from), spec)
    else return null
    for (const c of [base, ...exts.map((e) => base + e), ...exts.map((e) => path.join(base, "index" + e))]) {
      if (fs.existsSync(c) && fs.statSync(c).isFile()) return path.normalize(c)
    }
    return null
  }
  for (const f of all) {
    const src = fs.readFileSync(f, "utf8")
    const out = new Set()
    const re = /(?:import|export)\s+(?:[^"'`;]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g
    let m
    while ((m = re.exec(src))) { const r = resolve(f, m[1] || m[2]); if (r) out.add(r) }
    deps.set(path.normalize(f), out)
  }
  const pageFiles = all.filter((f) => /[\\/]pages[\\/]/.test(f) && !/[\\/]pages[\\/]_(app|document)\./.test(f)).map(path.normalize)
  const appFile = path.normalize(path.join(ROOT, "pages", "_app.js"))
  const reach = new Map()
  const closure = (start) => {
    if (reach.has(start)) return reach.get(start)
    const seen = new Set([start]); const stack = [start]
    while (stack.length) { const f = stack.pop(); for (const d of deps.get(f) || []) if (!seen.has(d)) { seen.add(d); stack.push(d) } }
    reach.set(start, seen); return seen
  }
  return (file) => {
    const n = path.normalize(file)
    const pages = new Set(pageFiles.filter((p) => p !== n && closure(p).has(n)))
    return { pages, app: closure(appFile).has(n) }
  }
}

// ---------- TypeScript program ----------
function createProgram() {
  const cfgPath = path.join(ROOT, "tsconfig.json")
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, ROOT)
  const roots = [...files, path.join(ROOT, "next-env.d.ts"), path.join(ROOT, "react-i18next.d.ts")].filter((f) => fs.existsSync(f))
  return ts.createProgram(roots, { ...parsed.options, noEmit: true })
}

function isPrimitiveType(checker, node) {
  const type = checker.getTypeAtLocation(node)
  const ok = (t) => {
    const f = t.flags
    if (f & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BigIntLike)) return true
    return false
  }
  if (type.isUnion()) return type.types.every(ok)
  return ok(type)
}

// ---------- per-file transform ----------
function transformFile(program, checker, file, ns, report) {
  const sf = program.getSourceFile(file)
  if (!sf) { report.push(`${rel(file)}: not in program`); return null }
  const text = sf.getFullText()
  if (/useTranslation\(/.test(text)) { report.push(`${rel(file)}: already uses useTranslation, skipped`); return null }

  const edits = [] // { start, end, text }
  const consumed = new Set() // inline elements folded into a <Trans> sentence
  const keys = {} // group -> { key: value }
  const valueToKey = new Map() // group|value -> key
  const hooksNeeded = new Map() // component fn node -> alias
  let usesTrans = false
  const skipped = []

  // Components used as plain functions can't hold hooks.
  const nonJsxUse = new Set()
  ;(function scan(n) {
    if (ts.isIdentifier(n) && /^[A-Z]/.test(n.text)) {
      const p = n.parent
      const isTag = (ts.isJsxOpeningElement(p) || ts.isJsxSelfClosingElement(p) || ts.isJsxClosingElement(p)) && p.tagName === n
      const isDecl = (ts.isFunctionDeclaration(p) || ts.isVariableDeclaration(p)) && p.name === n
      const isExport = ts.isExportAssignment(p) || ts.isExportSpecifier(p)
      const isType = ts.isTypeReferenceNode(p) || ts.isPropertyAccessExpression(p) && p.name === n
      const isImport = ts.isImportSpecifier(p) || ts.isImportClause(p)
      const isMemoArg = ts.isCallExpression(p) && /^(memo|forwardRef|React\.memo|React\.forwardRef)$/.test(p.expression.getText(sf))
      if (!isTag && !isDecl && !isExport && !isType && !isImport && !isMemoArg) nonJsxUse.add(n.text)
    }
    ts.forEachChild(n, scan)
  })(sf)

  function componentOf(node) {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isClassDeclaration(p) || ts.isClassExpression(p)) return null
      if (!(ts.isFunctionDeclaration(p) || ts.isFunctionExpression(p) || ts.isArrowFunction(p))) continue
      let name = p.name && p.name.text
      if (!name) {
        let q = p.parent
        if (ts.isCallExpression(q) && /^(memo|forwardRef|React\.memo|React\.forwardRef)$/.test(q.expression.getText(sf))) q = q.parent
        if (ts.isVariableDeclaration(q) && ts.isIdentifier(q.name)) name = q.name.text
        else if (ts.isExportAssignment(q)) name = "Default"
      }
      if (name && /^[A-Z]/.test(name)) {
        if (nonJsxUse.has(name)) return null
        if (!p.body) return null
        return { fn: p, name }
      }
    }
    return null
  }

  function aliasFor(comp) {
    if (hooksNeeded.has(comp.fn)) return hooksNeeded.get(comp.fn)
    const declared = new Set()
    ;(function scan(n) {
      if ((ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isBindingElement(n) || ts.isFunctionDeclaration(n)) && n.name && ts.isIdentifier(n.name)) declared.add(n.name.text)
      ts.forEachChild(n, scan)
    })(comp.fn)
    let alias = "t"
    for (const cand of ["t", "tr", "tx", "ti18n"]) { if (!declared.has(cand)) { alias = cand; break } }
    hooksNeeded.set(comp.fn, alias)
    return alias
  }

  function addKey(group, value) {
    const g = (keys[group] = keys[group] || {})
    const id = group + "|" + value
    if (valueToKey.has(id)) return valueToKey.get(id)
    let base = camelSlug(value), k = base, i = 2
    while (g[k] !== undefined && g[k] !== value) k = base + i++
    g[k] = value
    valueToKey.set(id, k)
    return k
  }

  function insideNoTouch(node) {
    for (let p = node.parent; p; p = p.parent) {
      if (ts.isJsxElement(p)) {
        const tag = p.openingElement.tagName.getText(sf)
        if (NO_TOUCH_TAGS.has(tag)) return true
      }
    }
    return false
  }

  const jsString = (s) => JSON.stringify(s)
  function tCall(alias, group, value, params) {
    const key = addKey(group, value)
    const p = params && params.length ? `, { ${params.map(([n, e]) => (n === e ? n : `${n}: ${e}`)).join(", ")} }` : ""
    return `${alias}(${jsString(group + "." + key)}${p})`
  }

  // Replace string-literal leaves inside an expression (ternaries, &&, ||, ??)
  function literalLeaves(expr, out) {
    if (ts.isParenthesizedExpression(expr)) return literalLeaves(expr.expression, out)
    if (ts.isConditionalExpression(expr)) { literalLeaves(expr.whenTrue, out); literalLeaves(expr.whenFalse, out); return }
    if (ts.isBinaryExpression(expr) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(expr.operatorToken.kind)) {
      literalLeaves(expr.right, out); if (expr.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken) literalLeaves(expr.left, out); return
    }
    if ((ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) && hasLetters(expr.text) && !BRAND_ONLY.test(expr.text.trim())) out.push(expr)
  }

  // Source text of an expression with its string leaves translated.
  function exprWithLeaves(expr, alias, group) {
    const leaves = []
    literalLeaves(expr, leaves)
    let s = expr.getText(sf)
    const base = expr.getStart(sf)
    for (const leaf of leaves.sort((a, b) => b.getStart(sf) - a.getStart(sf))) {
      const v = leaf.text.trim()
      const lead = leaf.text.match(/^\s*/)[0], trail = leaf.text.match(/\s*$/)[0]
      let call = tCall(alias, group, v)
      if (lead || trail) call = `${jsString(lead)} + ${call} + ${jsString(trail)}`
      s = s.slice(0, leaf.getStart(sf) - base) + call + s.slice(leaf.getEnd() - base)
    }
    return { text: s, changed: leaves.length > 0 }
  }

  function paramName(expr, used) {
    let n = "value"
    let e = expr
    while (ts.isParenthesizedExpression(e) || ts.isNonNullExpression(e)) e = e.expression
    if (ts.isIdentifier(e)) n = e.text
    else if (ts.isPropertyAccessExpression(e)) n = e.name.text
    else if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression)) {
      let o = e.expression.expression
      while (ts.isCallExpression(o) && ts.isPropertyAccessExpression(o.expression)) o = o.expression.expression
      if (ts.isIdentifier(o)) n = o.text
      else if (ts.isPropertyAccessExpression(o)) n = o.name.text
    } else if (ts.isCallExpression(e) && ts.isIdentifier(e.expression)) n = "value"
    if (!/^[A-Za-z_]\w*$/.test(n) || /^(t|tr|tx|ti18n|lng|ns|context|defaultValue|returnObjects)$/.test(n)) n = "value"
    let out = n, i = 2
    while (used.has(out)) out = n + i++
    used.add(out)
    return out
  }

  // ---- JSX children runs ----
  function handleChildren(parent, children) {
    if (insideNoTouch(children[0] || parent)) return
    const comp = children.length ? componentOf(children[0]) : null
    let run = []
    const flush = () => { if (run.length) processRun(run, comp); run = [] }
    for (const child of children) {
      const kind = classify(child)
      if (kind === "break") { flush(); continue }
      if (kind === "leaf") { flush(); leafOnly(child.expression, componentOf(child)); continue }
      run.push({ node: child, kind })
    }
    flush()
  }

  function classify(child) {
    if (ts.isJsxText(child)) return "text"
    if (ts.isJsxExpression(child)) {
      const e = child.expression
      if (!e) return "break" // {/* comment */}
      if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return "literal"
      if (ts.isJsxElement(e) || ts.isJsxSelfClosingElement(e) || ts.isJsxFragment(e)) return "break"
      let u = e
      while (ts.isParenthesizedExpression(u)) u = u.expression
      // {cond && "Text"} can render false/0; React hides those, a sentence would not.
      if (ts.isBinaryExpression(u) && u.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return "leaf"
      if (isPrimitiveType(checker, e)) return "expr"
      return "leaf"
    }
    if (ts.isJsxElement(child)) {
      const tag = child.openingElement.tagName.getText(sf)
      const okChild = (c) => {
        if (ts.isJsxText(c)) return true
        if (!ts.isJsxExpression(c) || !c.expression) return false
        const e = c.expression
        if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) return true
        let u = e
        while (ts.isParenthesizedExpression(u)) u = u.expression
        if (ts.isBinaryExpression(u) && u.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return false
        return isPrimitiveType(checker, e)
      }
      const filled = child.children.some((c) => (ts.isJsxText(c) && /\S/.test(c.text)) || ts.isJsxExpression(c))
      if (INLINE_TAGS.has(tag) && filled && child.children.every(okChild)) return "inline"
    }
    return "break"
  }

  function processRun(run, comp) {
    // Trim pure-whitespace items at both ends (they stay in place).
    while (run.length && run[0].kind === "text" && !/\S/.test(cleanJsxText(run[0].node.text))) run.shift()
    while (run.length && run[run.length - 1].kind === "text" && !/\S/.test(cleanJsxText(run[run.length - 1].node.text))) run.pop()
    if (!run.length) return
    // Pieces of the sentence.
    const pieces = []
    for (const item of run) {
      if (item.kind === "text") pieces.push({ t: "text", s: decodeEntities(cleanJsxText(item.node.text)) })
      else if (item.kind === "literal") pieces.push({ t: "text", s: item.node.expression.text })
      else if (item.kind === "expr") pieces.push({ t: "expr", node: item.node.expression })
      else pieces.push({ t: "inline", node: item.node })
    }
    const textOnly = pieces.filter((p) => p.t === "text").map((p) => p.s).join("") +
      pieces.filter((p) => p.t === "inline").map((p) => p.node.children.map((c) => (ts.isJsxText(c) ? c.text : "")).join("")).join("")
    if (!hasLetters(textOnly)) {
      // Maybe expressions with translatable string leaves ({x ? "On" : "Off"}).
      for (const p of pieces) if (p.t === "expr") leafOnly(p.node, comp)
      return
    }
    const onlyText = pieces.filter((p) => p.t !== "text" || /\S/.test(p.s))
    if (onlyText.length === 1 && onlyText[0].t === "text" && BRAND_ONLY.test(onlyText[0].s.trim())) return
    if (!comp) { skipped.push(`line ${lineOf(run[0].node)}: "${textOnly.trim().slice(0, 50)}" (not inside a component)`); return }
    const alias = aliasFor(comp)
    const group = comp.name
    const used = new Set()
    const params = []
    const components = []
    let value = ""
    for (const p of pieces) {
      if (p.t === "text") value += p.s
      else if (p.t === "expr") {
        const n = paramName(p.node, used)
        const inner = exprWithLeaves(p.node, alias, group)
        params.push([n, inner.text])
        value += `{{${n}}}`
      } else {
        const idx = components.length
        const el = p.node
        consumed.add(el)
        const attrs = el.openingElement.attributes.getText(sf)
        components.push(`c${idx}: <${el.openingElement.tagName.getText(sf)}${attrs ? " " + attrs : ""} />`)
        let inner = ""
        for (const c of el.children) {
          if (ts.isJsxText(c)) inner += decodeEntities(cleanJsxText(c.text))
          else if (ts.isStringLiteral(c.expression) || ts.isNoSubstitutionTemplateLiteral(c.expression)) inner += c.expression.text
          else {
            const n = paramName(c.expression, used)
            params.push([n, exprWithLeaves(c.expression, alias, group).text])
            inner += `{{${n}}}`
          }
        }
        value += `<c${idx}>${inner}</c${idx}>`
      }
    }
    const lead = value.match(/^\s*/)[0]
    const trail = value.match(/\s*$/)[0]
    value = value.trim().replace(/\s+/g, " ")
    let replacement
    if (components.length) {
      usesTrans = true
      const key = addKey(group, value)
      const vals = params.length ? ` values={{ ${params.map(([n, e]) => (n === e ? n : `${n}: ${e}`)).join(", ")} }}` : ""
      replacement = `<Trans t={${alias}} i18nKey=${jsString(group + "." + key)} components={{ ${components.join(", ")} }}${vals} />`
    } else {
      replacement = `{${tCall(alias, group, value, params)}}`
    }
    if (lead) replacement = `{" "}` + replacement
    if (trail) replacement = replacement + `{" "}`
    const start = run[0].node.getStart(sf, false)
    // JsxText getStart skips nothing; use pos for text to include leading spaces we re-emit.
    const s0 = run[0].kind === "text" ? run[0].node.pos : start
    const e0 = run[run.length - 1].node.end
    // Preserve the original line breaks around the run for readability.
    const before = text.slice(s0, e0).match(/^\s*/)[0].includes("\n") ? text.slice(s0, e0).match(/^\s*/)[0] : ""
    const after = text.slice(s0, e0).match(/\s*$/)[0].includes("\n") ? text.slice(s0, e0).match(/\s*$/)[0] : ""
    edits.push({ start: s0, end: e0, text: before + replacement.replace(/^\{" "\}/, before ? "" : `{" "}`).replace(/\{" "\}$/, after ? "" : `{" "}`) + after })
  }

  function leafOnly(expr, comp) {
    const leaves = []
    literalLeaves(expr, leaves)
    if (!leaves.length) return
    if (!comp) { skipped.push(`line ${lineOf(expr)}: string in expression (not inside a component)`); return }
    const alias = aliasFor(comp)
    for (const leaf of leaves) {
      const v = leaf.text.trim()
      const lead = leaf.text.match(/^\s*/)[0], trail = leaf.text.match(/\s*$/)[0]
      let call = tCall(alias, comp.name, v)
      if (lead || trail) call = `${jsString(lead)} + ${call} + ${jsString(trail)}`
      edits.push({ start: leaf.getStart(sf), end: leaf.getEnd(), text: call })
    }
  }

  function templateToCall(tpl, comp) {
    // `Delete ${name}?` -> t("Group.key", { name })
    const alias = aliasFor(comp)
    const used = new Set()
    const params = []
    let value = tpl.head.text
    for (const span of tpl.templateSpans) {
      if (!isPrimitiveType(checker, span.expression)) return null
      const n = paramName(span.expression, used)
      params.push([n, exprWithLeaves(span.expression, alias, comp.name).text])
      value += `{{${n}}}` + span.literal.text
    }
    if (!hasLetters(value.replace(/\{\{[^}]+\}\}/g, ""))) return null
    return tCall(alias, comp.name, value.trim(), params)
  }

  function handleStringArg(node, comp, where) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const v = node.text.trim()
      if (!hasLetters(v) || BRAND_ONLY.test(v)) return
      if (where === "message" && CODE_LIKE.test(v)) return
      if (!comp) { skipped.push(`line ${lineOf(node)}: ${where} "${v.slice(0, 50)}" (not inside a component)`); return }
      edits.push({ start: node.getStart(sf), end: node.getEnd(), text: tCall(aliasFor(comp), comp.name, v) })
    } else if (ts.isTemplateExpression(node)) {
      if (!comp) { skipped.push(`line ${lineOf(node)}: ${where} template (not inside a component)`); return }
      const call = templateToCall(node, comp)
      if (call) edits.push({ start: node.getStart(sf), end: node.getEnd(), text: call })
      else skipped.push(`line ${lineOf(node)}: ${where} template with non-text values`)
    } else {
      const leaves = []
      literalLeaves(node, leaves)
      if (leaves.length) leafOnly(node, comp)
    }
  }

  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1

  function visit(node) {
    if (consumed.has(node)) return
    if (ts.isJsxElement(node)) {
      const tag = node.openingElement.tagName.getText(sf)
      if (!NO_TOUCH_TAGS.has(tag)) handleChildren(node, node.children)
    } else if (ts.isJsxFragment(node)) {
      handleChildren(node, node.children)
    }
    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(sf)
      const comp = componentOf(node)
      if (VISIBLE_ATTRS.has(name)) {
        const init = node.initializer
        if (ts.isStringLiteral(init)) {
          const v = decodeEntities(init.text).trim()
          if (hasLetters(v) && !BRAND_ONLY.test(v) && !/^https?:|^\/|^[\w.-]+@/.test(v)) {
            if (!comp) skipped.push(`line ${lineOf(init)}: ${name}="${v.slice(0, 40)}" (not inside a component)`)
            else edits.push({ start: init.getStart(sf), end: init.getEnd(), text: `{${tCall(aliasFor(comp), comp.name, v)}}` })
          }
        } else if (ts.isJsxExpression(init) && init.expression) {
          handleStringArg(init.expression, comp, name)
        }
      } else if (name === "SEO" && ts.isJsxExpression(node.initializer) && node.initializer.expression && ts.isObjectLiteralExpression(node.initializer.expression)) {
        for (const prop of node.initializer.expression.properties) {
          if (ts.isPropertyAssignment(prop) && SEO_PROPS.has(prop.name.getText(sf))) handleStringArg(prop.initializer, comp, "SEO." + prop.name.getText(sf))
        }
      }
      return // attribute values are handled; don't descend into them as children
    }
    if (ts.isCallExpression(node) && node.arguments.length) {
      const callee = node.expression
      let isMsg = false
      if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression) && TOAST_OBJECTS.has(callee.expression.text) && TOAST_METHODS.has(callee.name.text)) isMsg = true
      if (ts.isIdentifier(callee) && (TOAST_OBJECTS.has(callee.text) || DIALOG_FUNCS.has(callee.text) || STATE_SETTER.test(callee.text))) isMsg = true
      if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression) && callee.expression.text === "window" && DIALOG_FUNCS.has(callee.name.text)) isMsg = true
      if (isMsg) handleStringArg(node.arguments[0], componentOf(node), "message")
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)

  if (!edits.length) return { file, ns, keys, skipped, changed: false }

  // Hooks at the top of each component that now uses t().
  for (const [fn, alias] of hooksNeeded) {
    const hook = `const { t${alias === "t" ? "" : ": " + alias} } = useTranslation(${jsString(ns)})`
    const body = fn.body
    if (ts.isBlock(body)) {
      const bodyText = text.slice(body.getStart(sf), body.getEnd())
      const indentMatch = text.slice(0, body.statements.length ? body.statements[0].getStart(sf) : body.getEnd()).match(/\n([ \t]*)[^\n]*$/)
      const indent = body.statements.length ? (indentMatch ? indentMatch[1] : "  ") : "  "
      edits.push({ start: body.getStart(sf) + 1, end: body.getStart(sf) + 1, text: `\n${indent}// AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)\n${indent}${hook}` + (bodyText.startsWith("{\n") || bodyText.startsWith("{\r\n") ? "" : "\n") })
    } else {
      edits.push({ start: body.getStart(sf), end: body.getStart(sf), text: `{\n  // AI-MODIFIED (2026-11-03): visible text via t()\n  ${hook}\n  return ` })
      edits.push({ start: body.getEnd(), end: body.getEnd(), text: `\n}` })
    }
  }

  // Import after the last import declaration.
  const lastImport = [...sf.statements].filter(ts.isImportDeclaration).pop()
  const importLine = `\n// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/${ns}.json\nimport { ${usesTrans ? "Trans, " : ""}useTranslation } from "next-i18next"\n// --- END AI-MODIFIED ---`
  const at = lastImport ? lastImport.getEnd() : 0
  edits.push({ start: at, end: at, text: importLine })

  // Apply edits back to front; drop edits nested inside others.
  edits.sort((a, b) => b.start - a.start || b.end - a.end)
  let out = text
  let lastStart = Infinity
  for (const e of edits) {
    if (e.end > lastStart && e.start !== e.end) continue
    out = out.slice(0, e.start) + e.text + out.slice(e.end)
    if (e.start !== e.end) lastStart = e.start
  }
  return { file, ns, keys, skipped, changed: true, out }
}

const rel = (f) => path.relative(ROOT, f).replace(/\\/g, "/")

function mergeKeys(ns, keys) {
  const p = path.join(EN_DIR, ns + ".json")
  const data = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {}
  for (const [group, entries] of Object.entries(keys)) {
    data[group] = data[group] || {}
    for (const [k, v] of Object.entries(entries)) {
      if (data[group][k] !== undefined && data[group][k] !== v) throw new Error(`${ns}.${group}.${k} already exists with other text`)
      data[group][k] = v
    }
  }
  if (!DRY) fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n")
}

function main() {
  const importers = buildImporters()
  const program = createProgram()
  const checker = program.getTypeChecker()
  const report = []
  const nsKeys = new Map()
  let total = 0
  for (const file of files) {
    const ns = nsForFile(file, importers)
    const res = transformFile(program, checker, file, ns, report)
    if (!res) continue
    const count = Object.values(res.keys).reduce((a, g) => a + Object.keys(g).length, 0)
    total += count
    report.push(`${rel(file)} -> ${ns}: ${count} string(s)${res.skipped.length ? `, ${res.skipped.length} left` : ""}`)
    for (const s of res.skipped) report.push(`    left: ${s}`)
    if (res.changed) {
      if (!DRY) fs.writeFileSync(file, res.out)
      const merged = nsKeys.get(ns) || {}
      for (const [g, entries] of Object.entries(res.keys)) {
        merged[g] = merged[g] || {}
        for (const [k, v] of Object.entries(entries)) {
          if (merged[g][k] !== undefined && merged[g][k] !== v) {
            // Same component name in two files of one namespace: keep both.
            let i = 2; while (merged[g][k + "_" + i] !== undefined) i++
            throw new Error(`key clash ${ns}.${g}.${k} in ${rel(file)}; rename the component group`)
          }
          merged[g][k] = v
        }
      }
      nsKeys.set(ns, merged)
    }
  }
  for (const [ns, keys] of nsKeys) mergeKeys(ns, keys)
  console.log(report.join("\n"))
  console.log(`${DRY ? "[dry run] " : ""}${total} string(s) moved to t() in ${nsKeys.size} namespace(s).`)
}

main()
