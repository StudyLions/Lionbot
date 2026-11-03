// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-14
// Purpose: Economy Command Center - comprehensive analytics,
//          leaderboard, transaction explorer, and admin tools
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Link component for Private Rooms cross-link
import Link from "next/link"
// --- END AI-MODIFIED ---
import { PageHeader, Badge, toast, ConfirmModal } from "@/components/dashboard/ui"
import Pagination from "@/components/dashboard/ui/Pagination"
import MemberDetailPanel from "@/components/dashboard/MemberDetailPanel"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useState, useCallback, useEffect } from "react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
import TabBar from "@/components/dashboard/ui/TabBar"
import {
  Coins, TrendingUp, TrendingDown, Users, ArrowUpDown, Download,
  ShoppingBag, Settings, ExternalLink, AlertTriangle, CheckCircle,
  Lightbulb, Home, Search, RotateCcw,
  Wallet, BarChart3, Gift, Minus, RefreshCw, Info
} from "lucide-react"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend
} from "recharts"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-economy.json
import { Trans, useTranslation } from "next-i18next"
import type { TFunction } from "i18next"
// --- END AI-MODIFIED ---

// ---- Types ----

// --- AI-MODIFIED (2026-03-30) ---
// Purpose: Split into two response types for progressive loading (summary loads fast, flow loads slower)
interface EconomySummary {
  summary: {
    totalCoins: number; memberCount: number; avgBalance: number
    activeRooms: number; coinsInRoomBanks: number; top5HolderCoins: number
  }
  distribution: { zero: number; low: number; medium: number; high: number; whale: number }
  shopAnalytics: {
    bestSellers: Array<{ itemId: number; itemType: string; price: number; purchaseCount: number; totalRevenue: number }>
    neverPurchased: number; totalItems: number
  }
}

interface EconomyFlow {
  summary: {
    activeMembers7d: number; coinsEarnedToday: number; coinsSpentToday: number
    coinsEarnedWeek: number; coinsSpentWeek: number
    coinsEarnedLastWeek: number; coinsSpentLastWeek: number
    netFlowWeek: number
  }
  dailyFlow: Array<{ date: string; earned: number; spent: number; transactions: number }>
  incomeBreakdown: Array<{ type: string; total: number; count: number }>
  spendingBreakdown: Array<{ type: string; total: number; count: number }>
  topEarnersWeek: Array<{ userId: string; displayName: string; avatarUrl: string; earned: number }>
  shopRevenue30d: number
}
// --- END AI-MODIFIED ---

interface TxResponse {
  transactions: Array<{
    id: number; type: string; amount: number; bonus: number
    actorId: string; actorName: string; actorAvatarUrl: string
    fromAccount: string | null; fromName: string | null
    toAccount: string | null; toName: string | null; createdAt: string
  }>
  pagination: { page: number; pageSize: number; total: number; totalPages: number }
}

interface ServerConfig {
  study_hourly_reward: number | null; study_hourly_live_bonus: number | null
  starting_funds: number | null; allow_transfers: boolean | null
  coins_per_centixp: number | null; task_reward: number | null
  task_reward_limit: number | null
}

// ---- Constants ----

// --- AI-MODIFIED (2026-11-03) --- labels are translation keys (server-economy: txTypes.*, sortOptions.*); shown through t()
const TX_TYPE_CONFIG: Record<string, { label: string; color: string; variant: "default" | "success" | "warning" | "error" | "info" | "purple" }> = {
  VOICE_SESSION: { label: "txTypes.voiceStudy", color: "#22c55e", variant: "success" },
  TEXT_SESSION: { label: "txTypes.textActivity", color: "#3b82f6", variant: "info" },
  TASKS: { label: "txTypes.taskReward", color: "#8b5cf6", variant: "purple" },
  SCHEDULE_BOOK: { label: "txTypes.sessionBooking", color: "#f59e0b", variant: "warning" },
  SCHEDULE_REWARD: { label: "txTypes.attendanceReward", color: "#06b6d4", variant: "info" },
  SHOP_PURCHASE: { label: "txTypes.shopPurchase", color: "#ef4444", variant: "error" },
  TRANSFER: { label: "txTypes.memberTransfer", color: "#a855f7", variant: "purple" },
  ADMIN: { label: "txTypes.adminAction", color: "#f97316", variant: "warning" },
  REFUND: { label: "txTypes.refund", color: "#6b7280", variant: "default" },
  OTHER: { label: "txTypes.other", color: "#9ca3af", variant: "default" },
}

const CHART_COLORS = ["#22c55e", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#f97316", "#a855f7", "#6b7280"]

const TX_TYPE_OPTIONS = [
  { value: "all", label: "txTypes.all" },
  { value: "VOICE_SESSION", label: "txTypes.voiceStudy" },
  { value: "TEXT_SESSION", label: "txTypes.textActivity" },
  { value: "TASKS", label: "txTypes.taskReward" },
  { value: "SHOP_PURCHASE", label: "txTypes.shopPurchase" },
  { value: "TRANSFER", label: "txTypes.memberTransfer" },
  { value: "ADMIN", label: "txTypes.adminAction" },
  { value: "REFUND", label: "txTypes.refund" },
  { value: "SCHEDULE_BOOK", label: "txTypes.sessionBooking" },
  { value: "SCHEDULE_REWARD", label: "txTypes.attendanceReward" },
  { value: "OTHER", label: "txTypes.other" },
]

const SORT_OPTIONS = [
  { value: "newest", label: "sortOptions.newest" },
  { value: "oldest", label: "sortOptions.oldest" },
  { value: "largest", label: "sortOptions.largest" },
  { value: "smallest", label: "sortOptions.smallest" },
]
// --- END AI-MODIFIED ---

// ---- Helpers ----

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-muted/50 rounded-lg ${className}`} />
}

// --- AI-MODIFIED (2026-11-03) --- "New" goes through t (the helper now receives t)
// --- Original code (commented out for rollback) ---
// function deltaPercent(current: number, previous: number): { text: string; positive: boolean } | null {
//   if (previous === 0 && current === 0) return null
//   if (previous === 0) return { text: "New", positive: current > 0 }
//   const pct = Math.round(((current - previous) / previous) * 100)
//   if (pct === 0) return null
//   return { text: `${pct > 0 ? "+" : ""}${pct}%`, positive: pct > 0 }
// }
// --- End original code ---
function deltaPercent(current: number, previous: number, t: TFunction): { text: string; positive: boolean } | null {
  if (previous === 0 && current === 0) return null
  if (previous === 0) return { text: t("EconomyPage.new"), positive: current > 0 }
  const pct = Math.round(((current - previous) / previous) * 100)
  if (pct === 0) return null
  return { text: `${pct > 0 ? "+" : ""}${pct}%`, positive: pct > 0 }
}
// --- END AI-MODIFIED ---

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "--"
  return new Date(dateStr).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
}

// ---- Stat Card ----

function StatCard({ icon, label, value, subtitle, delta, color }: {
  icon: React.ReactNode; label: string; value: string; subtitle?: string
  delta?: { text: string; positive: boolean } | null; color?: string
}) {
  return (
    <div className="bg-card/50 border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {icon}
          <p className="text-muted-foreground text-xs uppercase tracking-wide">{label}</p>
        </div>
        {delta && (
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${
            delta.positive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
          }`}>
            {delta.positive ? <TrendingUp size={10} className="inline me-0.5" /> : <TrendingDown size={10} className="inline me-0.5" />}
            {delta.text}
          </span>
        )}
      </div>
      <p className={`text-2xl font-bold ${color || "text-foreground"}`}>{value}</p>
      {subtitle && <p className="text-muted-foreground text-sm mt-0.5">{subtitle}</p>}
    </div>
  )
}

// ---- Custom Tooltip for charts ----

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Use semantic tokens (bg-card / border-border) so chart tooltip
  // matches the rest of the dashboard surface palette + theme switches
  return (
    <div className="bg-card border border-border rounded-lg p-3 text-sm shadow-xl">
      <p className="text-muted-foreground text-xs mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value?.toLocaleString()}
        </p>
      ))}
    </div>
  )
  // --- END AI-MODIFIED ---
}

// --- AI-MODIFIED (2026-03-30) ---
// Purpose: Health tips generated client-side from combined summary + flow data
// --- AI-MODIFIED (2026-11-03) --- tips go through t(); each tip carries a `healthy` flag so the page no longer
// searches the English text for the words "healthy" / "balanced"
// --- Original code (commented out for rollback) ---
// function generateHealthTips(
//   summary: EconomySummary | undefined,
//   flow: EconomyFlow | undefined
// ): string[] {
//   if (!summary) return []
//   const tips: string[] = []
//   const { totalCoins, top5HolderCoins } = summary.summary
//   const { distribution, shopAnalytics } = summary
//   const earnedWeek = flow?.summary.coinsEarnedWeek ?? 0
//   const spentWeek = flow?.summary.coinsSpentWeek ?? 0
//
//   if (totalCoins > 0 && earnedWeek > 0 && spentWeek > 0) {
//     const ratio = earnedWeek / Math.max(spentWeek, 1)
//     if (ratio > 3) {
//       tips.push(`Your economy generated ${ratio.toFixed(1)}x more coins than were spent this week. Consider adding more coin sinks like shop items or increasing prices.`)
//     } else if (ratio < 0.5 && earnedWeek > 0) {
//       tips.push(`Members are spending more than they earn (${(1 / ratio).toFixed(1)}x). If this continues, balances will drain. Consider increasing study rewards.`)
//     }
//   }
//
//   if (totalCoins > 0 && top5HolderCoins > 0) {
//     const top5Pct = Math.round((top5HolderCoins / totalCoins) * 100)
//     if (top5Pct > 70) {
//       tips.push(`The top 5 members hold ${top5Pct}% of all coins. Consider ways for newer members to earn faster, like task rewards or starting funds.`)
//     }
//   }
//
//   if (shopAnalytics.totalItems > 0 && shopAnalytics.neverPurchased > 0) {
//     if (shopAnalytics.neverPurchased === shopAnalytics.totalItems) {
//       tips.push(`None of your ${shopAnalytics.totalItems} shop items have been purchased. Prices may be too high, or members may not know about the shop.`)
//     } else if (shopAnalytics.neverPurchased > shopAnalytics.totalItems / 2) {
//       tips.push(`${shopAnalytics.neverPurchased} of ${shopAnalytics.totalItems} shop items have never been purchased. Consider lowering their prices.`)
//     }
//   }
//
//   const { activeRooms, coinsInRoomBanks } = summary.summary
//   if (activeRooms > 0 && coinsInRoomBanks > 0 && totalCoins > 0) {
//     const roomPct = Math.round((coinsInRoomBanks / totalCoins) * 100)
//     if (roomPct > 20) {
//       tips.push(`${coinsInRoomBanks.toLocaleString()} coins (${roomPct}% of circulation) are locked in room banks and not actively circulating.`)
//     }
//   }
//
//   if (distribution.zero > 0 && summary.summary.memberCount > 0) {
//     const zeroPct = Math.round((distribution.zero / summary.summary.memberCount) * 100)
//     if (zeroPct > 60) {
//       tips.push(`${zeroPct}% of tracked members have zero coins. Consider increasing study rewards or adding starting funds for new members.`)
//     }
//   }
//
//   if (tips.length === 0) {
//     tips.push("Your economy looks healthy! Coin flow is balanced and members are actively earning and spending.")
//   }
//
//   return tips
// }
// --- End original code ---
function generateHealthTips(
  summary: EconomySummary | undefined,
  flow: EconomyFlow | undefined,
  t: TFunction
): Array<{ text: string; healthy: boolean }> {
  if (!summary) return []
  const tips: Array<{ text: string; healthy: boolean }> = []
  const { totalCoins, top5HolderCoins } = summary.summary
  const { distribution, shopAnalytics } = summary
  const earnedWeek = flow?.summary.coinsEarnedWeek ?? 0
  const spentWeek = flow?.summary.coinsSpentWeek ?? 0

  if (totalCoins > 0 && earnedWeek > 0 && spentWeek > 0) {
    const ratio = earnedWeek / Math.max(spentWeek, 1)
    if (ratio > 3) {
      tips.push({ text: t("EconomyPage.tipMoreEarnedThanSpent", { ratio: ratio.toFixed(1) }), healthy: false })
    } else if (ratio < 0.5 && earnedWeek > 0) {
      tips.push({ text: t("EconomyPage.tipSpendingMoreThanEarning", { ratio: (1 / ratio).toFixed(1) }), healthy: false })
    }
  }

  if (totalCoins > 0 && top5HolderCoins > 0) {
    const top5Pct = Math.round((top5HolderCoins / totalCoins) * 100)
    if (top5Pct > 70) {
      tips.push({ text: t("EconomyPage.tipTop5Hold", { percent: top5Pct }), healthy: false })
    }
  }

  if (shopAnalytics.totalItems > 0 && shopAnalytics.neverPurchased > 0) {
    if (shopAnalytics.neverPurchased === shopAnalytics.totalItems) {
      tips.push({ text: t("EconomyPage.tipNoShopPurchases", { total: shopAnalytics.totalItems }), healthy: false })
    } else if (shopAnalytics.neverPurchased > shopAnalytics.totalItems / 2) {
      tips.push({ text: t("EconomyPage.tipShopItemsNeverPurchased", { unsold: shopAnalytics.neverPurchased, total: shopAnalytics.totalItems }), healthy: false })
    }
  }

  const { activeRooms, coinsInRoomBanks } = summary.summary
  if (activeRooms > 0 && coinsInRoomBanks > 0 && totalCoins > 0) {
    const roomPct = Math.round((coinsInRoomBanks / totalCoins) * 100)
    if (roomPct > 20) {
      tips.push({ text: t("EconomyPage.tipCoinsLockedInRoomBanks", { coins: coinsInRoomBanks.toLocaleString(), percent: roomPct }), healthy: false })
    }
  }

  if (distribution.zero > 0 && summary.summary.memberCount > 0) {
    const zeroPct = Math.round((distribution.zero / summary.summary.memberCount) * 100)
    if (zeroPct > 60) {
      tips.push({ text: t("EconomyPage.tipZeroCoins", { percent: zeroPct }), healthy: false })
    }
  }

  if (tips.length === 0) {
    tips.push({ text: t("EconomyPage.tipHealthy"), healthy: true })
  }

  return tips
}
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

// ---- Main Component ----

export default function EconomyPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-economy")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query

  const [tab, setTab] = useState<"overview" | "leaderboard" | "transactions" | "admin">("overview")

  // Transaction filters
  const [txType, setTxType] = useState("all")
  const [txSort, setTxSort] = useState("newest")
  const [txSearch, setTxSearch] = useState("")
  const [txSearchInput, setTxSearchInput] = useState("")
  const [txPage, setTxPage] = useState(1)

  // Bulk operations
  const [bulkOp, setBulkOp] = useState<"give" | "take" | "set" | "reset">("give")
  const [bulkTarget, setBulkTarget] = useState<"all" | "active" | "inactive">("all")
  const [bulkAmount, setBulkAmount] = useState("")
  const [bulkReason, setBulkReason] = useState("")
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false)
  const [bulkLoading, setBulkLoading] = useState(false)

  // Member panel
  const [panelUserId, setPanelUserId] = useState<string | null>(null)

  // --- AI-MODIFIED (2026-03-30) ---
  // Purpose: Split into two independent fetches for progressive loading
  const summaryKey = id && session ? `/api/dashboard/servers/${id}/economy-stats-summary` : null
  const { data: summaryData, isLoading: summaryLoading } = useDashboard<EconomySummary>(summaryKey)
  const flowKey = id && session ? `/api/dashboard/servers/${id}/economy-stats-flow` : null
  const { data: flowData, isLoading: flowLoading } = useDashboard<EconomyFlow>(tab === "overview" ? flowKey : null)
  // --- END AI-MODIFIED ---

  const txParams = new URLSearchParams()
  if (txType !== "all") txParams.set("type", txType)
  if (txSearch) txParams.set("search", txSearch)
  txParams.set("sort", txSort)
  txParams.set("page", String(txPage))
  const txKey = id && session ? `/api/dashboard/servers/${id}/transactions?${txParams}` : null
  const { data: txData, isLoading: txLoading } = useDashboard<TxResponse>(
    tab === "transactions" || tab === "leaderboard" ? txKey : null
  )

  const configKey = id && session ? `/api/dashboard/servers/${id}/config` : null
  const { data: configData } = useDashboard<ServerConfig>(tab === "overview" ? configKey : null)

  const { data: serverData } = useDashboard(id && session ? `/api/dashboard/servers/${id}` : null)
  const { data: permsData } = useDashboard(id && session ? `/api/dashboard/servers/${id}/permissions` : null)

  const panelDetailKey = panelUserId && id ? `/api/dashboard/servers/${id}/members/${panelUserId}` : null
  const { data: panelData, isLoading: panelLoading, error: panelError } = useDashboard(panelDetailKey)

  useEffect(() => {
    if (panelError && panelUserId) {
      toast.error(t("EconomyPage.couldNotLoadMemberDetails"))
      setPanelUserId(null)
    }
  }, [panelError, panelUserId])

  const bulkCountKey = id && session && tab === "admin" ? `/api/dashboard/servers/${id}/economy-bulk?target=${bulkTarget}` : null
  const { data: bulkCountData } = useDashboard<{ count: number }>(bulkCountKey)

  // Leaderboard: reuse economy API for top holders
  const econKey = id && session ? `/api/dashboard/servers/${id}/economy` : null
  const { data: econData } = useDashboard(tab === "leaderboard" ? econKey : null)

  const serverName = (serverData as any)?.server?.name ?? t("EconomyPage.server")
  const isAdmin = (permsData as any)?.isAdmin ?? false

  // --- AI-MODIFIED (2026-03-30) ---
  // Purpose: Derive combined values from the two split endpoints
  const ss = summaryData?.summary
  const fs = flowData?.summary
  const healthTips = generateHealthTips(summaryData, flowData, t)
  // --- END AI-MODIFIED ---

  const handleTxSearch = () => { setTxSearch(txSearchInput); setTxPage(1) }

  const handleCsvExport = async () => {
    const params = new URLSearchParams()
    if (txType !== "all") params.set("type", txType)
    if (txSearch) params.set("search", txSearch)
    params.set("sort", txSort)
    params.set("format", "csv")
    const url = `/api/dashboard/servers/${id}/transactions?${params}`
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error("Export failed")
      const blob = await res.blob()
      const a = document.createElement("a")
      a.href = URL.createObjectURL(blob)
      a.download = `transactions-${id}.csv`
      a.click()
      URL.revokeObjectURL(a.href)
      toast.success(t("EconomyPage.csvExported"))
    } catch {
      toast.error(t("EconomyPage.failedToExportCsv"))
    }
  }

  const handleBulkSubmit = async () => {
    setBulkLoading(true)
    try {
      const body: any = { operation: bulkOp, target: bulkTarget, reason: bulkReason }
      if (bulkOp !== "reset") body.amount = parseInt(bulkAmount)
      const result = await dashboardMutate("POST", `/api/dashboard/servers/${id}/economy-bulk`, body)
      toast.success(result.message || t("EconomyPage.operationCompletedForMembers", { affected: result.affected }))
      setBulkConfirmOpen(false)
      setBulkAmount("")
      setBulkReason("")
      // --- AI-MODIFIED (2026-03-30) ---
      // Purpose: invalidate both split endpoints after bulk operations
      if (summaryKey) invalidate(summaryKey)
      if (flowKey) invalidate(flowKey)
      // --- END AI-MODIFIED ---
    } catch (err: any) {
      toast.error(err.message || t("EconomyPage.bulkOperationFailed"))
    } finally {
      setBulkLoading(false)
    }
  }

  const tabs = [
    { key: "overview" as const, label: t("EconomyPage.tabOverview") },
    { key: "leaderboard" as const, label: t("EconomyPage.tabLeaderboard") },
    { key: "transactions" as const, label: t("EconomyPage.tabTransactions") },
    ...(isAdmin ? [{ key: "admin" as const, label: t("EconomyPage.tabAdminTools") }] : []),
  ]

  // --- AI-MODIFIED (2026-11-03) --- confirm message uses whole-sentence keys (was a template literal)
  const bulkMembers = bulkCountData?.count?.toLocaleString() || t("EconomyPage.targetWordAll")
  const bulkTargetWord = bulkTarget === "all" ? t("EconomyPage.targetWordAll") : bulkTarget === "active" ? t("EconomyPage.targetWordActive") : t("EconomyPage.targetWordInactive")
  const bulkConfirmMessage =
    bulkOp === "reset"
      ? t("EconomyPage.confirmResetMessage", { members: bulkMembers, target: bulkTargetWord })
      : bulkOp === "give"
        ? t("EconomyPage.confirmGiveMessage", { amount: bulkAmount, members: bulkMembers, target: bulkTargetWord })
        : bulkOp === "take"
          ? t("EconomyPage.confirmTakeMessage", { amount: bulkAmount, members: bulkMembers, target: bulkTargetWord })
          : t("EconomyPage.confirmSetMessage", { amount: bulkAmount, members: bulkMembers, target: bulkTargetWord })
  // --- END AI-MODIFIED ---
  return (
    <Layout SEO={{ title: t("EconomyPage.economyLionbot", { serverName }), description: t("EconomyPage.economyCommandCenter") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="moderator">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-6xl mx-auto flex gap-8">
                <ServerNav serverId={id as string} serverName={serverName} isAdmin={isAdmin} isMod={...} />
                <div className="flex-1 min-w-0 space-y-6">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={id as string} serverName={serverName} isAdmin={isAdmin} isMod={(permsData as any)?.isModerator} />}>
              <PageHeader
                title={t("EconomyPage.economy")}
                description={t("EconomyPage.trackCoinFlowAnalyzeTrends")}
              />

              {/* Tabs */}
              {/* --- AI-REPLACED (2026-03-24) ---
                  Reason: Migrated from custom inline tabs with amber underline to shared TabBar component
                  --- Original code (commented out for rollback) ---
                  <div className="flex gap-1 border-b border-border overflow-x-auto">
                    {tabs.map((t) => (
                      <button key={t.key} onClick={() => setTab(t.key)}
                        className={`px-4 py-2.5 text-sm font-medium transition-colors relative ${
                          tab === t.key ? "text-amber-400" : "text-muted-foreground hover:text-foreground"
                        }`}>
                        {t.label}
                        {tab === t.key && (
                          <div className="absolute bottom-0 start-0 end-0 h-0.5 bg-amber-400 rounded-full" />
                        )}
                      </button>
                    ))}
                  </div>
                  --- End original code --- */}
              <TabBar tabs={tabs} active={tab} onChange={(k) => setTab(k as typeof tab)} variant="underline" />
              {/* --- END AI-REPLACED --- */}

              {/* ==================== OVERVIEW TAB ==================== */}
              {/* --- AI-REPLACED (2026-03-30) ---
                  Reason: Progressive loading -- summary data (stat cards, distribution) shows
                  immediately from the fast endpoint; flow data (charts, breakdowns) loads
                  independently from the slower endpoint. Eliminates all-or-nothing skeleton.
                  --- Original code (commented out for rollback) ---
                  -- See economy-stats.ts (the original monolithic endpoint) and git history
                  -- for the original single-fetch approach with statsLoading || !s skeleton.
                  --- End original code --- */}
              {tab === "overview" && (
                <div className="space-y-6">
                  {/* Summary Cards -- from fast endpoint */}
                  {summaryLoading || !ss ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-28" />)}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <StatCard
                          icon={<Coins size={18} className="text-amber-400" />}
                          label={t("EconomyPage.totalCoins")}
                          value={formatNum(ss.totalCoins)}
                          subtitle={t("EconomyPage.inCirculation")}
                        />
                        <StatCard
                          icon={<Users size={18} className="text-blue-400" />}
                          label={t("EconomyPage.activeMembers")}
                          value={fs ? fs.activeMembers7d.toLocaleString() : "..."}
                          subtitle={t("EconomyPage.transactedIn7Days")}
                        />
                        <StatCard
                          icon={<TrendingUp size={18} className="text-emerald-400" />}
                          label={t("EconomyPage.earnedThisWeek")}
                          value={fs ? formatNum(fs.coinsEarnedWeek) : "..."}
                          delta={fs ? deltaPercent(fs.coinsEarnedWeek, fs.coinsEarnedLastWeek, t) : undefined}
                          color="text-emerald-400"
                        />
                        <StatCard
                          icon={<TrendingDown size={18} className="text-red-400" />}
                          label={t("EconomyPage.spentThisWeek")}
                          value={fs ? formatNum(fs.coinsSpentWeek) : "..."}
                          delta={fs ? deltaPercent(fs.coinsSpentWeek, fs.coinsSpentLastWeek, t) : undefined}
                          color="text-red-400"
                        />
                        <StatCard
                          icon={<ArrowUpDown size={18} className={
                            !fs ? "text-muted-foreground"
                              : fs.netFlowWeek > 0 ? "text-amber-400"
                              : fs.netFlowWeek < 0 ? "text-emerald-400"
                              : "text-muted-foreground"
                          } />}
                          label={t("EconomyPage.netFlow")}
                          value={fs ? `${fs.netFlowWeek >= 0 ? "+" : ""}${formatNum(fs.netFlowWeek)}` : "..."}
                          subtitle={!fs ? undefined : fs.netFlowWeek > 0 ? t("EconomyPage.inflationary") : fs.netFlowWeek < 0 ? t("EconomyPage.deflationary") : t("EconomyPage.balanced")}
                          color={!fs ? "text-foreground" : fs.netFlowWeek > 0 ? "text-amber-400" : fs.netFlowWeek < 0 ? "text-emerald-400" : "text-foreground"}
                        />
                        <StatCard
                          icon={<Wallet size={18} className="text-purple-400" />}
                          label={t("EconomyPage.avgBalance")}
                          value={formatNum(ss.avgBalance)}
                          subtitle={t("EconomyPage.acrossMembers", { memberCount: ss.memberCount })}
                        />
                      </div>

                      {/* Rooms Snapshot */}
                      {(ss.activeRooms > 0 || ss.coinsInRoomBanks > 0) && (
                        <div className="flex items-center gap-2 px-4 py-2.5 bg-card/30 border border-border rounded-lg text-sm text-muted-foreground">
                          <Home size={14} />
                          <span className="flex-1">
                            <Trans t={t} i18nKey="EconomyPage.activeRoomWithCoinsIn" components={{ c0: <strong className="text-foreground" />, c1: <strong className="text-amber-400" /> }} values={{ activeRooms: ss.activeRooms, value: ss.activeRooms !== 1 ? t("EconomyPage.s") : "", coinsInRoomBanks: ss.coinsInRoomBanks.toLocaleString() }} />
                          </span>
                          <Link href={`/dashboard/servers/${router.query.id}/rooms`}>
                            <Trans t={t} i18nKey="EconomyPage.viewRooms" components={{ c0: <a className="text-xs text-primary hover:text-primary/80 font-medium whitespace-nowrap" /> }} />
                          </Link>
                        </div>
                      )}

                      {/* Balance Distribution -- from fast endpoint */}
                      <div className="bg-card/50 border border-border rounded-xl p-5">
                        <h3 className="text-lg font-bold text-foreground mb-1">{t("EconomyPage.balanceDistribution")}</h3>
                        <p className="text-xs text-muted-foreground mb-4">{t("EconomyPage.howCoinsAreDistributedAcross")}</p>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                              { range: "0", count: summaryData!.distribution.zero, fill: "#6b7280" },
                              { range: "1-100", count: summaryData!.distribution.low, fill: "#3b82f6" },
                              { range: "101-1K", count: summaryData!.distribution.medium, fill: "#22c55e" },
                              { range: "1K-10K", count: summaryData!.distribution.high, fill: "#f59e0b" },
                              { range: "10K+", count: summaryData!.distribution.whale, fill: "#ef4444" },
                            ]} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                              <XAxis dataKey="range" stroke="#666" tick={{ fontSize: 12 }} />
                              <YAxis stroke="#666" tick={{ fontSize: 11 }} />
                              <RechartsTooltip content={<ChartTooltip />} />
                              <Bar dataKey="count" name={t("EconomyPage.members")} radius={[4, 4, 0, 0]}>
                                {[
                                  { range: "0", fill: "#6b7280" },
                                  { range: "1-100", fill: "#3b82f6" },
                                  { range: "101-1K", fill: "#22c55e" },
                                  { range: "1K-10K", fill: "#f59e0b" },
                                  { range: "10K+", fill: "#ef4444" },
                                ].map((entry, index) => (
                                  <Cell key={index} fill={entry.fill} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Shop Analytics + Settings Preview -- from fast endpoint */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-card/50 border border-border rounded-xl p-5">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                                <ShoppingBag size={18} className="text-amber-400" />
                                {t("EconomyPage.shopAnalytics")}
                              </h3>
                              <p className="text-xs text-muted-foreground mt-0.5">{t("EconomyPage.last30Days")}</p>
                            </div>
                            <button
                              onClick={() => router.push(`/dashboard/servers/${id}/shop`)}
                              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                            >
                              {t("EconomyPage.editShop")}{" "}<ExternalLink size={12} />
                            </button>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-4 mb-4">
                            <div className="flex-1 bg-background/50 rounded-lg p-3 text-center">
                              <p className="text-lg font-bold text-amber-400">{flowData ? formatNum(flowData.shopRevenue30d) : "..."}</p>
                              <p className="text-xs text-muted-foreground">{t("EconomyPage.revenue")}</p>
                            </div>
                            <div className="flex-1 bg-background/50 rounded-lg p-3 text-center">
                              <p className="text-lg font-bold text-foreground">{summaryData!.shopAnalytics.bestSellers.length}</p>
                              <p className="text-xs text-muted-foreground">{t("EconomyPage.itemsSold")}</p>
                            </div>
                            <div className="flex-1 bg-background/50 rounded-lg p-3 text-center">
                              <p className={`text-lg font-bold ${summaryData!.shopAnalytics.neverPurchased > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                                {summaryData!.shopAnalytics.neverPurchased}
                              </p>
                              <p className="text-xs text-muted-foreground">{t("EconomyPage.unsold")}</p>
                            </div>
                          </div>
                          {summaryData!.shopAnalytics.bestSellers.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-xs text-muted-foreground uppercase tracking-wide">{t("EconomyPage.bestSellers")}</p>
                              {summaryData!.shopAnalytics.bestSellers.map((item, i) => (
                                <div key={item.itemId} className="flex items-center justify-between py-1.5 text-sm">
                                  <span className="text-foreground">
                                    <Trans t={t} i18nKey="EconomyPage.id" components={{ c0: <span className="text-muted-foreground me-2" /> }} values={{ value: i + 1, itemType: item.itemType, itemId: item.itemId }} />
                                  </span>
                                  <Trans t={t} i18nKey="EconomyPage.soldCoins" components={{ c0: <span className="text-amber-400 font-mono" /> }} values={{ purchaseCount: item.purchaseCount, totalRevenue: item.totalRevenue.toLocaleString() }} />
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">{t("EconomyPage.noShopPurchasesYet")}</p>
                          )}
                        </div>

                        <div className="bg-card/50 border border-border rounded-xl p-5">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                              <Settings size={18} className="text-muted-foreground" />
                              {t("EconomyPage.economySettings")}
                            </h3>
                            <button
                              onClick={() => router.push(`/dashboard/servers/${id}/settings`)}
                              className="text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 flex items-center gap-1 transition-colors"
                            >
                              {t("EconomyPage.edit")}{" "}<ExternalLink size={12} />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <SettingPreviewItem label={t("EconomyPage.hourlyReward")} value={configData?.study_hourly_reward ?? 100} unit={t("EconomyPage.coinsPerHour")} />
                            <SettingPreviewItem label={t("EconomyPage.cameraBonus")} value={configData?.study_hourly_live_bonus ?? 25} unit={t("EconomyPage.coinsPerHour")} />
                            <SettingPreviewItem label={t("EconomyPage.coinsPer100Xp")} value={configData?.coins_per_centixp ?? 50} unit={t("EconomyPage.coins")} />
                            <SettingPreviewItem label={t("EconomyPage.startingFunds")} value={configData?.starting_funds ?? 0} unit={t("EconomyPage.coins")} />
                            <SettingPreviewItem label={t("EconomyPage.taskReward")} value={configData?.task_reward ?? 50} unit={t("EconomyPage.coins")} />
                            <SettingPreviewItem label={t("EconomyPage.taskLimit")} value={configData?.task_reward_limit ?? 10} unit={t("EconomyPage.perDay")} />
                            <div className="col-span-2 flex items-center justify-between py-2 px-3 bg-background/50 rounded-lg">
                              <Trans t={t} i18nKey="EconomyPage.transfers" components={{ c0: <span className="text-xs text-muted-foreground" /> }} />
                              <Badge variant={configData?.allow_transfers !== false ? "success" : "error"}>
                                {configData?.allow_transfers !== false ? t("EconomyPage.enabled") : t("EconomyPage.disabled")}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Flow data sections -- load independently from slower endpoint */}
                  {flowLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-64" />
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <Skeleton className="h-64" />
                        <Skeleton className="h-64" />
                      </div>
                    </div>
                  ) : flowData ? (
                    <>
                      {/* Health Tips -- computed client-side from both datasets */}
                      {healthTips.length > 0 && (
                        <div className={`border rounded-xl p-4 space-y-2 ${
                          healthTips[0].healthy
                            ? "border-emerald-500/30 bg-emerald-500/5"
                            : "border-amber-500/30 bg-amber-500/5"
                        }`}>
                          <div className="flex items-center gap-2 text-sm font-medium">
                            {healthTips[0].healthy
                              ? <><CheckCircle size={16} className="text-emerald-400" /><Trans t={t} i18nKey="EconomyPage.economyHealth" components={{ c0: <span className="text-emerald-400" /> }} /></>
                              : <><Lightbulb size={16} className="text-amber-400" /><Trans t={t} i18nKey="EconomyPage.economyInsights" components={{ c0: <span className="text-amber-400" /> }} /></>
                            }
                          </div>
                          {healthTips.map((tip, i) => (
                            <p key={i} className="text-sm text-muted-foreground leading-relaxed">
                              {tip.text}
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Coin Flow Chart */}
                      <div className="bg-card/50 border border-border rounded-xl p-5">
                        <h3 className="text-lg font-bold text-foreground mb-1">{t("EconomyPage.coinFlow")}</h3>
                        <p className="text-xs text-muted-foreground mb-4">{t("EconomyPage.dailyCoinsEarnedVsSpent")}</p>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={flowData.dailyFlow} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                              <defs>
                                <linearGradient id="earnedGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="spentGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} stroke="#666" tick={{ fontSize: 11 }} />
                              <YAxis stroke="#666" tick={{ fontSize: 11 }} tickFormatter={formatNum} />
                              <RechartsTooltip content={<ChartTooltip />} />
                              <Area type="monotone" dataKey="earned" name={t("EconomyPage.earned")} stroke="#22c55e" fill="url(#earnedGrad)" strokeWidth={2} />
                              <Area type="monotone" dataKey="spent" name={t("EconomyPage.spent")} stroke="#ef4444" fill="url(#spentGrad)" strokeWidth={2} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Income vs Spending Breakdown */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <PieSection
                          title={t("EconomyPage.incomeSources")}
                          subtitle={t("EconomyPage.whereCoinsComeFrom30")}
                          data={flowData.incomeBreakdown}
                        />
                        <PieSection
                          title={t("EconomyPage.spendingSinks")}
                          subtitle={t("EconomyPage.whereCoinsGo30Days")}
                          data={flowData.spendingBreakdown}
                        />
                      </div>

                      {/* Top Earners This Week */}
                      {flowData.topEarnersWeek.length > 0 && (
                        <div className="bg-card/50 border border-border rounded-xl p-5">
                          <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                            <TrendingUp size={18} className="text-emerald-400" />
                            {t("EconomyPage.topEarnersThisWeek")}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            {flowData.topEarnersWeek.map((earner, i) => (
                              <button
                                key={earner.userId}
                                onClick={() => setPanelUserId(earner.userId)}
                                className="flex items-center gap-3 p-3 bg-background/50 rounded-lg hover:bg-background/80 transition-colors text-start"
                              >
                                <img
                                  src={earner.avatarUrl}
                                  alt=""
                                  className="w-8 h-8 rounded-full"
                                  onError={(e) => { (e.target as HTMLImageElement).src = `https://cdn.discordapp.com/embed/avatars/${i % 5}.png` }}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-foreground truncate">{earner.displayName}</p>
                                  <p className="text-xs text-emerald-400 font-mono">+{earner.earned.toLocaleString()}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : null}
                </div>
              )}
              {/* --- END AI-REPLACED --- */}

              {/* ==================== LEADERBOARD TAB ==================== */}
              {tab === "leaderboard" && (
                <div className="space-y-6">
                  <div className="bg-card/50 border border-border rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-border">
                      <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                        <Coins size={20} className="text-amber-400" />
                        {t("EconomyPage.topCoinHolders")}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{t("EconomyPage.membersRankedByTotalBalance")}</p>
                    </div>
                    {!econData ? (
                      <div className="p-4 space-y-3">
                        {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12" />)}
                      </div>
                    ) : (
                      <div className="divide-y divide-border">
                        {((econData as any).topHolders || []).map((holder: any, i: number) => (
                          <button
                            key={holder.userId}
                            onClick={() => setPanelUserId(holder.userId)}
                            className="w-full flex items-center gap-4 px-5 py-3 hover:bg-card/80 transition-colors text-start"
                          >
                            <span className={`font-bold w-8 text-end ${
                              i === 0 ? "text-amber-400" : i === 1 ? "text-gray-300" : i === 2 ? "text-amber-700" : "text-muted-foreground"
                            }`}>
                              #{i + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {holder.displayName || t("EconomyPage.userSuffix", { suffix: holder.userId.slice(-4) })}
                              </p>
                            </div>
                            <span className="text-amber-400 font-mono font-medium">
                              {(holder.coins || 0).toLocaleString()}{" "}{t("EconomyPage.coins")}
                            </span>
                          </button>
                        ))}
                        {((econData as any).topHolders || []).length === 0 && (
                          <p className="text-center py-8 text-muted-foreground">{t("EconomyPage.noMembersWithCoinsYet")}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Top Earners */}
                  {/* --- AI-MODIFIED (2026-03-30) ---
                      Purpose: Use flowData instead of monolithic stats */}
                  {flowData?.topEarnersWeek && flowData.topEarnersWeek.length > 0 && (
                    <div className="bg-card/50 border border-border rounded-xl p-5">
                      <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                        <TrendingUp size={18} className="text-emerald-400" />
                        {t("EconomyPage.highestEarnersThisWeek")}
                      </h3>
                      <p className="text-xs text-muted-foreground mb-3">{t("EconomyPage.membersWhoEarnedTheMost")}</p>
                      <div className="divide-y divide-border">
                        {flowData!.topEarnersWeek.map((earner, i) => (
                          <button
                            key={earner.userId}
                            onClick={() => setPanelUserId(earner.userId)}
                            className="w-full flex items-center gap-4 py-3 hover:bg-card/80 transition-colors text-start"
                          >
                            <img
                              src={earner.avatarUrl}
                              alt=""
                              className="w-8 h-8 rounded-full"
                              onError={(e) => { (e.target as HTMLImageElement).src = `https://cdn.discordapp.com/embed/avatars/${i % 5}.png` }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{earner.displayName}</p>
                            </div>
                            <span className="text-emerald-400 font-mono font-medium">
                              +{earner.earned.toLocaleString()}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== TRANSACTIONS TAB ==================== */}
              {tab === "transactions" && (
                <div className="space-y-4">
                  {/* Filters */}
                  <div className="flex flex-wrap gap-3 items-end">
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.type")}</label>
                      <select
                        value={txType}
                        onChange={(e) => { setTxType(e.target.value); setTxPage(1) }}
                        className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                      >
                        {TX_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.sort")}</label>
                      <select
                        value={txSort}
                        onChange={(e) => { setTxSort(e.target.value); setTxPage(1) }}
                        className="bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                      >
                        {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
                      </select>
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.searchMember")}</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={txSearchInput}
                          onChange={(e) => setTxSearchInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleTxSearch()}
                          placeholder={t("EconomyPage.nameOrUserId")}
                          className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                        />
                        <button onClick={handleTxSearch} className="bg-card border border-border rounded-lg px-3 py-2 hover:bg-muted transition-colors">
                          <Search size={16} className="text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={handleCsvExport}
                      className="flex items-center gap-2 bg-card border border-border rounded-lg px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Download size={14} />
                      {t("EconomyPage.csv")}
                    </button>
                  </div>

                  {/* Transaction List */}
                  <div className="bg-card/50 border border-border rounded-xl overflow-hidden">
                    {txLoading ? (
                      <div className="p-4 space-y-3">
                        {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14" />)}
                      </div>
                    ) : !txData || txData.transactions.length === 0 ? (
                      <p className="text-center py-12 text-muted-foreground">{t("EconomyPage.noTransactionsFound")}</p>
                    ) : (
                      <>
                        <div className="divide-y divide-border">
                          {txData.transactions.map((tx) => {
                            const cfg = TX_TYPE_CONFIG[tx.type] || TX_TYPE_CONFIG.OTHER
                            return (
                              <div key={tx.id} className="flex items-center gap-3 px-4 py-3">
                                <button
                                  onClick={() => setPanelUserId(tx.actorId)}
                                  className="flex-shrink-0"
                                >
                                  <img
                                    src={tx.actorAvatarUrl}
                                    alt=""
                                    className="w-8 h-8 rounded-full hover:ring-2 hover:ring-primary/50 transition-all"
                                    onError={(e) => { (e.target as HTMLImageElement).src = `https://cdn.discordapp.com/embed/avatars/0.png` }}
                                  />
                                </button>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <Badge variant={cfg.variant}>{t(cfg.label)}</Badge>
                                    <button
                                      onClick={() => setPanelUserId(tx.actorId)}
                                      className="text-sm text-foreground hover:text-primary truncate transition-colors"
                                    >
                                      {tx.actorName}
                                    </button>
                                  </div>
                                  {(tx.fromName || tx.toName) && (
                                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                      {tx.fromName && t("EconomyPage.fromName", { name: tx.fromName })}
                                      {tx.fromName && tx.toName && " → "}
                                      {tx.toName && t("EconomyPage.toName", { name: tx.toName })}
                                    </p>
                                  )}
                                </div>
                                <div className="text-end flex-shrink-0">
                                  <p className={`font-mono font-medium ${tx.amount >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                                    {tx.amount >= 0 ? "+" : ""}{tx.amount.toLocaleString()}
                                  </p>
                                  <p className="text-xs text-muted-foreground">{formatDateTime(tx.createdAt)}</p>
                                </div>
                              </div>
                            )
                          })}
                        </div>

                        {/* Pagination */}
                        {/* --- AI-REPLACED (2026-03-24) ---
                            Reason: Replaced custom transaction pagination with shared Pagination component
                            --- Original code (commented out for rollback) ---
                            {txData.pagination.totalPages > 1 && (
                              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                                <p className="text-xs text-muted-foreground">{txData.pagination.total.toLocaleString()} transactions</p>
                                <div className="flex items-center gap-2">
                                  <button onClick={() => setTxPage(p => Math.max(1, p - 1))} disabled={txPage <= 1} ...>
                                    <ChevronLeft className="rtl:-scale-x-100" size={16} />
                                  </button>
                                  <span>{txPage} / {txData.pagination.totalPages}</span>
                                  <button onClick={() => setTxPage(p => Math.min(txData.pagination.totalPages, p + 1))} disabled={txPage >= txData.pagination.totalPages} ...>
                                    <ChevronRight className="rtl:-scale-x-100" size={16} />
                                  </button>
                                </div>
                              </div>
                            )}
                            --- End original code --- */}
                        <Pagination page={txPage} totalPages={txData.pagination.totalPages} onChange={setTxPage} showLabel className="px-4 py-3 border-t border-border" />
                        {/* --- END AI-REPLACED --- */}
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* ==================== ADMIN TOOLS TAB ==================== */}
              {tab === "admin" && isAdmin && (
                <div className="space-y-6">
                  {/* Bulk Operations */}
                  <div className="bg-card/50 border border-border rounded-xl p-5">
                    <h3 className="text-lg font-bold text-foreground mb-1 flex items-center gap-2">
                      <BarChart3 size={18} className="text-amber-400" />
                      {t("EconomyPage.bulkOperations")}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-4">
                      {t("EconomyPage.applyCoinChangesToMultiple")}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.operation")}</label>
                        <select
                          value={bulkOp}
                          onChange={(e) => setBulkOp(e.target.value as any)}
                          className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                        >
                          <option value="give">{t("EconomyPage.giveCoins")}</option>
                          <option value="take">{t("EconomyPage.takeCoins")}</option>
                          <option value="set">{t("EconomyPage.setBalance")}</option>
                          <option value="reset">{t("EconomyPage.resetToZero")}</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.target")}</label>
                        <select
                          value={bulkTarget}
                          onChange={(e) => setBulkTarget(e.target.value as any)}
                          className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground"
                        >
                          <option value="all">{t("EconomyPage.allMembers")}</option>
                          <option value="active">{t("EconomyPage.activeTransactedIn30d")}</option>
                          <option value="inactive">{t("EconomyPage.inactiveNoTransactionsIn30d")}</option>
                        </select>
                      </div>
                    </div>

                    {bulkOp !== "reset" && (
                      <div className="mb-4">
                        <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.amount")}</label>
                        <input
                          type="number"
                          value={bulkAmount}
                          onChange={(e) => setBulkAmount(e.target.value)}
                          min={0}
                          placeholder={t("EconomyPage.numberOfCoins")}
                          className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    )}

                    <div className="mb-4">
                      <label className="text-xs text-muted-foreground block mb-1">{t("EconomyPage.reasonForAuditTrail")}</label>
                      <input
                        type="text"
                        value={bulkReason}
                        onChange={(e) => setBulkReason(e.target.value)}
                        placeholder={t("EconomyPage.eGWeeklyBonusEvent")}
                        className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
                      />
                    </div>

                    {bulkCountData && (
                      <p className="text-sm text-muted-foreground mb-4">
                        <Info size={14} className="inline me-1" />
                        <Trans t={t} i18nKey="EconomyPage.thisWillAffectMembers" components={{ c0: <strong className="text-foreground" /> }} values={{ count: bulkCountData.count.toLocaleString() }} />
                      </p>
                    )}

                    {/* --- AI-MODIFIED (2026-04-25) --- */}
                    {/* Purpose: type=button + focus-visible ring on bulk-action CTA */}
                    <button
                      type="button"
                      onClick={() => setBulkConfirmOpen(true)}
                      disabled={bulkOp !== "reset" && (!bulkAmount || parseInt(bulkAmount) <= 0)}
                      className="bg-amber-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                    {/* --- END AI-MODIFIED --- */}
                      {bulkOp === "give" && t("EconomyPage.giveAmountCoins", { amount: bulkAmount || "..." })}
                      {bulkOp === "take" && t("EconomyPage.takeAmountCoins", { amount: bulkAmount || "..." })}
                      {bulkOp === "set" && t("EconomyPage.setBalanceToAmount", { amount: bulkAmount || "..." })}
                      {bulkOp === "reset" && t("EconomyPage.resetAllBalancesToZero")}
                    </button>
                  </div>

                  {/* Economy Health Check */}
                  {/* --- AI-MODIFIED (2026-03-30) ---
                      Purpose: Use client-side generated healthTips */}
                  {healthTips.length > 0 && (
                    <div className="bg-card/50 border border-border rounded-xl p-5">
                      <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                        <Lightbulb size={18} className="text-amber-400" />
                        {t("EconomyPage.economyHealthCheck")}
                      </h3>
                      <div className="space-y-3">
                        {healthTips.map((tip, i) => (
                          <div key={i} className="flex gap-3 p-3 bg-background/50 rounded-lg">
                            <div className={`w-1.5 rounded-full flex-shrink-0 ${
                              tip.healthy
                                ? "bg-emerald-400"
                                : "bg-amber-400"
                            }`} />
                            <p className="text-sm text-muted-foreground leading-relaxed">{tip.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Links */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      onClick={() => router.push(`/dashboard/servers/${id}/shop`)}
                      className="flex items-center gap-3 p-4 bg-card/50 border border-border rounded-xl hover:bg-card/80 transition-colors text-start"
                    >
                      <ShoppingBag size={20} className="text-amber-400" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{t("EconomyPage.shopEditor")}</p>
                        <p className="text-xs text-muted-foreground">{t("EconomyPage.addEditOrRemoveShop")}</p>
                      </div>
                      <ExternalLink size={14} className="ms-auto text-muted-foreground" />
                    </button>
                    <button
                      onClick={() => router.push(`/dashboard/servers/${id}/settings`)}
                      className="flex items-center gap-3 p-4 bg-card/50 border border-border rounded-xl hover:bg-card/80 transition-colors text-start"
                    >
                      <Settings size={20} className="text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{t("EconomyPage.economySettings")}</p>
                        <p className="text-xs text-muted-foreground">{t("EconomyPage.adjustRewardsTransfersAndMore")}</p>
                      </div>
                      <ExternalLink size={14} className="ms-auto text-muted-foreground" />
                    </button>
                  </div>
                </div>
              )}
        {/* --- AI-REPLACED (2026-03-24) --- Original: </div></div></div> --- */}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}

        {/* Member Detail Panel */}
        <MemberDetailPanel
          open={!!panelUserId}
          onClose={() => setPanelUserId(null)}
          data={panelData as any}
          loading={panelLoading}
          onWarn={() => {}}
          onNote={() => {}}
          onRestrict={() => {}}
          onResolve={() => {}}
          onAdjustCoins={() => {}}
        />

        {/* Bulk Confirm Modal */}
        <ConfirmModal
          open={bulkConfirmOpen}
          onCancel={() => setBulkConfirmOpen(false)}
          onConfirm={handleBulkSubmit}
          loading={bulkLoading}
          title={t("EconomyPage.confirmCoins", { value: bulkOp === "give" ? t("EconomyPage.give") : bulkOp === "take" ? t("EconomyPage.take") : bulkOp === "set" ? t("EconomyPage.set") : t("EconomyPage.reset") })}
          // --- AI-MODIFIED (2026-11-03) --- message built above (bulkConfirmMessage) from whole-sentence keys
          // --- Original code (commented out for rollback) ---
          // message={
          //   bulkOp === "reset"
          //     ? `This will set the balance to 0 for ${bulkCountData?.count?.toLocaleString() || "all"} ${bulkTarget} members. This cannot be undone.`
          //     : `This will ${bulkOp} ${bulkAmount} coins ${bulkOp === "give" ? "to" : "from"} ${bulkCountData?.count?.toLocaleString() || "all"} ${bulkTarget} members. Each change is logged as an Admin Action in the transaction history.`
          // }
          // --- End original code ---
          message={bulkConfirmMessage}
          // --- END AI-MODIFIED ---
          confirmLabel={bulkOp === "reset" ? t("EconomyPage.resetAllBalances") : t("EconomyPage.confirm")}
          variant={bulkOp === "reset" || bulkOp === "take" ? "danger" : "warning"}
        />
      </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

// ---- Pie Section Component ----

function PieSection({ title, subtitle, data }: {
  title: string; subtitle: string
  data: Array<{ type: string; total: number; count: number }>
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-economy")
  const total = data.reduce((sum, d) => sum + d.total, 0)
  const chartData = data.map((d, i) => ({
    name: TX_TYPE_CONFIG[d.type] ? t(TX_TYPE_CONFIG[d.type].label) : d.type,
    value: d.total,
    color: CHART_COLORS[i % CHART_COLORS.length],
  }))

  return (
    <div className="bg-card/50 border border-border rounded-xl p-5">
      <h3 className="text-lg font-bold text-foreground mb-0.5">{title}</h3>
      <p className="text-xs text-muted-foreground mb-3">{subtitle}</p>
      {chartData.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">{t("PieSection.noDataYet")}</p>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-36 h-36 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={60}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-1.5">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-muted-foreground flex-1 truncate">{d.name}</span>
                <span className="text-foreground font-mono">{formatNum(d.value)}</span>
                <span className="text-muted-foreground w-10 text-end">
                  {total > 0 ? Math.round((d.value / total) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ---- Settings Preview Item ----

function SettingPreviewItem({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  return (
    <div className="flex items-center justify-between py-2 px-3 bg-background/50 rounded-lg">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-mono text-foreground">
        {value?.toLocaleString() ?? "--"} <span className="text-muted-foreground text-xs">{unit}</span>
      </span>
    </div>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-economy"])),
  },
})
