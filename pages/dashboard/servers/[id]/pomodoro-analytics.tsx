// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-18
// Purpose: Premium pomodoro analytics dashboard - streaks,
//          focus power leaderboard, milestones, and advanced stats
// ============================================================
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: Migrated hardcoded gray-* Tailwind colors to semantic design tokens
// --- END AI-MODIFIED ---
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
import { relativeTime } from "@/utils/relativeTime"
import { PageHeader, SectionCard, EmptyState } from "@/components/dashboard/ui"
import { useDashboard } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
import { Trophy, Zap, Award, TrendingUp, Clock, Flame } from "lucide-react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-pomodoro-analytics.json
import { useTranslation } from "next-i18next"
import type { TFunction } from "i18next"
// --- END AI-MODIFIED ---

// ---- Types ----

interface AnalyticsData {
  streakLeaderboard: Array<{
    userid: string
    name: string | null
    avatar_url: string
    current_daily_streak: number
    longest_daily_streak: number
    total_cycles_completed: number
    focus_power: number
  }>
  focusPowerLeaderboard: Array<{
    userid: string
    name: string | null
    avatar_url: string
    focus_power: number
    total_focus_minutes: number
  }>
  recentMilestones: Array<{
    userid: string
    name: string | null
    milestone_type: string
    milestone_value: number
    achieved_at: string
  }>
  guildStats: {
    total_cycles: number
    total_focus_hours: number
    active_studiers: number
  }
}

// ---- Helpers ----

// --- AI-REPLACED (2026-03-24) ---
// Reason: Replaced local timeAgo with shared relativeTime from @/utils/relativeTime
// --- Original code (commented out for rollback) ---
// function relativeTime(dateStr: string): string {
//   const now = Date.now()
//   const then = new Date(dateStr).getTime()
//   const diffMs = now - then
//   const minutes = Math.floor(diffMs / 60_000)
//   if (minutes < 1) return "just now"
//   if (minutes < 60) return `${minutes}m ago`
//   const hours = Math.floor(minutes / 60)
//   if (hours < 24) return `${hours}h ago`
//   const days = Math.floor(hours / 24)
//   if (days < 30) return `${days}d ago`
//   return `${Math.floor(days / 30)}mo ago`
// }
// --- End original code ---
// --- END AI-REPLACED ---

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: milestoneLabel returns translated text (the component's t is passed in)
// --- Original code (commented out for rollback) ---
// function milestoneLabel(type: string, value: number): string {
//   switch (type) {
//     case "cycles": return `Completed ${value.toLocaleString()} cycles`
//     case "streak": return `Reached a ${value}-day streak`
//     case "focus_hours": return `Studied ${value.toLocaleString()} focus hours`
//     case "focus_power": return `Achieved Focus Power level ${value}`
//     default: return `${type}: ${value}`
//   }
// }
// --- End original code ---
function milestoneLabel(type: string, value: number, t: TFunction): string {
  switch (type) {
    case "cycles": return t("PomodoroAnalyticsPage.milestones.cycles", { value: value.toLocaleString() })
    case "streak": return t("PomodoroAnalyticsPage.milestones.streak", { value })
    case "focus_hours": return t("PomodoroAnalyticsPage.milestones.focusHours", { value: value.toLocaleString() })
    case "focus_power": return t("PomodoroAnalyticsPage.milestones.focusPower", { value })
    default: return `${type}: ${value}`
  }
}
// --- END AI-MODIFIED ---

function focusPowerColor(power: number): string {
  if (power >= 5) return "bg-red-500/15 text-red-400"
  if (power >= 3) return "bg-orange-500/15 text-orange-400"
  if (power >= 1) return "bg-emerald-500/15 text-emerald-400"
  return "bg-muted/15 text-muted-foreground"
}

// ---- Skeleton ----

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-muted/50 rounded-lg ${className}`} />
}

// ---- Stat Card ----

function StatCard({ label, value, icon, color = "text-primary" }: {
  label: string; value: string | number; icon: React.ReactNode; color?: string
}) {
  return (
    <div className="bg-card/50 border border-border rounded-xl p-6 flex items-start gap-3">
      <div className={`p-2 rounded-lg bg-muted ${color}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{label}</p>
        <p className="text-2xl font-bold text-foreground mt-0.5">{value}</p>
      </div>
    </div>
  )
}

// ---- Member Avatar ----

function MemberAvatar({ url, name, size = 32 }: { url: string; name: string; size?: number }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-pomodoro-analytics")
  return (
    <img
      src={url} alt={name || t("MemberAvatar.user")} width={size} height={size}
      className="rounded-full bg-muted flex-shrink-0"
      onError={(e) => { (e.target as HTMLImageElement).src = "https://cdn.discordapp.com/embed/avatars/0.png" }}
    />
  )
}

// ---- Main Page ----

export default function PomodoroAnalyticsPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-pomodoro-analytics")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string

  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    id && session ? `/api/dashboard/servers/${id}` : null
  )
  const serverName = serverData?.server?.name || t("PomodoroAnalyticsPage.server")

  const { data: permsData } = useDashboard(
    id && session ? `/api/dashboard/servers/${id}/permissions` : null
  )
  const isAdmin = (permsData as any)?.isAdmin ?? false

  const { data, isLoading } = useDashboard<AnalyticsData>(
    id && session ? `/api/dashboard/servers/${id}/pomodoro-analytics` : null
  )

  const gs = data?.guildStats

  return (
    <Layout SEO={{ title: t("PomodoroAnalyticsPage.premiumPomodoroAnalyticsLionbot", { serverName }), description: t("PomodoroAnalyticsPage.advancedPomodoroAnalytics") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-5xl mx-auto flex gap-8">
                <ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin={isAdmin} isMod={...} />
                <div className="flex-1 min-w-0 space-y-6">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin={isAdmin} isMod={(permsData as any)?.isModerator} />}>
        {/* --- END AI-REPLACED --- */}
              <PageHeader
                title={t("PomodoroAnalyticsPage.premiumPomodoroAnalytics")}
                description={t("PomodoroAnalyticsPage.streaksFocusPowerRankingsMilestones")}
                breadcrumbs={[
                  { label: serverName, href: `/dashboard/servers/${id}` },
                  { label: t("PomodoroAnalyticsPage.breadcrumbs.pomodoro"), href: `/dashboard/servers/${id}/pomodoro` },
                  { label: t("PomodoroAnalyticsPage.breadcrumbs.analytics") },
                ]}
              />

              {/* ============= Loading State ============= */}
              {isLoading && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
                  </div>
                  <Skeleton className="h-64" />
                  <Skeleton className="h-64" />
                  <Skeleton className="h-48" />
                </div>
              )}

              {/* ============= No Data State ============= */}
              {!isLoading && !data && (
                <div className="bg-card/50 border border-border rounded-xl p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/10 flex items-center justify-center">
                    <Trophy size={28} className="text-amber-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{t("PomodoroAnalyticsPage.premiumAnalyticsUnavailable")}</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto">
                    {t("PomodoroAnalyticsPage.subscribeToServerPremiumFrom")}
                  </p>
                </div>
              )}

              {/* ============= Data Loaded ============= */}
              {!isLoading && data && (
                <>
                  {/* Stats Overview Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard
                      label={t("PomodoroAnalyticsPage.totalCycles")}
                      value={gs ? gs.total_cycles.toLocaleString() : "0"}
                      icon={<Zap size={18} />}
                      color="text-amber-400"
                    />
                    <StatCard
                      label={t("PomodoroAnalyticsPage.totalFocusHours")}
                      value={gs ? gs.total_focus_hours.toLocaleString() : "0"}
                      icon={<Clock size={18} />}
                      color="text-blue-400"
                    />
                    <StatCard
                      label={t("PomodoroAnalyticsPage.activeStudiers")}
                      value={gs ? gs.active_studiers.toLocaleString() : "0"}
                      icon={<TrendingUp size={18} />}
                      color="text-emerald-400"
                    />
                  </div>

                  {/* Streak Leaderboard */}
                  <SectionCard
                    title={t("PomodoroAnalyticsPage.streakChampions")}
                    description={t("PomodoroAnalyticsPage.membersRankedByTheirCurrent")}
                    icon={<Flame size={18} />}
                    badge={`${data.streakLeaderboard.length}`}
                  >
                    {data.streakLeaderboard.length > 0 ? (
                      <div className="overflow-x-auto -mx-1">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-xs text-muted-foreground uppercase tracking-wider">
                              {/* --- AI-MODIFIED (2026-03-21) --- */}
                              {/* Purpose: Hide less important columns on mobile */}
                              <th className="text-start py-2 px-2 w-12">{t("PomodoroAnalyticsPage.rank")}</th>
                              <th className="text-start py-2 px-2">{t("PomodoroAnalyticsPage.member")}</th>
                              <th className="text-end py-2 px-2">{t("PomodoroAnalyticsPage.currentStreak")}</th>
                              <th className="text-end py-2 px-2 hidden sm:table-cell">{t("PomodoroAnalyticsPage.longestStreak")}</th>
                              <th className="text-end py-2 px-2 hidden sm:table-cell">{t("PomodoroAnalyticsPage.totalCycles")}</th>
                              {/* --- END AI-MODIFIED --- */}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/50">
                            {data.streakLeaderboard.slice(0, 20).map((user, i) => (
                              <tr key={user.userid} className="hover:bg-accent transition-colors">
                                <td className="py-2.5 px-2">
                                  <span className={`text-xs font-bold ${
                                    i === 0 ? "text-amber-400" : i === 1 ? "text-foreground" : i === 2 ? "text-amber-700" : "text-muted-foreground"
                                  }`}>
                                    #{i + 1}
                                  </span>
                                </td>
                                <td className="py-2.5 px-2">
                                  <div className="flex items-center gap-2.5">
                                    <MemberAvatar url={user.avatar_url} name={user.name || t("MemberAvatar.user")} />
                                    <span className="text-foreground truncate max-w-[180px]">
                                      {user.name || t("PomodoroAnalyticsPage.userFallback", { id: user.userid.slice(-4) })}
                                    </span>
                                  </div>
                                </td>
                                {/* --- AI-MODIFIED (2026-04-25) --- */}
                                {/* Purpose: Replace 🔥 emoji with Lucide Flame for consistent rendering across OS */}
                                <td className="py-2.5 px-2 text-end">
                                  <span className="font-bold text-orange-400 inline-flex items-center justify-end gap-1">
                                    {user.current_daily_streak}
                                    <Flame size={13} className="text-orange-400" aria-hidden="true" />
                                  </span>
                                </td>
                                {/* --- END AI-MODIFIED --- */}
                                <td className="py-2.5 px-2 text-end text-muted-foreground hidden sm:table-cell">
                                  {user.longest_daily_streak}
                                </td>
                                <td className="py-2.5 px-2 text-end text-muted-foreground hidden sm:table-cell">
                                  {user.total_cycles_completed.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">{t("PomodoroAnalyticsPage.noStreakDataYet")}</p>
                    )}
                  </SectionCard>

                  {/* Focus Power Leaderboard */}
                  <SectionCard
                    title={t("PomodoroAnalyticsPage.focusPowerRankings")}
                    description={t("PomodoroAnalyticsPage.membersRankedByTheirFocus")}
                    icon={<Zap size={18} />}
                    badge={`${data.focusPowerLeaderboard.length}`}
                  >
                    {data.focusPowerLeaderboard.length > 0 ? (
                      <div className="overflow-x-auto -mx-1">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="text-xs text-muted-foreground uppercase tracking-wider">
                              <th className="text-start py-2 px-2 w-12">{t("PomodoroAnalyticsPage.rank")}</th>
                              <th className="text-start py-2 px-2">{t("PomodoroAnalyticsPage.member")}</th>
                              <th className="text-end py-2 px-2">{t("PomodoroAnalyticsPage.focusPower")}</th>
                              <th className="text-end py-2 px-2 hidden sm:table-cell">{t("PomodoroAnalyticsPage.totalFocusHours")}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/50">
                            {data.focusPowerLeaderboard.slice(0, 20).map((user, i) => (
                              <tr key={user.userid} className="hover:bg-accent transition-colors">
                                <td className="py-2.5 px-2">
                                  <span className={`text-xs font-bold ${
                                    i === 0 ? "text-amber-400" : i === 1 ? "text-foreground" : i === 2 ? "text-amber-700" : "text-muted-foreground"
                                  }`}>
                                    #{i + 1}
                                  </span>
                                </td>
                                <td className="py-2.5 px-2">
                                  <div className="flex items-center gap-2.5">
                                    <MemberAvatar url={user.avatar_url} name={user.name || t("MemberAvatar.user")} />
                                    <span className="text-foreground truncate max-w-[180px]">
                                      {user.name || t("PomodoroAnalyticsPage.userFallback", { id: user.userid.slice(-4) })}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-2 text-end">
                                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${focusPowerColor(user.focus_power)}`}>
                                    <Zap size={12} />
                                    {user.focus_power}
                                  </span>
                                </td>
                                <td className="py-2.5 px-2 text-end text-muted-foreground hidden sm:table-cell">
                                  {t("PomodoroAnalyticsPage.h", { Math: Math.round(user.total_focus_minutes / 60).toLocaleString() })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">{t("PomodoroAnalyticsPage.noFocusPowerDataYet")}</p>
                    )}
                  </SectionCard>

                  {/* Recent Milestones */}
                  <SectionCard
                    title={t("PomodoroAnalyticsPage.recentAchievements")}
                    description={t("PomodoroAnalyticsPage.latestMilestonesReachedByServer")}
                    icon={<Award size={18} />}
                    badge={`${data.recentMilestones.length}`}
                  >
                    {data.recentMilestones.length > 0 ? (
                      <div className="space-y-1">
                        {data.recentMilestones.map((m, i) => (
                          <div
                            key={`${m.userid}-${m.milestone_type}-${m.milestone_value}-${i}`}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent transition-colors"
                          >
                            <div className="p-1.5 rounded-lg bg-amber-500/10">
                              <Trophy size={16} className="text-amber-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-foreground">
                                <span className="font-medium">{m.name || t("PomodoroAnalyticsPage.userFallback", { id: m.userid.slice(-4) })}</span>
                                {" "}
                                <span className="text-muted-foreground">{milestoneLabel(m.milestone_type, m.milestone_value, t)}</span>
                              </p>
                            </div>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                              {relativeTime(m.achieved_at, t) /* AI-MODIFIED (2026-11-03): translated */}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        icon={<Award size={48} strokeWidth={1} />}
                        title={t("PomodoroAnalyticsPage.noMilestonesAchievedYet")}
                        description={t("PomodoroAnalyticsPage.milestonesWillAppearHereAs")}
                      />
                    )}
                  </SectionCard>
                </>
              )}
        {/* --- AI-REPLACED (2026-03-24) --- Original: </div></div></div> --- */}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
      </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-pomodoro-analytics"])),
  },
})
