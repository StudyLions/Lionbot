// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: A signed-in member who never picked a website language sees the
//          site in the language they use with Leo (/my language).
//
// Order of preference for the website language:
//   1. The visitor's own pick in the language menu (NEXT_LOCALE cookie).
//   2. The member's language with Leo (user_config.locale), applied here once.
//   3. The browser's language (middleware.js, first visit).
//   4. English.
// Once applied, the Leo language is saved in the cookie, so the next visit
// opens straight in that language (no flash) and the menu can still change it.
// The website never changes the member's Leo language.
// ============================================================
import { useEffect } from "react"
import { useRouter } from "next/router"
import { useSession } from "next-auth/react"
import { readLocaleCookie, writeLocaleCookie } from "@/lib/i18n/client"

// Checked once per browser tab, so navigation doesn't refetch it.
const CHECKED_KEY = "lionbot-leo-language-checked"

export default function LeoLanguageSync() {
  const { status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status !== "authenticated" || !router.isReady) return
    if (readLocaleCookie()) return
    try {
      if (sessionStorage.getItem(CHECKED_KEY)) return
      sessionStorage.setItem(CHECKED_KEY, "1")
    } catch {
      // Storage blocked: still fine to check once per page load.
    }
    // No cancel-on-unmount: React's dev double-run would drop the answer, and
    // applying it late is harmless (the cookie check below stops a late
    // answer from overriding a pick the member made in the meantime).
    fetch("/api/dashboard/locale")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { webLocale?: string | null } | null) => {
        const webLocale = data?.webLocale
        if (!webLocale || readLocaleCookie()) return
        writeLocaleCookie(webLocale)
        if (webLocale !== router.locale) {
          router.replace({ pathname: router.pathname, query: router.query }, router.asPath, {
            locale: webLocale,
            scroll: false,
          })
        }
      })
      .catch(() => {
        // Not important enough to bother the member; the browser language stays.
      })
    // Run when sign-in state settles; router changes are handled by the cookie.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, router.isReady])

  return null
}
