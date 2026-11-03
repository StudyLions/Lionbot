// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Checks for the multi-language website: locale list in sync with
//          the bot mapping, browser-language matching, the language redirect
//          rules, English fallback for empty/missing translations, and that
//          every namespace file exists for every locale.
// Run: node --test tests/i18n-locales.test.cjs
// ============================================================
const assert = require("node:assert/strict")
const test = require("node:test")
const fs = require("node:fs")
const path = require("node:path")

const ROOT = path.resolve(__dirname, "..")
const locales = require("../lib/i18n/locales")
const { getLocaleRedirect } = require("../lib/i18n/localeRedirect")
const config = require("../next-i18next.config")

const BOT_CODES = ["bg", "cs", "da", "de", "el", "es_ES", "fi", "fr", "he_IL", "hi", "hr", "hu", "id", "it", "ja",
  "ko", "lt", "nl", "no", "pl", "pt_BR", "ro", "ru", "sv_SE", "th", "tr", "uk", "vi", "zh_CN", "zh_TW"]

test("every language Leo speaks has a website locale, and the config matches lib/i18n/locales.js", () => {
  assert.deepEqual(config.i18n.locales, locales.LOCALE_CODES)
  assert.equal(config.i18n.defaultLocale, locales.DEFAULT_LOCALE)
  assert.equal(locales.LOCALE_CODES.length, BOT_CODES.length + 1)
  for (const bot of BOT_CODES) {
    const web = locales.botLocaleToWeb(bot)
    assert.ok(web && locales.LOCALE_CODES.includes(web), `${bot} -> ${web}`)
    assert.equal(locales.webLocaleToBot(web), bot)
  }
})

test("documented bot -> web codes", () => {
  const expected = { es_ES: "es", he_IL: "he", pt_BR: "pt-BR", sv_SE: "sv", zh_CN: "zh-CN", zh_TW: "zh-TW", no: "nb", en_GB: "en", ja: "ja" }
  for (const [bot, web] of Object.entries(expected)) assert.equal(locales.botLocaleToWeb(bot), web, bot)
  assert.equal(locales.botLocaleToWeb("ceaser"), null)
  assert.equal(locales.botLocaleToWeb(null), null)
  assert.equal(locales.botLocaleToWeb(""), null)
})

test("browser languages map to the right locale", () => {
  const cases = {
    "he-IL,he;q=0.9,en-US;q=0.8": "he",
    "en-US,en;q=0.9,he;q=0.8": "en",
    "de-CH": "de",
    "nb-NO,nb;q=0.9,no;q=0.8": "nb",
    "nn": "nb",
    "no": "nb",
    "zh-HK": "zh-TW",
    "zh-Hant-TW": "zh-TW",
    "zh": "zh-CN",
    "zh-Hans-CN": "zh-CN",
    "pt-PT": "pt-BR",
    "es-419": "es",
    "iw": "he",
    "sr-Latn,hr;q=0.5": "hr",
    "xx-YY, ja;q=0.1": "ja",
    "fr;q=0, it": "it",
    "*": null,
    "": null,
  }
  for (const [header, want] of Object.entries(cases)) assert.equal(locales.matchAcceptLanguage(header), want, header)
})

test("redirect rules: saved choice first, then browser, never for API, files, data requests or prefixed URLs", () => {
  const base = { method: "GET", pathname: "/dashboard", locale: "en", acceptLanguage: "ja,en;q=0.5" }
  assert.equal(getLocaleRedirect(base), "ja")
  assert.equal(getLocaleRedirect({ ...base, cookie: "de" }), "de")
  assert.equal(getLocaleRedirect({ ...base, cookie: "en" }), null) // chose English
  assert.equal(getLocaleRedirect({ ...base, cookie: "bogus" }), "ja")
  assert.equal(getLocaleRedirect({ ...base, locale: "he" }), null) // URL already has a language
  assert.equal(getLocaleRedirect({ ...base, isDataRequest: true }), null)
  assert.equal(getLocaleRedirect({ ...base, method: "POST" }), null)
  assert.equal(getLocaleRedirect({ ...base, acceptLanguage: "en-GB" }), null)
  assert.equal(getLocaleRedirect({ ...base, acceptLanguage: null }), null)
  for (const p of ["/api/dashboard/me", "/_next/static/x.js", "/embed/topgg/stats", "/images/a.png", "/locales/en/common.json", "/sitemap.xml", "/manifest.json", "/.well-known/apple-app-site-association"]) {
    assert.equal(getLocaleRedirect({ ...base, pathname: p }), null, p)
  }
  assert.equal(getLocaleRedirect({ ...base, pathname: "/" }), "ja")
})

test("right-to-left only for Hebrew; script fonts only where Rubik lacks the script", () => {
  assert.deepEqual(locales.LOCALES.filter((l) => l.dir === "rtl").map((l) => l.code), ["he"])
  const withFont = locales.LOCALES.filter((l) => l.font).map((l) => l.code).sort()
  assert.deepEqual(withFont, ["el", "hi", "ja", "ko", "th", "vi", "zh-CN", "zh-TW"])
  assert.equal(locales.getLocaleInfo("en").font, undefined)
  // The CSS variables in styles.scss name the same families.
  const scss = fs.readFileSync(path.join(ROOT, "public/styles/styles.scss"), "utf8")
  for (const l of locales.LOCALES.filter((x) => x.font)) {
    const varName = l.font.first ? "--font-locale-first" : "--font-locale"
    assert.ok(scss.includes(`html:lang(${l.code}) { ${varName}: "${l.font.family}"; }`), `styles.scss font rule for ${l.code}`)
  }
})

test("every locale has every namespace file, all valid JSON, no keys English lacks", () => {
  const enDir = path.join(ROOT, "public/locales/en")
  const namespaces = fs.readdirSync(enDir).filter((f) => f.endsWith(".json"))
  const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, p + k + ".") : [p + k]))
  for (const code of locales.LOCALE_CODES) {
    for (const ns of namespaces) {
      const file = path.join(ROOT, "public/locales", code, ns)
      assert.ok(fs.existsSync(file), `missing ${code}/${ns} (run node scripts/i18n-sync-locale-files.cjs)`)
      const data = JSON.parse(fs.readFileSync(file, "utf8"))
      if (code === "en") continue
      const enKeys = new Set(flat(JSON.parse(fs.readFileSync(path.join(enDir, ns), "utf8"))))
      const strip = (k) => k.replace(/_(zero|one|two|few|many|other)$/, "")
      for (const k of flat(data)) assert.ok(enKeys.has(k) || enKeys.has(strip(k)) || [...enKeys].some((e) => strip(e) === strip(k)), `${code}/${ns}: "${k}" is not an English key`)
    }
  }
  const listed = new Set(config.ns)
  for (const ns of namespaces) assert.ok(listed.has(ns.replace(/\.json$/, "")), `next-i18next.config.js ns is missing ${ns}`)
})

test("missing or empty translations show English, never the raw key", async () => {
  process.chdir(ROOT)
  const { serverSideTranslations } = require("next-i18next/serverSideTranslations")
  const props = await serverSideTranslations("ja", ["common"])
  const store = props._nextI18Next.initialI18nStore
  assert.ok(store.en && store.en.common, "English is sent along as the fallback")
  const i18next = require("i18next")
  const inst = i18next.createInstance()
  await inst.init({ ...config, lng: "ja", resources: { ...store, ja: { common: { nav: { home: "" } } } }, ns: ["common"], defaultNS: "common" })
  assert.equal(inst.t("nav.home"), "Home") // empty value -> English
  assert.equal(inst.t("nav.signIn"), "Sign In") // key missing in ja -> English
  assert.equal(inst.t("language.label"), "Language")
})
