// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Decide whether a page request should be sent to another language.
//          Pure function (no Next.js objects) so middleware.js stays small and
//          tests/i18n-locales.test.cjs can check every rule.
// ============================================================
const { DEFAULT_LOCALE, pickVisitorLocale } = require("./locales")

// Paths that never get a language redirect:
//  /api, /_next  - not pages
//  /embed        - iframes on top.gg; a redirect inside an iframe is pointless
//  /.well-known  - fixed machine-read URLs (RFC 8615), some without an extension
//                  (apple-app-site-association); they must never move
//  files         - anything with an extension (/images/x.png, /locales/en/common.json,
//                  /manifest.json, /sitemap.xml, /robots.txt, /sw.js ...)
const SKIP_PREFIXES = ["/api/", "/_next/", "/embed/", "/.well-known/"]
const FILE_PATH = /\/[^/]+\.[a-zA-Z0-9]+$/

/**
 * @param {{
 *   method?: string,
 *   pathname: string,          // req.nextUrl.pathname (locale prefix already removed)
 *   locale?: string,           // req.nextUrl.locale ("en" when the URL has no prefix)
 *   isDataRequest?: boolean,   // client-side navigation fetch (x-nextjs-data)
 *   cookie?: string | null,    // NEXT_LOCALE cookie
 *   acceptLanguage?: string | null,
 * }} req
 * @returns {string | null} the locale to redirect to, or null to serve as is
 */
function getLocaleRedirect(req) {
  const method = (req.method || "GET").toUpperCase()
  if (method !== "GET" && method !== "HEAD") return null
  if (req.isDataRequest) return null
  const pathname = req.pathname || "/"
  if (pathname === "/api" || pathname === "/embed" || pathname === "/.well-known") return null
  if (SKIP_PREFIXES.some((p) => pathname.startsWith(p))) return null
  if (FILE_PATH.test(pathname)) return null
  // A URL that already names a language is always served in that language,
  // so shared links keep working. Next.js reports the default locale both for
  // "/page" and "/en/page"; both are treated as "no language chosen in the URL".
  if (req.locale && req.locale !== DEFAULT_LOCALE) return null
  const target = pickVisitorLocale({ cookie: req.cookie, acceptLanguage: req.acceptLanguage })
  return target && target !== DEFAULT_LOCALE ? target : null
}

module.exports = { getLocaleRedirect }
