// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-24
// Purpose: Shared relative time formatter -- replaces 7+ duplicate
//          timeAgo/relativeTime/formatRelativeTime implementations
// ============================================================
// --- AI-MODIFIED (2026-11-03) ---
// Purpose: optional t. Pass the page's t and the words come from
// public/locales/en/common.json ("relativeTime"), so they can be translated.
// "common" is loaded on every page, so any page's t can resolve the keys.
// Without t the English text is returned as before (the pet pages, which are
// not translated yet, still call it that way).
import type { TFunction } from "i18next"

export function relativeTime(date: Date | string | number, t?: TFunction): string {
  const now = Date.now()
  const then = typeof date === "number" ? date : new Date(date).getTime()
  const diffMs = now - then

  if (diffMs < 0) return t ? t("common:relativeTime.justNow") : "just now"

  const seconds = Math.floor(diffMs / 1000)
  if (seconds < 60) return t ? t("common:relativeTime.justNow") : "just now"

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return t ? t("common:relativeTime.minutesAgo", { count: minutes }) : `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t ? t("common:relativeTime.hoursAgo", { count: hours }) : `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return t ? t("common:relativeTime.daysAgo", { count: days }) : `${days}d ago`

  if (days < 30) {
    const weeks = Math.floor(days / 7)
    return t ? t("common:relativeTime.weeksAgo", { count: weeks }) : `${weeks}w ago`
  }

  const d = new Date(then)
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}
// --- END AI-MODIFIED ---
