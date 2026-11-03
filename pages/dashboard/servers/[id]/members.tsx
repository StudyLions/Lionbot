// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Members list with slide-out detail panel, moderation
//          actions, economy editing, and bulk operations
// ============================================================
// --- AI-MODIFIED (2026-03-14) ---
// Purpose: polish pass - avatars, filters, last active, record dots, active-now, session tags
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
import { relativeTime } from "@/utils/relativeTime"
import SearchInput from "@/components/dashboard/ui/SearchInput"
import { PageHeader, Badge, toast } from "@/components/dashboard/ui"
import Pagination from "@/components/dashboard/ui/Pagination"
import MemberDetailPanel from "@/components/dashboard/MemberDetailPanel"
// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Use shared Skeleton primitive
import { Skeleton } from "@/components/ui/skeleton"
// --- END AI-MODIFIED ---
import {
  WarnModal, NoteModal, RestrictModal, CoinAdjustModal,
  BulkActionModal, ResolveModal, RefundModal,
} from "@/components/dashboard/MemberActionModals"
// --- AI-MODIFIED (2026-04-17) ---
// Purpose: Wire the new admin-only ResetMemberStatsModal into the Members page
import ResetMemberStatsModal from "@/components/dashboard/ResetMemberStatsModal"
// --- END AI-MODIFIED ---
import { useDashboard, invalidate } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useEffect, useState, useRef, useCallback } from "react"
import {
  Users, Download, MoreHorizontal, AlertTriangle, Coins,
  Eye, Search, Filter, Ban, FileText,
  // --- AI-MODIFIED (2026-04-17) ---
  // Purpose: Icon for the new "Reset stats..." action in the row menu
  RotateCcw,
  // --- END AI-MODIFIED ---
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-members.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

interface Member {
  userId: string
  displayName: string | null
  avatarUrl: string
  trackedTimeHours: number
  coins: number
  workoutCount: number
  firstJoined: string | null
  lastLeft: string | null
  lastActive: string | null
  activeRecords: { warnings: number; restrictions: number; notes: number }
}

interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

interface MembersResponse {
  members: Member[]
  pagination: PaginationMeta
}

interface ActiveUser {
  userId: string
  displayName: string
  channelId: string | null
  startTime: string | null
  tag: string | null
}

interface OverviewStats {
  activeNow: { count: number; users: ActiveUser[] }
}

// --- AI-REPLACED (2026-03-24) ---
// Reason: Replaced local formatRelativeTime with shared relativeTime from @/utils/relativeTime
// --- Original code (commented out for rollback) ---
// function formatRelativeTime(dateStr: string | null): string {
//   if (!dateStr) return "--"
//   const diff = Date.now() - new Date(dateStr).getTime()
//   const mins = Math.floor(diff / 60000)
//   if (mins < 1) return "just now"
//   if (mins < 60) return `${mins}m ago`
//   const hours = Math.floor(mins / 60)
//   if (hours < 24) return `${hours}h ago`
//   const days = Math.floor(hours / 24)
//   if (days < 30) return `${days}d ago`
//   return "30d+ ago"
// }
// --- End original code ---
function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return "--"
  return relativeTime(dateStr)
}
// --- END AI-REPLACED ---

// --- AI-MODIFIED (2026-04-17) ---
// Purpose: Added admin-only "Reset stats..." entry (and optional onReset prop)
function ActionMenu({ isOpen, onToggle, onClose, onView, onWarn, onCoins, onReset, isAdmin }: {
  isOpen: boolean; onToggle: () => void; onClose: () => void
  onView: () => void; onWarn: () => void; onCoins: () => void
  onReset?: () => void; isAdmin?: boolean
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-members")
  const btnRef = useRef<HTMLButtonElement>(null)
  const [pos, setPos] = useState({ top: 0, left: 0 })

  useEffect(() => {
    if (isOpen && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      const vw = typeof window !== 'undefined' ? window.innerWidth : 9999
      setPos({
        top: rect.bottom + 4,
        left: Math.max(8, Math.min(rect.right - 176, vw - 184)),
      })
    }
  }, [isOpen])

  return (
    <>
      <button ref={btnRef} onClick={onToggle} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
        <MoreHorizontal size={16} />
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-[90]" onClick={onClose} />
          <div className="fixed z-[95] w-44 bg-card border border-border rounded-lg shadow-xl py-1" style={{ top: pos.top, left: pos.left }}>
            <button onClick={onView} className="w-full text-start px-3 py-2 text-sm text-foreground hover:bg-accent flex items-center gap-2"><Eye size={14} />{" "}{t("ActionMenu.viewProfile")}</button>
            <button onClick={onWarn} className="w-full text-start px-3 py-2 text-sm text-amber-400 hover:bg-accent flex items-center gap-2"><AlertTriangle size={14} />{" "}{t("ActionMenu.addWarning")}</button>
            <button onClick={onCoins} className="w-full text-start px-3 py-2 text-sm text-amber-400 hover:bg-accent flex items-center gap-2"><Coins size={14} />{" "}{t("ActionMenu.adjustCoins")}</button>
            {isAdmin && onReset && (
              <>
                <div className="my-1 border-t border-border/50" />
                <button onClick={onReset} className="w-full text-start px-3 py-2 text-sm text-red-400 hover:bg-accent flex items-center gap-2"><RotateCcw size={14} />{" "}{t("ActionMenu.resetStats")}</button>
              </>
            )}
          </div>
        </>
      )}
    </>
  )
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-11-03) --- labels are translation keys (server-members.json), translated where rendered
const filterOptions = [
  { value: "", label: "MembersPage.filters.all" },
  { value: "has_records", label: "MembersPage.filters.hasRecords" },
  { value: "studied_week", label: "MembersPage.filters.studiedWeek" },
  { value: "inactive_30d", label: "MembersPage.filters.inactive30d" },
]
// --- END AI-MODIFIED ---

export default function MembersPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("server-members")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query

  const [currentPage, setCurrentPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [sort, setSort] = useState("tracked_time")
  const [order, setOrder] = useState<"asc" | "desc">("desc")
  const [filter, setFilter] = useState("")
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [panelUserId, setPanelUserId] = useState<string | null>(null)
  const [actionMenuId, setActionMenuId] = useState<string | null>(null)

  const [warnTarget, setWarnTarget] = useState<{ userId: string; name: string } | null>(null)
  const [noteTarget, setNoteTarget] = useState<{ userId: string; name: string } | null>(null)
  const [restrictTarget, setRestrictTarget] = useState<{ userId: string; name: string; priorRestrictions: number; nextDuration: string } | null>(null)
  const [coinTarget, setCoinTarget] = useState<{ userId: string; name: string; balance: number } | null>(null)
  const [resolveTarget, setResolveTarget] = useState<{ userId: string; ticketIds: number[] } | null>(null)
  const [bulkOp, setBulkOp] = useState<"coins" | "warn" | null>(null)
  const [refundTarget, setRefundTarget] = useState<{ userId: string; transactionId: number; amount: number } | null>(null)
  // --- AI-MODIFIED (2026-04-17) ---
  // Purpose: Track which member (if any) is open in the Reset Stats modal
  const [resetTarget, setResetTarget] = useState<{ userId: string; name: string } | null>(null)
  const [resetLoading, setResetLoading] = useState(false)
  // --- END AI-MODIFIED ---
  const [actionLoading, setActionLoading] = useState(false)

  const filterParam = filter ? `&filter=${filter}` : ""
  const membersKey = id && session
    ? `/api/dashboard/servers/${id}/members?page=${currentPage}&sort=${sort}&order=${order}${search ? `&search=${encodeURIComponent(search)}` : ""}${filterParam}`
    : null
  const { data: membersData, error, isLoading: loading } = useDashboard<MembersResponse>(membersKey)
  const { data: serverData } = useDashboard(id && session ? `/api/dashboard/servers/${id}` : null)
  const { data: permsData } = useDashboard(id && session ? `/api/dashboard/servers/${id}/permissions` : null)
  const { data: overviewStats } = useDashboard<OverviewStats>(
    id && session ? `/api/dashboard/servers/${id}/overview-stats` : null
  )

  const panelDetailKey = panelUserId && id ? `/api/dashboard/servers/${id}/members/${panelUserId}` : null
  const { data: panelData, isLoading: panelLoading, error: panelError } = useDashboard(panelDetailKey)

  useEffect(() => {
    if (panelError && panelUserId) {
      toast.error(tr("MembersPage.couldNotLoadMemberDetails"))
      setPanelUserId(null)
    }
  }, [panelError, panelUserId])

  const members = membersData?.members ?? []
  const pagination = membersData?.pagination ?? null
  const serverName = (serverData as any)?.server?.name ?? tr("MembersPage.server")
  const isAdmin = (permsData as any)?.isAdmin ?? false

  const activeUserMap = new Map<string, ActiveUser>()
  if (overviewStats?.activeNow?.users) {
    overviewStats.activeNow.users.forEach((u) => activeUserMap.set(u.userId, u))
  }

  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    searchTimeoutRef.current = setTimeout(() => {
      setSearch(searchInput)
      setCurrentPage(1)
    }, 300)
    return () => { if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current) }
  }, [searchInput])

  const toggleSelect = (userId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.has(userId) ? next.delete(userId) : next.add(userId)
      return next
    })
  }

  const toggleAll = () => {
    if (selectedIds.size === members.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(members.map((m) => m.userId)))
    }
  }

  const refreshData = useCallback(() => {
    if (membersKey) invalidate(membersKey)
    if (panelDetailKey) invalidate(panelDetailKey)
  }, [membersKey, panelDetailKey])

  async function apiAction(url: string, method: string, body?: any) {
    setActionLoading(true)
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || tr("MembersPage.actionFailed"))
      toast.success(data.message || tr("MembersPage.done"))
      refreshData()
    } catch (err: any) {
      toast.error(err.message || tr("MembersPage.actionFailed"))
    } finally {
      setActionLoading(false)
    }
  }

  const exportCSV = () => {
    const header = "User ID,Display Name,Study Hours,Coins,Workouts,First Joined\n"
    const rows = members.map((m) =>
      `${m.userId},"${(m.displayName || "").replace(/"/g, '""')}",${m.trackedTimeHours},${m.coins},${m.workoutCount},${m.firstJoined || ""}`
    ).join("\n")
    const blob = new Blob([header + rows], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `members-${id}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(tr("MembersPage.csvExported"))
  }

  const openMemberPanel = (userId: string) => {
    setPanelUserId(userId)
    setActionMenuId(null)
  }

  return (
    <Layout SEO={{ title: tr("MembersPage.pageTitle", { serverName }), description: tr("MembersPage.serverMembers") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="moderator">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-6xl mx-auto flex gap-8">
                <ServerNav serverId={id as string} serverName={serverName} isAdmin={isAdmin} isMod={...} />
                <div className="flex-1 min-w-0">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={id as string} serverName={serverName} isAdmin={isAdmin} isMod={(permsData as any)?.isModerator} />}>
              <PageHeader
                title={tr("MembersPage.members")}
                description={tr("MembersPage.viewSearchAndManageServer")}
                actions={<Badge variant="info" size="md">{tr("MembersPage.memberCount", { value: ((serverData as any)?.server?.memberCount || pagination?.total || 0).toLocaleString() })}</Badge>}
              />

              {/* Search + Filter + Actions Bar */}
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                {/* --- AI-REPLACED (2026-03-24) ---
                    Reason: Replaced custom search input with shared SearchInput component
                    --- Original code (commented out for rollback) ---
                    <div className="relative flex-1 min-w-[180px] max-w-sm">
                      <input type="text" placeholder="Search by name or user ID..." value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="w-full ps-9 pe-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                      <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    </div>
                    --- End original code --- */}
                <SearchInput value={searchInput} onChange={setSearchInput} placeholder={tr("MembersPage.searchByNameOrUser")} className="flex-1 min-w-[180px] max-w-sm" />
                {/* --- END AI-REPLACED --- */}
                <div className="relative">
                  <select
                    value={filter}
                    onChange={(e) => { setFilter(e.target.value); setCurrentPage(1) }}
                    className="appearance-none ps-8 pe-8 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                  >
                    {filterOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{tr(opt.label)}</option>
                    ))}
                  </select>
                  <Filter size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-2 px-3 py-2 bg-card border border-border text-muted-foreground hover:text-foreground rounded-lg text-sm transition-colors"
                >
                  <Download size={14} />{" "}{tr("MembersPage.export")}
                </button>
              </div>

              {/* Members Table */}
              {loading ? (
                // --- AI-MODIFIED (2026-04-25) ---
                // Purpose: Shared Skeleton primitive matching member-row height
                <div className="space-y-2" aria-busy="true" aria-live="polite" aria-label={tr("MembersPage.loadingMembers")}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="rounded-xl h-14" />
                  ))}
                </div>
                // --- END AI-MODIFIED ---
              ) : error ? (
                <div className="text-center py-12 text-destructive">{error.message || tr("MembersPage.failedToLoadMembers")}</div>
              ) : (
                <div className="bg-card border border-border rounded-2xl overflow-hidden overflow-x-auto">
                  <table className="w-full min-w-[480px]">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="w-10 py-3 px-3">
                          <input type="checkbox" checked={members.length > 0 && selectedIds.size === members.length} onChange={toggleAll} className="rounded border-border accent-primary" />
                        </th>
                        <th className="text-start py-3 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">{tr("MembersPage.member")}</th>
                        <th className="text-end py-3 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:table-cell">{tr("MembersPage.study")}</th>
                        <th className="text-end py-3 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:table-cell">{tr("MembersPage.coins")}</th>
                        <th className="text-end py-3 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wider hidden md:table-cell">{tr("MembersPage.lastActive")}</th>
                        <th className="w-10 py-3 px-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {members.length === 0 ? (
                        <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">{search ? tr("MembersPage.noMembersMatchYourSearch") : tr("MembersPage.noMembersFound")}</td></tr>
                      ) : (
                        members.map((m) => {
                          const activeUser = activeUserMap.get(m.userId)
                          const isActive = !!activeUser
                          const hasRestriction = m.activeRecords.restrictions > 0
                          const hasWarning = m.activeRecords.warnings > 0
                          const hasNote = m.activeRecords.notes > 0
                          return (
                            <tr
                              key={m.userId}
                              onClick={() => openMemberPanel(m.userId)}
                              className={`border-b border-border/30 last:border-0 cursor-pointer transition-colors ${
                                hasRestriction ? "bg-red-500/5" : selectedIds.has(m.userId) ? "bg-primary/10" : "hover:bg-accent"
                              }`}
                            >
                              <td className={`py-2.5 px-3 ${hasRestriction ? "border-s-3 border-s-red-500/70" : ""}`} onClick={(e) => e.stopPropagation()}>
                                <input type="checkbox" checked={selectedIds.has(m.userId)} onChange={() => toggleSelect(m.userId)} className="rounded border-border accent-primary" />
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="flex items-center gap-3">
                                  <div className="relative flex-shrink-0">
                                    <img src={m.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" loading="lazy" onError={(e) => { e.currentTarget.src = `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(m.userId) % BigInt(5))}.png` }} />
                                    {isActive && (
                                      <span className="absolute -bottom-0.5 -end-0.5 flex h-3 w-3">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-card" />
                                      </span>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-foreground font-medium truncate">{m.displayName || tr("MembersPage.userSuffix", { suffix: m.userId.slice(-4) })}</span>
                                      {hasRestriction && <span title={tr("MembersPage.studyRestricted")}><Ban size={13} className="text-red-400 flex-shrink-0" /></span>}
                                      {hasWarning && <span title={tr("MembersPage.activeWarningS", { warnings: m.activeRecords.warnings })}><AlertTriangle size={13} className="text-amber-400 flex-shrink-0" /></span>}
                                      {hasNote && !hasWarning && !hasRestriction && <span title={tr("MembersPage.hasAdminNotes")}><FileText size={12} className="text-blue-400/60 flex-shrink-0" /></span>}
                                    </div>
                                    {isActive && activeUser?.tag && (
                                      <span className="text-[10px] text-indigo-400 truncate block">{activeUser.tag}</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-end hidden sm:table-cell">
                                <Trans t={tr} i18nKey="MembersPage.h" components={{ c0: <span className="text-success font-mono text-sm" /> }} values={{ trackedTimeHours: m.trackedTimeHours }} />
                              </td>
                              <td className="py-2.5 px-3 text-end hidden sm:table-cell">
                                <span className="text-warning font-mono text-sm">{m.coins.toLocaleString()}</span>
                              </td>
                              <td className="py-2.5 px-3 text-end hidden md:table-cell">
                                <span className={`text-sm ${isActive ? "text-emerald-400" : "text-muted-foreground"}`}>
                                  {/* --- AI-REPLACED (2026-03-24) --- */}
{/* Reason: Use shared relativeTime, handle null for "--" */}
{/* Original: formatRelativeTime(m.lastActive) */}
{isActive ? tr("MembersPage.onlineNow") : (m.lastActive ? relativeTime(m.lastActive, tr) : "--")}
{/* --- END AI-REPLACED --- */}
                                </span>
                              </td>
                              <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                                <ActionMenu
                                  isOpen={actionMenuId === m.userId}
                                  onToggle={() => setActionMenuId(actionMenuId === m.userId ? null : m.userId)}
                                  onClose={() => setActionMenuId(null)}
                                  onView={() => { openMemberPanel(m.userId); setActionMenuId(null) }}
                                  onWarn={() => { setWarnTarget({ userId: m.userId, name: m.displayName || m.userId }); setActionMenuId(null) }}
                                  onCoins={() => { setCoinTarget({ userId: m.userId, name: m.displayName || m.userId, balance: m.coins }); setActionMenuId(null) }}
                                  // --- AI-MODIFIED (2026-04-17) ---
                                  // Purpose: Open the Reset Stats modal (admin-only entry)
                                  isAdmin={isAdmin}
                                  onReset={() => { setResetTarget({ userId: m.userId, name: m.displayName || m.userId }); setActionMenuId(null) }}
                                  // --- END AI-MODIFIED ---
                                />
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {/* --- AI-REPLACED (2026-03-24) ---
                  Reason: Replaced custom Prev/Next pagination with shared Pagination component
                  --- Original code (commented out for rollback) ---
                  {!loading && pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                      <span>Page {pagination.page} of {pagination.totalPages}</span>
                      <div className="flex gap-2">
                        <button onClick={() => setCurrentPage((p) => p - 1)} disabled={pagination.page <= 1} className="...">
                          <ChevronLeft className="rtl:-scale-x-100" size={14} /> Previous
                        </button>
                        <button onClick={() => setCurrentPage((p) => p + 1)} disabled={pagination.page >= pagination.totalPages} className="...">
                          Next <ChevronRight className="rtl:-scale-x-100" size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                  --- End original code --- */}
              {!loading && pagination && (
                <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setCurrentPage} showLabel className="mt-4" />
              )}
              {/* --- END AI-REPLACED --- */}

              {/* Bulk Action Bar */}
              {selectedIds.size > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 bg-card border border-border rounded-xl shadow-2xl px-4 sm:px-6 py-3 flex items-center gap-2 sm:gap-4 flex-wrap justify-center max-w-[calc(100vw-2rem)]">
                  <Trans t={tr} i18nKey="MembersPage.selected" components={{ c0: <span className="text-sm font-medium text-foreground" /> }} values={{ size: selectedIds.size }} />
                  <div className="w-px h-6 bg-border" />
                  <button onClick={() => setBulkOp("coins")} className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-sm hover:bg-amber-500/15 transition-colors">
                    <Coins size={14} />{" "}{tr("MembersPage.adjustCoins")}
                  </button>
                  {isAdmin && (
                    <button onClick={() => setBulkOp("warn")} className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-sm hover:bg-red-500/15 transition-colors">
                      <AlertTriangle size={14} />{" "}{tr("MembersPage.addWarning")}
                    </button>
                  )}
                  <button onClick={() => setSelectedIds(new Set())} className="text-xs text-muted-foreground hover:text-foreground transition-colors">{tr("MembersPage.clear")}</button>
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
          onWarn={() => { if (panelData) setWarnTarget({ userId: (panelData as any).member.userId, name: (panelData as any).member.displayName || (panelData as any).member.userId }) }}
          onNote={() => { if (panelData) setNoteTarget({ userId: (panelData as any).member.userId, name: (panelData as any).member.displayName || (panelData as any).member.userId }) }}
          onRestrict={() => { if (panelData) setRestrictTarget({ userId: (panelData as any).member.userId, name: (panelData as any).member.displayName || (panelData as any).member.userId, priorRestrictions: (panelData as any).restrictionEscalation.priorRestrictions, nextDuration: (panelData as any).restrictionEscalation.nextDuration }) }}
          onResolve={(ticketIds) => { if (panelData) setResolveTarget({ userId: (panelData as any).member.userId, ticketIds }) }}
          onAdjustCoins={() => { if (panelData) setCoinTarget({ userId: (panelData as any).member.userId, name: (panelData as any).member.displayName || (panelData as any).member.userId, balance: (panelData as any).member.coins }) }}
          onRefund={(transactionId) => {
            if (panelData) {
              const tx = (panelData as any).recentTransactions?.find((t: any) => t.id === transactionId)
              if (tx) setRefundTarget({ userId: (panelData as any).member.userId, transactionId, amount: tx.amount })
            }
          }}
          // --- AI-MODIFIED (2026-04-17) ---
          // Purpose: Pass admin flag + onReset hook so the Quick Actions block shows the new button
          isAdmin={isAdmin}
          onReset={() => { if (panelData) setResetTarget({ userId: (panelData as any).member.userId, name: (panelData as any).member.displayName || (panelData as any).member.userId }) }}
          // --- END AI-MODIFIED ---
        />

        {/* Action Modals */}
        <WarnModal open={!!warnTarget} onClose={() => setWarnTarget(null)} loading={actionLoading} memberName={warnTarget?.name || ""} onConfirm={(reason) => { apiAction(`/api/dashboard/servers/${id}/members/${warnTarget?.userId}/warn`, "POST", { reason }).then(() => setWarnTarget(null)) }} />
        <NoteModal open={!!noteTarget} onClose={() => setNoteTarget(null)} loading={actionLoading} memberName={noteTarget?.name || ""} onConfirm={(content) => { apiAction(`/api/dashboard/servers/${id}/members/${noteTarget?.userId}/note`, "POST", { content }).then(() => setNoteTarget(null)) }} />
        <RestrictModal open={!!restrictTarget} onClose={() => setRestrictTarget(null)} loading={actionLoading} memberName={restrictTarget?.name || ""} priorRestrictions={restrictTarget?.priorRestrictions ?? 0} nextEscalationDuration={restrictTarget?.nextDuration ?? "N/A"} onConfirm={(durationHours, reason) => { apiAction(`/api/dashboard/servers/${id}/members/${restrictTarget?.userId}/restrict`, "POST", { durationHours, reason }).then(() => setRestrictTarget(null)) }} />
        <CoinAdjustModal open={!!coinTarget} onClose={() => setCoinTarget(null)} loading={actionLoading} memberName={coinTarget?.name || ""} currentBalance={coinTarget?.balance ?? 0} onConfirm={(action, amount) => { apiAction(`/api/dashboard/servers/${id}/members/${coinTarget?.userId}/coins`, "PATCH", { action, amount }).then(() => setCoinTarget(null)) }} />
        <ResolveModal open={!!resolveTarget} onClose={() => setResolveTarget(null)} loading={actionLoading} ticketCount={resolveTarget?.ticketIds.length ?? 0} onConfirm={(reason) => { apiAction(`/api/dashboard/servers/${id}/members/${resolveTarget?.userId}/resolve`, "PATCH", { ticketIds: resolveTarget?.ticketIds, reason }).then(() => setResolveTarget(null)) }} />
        <BulkActionModal open={!!bulkOp} onClose={() => setBulkOp(null)} loading={actionLoading} selectedCount={selectedIds.size} operation={bulkOp || "coins"} onConfirm={(data) => { apiAction(`/api/dashboard/servers/${id}/members/bulk`, "PATCH", { userIds: Array.from(selectedIds), operation: bulkOp, ...data }).then(() => { setBulkOp(null); setSelectedIds(new Set()) }) }} />
        <RefundModal open={!!refundTarget} onClose={() => setRefundTarget(null)} loading={actionLoading} transactionAmount={refundTarget?.amount ?? 0} onConfirm={() => { apiAction(`/api/dashboard/servers/${id}/members/${refundTarget?.userId}/refund`, "POST", { transactionId: refundTarget?.transactionId }).then(() => setRefundTarget(null)) }} />
        {/* --- AI-MODIFIED (2026-04-17) --- */}
        {/* Purpose: Admin-only Reset Member Stats modal (selectable scope + time frame) */}
        <ResetMemberStatsModal
          open={!!resetTarget}
          onClose={() => { if (!resetLoading) setResetTarget(null) }}
          serverId={String(id || "")}
          serverName={serverName}
          memberUserId={resetTarget?.userId || ""}
          memberName={resetTarget?.name || ""}
          loading={resetLoading}
          onConfirm={async ({ selections, timeFrame, reason }) => {
            if (!resetTarget) return
            setResetLoading(true)
            try {
              const res = await fetch(
                `/api/dashboard/servers/${id}/members/${resetTarget.userId}/reset-stats`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ selections, timeFrame, reason }),
                },
              )
              const data = await res.json()
              if (!res.ok) throw new Error(data?.error || tr("MembersPage.resetFailed"))
              toast.success(data.message || tr("MembersPage.statsResetSuccessfully"))
              setResetTarget(null)
              refreshData()
            } catch (err: any) {
              toast.error(err?.message || tr("MembersPage.resetFailed"))
            } finally {
              setResetLoading(false)
            }
          }}
        />
        {/* --- END AI-MODIFIED --- */}
      </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-members"])),
  },
})
