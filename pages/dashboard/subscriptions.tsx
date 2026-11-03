// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-23
// Purpose: Full subscription management page -- view and manage
//          paid server premiums (transfer between servers) and
//          LionHeart++ included server premium (apply/transfer).
// ============================================================
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: Migrated hardcoded gray-* Tailwind colors to semantic design tokens
// --- END AI-MODIFIED ---
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import DashboardNav from "@/components/dashboard/DashboardNav"
import { PageHeader, SectionCard, toast, DashboardShell } from "@/components/dashboard/ui"
// --- AI-MODIFIED (2026-05-15) ---
// Purpose: Prominent gift callout at the top of /dashboard/subscriptions
// nudges paying subscribers to also gift -- they're already in a billing
// mindset on this page, so the conversion path to a second gift is short.
import DashboardGiftCallout from "@/components/dashboard/DashboardGiftCallout"
// --- END AI-MODIFIED ---
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "next-auth/react"
// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Premium polish -- add useId/useRef for Transfer modal a11y treatment
import { useState, useEffect, useCallback, useId, useRef } from "react"
// --- END AI-MODIFIED ---
import {
  Crown,
  Server,
  ArrowRightLeft,
  ExternalLink,
  Loader2,
  Check,
  AlertTriangle,
  Clock,
  CreditCard,
} from "lucide-react"
import Link from "next/link"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-subscriptions.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ServerPremiumSub {
  id: number
  guildId: string
  plan: string
  status: string
  currentPeriodStart: string | null
  currentPeriodEnd: string | null
  createdAt: string | null
  transferredAt: string | null
  transferCooldownEnds: string | null
}

interface LionheartPremiumInfo {
  guildId: string | null
  isApplied: boolean
  premiumUntil: string | null
  lastTransferredAt: string | null
  transferCooldownEnds: string | null
}

interface ServerInfo {
  guildId: string
  guildName: string
  iconUrl: string | null
  role: string
  botPresent: boolean
}

export default function SubscriptionsPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-subscriptions")
  const { data: session } = useSession()

  const [paidSubs, setPaidSubs] = useState<ServerPremiumSub[]>([])
  const [lhPremium, setLhPremium] = useState<LionheartPremiumInfo | null>(null)
  const [canApplyLh, setCanApplyLh] = useState(false)
  const [loading, setLoading] = useState(true)

  const [servers, setServers] = useState<ServerInfo[]>([])
  const [serversLoading, setServersLoading] = useState(true)

  const [userSub, setUserSub] = useState<{
    tier: string
    status: string
    currentPeriodEnd: string | null
  } | null>(null)

  const [transferModalSub, setTransferModalSub] = useState<ServerPremiumSub | null>(null)
  const [transferTarget, setTransferTarget] = useState("")
  const [transferring, setTransferring] = useState(false)
  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Premium polish -- Transfer modal a11y (focus trap + Esc + scroll lock)
  const transferDialogRef = useRef<HTMLDivElement>(null)
  const transferTitleId = useId()
  const transferDescId = useId()

  useEffect(() => {
    if (!transferModalSub) return
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setTransferModalSub(null)
    }
    function handleTab(e: KeyboardEvent) {
      if (e.key !== "Tab" || !transferDialogRef.current) return
      const focusables = transferDialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", handleEsc)
    document.addEventListener("keydown", handleTab)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleEsc)
      document.removeEventListener("keydown", handleTab)
      document.body.style.overflow = prevOverflow
    }
  }, [transferModalSub])
  // --- END AI-MODIFIED ---

  const [lhApplyTarget, setLhApplyTarget] = useState("")
  const [lhApplying, setLhApplying] = useState(false)
  const [showLhApply, setShowLhApply] = useState(false)

  const [portalLoading, setPortalLoading] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [premRes, subRes] = await Promise.all([
        fetch("/api/subscription/my-server-premiums"),
        fetch("/api/subscription/status"),
      ])
      if (premRes.ok) {
        const data = await premRes.json()
        setPaidSubs(data.paidSubscriptions || [])
        setLhPremium(data.lionheartServerPremium || null)
        setCanApplyLh(data.canApplyLionheart || false)
      }
      if (subRes.ok) {
        const data = await subRes.json()
        setUserSub({
          tier: data.tier || "NONE",
          status: data.status || "INACTIVE",
          currentPeriodEnd: data.currentPeriodEnd || null,
        })
      }
    } catch {
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!session) return
    fetchData()
    setServersLoading(true)
    fetch("/api/dashboard/servers")
      .then((r) => (r.ok ? r.json() : { servers: [] }))
      .then((data: { servers: ServerInfo[] }) => {
        setServers((data.servers || []).filter((s) => s.botPresent))
      })
      .catch(() => {})
      .finally(() => setServersLoading(false))
  }, [session, fetchData])

  const getServerName = (guildId: string) =>
    servers.find((s) => s.guildId === guildId)?.guildName || t("SubscriptionsPage.serverId", { id: guildId }) // AI-MODIFIED (2026-11-03)

  const activePaidSubs = paidSubs.filter(
    (s) => s.status === "ACTIVE" || s.status === "CANCELLING" || s.status === "PAST_DUE"
  )

  const availableTransferTargets = (currentGuildId: string) =>
    servers.filter(
      (s) =>
        s.guildId !== currentGuildId &&
        s.role === "admin" &&
        !activePaidSubs.some((sub) => sub.guildId === s.guildId)
    )

  const handleTransfer = async () => {
    if (!transferModalSub || !transferTarget) return
    setTransferring(true)
    try {
      const res = await fetch("/api/subscription/server-transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscriptionId: transferModalSub.id,
          newGuildId: transferTarget,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || t("SubscriptionsPage.transferFailed"))
        return
      }
      toast.success(
        t("SubscriptionsPage.serverPremiumTransferredTo", { value: getServerName(transferTarget) })
      )
      setTransferModalSub(null)
      fetchData()
    } catch {
      toast.error(t("SubscriptionsPage.somethingWentWrong"))
    } finally {
      setTransferring(false)
    }
  }

  const handleLhApply = async () => {
    if (!lhApplyTarget) return
    setLhApplying(true)
    try {
      const res = await fetch("/api/subscription/lionheart-server-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId: lhApplyTarget }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || t("SubscriptionsPage.failedToApplyServerPremium"))
        return
      }
      toast.success(
        t("SubscriptionsPage.serverPremiumAppliedTo", { value: getServerName(lhApplyTarget) })
      )
      setShowLhApply(false)
      fetchData()
    } catch {
      toast.error(t("SubscriptionsPage.somethingWentWrong"))
    } finally {
      setLhApplying(false)
    }
  }

  const handleServerPortal = async (guildId: string) => {
    setPortalLoading(guildId)
    try {
      const res = await fetch("/api/subscription/server-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else toast.error(data.error || t("SubscriptionsPage.couldNotOpenBillingPortal"))
    } catch {
      toast.error(t("SubscriptionsPage.somethingWentWrong"))
    } finally {
      setPortalLoading(null)
    }
  }

  const handleLhPortal = async () => {
    setPortalLoading("lh")
    try {
      const res = await fetch("/api/subscription/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else toast.error(data.error || t("SubscriptionsPage.couldNotOpenBillingPortal"))
    } catch {
      toast.error(t("SubscriptionsPage.somethingWentWrong"))
    } finally {
      setPortalLoading(null)
    }
  }

  const tierNames: Record<string, string> = {
    LIONHEART: "LionHeart",
    LIONHEART_PLUS: "LionHeart+",
    LIONHEART_PLUS_PLUS: "LionHeart++",
  }

  const formatDate = (iso: string | null) => {
    if (!iso) return "—"
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const isCooldownActive = (cd: string | null) => {
    if (!cd) return false
    return new Date(cd) > new Date()
  }

  return (
    <Layout
      SEO={{
        title: t("SubscriptionsPage.subscriptionsLionbotDashboard"),
        description: t("SubscriptionsPage.manageYourLionheartAndServer"),
      }}
    >
      <AdminGuard>
        {/* --- AI-REPLACED (2026-03-24) --- */}
        {/* Reason: Migrated to DashboardShell layout wrapper */}
        {/* Original: <div className="min-h-screen ..."><div className="max-w-6xl ..."><DashboardNav /><div className="flex-1 min-w-0"> */}
        <DashboardShell nav={<DashboardNav />}>
              <PageHeader
                title={t("SubscriptionsPage.subscriptions")}
                description={t("SubscriptionsPage.manageYourLionheartMembershipAnd")}
                breadcrumbs={[
                  // --- AI-MODIFIED (2026-11-03) --- breadcrumb labels via t()
                  { label: t("dashboard:sidebar.sections.dashboard"), href: "/dashboard" },
                  { label: t("SubscriptionsPage.subscriptions") },
                  // --- END AI-MODIFIED ---
                ]}
              />

              {/* --- AI-REPLACED (2026-03-24) --- */}
              {/* Reason: Replaced Loader2 spinner with proper Skeleton layout matching page structure */}
              {/* What the new code does better: Shows content shape while loading instead of a generic spinner */}
              {/* --- Original code (commented out for rollback) --- */}
              {/* loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div> */}
              {/* --- End original code --- */}
              {loading ? (
                <div className="space-y-6 mt-6">
                  <div className="bg-card rounded-xl border border-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Skeleton className="h-5 w-5 rounded" />
                      <Skeleton className="h-5 w-48" />
                    </div>
                    <Skeleton className="h-20 rounded-lg" />
                  </div>
                  <div className="bg-card rounded-xl border border-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Skeleton className="h-5 w-5 rounded" />
                      <Skeleton className="h-5 w-56" />
                    </div>
                    <Skeleton className="h-20 rounded-lg" />
                  </div>
                  {/* --- END AI-REPLACED --- */}
                </div>
              ) : (
                <div className="space-y-6 mt-6">
                  {/* --- AI-MODIFIED (2026-05-15) --- */}
                  {/* Purpose: Gift CTA at the very top of the page -- paying    */}
                  {/* subscribers are most likely to add a second gift since    */}
                  {/* they're already in a billing context here.                */}
                  <DashboardGiftCallout variant="subscriptions" />
                  {/* --- END AI-MODIFIED --- */}

                  {/* LionHeart Subscription */}
                  <SectionCard
                    title={t("SubscriptionsPage.lionheartMembership")}
                    icon={<Crown className="h-5 w-5 text-yellow-400" />}
                  >
                    {userSub && userSub.tier !== "NONE" ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-lg bg-card border border-border">
                          <div>
                            <div className="text-lg font-bold text-foreground">
                              {tierNames[userSub.tier] || userSub.tier}
                            </div>
                            <div className="text-sm text-muted-foreground mt-0.5">
                              {userSub.status === "ACTIVE"
                                ? t("SubscriptionsPage.renewsDate", { date: formatDate(userSub.currentPeriodEnd) }) // AI-MODIFIED (2026-11-03)
                                : userSub.status === "CANCELLING"
                                ? t("SubscriptionsPage.activeUntilDate", { date: formatDate(userSub.currentPeriodEnd) })
                                : userSub.status}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                                userSub.status === "ACTIVE"
                                  ? "bg-green-500/20 text-green-400"
                                  : userSub.status === "CANCELLING"
                                  ? "bg-yellow-500/20 text-yellow-400"
                                  : "bg-red-500/20 text-red-400"
                              }`}
                            >
                              {userSub.status === "ACTIVE"
                                ? t("SubscriptionsPage.active")
                                : userSub.status === "CANCELLING"
                                ? t("SubscriptionsPage.cancelling")
                                : userSub.status}
                            </span>
                            <button
                              onClick={handleLhPortal}
                              disabled={portalLoading === "lh"}
                              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border text-sm text-foreground hover:text-white hover:bg-accent transition-colors disabled:opacity-50"
                            >
                              {portalLoading === "lh" ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <ExternalLink className="h-3.5 w-3.5" />
                              )}
                              {t("SubscriptionsPage.manage")}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-muted-foreground mb-3">
                          {t("SubscriptionsPage.youDonTHaveAn")}
                        </p>
                        {/* --- AI-MODIFIED (2026-03-23) --- */}
                        {/* Purpose: Fix crash -- Next.js 12 Link requires child <a>, not className on Link */}
                        <Link href="/donate">
                          <a className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-600 text-white font-medium hover:bg-yellow-700 transition-colors">
                            <Crown className="h-4 w-4" />
                            {t("SubscriptionsPage.viewPlans")}
                          </a>
                        </Link>
                        {/* --- END AI-MODIFIED --- */}
                      </div>
                    )}
                  </SectionCard>

                  {/* Paid Server Premium Subscriptions */}
                  <SectionCard
                    title={t("SubscriptionsPage.serverPremiumSubscriptions")}
                    icon={<Server className="h-5 w-5 text-blue-400" />}
                  >
                    {activePaidSubs.length > 0 ? (
                      <div className="space-y-3">
                        {activePaidSubs.map((sub) => {
                          const cooldownActive = isCooldownActive(sub.transferCooldownEnds)
                          return (
                            <div
                              key={sub.id}
                              className="p-4 rounded-lg bg-card border border-border"
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                    <Server className="h-5 w-5 text-blue-400" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-semibold text-foreground">
                                      {getServerName(sub.guildId)}
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-0.5">
                                      {sub.plan === "YEARLY" ? t("SubscriptionsPage.yearly") : t("SubscriptionsPage.monthly")} {"·" /* AI-MODIFIED (2026-11-03): was &middot; */}{" "}
                                      {sub.status === "ACTIVE"
                                        ? t("SubscriptionsPage.renewsDate", { date: formatDate(sub.currentPeriodEnd) }) // AI-MODIFIED (2026-11-03)
                                        : sub.status === "CANCELLING"
                                        ? t("SubscriptionsPage.activeUntilDate", { date: formatDate(sub.currentPeriodEnd) })
                                        : t("SubscriptionsPage.pastDue")}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                      sub.status === "ACTIVE"
                                        ? "bg-green-500/20 text-green-400"
                                        : sub.status === "CANCELLING"
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : "bg-red-500/20 text-red-400"
                                    }`}
                                  >
                                    {sub.status === "ACTIVE"
                                      ? t("SubscriptionsPage.active")
                                      : sub.status === "CANCELLING"
                                      ? t("SubscriptionsPage.cancelling")
                                      : t("SubscriptionsPage.pastDue")}
                                  </span>
                                  <button
                                    onClick={() => {
                                      const targets = availableTransferTargets(sub.guildId)
                                      if (targets.length > 0) setTransferTarget(targets[0].guildId)
                                      setTransferModalSub(sub)
                                    }}
                                    disabled={cooldownActive || sub.status === "PAST_DUE"}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm text-foreground hover:text-white hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={
                                      cooldownActive
                                        ? t("SubscriptionsPage.cooldownUntilDate", { date: formatDate(sub.transferCooldownEnds) }) // AI-MODIFIED (2026-11-03)
                                        : t("SubscriptionsPage.transferToAnotherServer")
                                    }
                                  >
                                    {cooldownActive ? (
                                      <Clock className="h-3.5 w-3.5" />
                                    ) : (
                                      <ArrowRightLeft className="h-3.5 w-3.5" />
                                    )}
                                    {t("SubscriptionsPage.transfer")}
                                  </button>
                                  <button
                                    onClick={() => handleServerPortal(sub.guildId)}
                                    disabled={portalLoading === sub.guildId}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm text-foreground hover:text-white hover:bg-accent transition-colors disabled:opacity-50"
                                  >
                                    {portalLoading === sub.guildId ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <CreditCard className="h-3.5 w-3.5" />
                                    )}
                                    {t("SubscriptionsPage.billing")}
                                  </button>
                                </div>
                              </div>
                              {cooldownActive && sub.transferCooldownEnds && (
                                <div className="mt-2 text-xs text-yellow-500 flex items-center gap-1.5">
                                  <Clock className="h-3 w-3" />
                                  {t("SubscriptionsPage.transferAvailable", { value: formatDate(sub.transferCooldownEnds) })}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <p className="text-muted-foreground mb-3">
                          {t("SubscriptionsPage.youDonTHaveAny")}
                        </p>
                        {/* --- AI-MODIFIED (2026-03-23) --- */}
                        {/* Purpose: Fix crash -- Next.js 12 Link requires child <a>, not className on Link */}
                        <Link href="/donate#server-premium">
                          <a className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors">
                            <Server className="h-4 w-4" />
                            {t("SubscriptionsPage.getServerPremium")}
                          </a>
                        </Link>
                        {/* --- END AI-MODIFIED --- */}
                      </div>
                    )}
                  </SectionCard>

                  {/* LionHeart++ Included Server Premium */}
                  {lhPremium && (
                    <SectionCard
                      title={t("SubscriptionsPage.giftPremiumToAServer")}
                      icon={<Crown className="h-5 w-5 text-yellow-400" />}
                    >
                      <div className="p-4 rounded-lg bg-card border border-blue-500/30">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
                              <Crown className="h-5 w-5 text-yellow-400" />
                            </div>
                            <div>
                              {lhPremium.isApplied ? (
                                <>
                                  <div className="text-sm font-semibold text-foreground">
                                    {getServerName(lhPremium.guildId!)}
                                  </div>
                                  <div className="text-xs text-blue-400 font-medium mt-0.5">
                                    {t("SubscriptionsPage.includedWithLionheart")}
                                    {lhPremium.premiumUntil &&
                                      ` · ${t("SubscriptionsPage.untilDate", { date: formatDate(lhPremium.premiumUntil) })}` /* AI-MODIFIED (2026-11-03) */}
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="text-sm font-semibold text-foreground">
                                    {t("SubscriptionsPage.notAppliedYet")}
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-0.5">
                                    {t("SubscriptionsPage.yourLionheartIncludesAFree")}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {lhPremium.isApplied && (
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                                {t("SubscriptionsPage.active")}
                              </span>
                            )}
                            <button
                              onClick={() => {
                                const available = servers.filter(
                                  (s) =>
                                    s.botPresent &&
                                    s.guildId !== lhPremium.guildId
                                )
                                if (available.length > 0) setLhApplyTarget(available[0].guildId)
                                setShowLhApply(true)
                              }}
                              disabled={isCooldownActive(lhPremium.transferCooldownEnds)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {lhPremium.isApplied ? (
                                <>
                                  <ArrowRightLeft className="h-3.5 w-3.5" />
                                  {t("SubscriptionsPage.moveToAnotherServer")}
                                </>
                              ) : (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  {t("SubscriptionsPage.pickAServer")}
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        {isCooldownActive(lhPremium.transferCooldownEnds) && lhPremium.transferCooldownEnds && (
                          <div className="mt-2 text-xs text-yellow-500 flex items-center gap-1.5">
                            <Clock className="h-3 w-3" />
                            {t("SubscriptionsPage.transferAvailable", { value: formatDate(lhPremium.transferCooldownEnds) })}
                          </div>
                        )}
                        {/* --- AI-MODIFIED (2026-05-15) --- */}
                        {/* Purpose: Encourage LH++ users to gift premium to OTHER */}
                        {/* servers beyond their included slot. They're a high-LTV */}
                        {/* segment and most likely to layer additional gifts.    */}
                        <div className="mt-3 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-muted-foreground">
                            <Trans t={t} i18nKey="SubscriptionsPage.wantToGiftPremiumTo" components={{ c0: <span className="text-foreground font-medium" /> }} />
                          </p>
                          <Link href="/donate#server-premium">
                            <Trans t={t} i18nKey="SubscriptionsPage.sendAnotherGift" components={{ c0: <a className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors" /> }} />
                          </Link>
                        </div>
                        {/* --- END AI-MODIFIED --- */}
                      </div>
                    </SectionCard>
                  )}

                  {/* Buy more server premiums CTA */}
                  {activePaidSubs.length > 0 && (
                    <div className="text-center">
                      {/* --- AI-MODIFIED (2026-03-23) --- */}
                      {/* Purpose: Fix crash -- Next.js 12 Link requires child <a>, not className on Link */}
                      <Link href="/donate#server-premium">
                        <a className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                          <Trans t={t} i18nKey="SubscriptionsPage.wantPremiumForAnotherServer" components={{ c0: <span className="text-blue-400 hover:underline" /> }} />
                        </a>
                      </Link>
                      {/* --- END AI-MODIFIED --- */}
                    </div>
                  )}
                </div>
              )}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}

        {/* Transfer Modal */}
        {/* --- AI-MODIFIED (2026-04-25) --- */}
        {/* Purpose: Premium polish -- proper dialog a11y                             */}
        {/*   - role="dialog" + aria-modal + aria-labelledby + aria-describedby      */}
        {/*   - Backdrop click cancels (was missing entirely before)                  */}
        {/*   - Backdrop aria-hidden so screen readers don't announce it             */}
        {/*   - Entrance fade + scale animation (motion-safe)                         */}
        {/*   - All buttons get type="button" + focus-visible ring                    */}
        {/*   - Focus trap + Esc + scroll lock handled by useEffect above            */}
        {transferModalSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm motion-safe:animate-fade-in"
              onClick={() => setTransferModalSub(null)}
              aria-hidden="true"
            />
            <div
              ref={transferDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={transferTitleId}
              aria-describedby={transferDescId}
              className="relative bg-muted border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl motion-safe:animate-scale-in"
            >
              <h3 id={transferTitleId} className="text-lg font-bold text-foreground mb-1">
                {t("SubscriptionsPage.transferServerPremium")}
              </h3>
              <p id={transferDescId} className="text-sm text-muted-foreground mb-5">
                <Trans t={t} i18nKey="SubscriptionsPage.moveYourPremiumSubscriptionFrom" components={{ c0: <span className="text-foreground font-medium" /> }} values={{ value: getServerName(transferModalSub.guildId) }} />
              </p>

              {(() => {
                const targets = availableTransferTargets(transferModalSub.guildId)
                if (targets.length === 0) {
                  return (
                    <div className="text-sm text-yellow-400 flex items-center gap-2 mb-4">
                      <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                      {t("SubscriptionsPage.noAvailableServersYouNeed")}
                    </div>
                  )
                }
                return (
                  <div className="mb-5">
                    <label className="text-sm text-foreground font-medium mb-1.5 block">
                      {t("SubscriptionsPage.transferTo")}
                    </label>
                    <select
                      value={transferTarget}
                      onChange={(e) => setTransferTarget(e.target.value)}
                      className="w-full rounded-lg bg-card border border-border text-foreground text-sm px-3 py-2.5 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {targets.map((s) => (
                        <option key={s.guildId} value={s.guildId}>
                          {s.guildName}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              })()}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setTransferModalSub(null)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {t("SubscriptionsPage.cancel")}
                </button>
                <button
                  type="button"
                  onClick={handleTransfer}
                  disabled={
                    transferring ||
                    !transferTarget ||
                    availableTransferTargets(transferModalSub.guildId).length === 0
                  }
                  aria-busy={transferring}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {transferring ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
                  )}
                  {t("SubscriptionsPage.transfer")}
                </button>
              </div>

              <p className="text-[11px] text-muted-foreground mt-3 text-center">
                {t("SubscriptionsPage.afterTransferringA7Day")}
              </p>
            </div>
          </div>
        )}
        {/* --- END AI-MODIFIED --- */}

        {/* LH++ Apply/Transfer Modal */}
        {showLhApply && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-muted border border-border rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
              <h3 className="text-lg font-bold text-foreground mb-1">
                {t("SubscriptionsPage.lionheartServerPremium", { value: lhPremium?.isApplied ? t("SubscriptionsPage.transfer") : t("SubscriptionsPage.apply") })}
              </h3>
              <p className="text-sm text-muted-foreground mb-5">
                {lhPremium?.isApplied
                  ? t("SubscriptionsPage.moveYourIncludedServerPremium")
                  : t("SubscriptionsPage.chooseAServerToApply")}
              </p>

              {(() => {
                const available = servers.filter(
                  (s) => s.botPresent && s.guildId !== lhPremium?.guildId
                )
                if (available.length === 0) {
                  return (
                    <div className="text-sm text-yellow-400 flex items-center gap-2 mb-4">
                      <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                      {t("SubscriptionsPage.noAvailableServersFoundMake")}
                    </div>
                  )
                }
                return (
                  <div className="mb-5">
                    <label className="text-sm text-foreground font-medium mb-1.5 block">
                      {lhPremium?.isApplied ? t("SubscriptionsPage.transferTo") : t("SubscriptionsPage.applyTo")}
                    </label>
                    <select
                      value={lhApplyTarget}
                      onChange={(e) => setLhApplyTarget(e.target.value)}
                      className="w-full rounded-lg bg-card border border-border text-white text-sm px-3 py-2.5 focus:border-blue-500 focus:outline-none"
                    >
                      {available.map((s) => (
                        <option key={s.guildId} value={s.guildId}>
                          {s.guildName}
                        </option>
                      ))}
                    </select>
                  </div>
                )
              })()}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowLhApply(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-border text-foreground text-sm font-medium hover:bg-accent transition-colors"
                >
                  {t("SubscriptionsPage.cancel")}
                </button>
                <button
                  onClick={handleLhApply}
                  disabled={
                    lhApplying ||
                    !lhApplyTarget ||
                    servers.filter((s) => s.botPresent && s.guildId !== lhPremium?.guildId).length === 0
                  }
                  className="flex-1 px-4 py-2.5 rounded-lg bg-yellow-600 text-white text-sm font-medium hover:bg-yellow-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {lhApplying ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {lhPremium?.isApplied ? t("SubscriptionsPage.transfer") : t("SubscriptionsPage.apply")}
                </button>
              </div>

              {lhPremium?.isApplied && (
                <p className="text-[11px] text-muted-foreground mt-3 text-center">
                  {t("SubscriptionsPage.afterTransferringA7Day")}
                </p>
              )}
            </div>
          </div>
        )}
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale || "en", ["common", "dashboard", "dashboard-subscriptions"]) /* AI-MODIFIED (2026-11-03): + dashboard (shared dashboard UI text) */),
  },
})
