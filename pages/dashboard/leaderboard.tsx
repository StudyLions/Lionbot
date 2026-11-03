// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-14
// Purpose: Global leaderboard page with server picker, type tabs, period filter,
//          podium top 3, paginated table, search, and your position card
// ============================================================
import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import Layout from "@/components/Layout/Layout"
import DashboardNav from "@/components/dashboard/DashboardNav"
import AdminGuard from "@/components/dashboard/AdminGuard"
import SearchInput from "@/components/dashboard/ui/SearchInput"
import { PageHeader, DashboardShell } from "@/components/dashboard/ui"
import Pagination from "@/components/dashboard/ui/Pagination"
import { Skeleton } from "@/components/ui/skeleton"
import EmptyState from "@/components/dashboard/ui/EmptyState"
import { useSession } from "next-auth/react"
import { useDashboard } from "@/hooks/useDashboard"
import { cn } from "@/lib/utils"
import TabBar from "@/components/dashboard/ui/TabBar"
import {
  Trophy, Clock, MessageSquare, Coins, Search,
  ChevronDown, Users,
  Crown, Medal, Award, ArrowRight, Loader2, CalendarRange,
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-leaderboard.json
import { Trans, useTranslation } from "next-i18next"
import type { TFunction } from "i18next"
// --- END AI-MODIFIED ---

type LBType = "study" | "messages" | "coins"
type LBPeriod = "all" | "season" | "month" | "week" | "today" | "custom"

interface LBEntry {
  rank: number
  userId: string
  displayName: string | null
  avatarUrl: string | null
  value: number
  isYou: boolean
}

interface LBResponse {
  entries: LBEntry[]
  totalEntries: number
  totalPages: number
  page: number
  yourPosition: { rank: number; value: number } | null
  serverName: string
  seasonStart: string | null
}

interface ServerOption {
  id: string
  name: string
  iconUrl: string | null
  memberCount: number
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: labels are translation keys (dashboard-leaderboard.json, "typeOptions.*" / "periodOptions.*");
// translated where the options are handed to <TabBar>.
const TYPE_OPTIONS: { value: LBType; label: string; icon: typeof Clock }[] = [
  { value: "study", label: "typeOptions.study", icon: Clock },
  { value: "messages", label: "typeOptions.messages", icon: MessageSquare },
  { value: "coins", label: "typeOptions.coins", icon: Coins },
]
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-15) ---
// Purpose: added Custom period option for date range picker
// --- AI-MODIFIED (2026-11-03) --- labels are translation keys ("periodOptions.*")
const PERIOD_OPTIONS: { value: LBPeriod; label: string }[] = [
  { value: "all", label: "periodOptions.all" },
  { value: "season", label: "periodOptions.season" },
  { value: "month", label: "periodOptions.month" },
  { value: "week", label: "periodOptions.week" },
  { value: "today", label: "periodOptions.today" },
  { value: "custom", label: "periodOptions.custom" },
]
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: formatValue / getTypeUnit take the translate function `t` and read dashboard-leaderboard.json
// ("formatValue.*", "getTypeUnit.*").
// --- Original code (commented out for rollback) ---
// function formatValue(value: number, type: LBType): string {
//   if (type === "study") {
//     if (value < 1) return `${Math.round(value * 60)}m`
//     return `${value.toFixed(1)}h`
//   }
//   if (type === "messages") return value.toLocaleString()
//   return value.toLocaleString()
// }
//
// function getTypeUnit(type: LBType): string {
//   if (type === "study") return "hours"
//   if (type === "messages") return "msgs"
//   return "coins"
// }
// --- End original code ---
function formatValue(value: number, type: LBType, t: TFunction): string {
  if (type === "study") {
    if (value < 1) return t("formatValue.minutes", { value: Math.round(value * 60) })
    return t("formatValue.hours", { value: value.toFixed(1) })
  }
  if (type === "messages") return value.toLocaleString()
  return value.toLocaleString()
}

function getTypeUnit(type: LBType, t: TFunction): string {
  if (type === "study") return t("getTypeUnit.study")
  if (type === "messages") return t("getTypeUnit.messages")
  return t("getTypeUnit.coins")
}
// --- END AI-MODIFIED ---

function getMedalColor(rank: number): string {
  if (rank === 1) return "text-yellow-400"
  if (rank === 2) return "text-gray-300"
  if (rank === 3) return "text-amber-600"
  return ""
}

function getPodiumBg(rank: number): string {
  if (rank === 1) return "from-yellow-500/20 to-yellow-600/5 border-yellow-500/30"
  if (rank === 2) return "from-gray-300/15 to-gray-400/5 border-gray-400/25"
  if (rank === 3) return "from-amber-600/15 to-amber-700/5 border-amber-600/25"
  return ""
}

function getPodiumHeight(rank: number): string {
  if (rank === 1) return "h-28"
  if (rank === 2) return "h-20"
  if (rank === 3) return "h-16"
  return ""
}

function ServerPicker({
  servers,
  selected,
  onChange,
}: {
  servers: ServerOption[]
  selected: string
  onChange: (id: string) => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-leaderboard")
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = servers.find((s) => s.id === selected)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      {/* --- AI-MODIFIED (2026-04-25) --- */}
      {/* Purpose: Add type=button + aria-haspopup/aria-expanded + focus-visible ring */}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={current ? t("ServerPicker.serverName", { name: current.name }) : t("ServerPicker.selectServer")}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-card border border-border hover:border-primary/40 transition-all w-full sm:w-auto sm:min-w-[240px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
      {/* --- END AI-MODIFIED --- */}
        {current?.iconUrl ? (
          <img src={current.iconUrl} alt="" className="w-7 h-7 rounded-full" />
        ) : (
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
            {current?.name?.charAt(0) || "?"}
          </div>
        )}
        <div className="flex-1 text-start">
          <p className="text-sm font-medium text-foreground truncate max-w-[180px]">
            {current?.name || t("ServerPicker.selectServer")}
          </p>
          <p className="text-xs text-muted-foreground">
            {current ? t("ServerPicker.memberCount", { count: current.memberCount, value: current.memberCount.toLocaleString() }) : ""}
          </p>
        </div>
        <ChevronDown
          size={16}
          className={cn(
            "text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div role="listbox" className="absolute top-full start-0 mt-1 w-full min-w-[280px] bg-card border border-border rounded-xl shadow-xl z-50 py-1 max-h-64 overflow-auto">
          {/* --- AI-MODIFIED (2026-04-25) --- */}
          {/* Purpose: role=option + focus-visible + type=button on each picker row */}
          {servers.map((s) => (
            <button
              type="button"
              role="option"
              aria-selected={s.id === selected}
              key={s.id}
              onClick={() => {
                onChange(s.id)
                setOpen(false)
              }}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 w-full hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:bg-muted/50 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring",
                s.id === selected && "bg-primary/10"
              )}
            >
              {s.iconUrl ? (
                <img src={s.iconUrl} alt="" className="w-6 h-6 rounded-full" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                  {s.name.charAt(0)}
                </div>
              )}
              <span className="text-sm text-foreground truncate flex-1 text-start">
                {s.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {s.memberCount.toLocaleString()}
              </span>
            </button>
          ))}
          {/* --- END AI-MODIFIED --- */}
        </div>
      )}
    </div>
  )
}

function Podium({ entries, type }: { entries: LBEntry[]; type: LBType }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-leaderboard")
  const top3 = entries.filter((e) => e.rank <= 3)
  if (top3.length === 0) return null

  const ordered = [
    top3.find((e) => e.rank === 2),
    top3.find((e) => e.rank === 1),
    top3.find((e) => e.rank === 3),
  ].filter(Boolean) as LBEntry[]

  const MedalIcon = ({ rank }: { rank: number }) => {
    if (rank === 1) return <Crown size={22} className="text-yellow-400" />
    if (rank === 2) return <Medal size={20} className="text-gray-300" />
    return <Award size={20} className="text-amber-600" />
  }

  return (
    <div className="flex items-end justify-center gap-3 sm:gap-2 py-6 px-4">
      {ordered.map((entry) => (
        <div
          key={entry.userId}
          className={cn(
            "flex flex-col items-center gap-2 transition-all",
            entry.rank === 1 ? "w-24 sm:w-28 md:w-36" : "w-20 sm:w-24 md:w-28"
          )}
        >
          {/* --- AI-MODIFIED (2025-03-15) ---
              Purpose: Move crown outside overflow-hidden so it isn't clipped by the PFP circle.
              Wrapper has no overflow; inner div clips avatar; crown overlays on wrapper. --- */}
          <div
            className={cn(
              "relative flex items-center justify-center rounded-full border-2 bg-gradient-to-b",
              entry.rank === 1
                ? "w-16 h-16 sm:w-14 sm:h-14 border-yellow-400/60"
                : "w-14 h-14 sm:w-12 sm:h-12 border-muted-foreground/30",
              entry.isYou && "ring-2 ring-indigo-500 ring-offset-2 ring-offset-background"
            )}
          >
            <div className="absolute inset-0 rounded-full overflow-hidden">
              {entry.avatarUrl ? (
                <img src={entry.avatarUrl} alt="" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(entry.userId) % BigInt(5))}.png` }} />
              ) : (
                <span
                  className={cn(
                    "absolute inset-0 flex items-center justify-center text-lg font-bold",
                    entry.rank === 1 ? "text-yellow-400" : "text-muted-foreground"
                  )}
                >
                  {entry.displayName?.charAt(0)?.toUpperCase() || "?"}
                </span>
              )}
            </div>
            <div className="absolute -top-2 -end-1 z-10">
              <MedalIcon rank={entry.rank} />
            </div>
          </div>
          {/* --- END AI-MODIFIED --- */}
          <div className="text-center">
            <p
              className={cn(
                "text-sm font-semibold truncate max-w-full",
                entry.isYou ? "text-indigo-400" : "text-foreground"
              )}
            >
              {entry.displayName || t("Podium.unknown")}
              {entry.isYou && " " + t("Podium.you") + ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatValue(entry.value, type, t)} {getTypeUnit(type, t)}
            </p>
          </div>
          <div
            className={cn(
              "w-full rounded-t-lg bg-gradient-to-b border-t border-x",
              getPodiumBg(entry.rank),
              getPodiumHeight(entry.rank)
            )}
          >
            <div className="flex items-center justify-center h-full">
              <span
                className={cn(
                  "text-2xl font-black",
                  getMedalColor(entry.rank)
                )}
              >
                #{entry.rank}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function LeaderboardTable({
  entries,
  type,
  page,
  totalPages,
  onPageChange,
  loading,
}: {
  entries: LBEntry[]
  type: LBType
  page: number
  totalPages: number
  onPageChange: (p: number) => void
  loading: boolean
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-leaderboard")
  const tableEntries = entries.filter((e) => e.rank > 3)

  return (
    <div>
      {loading ? (
        <div className="space-y-2 px-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      ) : tableEntries.length === 0 && page === 1 ? null : (
        <div className="divide-y divide-border">
          {tableEntries.map((entry) => (
            <div
              key={entry.userId}
              className={cn(
                "flex items-center gap-4 px-4 py-3 transition-colors",
                entry.isYou
                  ? "bg-indigo-500/10 border-s-2 border-s-indigo-500"
                  : "hover:bg-muted/30"
              )}
            >
              <span className="w-10 text-sm font-mono text-muted-foreground text-end">
                #{entry.rank}
              </span>
              {entry.avatarUrl ? (
                <img src={entry.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" onError={(e) => { e.currentTarget.src = `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(entry.userId) % BigInt(5))}.png` }} />
              ) : (
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                    entry.isYou
                      ? "bg-indigo-500/20 text-indigo-400"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {entry.displayName?.charAt(0)?.toUpperCase() || "?"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium truncate",
                    entry.isYou ? "text-indigo-400" : "text-foreground"
                  )}
                >
                  {entry.displayName || t("LeaderboardTable.unknownUser")}
                  {entry.isYou && (
                    <span className="ms-2 text-xs text-indigo-400/70">{t("LeaderboardTable.you")}</span>
                  )}
                </p>
              </div>
              <span className="text-sm font-semibold text-foreground tabular-nums">
                {formatValue(entry.value, type, t)}
              </span>
              <span className="text-xs text-muted-foreground w-12 text-end">
                {getTypeUnit(type, t)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* --- AI-REPLACED (2026-03-24) ---
          Reason: Replaced custom leaderboard table pagination with shared Pagination component
          --- Original code (commented out for rollback) ---
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 py-4 border-t border-border">
              <button onClick={() => onPageChange(page - 1)} disabled={page <= 1} ...>
                <ChevronLeft className="rtl:-scale-x-100" size={18} />
              </button>
              <span>Page {page} of {totalPages}</span>
              <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} ...>
                <ChevronRight className="rtl:-scale-x-100" size={18} />
              </button>
            </div>
          )}
          --- End original code --- */}
      <Pagination page={page} totalPages={totalPages} onChange={onPageChange} showLabel className="py-4 border-t border-border" />
      {/* --- END AI-REPLACED --- */}
    </div>
  )
}

export default function LeaderboardPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("dashboard-leaderboard")
  const { data: session } = useSession()
  const [selectedServer, setSelectedServer] = useState<string>("")
  const [type, setType] = useState<LBType>("study")
  const [period, setPeriod] = useState<LBPeriod>("all")
  // --- AI-MODIFIED (2026-03-15) ---
  // Purpose: state for custom date range picker
  const [customFrom, setCustomFrom] = useState("")
  const [customTo, setCustomTo] = useState("")
  // --- END AI-MODIFIED ---
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400)
    return () => clearTimeout(t)
  }, [searchQuery])

  useEffect(() => {
    setPage(1)
  }, [selectedServer, type, period, debouncedSearch, customFrom, customTo])

  useEffect(() => {
    if (type === "coins") setPeriod("all")
  }, [type])

  const { data: serversData, isLoading: serversLoading } = useDashboard<{
    servers: ServerOption[]
  }>(session ? "/api/dashboard/leaderboard-servers" : null)

  useEffect(() => {
    if (serversData?.servers?.length && !selectedServer) {
      setSelectedServer(serversData.servers[0].id)
    }
  }, [serversData, selectedServer])

  // --- AI-MODIFIED (2026-03-15) ---
  // Purpose: pass from/to params for custom date range
  const apiUrl = useMemo(() => {
    if (!selectedServer) return null
    if (period === "custom" && !customFrom) return null
    const params = new URLSearchParams({
      guildId: selectedServer,
      type,
      period,
      page: String(page),
      pageSize: "25",
    })
    if (debouncedSearch) params.set("search", debouncedSearch)
    if (period === "custom") {
      if (customFrom) params.set("from", customFrom)
      if (customTo) params.set("to", customTo)
    }
    return `/api/dashboard/leaderboard?${params.toString()}`
  }, [selectedServer, type, period, page, debouncedSearch, customFrom, customTo])
  // --- END AI-MODIFIED ---

  const { data: lbData, isLoading: lbLoading } = useDashboard<LBResponse>(
    session ? apiUrl : null
  )

  const servers = serversData?.servers || []
  const hasSeason = !!lbData?.seasonStart
  const visiblePeriods = PERIOD_OPTIONS.filter((p) => {
    if (p.value === "season" && !hasSeason) return false
    return true
  })

  const jumpToYourRank = useCallback(() => {
    if (!lbData?.yourPosition) return
    const yourPage = Math.ceil(lbData.yourPosition.rank / 25)
    setPage(yourPage)
  }, [lbData])

  // --- AI-MODIFIED (2026-11-03) ---
  // Purpose: "No <kind> activity in this server[ for this period]." as six full sentences
  // (dashboard-leaderboard.json) instead of gluing the kind and the period words into one sentence.
  // --- Original code (commented out for rollback) ---
  // `No ${type === "study" ? "productivity" : type === "messages" ? "message" : "coin"} activity in this server${period !== "all" ? " for this period" : ""}.`
  // --- End original code ---
  const noActivityText: Record<LBType, string> = period !== "all"
    ? {
        study: tr("LeaderboardPage.noProductivityActivityForPeriod"),
        messages: tr("LeaderboardPage.noMessageActivityForPeriod"),
        coins: tr("LeaderboardPage.noCoinActivityForPeriod"),
      }
    : {
        study: tr("LeaderboardPage.noProductivityActivity"),
        messages: tr("LeaderboardPage.noMessageActivity"),
        coins: tr("LeaderboardPage.noCoinActivity"),
      }
  // --- END AI-MODIFIED ---

  if (!session) return null

  return (
    <Layout
      SEO={{
        title: tr("LeaderboardPage.leaderboardLionbot"),
        description: tr("LeaderboardPage.serverLeaderboardsAndRankings"),
      }}
    >
      <AdminGuard>
        {/* --- AI-REPLACED (2026-03-24) --- */}
        {/* Reason: Migrated to DashboardShell layout wrapper */}
        {/* Original: <div className="min-h-screen ..."><div className="max-w-6xl ..."><DashboardNav /><div className="flex-1 min-w-0 space-y-5"> */}
        <DashboardShell nav={<DashboardNav />} className="space-y-5">
              <PageHeader
                title={tr("LeaderboardPage.leaderboard")}
                description={tr("LeaderboardPage.seeWhoSOnTop")}
              />

              {serversLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-64 rounded-xl" />
                  <Skeleton className="h-10 w-96 rounded-lg" />
                  <Skeleton className="h-80 rounded-xl" />
                </div>
              ) : servers.length === 0 ? (
                <EmptyState
                  icon={<Users size={48} className="text-muted-foreground" />}
                  title={tr("LeaderboardPage.noServersFound")}
                  description={tr("LeaderboardPage.joinAServerWithLionbot")}
                />
              ) : (
                <>
                  {/* Controls Row */}
                  <div className="flex flex-col gap-4">
                    {/* Server Picker */}
                    <ServerPicker
                      servers={servers}
                      selected={selectedServer}
                      onChange={setSelectedServer}
                    />

                    {/* Type Tabs */}
                    {/* --- AI-REPLACED (2026-03-24) ---
                        Reason: Migrated from custom type tabs to shared TabBar component
                        --- Original code (commented out for rollback) ---
                        <div className="flex items-center gap-1 p-1 rounded-xl bg-muted/40 w-fit">
                          {TYPE_OPTIONS.map((opt) => {
                            const Icon = opt.icon
                            return (
                              <button key={opt.value} onClick={() => setType(opt.value)}
                                className={cn("flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all", ...)}>
                                <Icon size={15} />
                                <span className="hidden sm:inline">{opt.label}</span>
                              </button>
                            )
                          })}
                        </div>
                        --- End original code --- */}
                    <TabBar
                      tabs={TYPE_OPTIONS.map((opt) => ({ key: opt.value, label: tr(opt.label) }))}
                      active={type}
                      onChange={(k) => setType(k as LBType)}
                      variant="pills"
                    />
                    {/* --- END AI-REPLACED --- */}

                    {/* Period Filter + Search Row */}
                    {/* --- AI-MODIFIED (2026-03-21) --- */}
                    {/* Purpose: Better wrapping for period pills on mobile */}
                    <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap">
                    {/* --- END AI-MODIFIED --- */}
                      {type !== "coins" && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* --- AI-REPLACED (2026-03-24) ---
                              Reason: Migrated period filter from custom pills to shared TabBar component
                              --- Original code (commented out for rollback) ---
                              {visiblePeriods.map((opt) => (
                                <button key={opt.value} onClick={() => setPeriod(opt.value)}
                                  className={cn("px-3 py-1.5 rounded-full text-xs font-medium transition-all", ...)}>
                                  {opt.value === "custom" && <CalendarRange size={12} className="inline me-1 -mt-0.5" />}
                                  {opt.label}
                                </button>
                              ))}
                              --- End original code --- */}
                          <TabBar
                            tabs={visiblePeriods.map((opt) => ({ key: opt.value, label: tr(opt.label) }))}
                            active={period}
                            onChange={(k) => setPeriod(k as LBPeriod)}
                            variant="pills"
                          />
                          {/* --- END AI-REPLACED --- */}
                          {/* --- AI-MODIFIED (2026-03-15) --- */}
                          {/* Purpose: date range picker for custom period */}
                          {period === "custom" && (
                            <div className="flex items-center gap-2 ms-1">
                              <input
                                type="date"
                                value={customFrom}
                                onChange={(e) => setCustomFrom(e.target.value)}
                                className="px-2 py-1 text-xs rounded-md bg-muted/40 border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring/50"
                              />
                              <Trans t={tr} i18nKey="LeaderboardPage.to" components={{ c0: <span className="text-xs text-muted-foreground" /> }} />
                              <input
                                type="date"
                                value={customTo}
                                onChange={(e) => setCustomTo(e.target.value)}
                                min={customFrom || undefined}
                                className="px-2 py-1 text-xs rounded-md bg-muted/40 border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring/50"
                              />
                            </div>
                          )}
                          {/* --- END AI-MODIFIED --- */}
                        </div>
                      )}
                      {/* --- AI-REPLACED (2026-03-24) ---
                          Reason: Replaced custom search input with shared SearchInput component
                          --- Original code (commented out for rollback) ---
                          <div className="relative">
                            <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Search members..."
                              className="ps-8 pe-3 py-1.5 text-sm rounded-lg bg-muted/40 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring/50 w-48 sm:w-40" />
                          </div>
                          --- End original code --- */}
                      <SearchInput value={searchQuery} onChange={setSearchQuery} placeholder={tr("LeaderboardPage.searchMembers")} className="w-48 sm:w-40" />
                      {/* --- END AI-REPLACED --- */}
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="rounded-xl border border-border bg-card overflow-hidden">
                    {lbLoading ? (
                      <div className="p-6 space-y-3">
                        <div className="flex items-end justify-center gap-4 py-8">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="flex flex-col items-center gap-2">
                              <Skeleton className="w-14 h-14 rounded-full" />
                              <Skeleton className="w-20 h-4 rounded" />
                              <Skeleton
                                className={cn(
                                  "w-24 rounded-t-lg",
                                  i === 2 ? "h-24" : i === 1 ? "h-16" : "h-12"
                                )}
                              />
                            </div>
                          ))}
                        </div>
                        {Array.from({ length: 7 }).map((_, i) => (
                          <Skeleton key={i} className="h-12 rounded-lg" />
                        ))}
                      </div>
                    ) : !lbData || lbData.totalEntries === 0 ? (
                      <EmptyState
                        icon={<Trophy size={48} className="text-muted-foreground" />}
                        title={
                          debouncedSearch
                            ? tr("LeaderboardPage.noMembersFound")
                            : tr("LeaderboardPage.noActivityYet")
                        }
                        description={
                          debouncedSearch
                            ? tr("LeaderboardPage.noMembersMatching", { query: debouncedSearch })
                            : noActivityText[type]
                        }
                      />
                    ) : (
                      <>
                        {/* Podium */}
                        {page === 1 && !debouncedSearch && (
                          <Podium entries={lbData.entries} type={type} />
                        )}

                        {/* Your Position Card */}
                        {lbData.yourPosition && (
                          <div className="mx-4 mb-3 mt-2">
                            <div
                              className={cn(
                                "flex items-center justify-between gap-3 px-4 py-3 rounded-xl border",
                                lbData.yourPosition.rank <= 3
                                  ? "bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border-amber-500/20"
                                  : "bg-gradient-to-r from-indigo-500/10 to-purple-500/5 border-indigo-500/20"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold",
                                    lbData.yourPosition.rank <= 3
                                      ? "bg-amber-500/20 text-amber-400"
                                      : "bg-indigo-500/20 text-indigo-400"
                                  )}
                                >
                                  #{lbData.yourPosition.rank}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-foreground">
                                    {tr("LeaderboardPage.yourPosition")}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {tr("LeaderboardPage.ofMembers", { rank: lbData.yourPosition.rank.toLocaleString(), totalEntries: lbData.totalEntries.toLocaleString() })}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-end">
                                  <p className="text-sm font-bold text-foreground tabular-nums">
                                    {formatValue(lbData.yourPosition.value, type, tr)}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {getTypeUnit(type, tr)}
                                  </p>
                                </div>
                                {Math.ceil(lbData.yourPosition.rank / 25) !== page && (
                                  <button
                                    onClick={jumpToYourRank}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                  >
                                    {tr("LeaderboardPage.jump")}
                                    <ArrowRight className="rtl:-scale-x-100" size={12} />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Table */}
                        <LeaderboardTable
                          entries={lbData.entries}
                          type={type}
                          page={page}
                          totalPages={lbData.totalPages}
                          onPageChange={setPage}
                          loading={false}
                        />

                        {/* Also show the first 3 in the table if search is active */}
                        {debouncedSearch && lbData.entries.filter((e) => e.rank <= 3).length > 0 && (
                          <div className="divide-y divide-border">
                            {lbData.entries
                              .filter((e) => e.rank <= 3)
                              .map((entry) => (
                                <div
                                  key={entry.userId}
                                  className={cn(
                                    "flex items-center gap-4 px-4 py-3 transition-colors",
                                    entry.isYou
                                      ? "bg-indigo-500/10 border-s-2 border-s-indigo-500"
                                      : "hover:bg-muted/30"
                                  )}
                                >
                                  <span className="w-10 text-sm font-mono text-end">
                                    {entry.rank === 1 && (
                                      <Crown size={16} className="text-yellow-400 inline" />
                                    )}
                                    {entry.rank === 2 && (
                                      <Medal size={16} className="text-gray-300 inline" />
                                    )}
                                    {entry.rank === 3 && (
                                      <Award size={16} className="text-amber-600 inline" />
                                    )}
                                  </span>
                                  {entry.avatarUrl ? (
                                    <img src={entry.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" onError={(e) => { e.currentTarget.src = `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(entry.userId) % BigInt(5))}.png` }} />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground flex-shrink-0">
                                      {entry.displayName?.charAt(0)?.toUpperCase() || "?"}
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate text-foreground">
                                      {entry.displayName || tr("LeaderboardPage.unknownUser")}
                                    </p>
                                  </div>
                                  <span className="text-sm font-semibold text-foreground tabular-nums">
                                    {formatValue(entry.value, type, tr)}
                                  </span>
                                  <span className="text-xs text-muted-foreground w-12 text-end">
                                    {getTypeUnit(type, tr)}
                                  </span>
                                </div>
                              ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-leaderboard"])),
  },
})
