// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: List visible English that still bypasses t() in the given files:
//          JSX text, visible attributes, label-like object properties
//          (label, title, description, placeholder...), toast/confirm
//          messages and strings returned by small label helpers. Used to
//          track what is left after scripts/i18n-extract-jsx.cjs.
// Run: node scripts/i18n-find-untranslated.cjs [--summary] <files or dirs...>
// ============================================================
const fs = require("fs")
const path = require("path")
const ts = require("typescript")

const ROOT = path.resolve(__dirname, "..")
const args = process.argv.slice(2)
const SUMMARY = args.includes("--summary")
const inputs = args.filter((a) => !a.startsWith("--"))
const VISIBLE_ATTRS = /^(placeholder|title|alt|aria-label|label|description|tooltip|hint|helperText|emptyMessage|emptyText|confirmLabel|cancelLabel|confirmText|cancelText|heading|subtitle|message|buttonText)$/
const LABEL_PROPS = /^(label|title|description|placeholder|text|message|tooltip|hint|heading|subtitle|desc|caption|cta|ctaLabel|helpText|emptyText|shortLabel|longLabel)$/
const SKIP_TAGS = new Set(["code", "pre", "kbd", "style", "script", "samp"])
const BRAND_ONLY = /^(LionBot|LionGotchi|LionGems?|LionHeart\+*|Leo|Discord|Anki|GitHub|Top\.gg|Stripe|Pomodoro|XP|ID|OK|N\/A)$/
// Translation keys ("sidebar.overview") are not English text.
const KEY_LIKE = /^[\w-]+(\.[\w-]+)+$/
const hasWords = (s) => /\p{L}{2,}/u.test(s) && !BRAND_ONLY.test(s.trim()) && !KEY_LIKE.test(s.trim())

function filesFrom(p, out = []) {
  const abs = path.resolve(ROOT, p)
  if (!fs.existsSync(abs)) return out
  if (fs.statSync(abs).isDirectory()) for (const e of fs.readdirSync(abs)) filesFrom(path.join(abs, e), out)
  else if (/\.(tsx|ts)$/.test(abs) && !abs.endsWith(".d.ts")) out.push(abs)
  return out
}

function scan(file) {
  const src = fs.readFileSync(file, "utf8")
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const found = []
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1
  const inSkip = (n) => {
    for (let p = n.parent; p; p = p.parent) if (ts.isJsxElement(p) && SKIP_TAGS.has(p.openingElement.tagName.getText(sf))) return true
    return false
  }
  const insideT = (n) => {
    for (let p = n.parent; p; p = p.parent) {
      if (ts.isCallExpression(p) && /^(t|tr|tx|ti18n|i18n\.t)$/.test(p.expression.getText(sf))) return true
      if (ts.isJsxAttribute(p) && p.name.getText(sf) === "i18nKey") return true
    }
    return false
  }
  function visit(n) {
    if (ts.isJsxText(n) && hasWords(n.text) && !inSkip(n)) found.push([line(n), "text", n.text.trim().replace(/\s+/g, " ")])
    else if (ts.isJsxAttribute(n) && n.initializer && VISIBLE_ATTRS.test(n.name.getText(sf))) {
      const init = n.initializer
      const lit = ts.isStringLiteral(init) ? init : ts.isJsxExpression(init) && init.expression && (ts.isStringLiteral(init.expression) || ts.isNoSubstitutionTemplateLiteral(init.expression)) ? init.expression : null
      if (lit && hasWords(lit.text) && !/^https?:|^\//.test(lit.text)) found.push([line(n), "attr " + n.name.getText(sf), lit.text])
    } else if (ts.isPropertyAssignment(n) && LABEL_PROPS.test(n.name.getText(sf).replace(/["']/g, ""))) {
      const v = n.initializer
      if ((ts.isStringLiteral(v) || ts.isNoSubstitutionTemplateLiteral(v)) && hasWords(v.text) && !insideT(v) && !/^(bg|text|border|from|to)-|^https?:|^\//.test(v.text)) found.push([line(n), "prop " + n.name.getText(sf), v.text])
    } else if (ts.isCallExpression(n) && n.arguments.length) {
      const c = n.expression.getText(sf)
      const a = n.arguments[0]
      if (/^(toast(\.\w+)?|alert|confirm|window\.(alert|confirm))$/.test(c) && (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a) || ts.isTemplateExpression(a)) && hasWords(a.getText(sf))) found.push([line(n), "message", a.getText(sf).slice(1, -1)])
    } else if (ts.isReturnStatement(n) && n.expression && ts.isStringLiteral(n.expression) && /\s/.test(n.expression.text) && hasWords(n.expression.text)) {
      found.push([line(n), "return", n.expression.text])
    }
    ts.forEachChild(n, visit)
  }
  visit(sf)
  return found
}

let total = 0
const rows = []
for (const f of inputs.flatMap((i) => filesFrom(i))) {
  const found = scan(f)
  if (!found.length) continue
  total += found.length
  const rel = path.relative(ROOT, f).replace(/\\/g, "/")
  rows.push([found.length, rel])
  if (!SUMMARY) for (const [l, kind, text] of found) console.log(`${rel}:${l}  [${kind}]  ${text.slice(0, 90)}`)
}
if (SUMMARY) for (const [n, rel] of rows.sort((a, b) => b[0] - a[0])) console.log(`${String(n).padStart(5)}  ${rel}`)
console.log(`${total} untranslated string(s) in ${rows.length} file(s).`)
