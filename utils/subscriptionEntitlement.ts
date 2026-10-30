// ============================================================
// AI-GENERATED FILE
// Created: 2026-10-30
// Purpose: The one shared rule for "is this LionHeart subscription
//          still entitled to its perks?" (makeover plan D.1, audit
//          LEO-207 / ENT-001).
//
//          Cancelling in the Stripe portal makes the webhook write
//          status = "CANCELLING" and keep current_period_end. /donate
//          promises "You keep your perks until then", but the LionHeart
//          Studio, the card preview and the focus themes accepted
//          "ACTIVE" only, so perks vanished the moment someone cancelled.
//
//          Rule (mirrored in the bot, StudyLion/src/modules/premium/entitlement.py):
//            ACTIVE                        -> entitled (unchanged)
//            CANCELLING, end in the future -> entitled until the end
//            CANCELLING, no end stored     -> entitled (the Stripe
//                                             "subscription deleted" event ends it)
//            CANCELLING, end passed        -> not entitled
//            anything else                 -> not entitled (unchanged)
//
//          ACTIVE rows are deliberately not compared with their end date:
//          a renewing member whose renewal webhook is late must keep perks.
//
//          No imports on purpose: this file is safe to use in API routes
//          and in client components alike.
// ============================================================

export type EntitlementDate = Date | string | null | undefined

export function isSubscriptionEntitled(
  status: string | null | undefined,
  currentPeriodEnd: EntitlementDate,
  now: Date = new Date(),
): boolean {
  if (status === "ACTIVE") return true
  if (status !== "CANCELLING") return false
  if (currentPeriodEnd === null || currentPeriodEnd === undefined || currentPeriodEnd === "") return true
  const end = currentPeriodEnd instanceof Date ? currentPeriodEnd : new Date(currentPeriodEnd)
  // An unreadable date must not cut a paying member off early.
  if (Number.isNaN(end.getTime())) return true
  return end.getTime() > now.getTime()
}

/**
 * The tier a subscription row is entitled to right now, or "NONE".
 * Accepts any object with status / tier / current_period_end (a Prisma
 * user_subscriptions row, or null when the user has no row).
 */
export function entitledTier(
  row: { status?: string | null; tier?: string | null; current_period_end?: EntitlementDate } | null | undefined,
  now: Date = new Date(),
): string {
  if (!row) return "NONE"
  if (!isSubscriptionEntitled(row.status, row.current_period_end, now)) return "NONE"
  return row.tier || "NONE"
}
