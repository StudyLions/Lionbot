// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Make Tailwind classes follow the reading direction, so Hebrew
//          (dir="rtl") mirrors the layout. Rewrites physical classes to their
//          logical twins. In left-to-right languages the result is identical
//          (margin-inline-start == margin-left), so English does not change.
//
//            ml-* mr-* pl-* pr-*        -> ms-* me-* ps-* pe-*
//            left-* right-*             -> start-* end-*
//            border-l* border-r*        -> border-s* border-e*
//            rounded-l/r/tl/tr/bl/br*   -> rounded-s/e/ss/se/es/ee*
//            text-left text-right       -> text-start text-end
//            float-left float-right     -> float-start float-end
//            space-x-* / divide-x*      -> adds rtl:space-x-reverse / rtl:divide-x-reverse
//            <ChevronRight|ChevronLeft|ArrowRight|ArrowLeft|Chevrons*> icons
//                                       -> adds rtl:-scale-x-100 (mirrored arrows)
//
//          Left alone on purpose (they need a person to look at them):
//            - left-1/2 / right-1/2 and other fractions (centring with translate)
//            - left/right within 6 lines of translate-x or slide-in/out
//              classes (drawers that slide in from one side)
//            - icons whose class already rotates them (expand/collapse chevrons)
//
// Run: node scripts/rtl-logical-classes.cjs <dir|file>...          (writes)
//      node scripts/rtl-logical-classes.cjs --dry <dir|file>...    (report only)
// ============================================================
const fs = require("fs")
const path = require("path")

const args = process.argv.slice(2)
const dry = args.includes("--dry")
const targets = args.filter((a) => !a.startsWith("--"))

// Variant prefix such as "sm:", "hover:", "group-hover:", "data-[state=open]:", "[&>svg]:"
const VARIANTS = String.raw`((?:[a-z0-9\-]+:|[a-z0-9\-]*\[[^\]\s"'\x60]+\]:)*)`
const BOUNDARY_BEFORE = String.raw`(^|[\s"'\x60{])`
const BOUNDARY_AFTER = String.raw`(?=$|[\s"'\x60}])`
const SPACING_VALUE = String.raw`(?:\d+(?:\.\d+)?|px|auto|\[[^\]\s]+\])`
const INSET_VALUE = String.raw`(?:\d+(?:\.\d+)?|px|auto|full|\[[^\]\s]+\])`
const RADIUS_SUFFIX = String.raw`(?:-(?:none|sm|md|lg|xl|2xl|3xl|full|\[[^\]\s]+\]))?`
const BORDER_SUFFIX = String.raw`(?:-[a-z0-9\[\]#().%/_,\-]+)?`

const RULES = [
  // [regex body after variants+important+negative, replacer(match parts) -> string]
  { re: String.raw`(ml|mr|pl|pr)-(${SPACING_VALUE})`, map: (u, v) => ({ ml: "ms", mr: "me", pl: "ps", pr: "pe" })[u] + "-" + v, kind: "spacing" },
  { re: String.raw`(left|right)-(${INSET_VALUE})`, map: (u, v) => ({ left: "start", right: "end" })[u] + "-" + v, kind: "inset" },
  { re: String.raw`border-(l|r)(${BORDER_SUFFIX})`, map: (u, v) => "border-" + ({ l: "s", r: "e" })[u] + v, kind: "border" },
  { re: String.raw`rounded-(tl|tr|bl|br|l|r)(${RADIUS_SUFFIX})`, map: (u, v) => "rounded-" + ({ l: "s", r: "e", tl: "ss", tr: "se", bl: "es", br: "ee" })[u] + v, kind: "radius" },
  { re: String.raw`text-(left|right)`, map: (u) => "text-" + ({ left: "start", right: "end" })[u], kind: "text" },
  { re: String.raw`float-(left|right)`, map: (u) => "float-" + ({ left: "start", right: "end" })[u], kind: "float" },
]

const SLIDE_NEAR = /translate-x|slide-in-from-(left|right)|slide-out-to-(left|right)/

function convertLine(line, nearSlide, stats) {
  let out = line
  for (const rule of RULES) {
    const re = new RegExp(`${BOUNDARY_BEFORE}${VARIANTS}(!?)(-?)${rule.re}${BOUNDARY_AFTER}`, "g")
    out = out.replace(re, (whole, before, variants, important, negative, util, value = "") => {
      if (rule.kind === "inset" && nearSlide) {
        stats.skipped++
        return whole
      }
      stats.changed++
      return `${before}${variants}${important}${negative}${rule.map(util, value)}`
    })
  }
  return out
}

// rtl:space-x-reverse / rtl:divide-x-reverse next to space-x-N / divide-x(-N)
function addReverse(src, stats) {
  const strRe = /(["'\x60])((?:(?!\1)[^\\]|\\.)*)\1/g
  return src.replace(strRe, (whole, q, body) => {
    let next = body
    for (const [util, reverse] of [["space-x", "space-x-reverse"], ["divide-x", "divide-x-reverse"]]) {
      const has = new RegExp(String.raw`(^|\s)(?:[a-z0-9\-]+:)*-?${util}(?:-(?:\d+(?:\.\d+)?|px|\[[^\]\s]+\]))?(?=\s|$)`)
      if (!has.test(next)) continue
      if (next.includes(reverse) || next.includes("flex-row-reverse")) continue
      next = next.replace(new RegExp(String.raw`((?:^|\s)(?:[a-z0-9\-]+:)*-?${util}(?:-(?:\d+(?:\.\d+)?|px|\[[^\]\s]+\]))?)(?=\s|$)`), `$1 rtl:${reverse}`)
      stats.changed++
    }
    return next === body ? whole : `${q}${next}${q}`
  })
}

const ICONS = ["ChevronRight", "ChevronLeft", "ChevronsRight", "ChevronsLeft", "ArrowRight", "ArrowLeft"]
function mirrorIcons(src, stats) {
  const tagRe = new RegExp(String.raw`<(${ICONS.join("|")})\b([^>]*?)(\/?)>`, "g")
  return src.replace(tagRe, (whole, name, attrs, selfClose) => {
    if (attrs.includes("rtl:")) return whole
    const cls = attrs.match(/className="([^"]*)"/)
    if (cls) {
      if (/rotate/.test(cls[1])) { stats.skipped++; return whole }
      stats.changed++
      return `<${name}${attrs.replace(cls[0], `className="${cls[1]} rtl:-scale-x-100"`)}${selfClose}>`
    }
    if (/className=/.test(attrs)) { stats.skipped++; return whole } // expression: leave for review
    stats.changed++
    return `<${name} className="rtl:-scale-x-100"${attrs}${selfClose}>`
  })
}

function processFile(file, totals) {
  const original = fs.readFileSync(file, "utf8")
  const crlf = original.includes("\r\n")
  const lines = original.replace(/\r\n/g, "\n").split("\n")
  const stats = { changed: 0, skipped: 0 }
  const slideLines = new Set()
  lines.forEach((l, i) => {
    if (SLIDE_NEAR.test(l)) for (let j = Math.max(0, i - 6); j <= Math.min(lines.length - 1, i + 6); j++) slideLines.add(j)
  })
  let src = lines
    .map((l, i) => {
      const trimmed = l.trim()
      // Leave comments (including commented-out original code) untouched.
      if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*") || trimmed.startsWith("{/*")) return l
      return convertLine(l, slideLines.has(i), stats)
    })
    .join("\n")
  src = addReverse(src, stats)
  src = mirrorIcons(src, stats)
  if (stats.changed || stats.skipped) totals.push({ file, ...stats })
  if (!dry && src !== original.replace(/\r\n/g, "\n")) fs.writeFileSync(file, crlf ? src.replace(/\n/g, "\r\n") : src)
}

function walk(p, out = []) {
  const st = fs.statSync(p)
  if (st.isDirectory()) {
    for (const e of fs.readdirSync(p)) if (e !== "node_modules") walk(path.join(p, e), out)
  } else if (/\.(tsx|jsx)$/.test(p)) out.push(p)
  return out
}

const totals = []
for (const t of targets) for (const f of walk(t)) processFile(f, totals)
const changed = totals.reduce((a, b) => a + b.changed, 0)
const skipped = totals.reduce((a, b) => a + b.skipped, 0)
for (const r of totals) console.log(`${r.changed.toString().padStart(4)} changed ${r.skipped.toString().padStart(3)} left  ${r.file}`)
console.log(`${dry ? "[dry run] " : ""}${changed} class(es) converted, ${skipped} left for review, ${totals.length} file(s).`)
