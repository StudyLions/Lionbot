// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Browser-side language helpers: read and write the cookie that
//          remembers a visitor's language, and switch the page to another
//          language without a full reload.
// ============================================================
import { useCallback } from "react"
import { useRouter } from "next/router"
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, LOCALE_CODES } from "@/lib/i18n/locales"

export function readLocaleCookie(): string | null {
  if (typeof document === "undefined") return null
  const match = document.cookie.split("; ").find((c) => c.startsWith(`${LOCALE_COOKIE}=`))
  if (!match) return null
  const value = decodeURIComponent(match.slice(LOCALE_COOKIE.length + 1))
  return LOCALE_CODES.includes(value) ? value : null
}

export function writeLocaleCookie(code: string): void {
  if (typeof document === "undefined" || !LOCALE_CODES.includes(code)) return
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(code)}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${secure}`
}

/**
 * Returns a function that remembers the chosen language and reloads the
 * current page's data in it (client-side, keeps scroll and session).
 */
export function useSwitchLocale(): (code: string) => void {
  const router = useRouter()
  return useCallback(
    (code: string) => {
      if (!LOCALE_CODES.includes(code)) return
      writeLocaleCookie(code)
      if (code === router.locale) return
      router.push({ pathname: router.pathname, query: router.query }, router.asPath, {
        locale: code,
        scroll: false,
      })
    },
    [router]
  )
}
