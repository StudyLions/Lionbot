// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: One list of every language the website speaks (the same set Leo
//          speaks): the web code used in URLs and <html lang>, the language's
//          own name for the picker, text direction, the matching Leo bot
//          code, and the extra web font a script needs. Plain CommonJS so
//          next-i18next.config.js (Node), middleware.js (Edge runtime),
//          next-sitemap.config.js and React components all share it.
// ============================================================

/*
 * Bot code -> web code
 * --------------------
 * Leo stores a member's language in user_config.locale with gettext codes
 * (the folder names under StudyLion/locales). The website uses BCP 47 tags,
 * which is what browsers send in Accept-Language and what <html lang> wants.
 *
 *   Leo (bot) code      Web code   Note
 *   en_GB (source)      en         default, no URL prefix
 *   es_ES               es         kept from the original site config
 *   he_IL               he         kept from the original site config
 *   pt_BR               pt-BR      kept from the original site config
 *   sv_SE               sv
 *   zh_CN               zh-CN      Simplified Chinese
 *   zh_TW               zh-TW      Traditional Chinese
 *   no                  nb         see "Norwegian" below
 *   bg cs da de el fi fr hi hr hu id it ja ko lt nl pl ro ru th tr uk vi
 *                       same code
 *
 * Norwegian: Leo uses Discord's code "no". Browsers almost never send that.
 * Chrome, Edge, Firefox and Safari send "nb" or "nb-NO" (Norwegian Bokmål),
 * and "nn" for Nynorsk. Leo's Norwegian text is Bokmål, so the website uses
 * "nb". It is also the right tag for <html lang>, so screen readers and
 * hyphenation pick Norwegian. "no", "nb" and "nn" from a browser all map to it.
 */

const DEFAULT_LOCALE = "en"

// Cookie that remembers the visitor's choice. Next.js uses the same name for
// its own locale handling, so nothing else needs to change if that is used.
const LOCALE_COOKIE = "NEXT_LOCALE"
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // one year, in seconds

const GOOGLE_FONTS_CSS = "https://fonts.googleapis.com/css2"

/**
 * Google Fonts stylesheet for one family. Google serves the font in small
 * unicode-range slices, so a page only downloads the glyphs it uses.
 * @param {string} family
 */
function googleFontHref(family) {
  return `${GOOGLE_FONTS_CSS}?family=${family.replace(/ /g, "+")}:wght@400;500;700&display=swap`
}

/**
 * @typedef {Object} LocaleFont
 * @property {string} family  CSS font-family name.
 * @property {string} href    Stylesheet that declares the font.
 * @property {boolean} [first] Put the font before the site font (Rubik).
 *   Only needed when Rubik has some letters of the script but not all, so a
 *   word would otherwise mix two fonts (Vietnamese).
 */

/**
 * @typedef {Object} LocaleInfo
 * @property {string} code         Web code: URL prefix and <html lang>.
 * @property {string} name         The language's name in that language.
 * @property {string} englishName  For code, logs and tests. Not shown to members.
 * @property {"ltr"|"rtl"} dir
 * @property {string} bot          Leo's code (user_config.locale).
 * @property {LocaleFont} [font]   Extra web font for scripts Rubik lacks.
 */

// Rubik (public/fonts/Rubik) covers Latin, Latin Extended, Cyrillic (incl.
// Ukrainian and Bulgarian letters) and Hebrew. Checked glyph by glyph on
// 2026-11-03. It has no Greek, Thai, Devanagari, CJK or Hangul, and only part
// of Vietnamese, so those locales load one extra Noto font. English and every
// other locale load nothing extra.
/** @type {LocaleInfo[]} */
const LOCALES = [
  { code: "en", name: "English", englishName: "English", dir: "ltr", bot: "en_GB" },
  { code: "bg", name: "Български", englishName: "Bulgarian", dir: "ltr", bot: "bg" },
  { code: "cs", name: "Čeština", englishName: "Czech", dir: "ltr", bot: "cs" },
  { code: "da", name: "Dansk", englishName: "Danish", dir: "ltr", bot: "da" },
  { code: "de", name: "Deutsch", englishName: "German", dir: "ltr", bot: "de" },
  {
    code: "el", name: "Ελληνικά", englishName: "Greek", dir: "ltr", bot: "el",
    font: { family: "Noto Sans", href: googleFontHref("Noto Sans") },
  },
  { code: "es", name: "Español", englishName: "Spanish", dir: "ltr", bot: "es_ES" },
  { code: "fi", name: "Suomi", englishName: "Finnish", dir: "ltr", bot: "fi" },
  { code: "fr", name: "Français", englishName: "French", dir: "ltr", bot: "fr" },
  { code: "he", name: "עברית", englishName: "Hebrew", dir: "rtl", bot: "he_IL" },
  {
    code: "hi", name: "हिन्दी", englishName: "Hindi", dir: "ltr", bot: "hi",
    font: { family: "Noto Sans Devanagari", href: googleFontHref("Noto Sans Devanagari") },
  },
  { code: "hr", name: "Hrvatski", englishName: "Croatian", dir: "ltr", bot: "hr" },
  { code: "hu", name: "Magyar", englishName: "Hungarian", dir: "ltr", bot: "hu" },
  { code: "id", name: "Bahasa Indonesia", englishName: "Indonesian", dir: "ltr", bot: "id" },
  { code: "it", name: "Italiano", englishName: "Italian", dir: "ltr", bot: "it" },
  {
    code: "ja", name: "日本語", englishName: "Japanese", dir: "ltr", bot: "ja",
    font: { family: "Noto Sans JP", href: googleFontHref("Noto Sans JP") },
  },
  {
    code: "ko", name: "한국어", englishName: "Korean", dir: "ltr", bot: "ko",
    font: { family: "Noto Sans KR", href: googleFontHref("Noto Sans KR") },
  },
  { code: "lt", name: "Lietuvių", englishName: "Lithuanian", dir: "ltr", bot: "lt" },
  { code: "nb", name: "Norsk", englishName: "Norwegian", dir: "ltr", bot: "no" },
  { code: "nl", name: "Nederlands", englishName: "Dutch", dir: "ltr", bot: "nl" },
  { code: "pl", name: "Polski", englishName: "Polish", dir: "ltr", bot: "pl" },
  { code: "pt-BR", name: "Português (Brasil)", englishName: "Portuguese (Brazil)", dir: "ltr", bot: "pt_BR" },
  { code: "ro", name: "Română", englishName: "Romanian", dir: "ltr", bot: "ro" },
  { code: "ru", name: "Русский", englishName: "Russian", dir: "ltr", bot: "ru" },
  { code: "sv", name: "Svenska", englishName: "Swedish", dir: "ltr", bot: "sv_SE" },
  {
    code: "th", name: "ไทย", englishName: "Thai", dir: "ltr", bot: "th",
    font: { family: "Noto Sans Thai", href: googleFontHref("Noto Sans Thai") },
  },
  { code: "tr", name: "Türkçe", englishName: "Turkish", dir: "ltr", bot: "tr" },
  { code: "uk", name: "Українська", englishName: "Ukrainian", dir: "ltr", bot: "uk" },
  {
    code: "vi", name: "Tiếng Việt", englishName: "Vietnamese", dir: "ltr", bot: "vi",
    font: { family: "Noto Sans", href: googleFontHref("Noto Sans"), first: true },
  },
  {
    code: "zh-CN", name: "简体中文", englishName: "Chinese (Simplified)", dir: "ltr", bot: "zh_CN",
    font: { family: "Noto Sans SC", href: googleFontHref("Noto Sans SC") },
  },
  {
    code: "zh-TW", name: "繁體中文", englishName: "Chinese (Traditional)", dir: "ltr", bot: "zh_TW",
    font: { family: "Noto Sans TC", href: googleFontHref("Noto Sans TC") },
  },
]

/** @type {string[]} */
const LOCALE_CODES = LOCALES.map((l) => l.code)

/** @type {Record<string, LocaleInfo>} */
const LOCALE_BY_CODE = Object.fromEntries(LOCALES.map((l) => [l.code, l]))

// Primary language subtag -> web code, plus old or sibling tags browsers and
// Discord still send ("iw" and "in" are the pre-1989 codes for Hebrew and
// Indonesian; old Android and Java still send them).
/** @type {Record<string, string>} */
const PRIMARY_TO_CODE = {
  ...Object.fromEntries(LOCALES.map((l) => [l.code.split("-")[0].toLowerCase(), l.code])),
  no: "nb",
  nn: "nb",
  iw: "he",
  in: "id",
}

/**
 * Map any language tag (a browser's "he-IL", a Discord "zh-TW", Leo's "he_IL")
 * to the web code the site serves, or null when the site has no such language.
 * @param {string | null | undefined} tag
 * @returns {string | null}
 */
function toWebLocale(tag) {
  if (!tag || typeof tag !== "string") return null
  const parts = tag.trim().replace(/_/g, "-").toLowerCase().split("-").filter(Boolean)
  if (parts.length === 0 || parts[0] === "*") return null
  const primary = parts[0]
  if (primary === "zh") {
    // Traditional script: Taiwan, Hong Kong, Macau, or an explicit Hant tag.
    const traditional = parts.slice(1).some((p) => p === "tw" || p === "hk" || p === "mo" || p === "hant")
    return traditional ? "zh-TW" : "zh-CN"
  }
  return PRIMARY_TO_CODE[primary] || null
}

/**
 * Leo's code (user_config.locale) -> web code. Unknown or hidden bot locales
 * (for example the "ceaser" test language) give null.
 * @param {string | null | undefined} botCode
 */
function botLocaleToWeb(botCode) {
  return toWebLocale(botCode)
}

/**
 * Web code -> Leo's code, or null.
 * @param {string | null | undefined} webCode
 */
function webLocaleToBot(webCode) {
  const info = webCode ? LOCALE_BY_CODE[webCode] : undefined
  return info ? info.bot : null
}

/**
 * Pick the best supported locale from an Accept-Language header, honouring
 * q-values. Returns null when nothing matches.
 * @param {string | null | undefined} header
 * @returns {string | null}
 */
function matchAcceptLanguage(header) {
  if (!header || typeof header !== "string") return null
  const ranked = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";")
      let q = 1
      for (const p of params) {
        const [k, v] = p.trim().split("=")
        if (k === "q") {
          const n = Number(v)
          q = Number.isFinite(n) ? n : 0
        }
      }
      return { tag: tag.trim(), q, index }
    })
    .filter((r) => r.tag && r.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)
  for (const r of ranked) {
    const code = toWebLocale(r.tag)
    if (code) return code
  }
  return null
}

/**
 * The locale to serve a visitor who opened a URL without a language prefix:
 * their saved choice first, then their browser's languages, then English.
 * @param {{ cookie?: string | null, acceptLanguage?: string | null }} input
 * @returns {string}
 */
function pickVisitorLocale({ cookie, acceptLanguage }) {
  if (cookie && LOCALE_BY_CODE[cookie]) return cookie
  return matchAcceptLanguage(acceptLanguage) || DEFAULT_LOCALE
}

/** @param {string | null | undefined} code */
function getLocaleDir(code) {
  const info = code ? LOCALE_BY_CODE[code] : undefined
  return info ? info.dir : "ltr"
}

/** @param {string | null | undefined} code */
function getLocaleInfo(code) {
  return (code && LOCALE_BY_CODE[code]) || LOCALE_BY_CODE[DEFAULT_LOCALE]
}

module.exports = {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALES,
  LOCALE_CODES,
  toWebLocale,
  botLocaleToWeb,
  webLocaleToBot,
  matchAcceptLanguage,
  pickVisitorLocale,
  getLocaleDir,
  getLocaleInfo,
}
