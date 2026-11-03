// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Member dashboard overview - rich analytics with stats, charts, streaks, achievements
// ============================================================
// --- AI-MODIFIED (2026-03-14) ---
// Purpose: full redesign with hero greeting, trend stats, weekly insights, activity feed,
//          server cards, rank progress, gems CTA, improved chart and achievements
// --- END AI-MODIFIED ---
import Layout from "@/components/Layout/Layout"
import DashboardNav from "@/components/dashboard/DashboardNav"
import { DashboardShell, PageHeader } from "@/components/dashboard/ui"
// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Use shared EmptyState for consistent empty UI across overview cards
import EmptyState from "@/components/dashboard/ui/EmptyState"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-05-15) ---
// Purpose: Prominent gift CTA on the overview so gifting isn't only
// discoverable from /donate or the sidebar nav.
import DashboardGiftCallout from "@/components/dashboard/DashboardGiftCallout"
// --- END AI-MODIFIED ---
import AdminGuard from "@/components/dashboard/AdminGuard"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "next-auth/react"
import { useDashboard } from "@/hooks/useDashboard"
import Link from "next/link"
import { cn } from "@/lib/utils"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts"
import {
  Clock,
  Server,
  Calendar,
  CheckSquare,
  History,
  Bell,
  Palette,
  User,
  Gem,
  Flame,
  CalendarDays,
  Dumbbell,
  TrendingUp,
  TrendingDown,
  ThumbsUp,
  Timer,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Lightbulb,
  ChevronRight,
  Trophy,
  Heart,
  Sun,
  CalendarRange,
  Shield,
  Crown,
  Check,
  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Differentiate "All Time" stat card icon for premium feel
  Infinity as InfinityIcon,
  // --- END AI-MODIFIED ---
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
import { useMemo, useEffect } from "react"
import { useRouter } from "next/router"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-overview.json
import { Trans, useTranslation } from "next-i18next"
import type { TFunction } from "i18next"
// --- END AI-MODIFIED ---

// --- Types ---

interface MeData {
  user: {
    id: string
    name: string | null
    gems: number | null
    firstSeen: string | null
    lastSeen: string | null
    timezone: string | null
    locale: string | null
  }
  stats: { totalStudyTimeHours: number; serverCount: number }
  recentSessions: Array<{
    id: number
    guildId: string
    guildName: string | null
    startTime: string
    durationMinutes: number
    liveDurationMinutes: number
    videoDurationMinutes: number
    streamDurationMinutes: number
    tag: string | null
    rating: number | null
  }>
}

interface StatsData {
  studyTime: {
    todayMinutes: number
    yesterdayMinutes: number
    thisWeekMinutes: number
    lastWeekMinutes: number
    thisMonthMinutes: number
    lastMonthMinutes: number
    allTimeMinutes: number
  }
  dailyStudy: Array<{ date: string; minutes: number }>
  streaks: {
    currentStreak: number
    longestStreak: number
    activeDays: string[]
  }
  achievements: Array<{
    id: string
    label: string
    current: number
    target: number
    unlocked: boolean
  }>
  voteCount: number
}

interface PomodoroStats {
  totalSessions: number
  totalFocusMinutes: number
  todayMinutes: number
  weekMinutes: number
  currentStreak: number
}

interface ServerItem {
  guildId: string
  guildName: string
  trackedTimeHours: number
  trackedTimeSeconds: number
  coins: number
  role: "admin" | "moderator" | "member"
  iconUrl: string | null
  botPresent: boolean
}

interface RankEntry {
  guildId: string
  guildName: string
  guildIcon: string | null
  rankType: string
  currentValue: number
  currentRankRole: string | null
  currentRankRequired: number
  nextRankRole: string | null
  nextRankRequired: number | null
  progress: number
}

// --- Helpers ---

const ACHIEVEMENT_ICONS: Record<string, React.ElementType> = {
  VoiceHours: Clock,
  VoiceStreak: Flame,
  VoiceDays: CalendarDays,
  Workout: Dumbbell,
  TasksComplete: CheckSquare,
  ScheduledSessions: Calendar,
  MonthlyHours: TrendingUp,
  Voting: ThumbsUp,
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: helpers that returned English now take the translate function `t` and read
// dashboard-overview.json ("formatMinutes.*", "getGreeting.*", "timeAgo.*"). getGreeting returns the
// whole sentence including the name ("Good morning, {{name}}!") instead of gluing pieces together.
// --- Original code (commented out for rollback) ---
// function formatMinutes(minutes: number): string {
//   if (minutes < 60) return `${minutes}m`
//   const h = Math.floor(minutes / 60)
//   const m = minutes % 60
//   return m > 0 ? `${h}h ${m}m` : `${h}h`
// }
//
// function formatHours(hours: number): string {
//   if (hours < 1) return `${Math.round(hours * 60)}m`
//   return `${Math.round(hours * 10) / 10}h`
// }
//
// function getGreeting(): string {
//   const h = new Date().getHours()
//   if (h < 5) return "Good night"
//   if (h < 12) return "Good morning"
//   if (h < 17) return "Good afternoon"
//   return "Good evening"
// }
// --- End original code ---
function formatMinutes(minutes: number, t: TFunction): string {
  if (minutes < 60) return t("formatMinutes.minutes", { value: minutes })
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? t("formatMinutes.hoursMinutes", { hours: h, minutes: m }) : t("formatMinutes.hours", { value: h })
}

function formatHours(hours: number, t: TFunction): string {
  if (hours < 1) return t("formatMinutes.minutes", { value: Math.round(hours * 60) })
  return t("formatMinutes.hours", { value: Math.round(hours * 10) / 10 })
}

function getGreeting(t: TFunction, name: string): string {
  const h = new Date().getHours()
  if (h < 5) return t("getGreeting.night", { name })
  if (h < 12) return t("getGreeting.morning", { name })
  if (h < 17) return t("getGreeting.afternoon", { name })
  return t("getGreeting.evening", { name })
}
// --- END AI-MODIFIED ---

function getTrend(current: number, previous: number): { pct: number; direction: "up" | "down" | "flat" } {
  if (previous === 0 && current === 0) return { pct: 0, direction: "flat" }
  if (previous === 0) return { pct: 100, direction: "up" }
  const pct = Math.round(((current - previous) / previous) * 100)
  if (pct > 0) return { pct, direction: "up" }
  if (pct < 0) return { pct: Math.abs(pct), direction: "down" }
  return { pct: 0, direction: "flat" }
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: timeAgo / formatRankValue take the translate function `t`; quickLinks labels are
// translation keys (dashboard-overview.json, "quickLinks.*") translated where shown.
// --- Original code (commented out for rollback) ---
// function timeAgo(dateStr: string): string {
//   const diff = Date.now() - new Date(dateStr).getTime()
//   const mins = Math.floor(diff / 60000)
//   if (mins < 1) return "just now"
//   if (mins < 60) return `${mins}m ago`
//   const hours = Math.floor(mins / 60)
//   if (hours < 24) return `${hours}h ago`
//   const days = Math.floor(hours / 24)
//   if (days === 1) return "yesterday"
//   return `${days}d ago`
// }
//
// function formatRankValue(value: number, rankType: string): string {
//   if (rankType === "VOICE") return formatMinutes(Math.round(value / 60))
//   return value.toLocaleString()
// }
//
// const quickLinks = [
//   { href: "/dashboard/servers", label: "Servers", icon: Server },
//   { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
//   { href: "/dashboard/history", label: "History", icon: History },
//   { href: "/dashboard/inventory", label: "Skins", icon: Palette },
//   { href: "/dashboard/reminders", label: "Reminders", icon: Bell },
//   { href: "/dashboard/profile", label: "Profile", icon: User },
// ]
// --- End original code ---
function timeAgo(dateStr: string, t: TFunction): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return t("timeAgo.justNow")
  if (mins < 60) return t("timeAgo.minutesAgo", { count: mins })
  const hours = Math.floor(mins / 60)
  if (hours < 24) return t("timeAgo.hoursAgo", { count: hours })
  const days = Math.floor(hours / 24)
  if (days === 1) return t("timeAgo.yesterday")
  return t("timeAgo.daysAgo", { count: days })
}

function formatRankValue(value: number, rankType: string, t: TFunction): string {
  if (rankType === "VOICE") return formatMinutes(Math.round(value / 60), t)
  return value.toLocaleString()
}

const quickLinks = [
  { href: "/dashboard/servers", label: "quickLinks.servers", icon: Server },
  { href: "/dashboard/tasks", label: "quickLinks.tasks", icon: CheckSquare },
  { href: "/dashboard/history", label: "quickLinks.history", icon: History },
  { href: "/dashboard/inventory", label: "quickLinks.skins", icon: Palette },
  { href: "/dashboard/reminders", label: "quickLinks.reminders", icon: Bell },
  { href: "/dashboard/profile", label: "quickLinks.profile", icon: User },
]
// --- END AI-MODIFIED ---

// --- Stat Card ---

function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Optional index for stagger entrance + accent for icon halo
  index = 0,
  // --- END AI-MODIFIED ---
}: {
  label: string
  value: string
  icon: React.ElementType
  trend?: { pct: number; direction: "up" | "down" | "flat" }
  index?: number
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-overview")
  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Premium polish -- stagger entrance (50ms × index, capped at 6 cards
  // per plan), motion-safe hover-lift, and respects reduced-motion automatically
  // because animate-fade-in uses transform which we kill globally on reduce.
  const delay = `${Math.min(index, 5) * 50}ms`
  return (
    <Card
      className="border-border bg-card hover:shadow-md hover:border-primary/20 transition-all group motion-safe:hover:-translate-y-0.5 motion-safe:animate-fade-in"
      style={{ animationDelay: delay, animationFillMode: "backwards" }}
    >
      <CardContent className="pt-5 pb-4 px-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
          <div className="p-1.5 rounded-md bg-muted/50 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
            <Icon size={14} />
          </div>
        </div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {/* --- END AI-MODIFIED --- */}
        {trend && trend.direction !== "flat" && (
          <div className={cn(
            "flex items-center gap-1 mt-1.5 text-xs font-medium",
            trend.direction === "up" ? "text-emerald-400" : "text-red-400"
          )}>
            {trend.direction === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            <Trans t={t} i18nKey="StatCard.vsPrev" components={{ c0: <span /> }} values={{ pct: trend.pct }} />
          </div>
        )}
        {trend && trend.direction === "flat" && (
          <div className="flex items-center gap-1 mt-1.5 text-xs font-medium text-muted-foreground">
            <Minus size={12} />
            <Trans t={t} i18nKey="StatCard.noChange" components={{ c0: <span /> }} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// --- Streak Calendar ---

function StreakCalendar({ activeDays }: { activeDays: string[] }) {
  // --- AI-MODIFIED (2026-11-03) --- weekday names through t()
  const { t } = useTranslation("dashboard-overview")
  // --- END AI-MODIFIED ---
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const todayDate = now.getDate()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1
  const daysInMonth = lastDay.getDate()
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7
  const days: (number | null)[] = []
  for (let i = 0; i < startOffset; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)
  while (days.length < totalCells) days.push(null)

  const activeSet = new Set(activeDays)
  // --- AI-MODIFIED (2026-11-03) ---
  // Purpose: weekday names are translation keys (dashboard-overview.json, "StreakCalendar.weekdays.*")
  // --- Original code (commented out for rollback) ---
  // const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
  // --- End original code ---
  const weekDays = [
    "StreakCalendar.weekdays.mon", "StreakCalendar.weekdays.tue", "StreakCalendar.weekdays.wed",
    "StreakCalendar.weekdays.thu", "StreakCalendar.weekdays.fri", "StreakCalendar.weekdays.sat",
    "StreakCalendar.weekdays.sun",
  ]
  // --- END AI-MODIFIED ---

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1 text-[10px] text-muted-foreground font-medium">
        {weekDays.map((d) => (
          <div key={d} className="text-center">{t(d)}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          if (d === null) return <div key={i} className="aspect-square" />
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
          const isActive = activeSet.has(dateStr)
          const isToday = d === todayDate
          return (
            <div
              key={i}
              className={cn(
                "aspect-square rounded-md flex items-center justify-center text-xs font-medium transition-colors",
                isActive && isToday && "bg-primary text-primary-foreground ring-2 ring-primary/40 ring-offset-1 ring-offset-background",
                isActive && !isToday && "bg-primary/80 text-primary-foreground",
                !isActive && isToday && "bg-muted text-foreground ring-2 ring-primary/30 ring-offset-1 ring-offset-background",
                !isActive && !isToday && "bg-muted/50 text-muted-foreground"
              )}
            >
              {d}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// --- Weekly Insight ---

function WeeklyInsight({ stats, pomStats }: { stats: StatsData; pomStats: PomodoroStats | null }) {
  // --- AI-MODIFIED (2026-11-03) ---
  // Purpose: insight sentences through t() (dashboard-overview.json, "WeeklyInsight.*"), one full
  // sentence per case with {{values}}; t added to the memo deps.
  const { t } = useTranslation("dashboard-overview")
  // --- Original code (commented out for rollback) ---
  // text: `You studied ${formatMinutes(weekDiff)} more this week than last week!`,
  // text: `You studied ${formatMinutes(Math.abs(weekDiff))} less this week than last week. You got this!`,
  // text: `You're on a ${stats.streaks.currentStreak}-day streak -- keep it going!`,
  // text: `${pomStats.totalSessions} pomodoro sessions completed. ${pomStats.currentStreak > 1 ? `${pomStats.currentStreak}-day focus streak!` : ""}`,
  // text: `Almost there! "${nearComplete.label}" is ${Math.round((nearComplete.current / nearComplete.target) * 100)}% complete.`,
  // text: "Join voice to see your weekly insights here!",
  // --- End original code ---
  const insights = useMemo(() => {
    const list: { text: string; icon: React.ElementType }[] = []
    const weekDiff = stats.studyTime.thisWeekMinutes - stats.studyTime.lastWeekMinutes
    if (weekDiff > 0) {
      list.push({
        text: t("WeeklyInsight.studiedMore", { time: formatMinutes(weekDiff, t) }),
        icon: TrendingUp,
      })
    } else if (weekDiff < 0) {
      list.push({
        text: t("WeeklyInsight.studiedLess", { time: formatMinutes(Math.abs(weekDiff), t) }),
        icon: Lightbulb,
      })
    }
    if (stats.streaks.currentStreak >= 2) {
      list.push({
        text: t("WeeklyInsight.dayStreak", { count: stats.streaks.currentStreak }),
        icon: Flame,
      })
    }
    if (pomStats && pomStats.totalSessions > 0) {
      list.push({
        text: pomStats.currentStreak > 1
          ? t("WeeklyInsight.pomodoroSessionsWithStreak", { count: pomStats.totalSessions, streak: pomStats.currentStreak })
          : t("WeeklyInsight.pomodoroSessions", { count: pomStats.totalSessions }),
        icon: Timer,
      })
    }
    const nearComplete = stats.achievements.find(a => !a.unlocked && a.current / a.target >= 0.8)
    if (nearComplete) {
      list.push({
        text: t("WeeklyInsight.almostThere", {
          label: nearComplete.label,
          percent: Math.round((nearComplete.current / nearComplete.target) * 100),
        }),
        icon: Trophy,
      })
    }
    if (list.length === 0) {
      list.push({
        text: t("WeeklyInsight.joinVoiceToSeeYourWeeklyInsights"),
        icon: Lightbulb,
      })
    }
    return list
  }, [stats, pomStats, t])
  // --- END AI-MODIFIED ---

  const insight = insights[0]
  const InsightIcon = insight.icon

  return (
    <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 p-4">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/15 text-primary flex-shrink-0">
          <InsightIcon size={18} />
        </div>
        <p className="text-sm text-foreground font-medium">{insight.text}</p>
      </div>
      {insights.length > 1 && (
        <div className="flex gap-1 mt-3 ms-11">
          {insights.slice(1, 3).map((ins, i) => (
            <span key={i} className="text-xs text-muted-foreground">{ins.text}</span>
          ))}
        </div>
      )}
    </div>
  )
}

// --- Custom chart tooltip ---

function ChartTooltip({ active, payload, label }: any) {
  // --- AI-MODIFIED (2026-11-03) --- formatMinutes needs the translate function
  const { t } = useTranslation("dashboard-overview")
  // --- END AI-MODIFIED ---
  if (!active || !payload?.length) return null
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-0.5">
        {new Date(label).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
      </p>
      <p className="text-sm font-semibold text-foreground">{formatMinutes(payload[0].value, t)}</p>
    </div>
  )
}

// --- Main Component ---

export default function Dashboard() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-overview")
  const { data: session } = useSession()
  const router = useRouter()
  const { data: meData, error: meError, isLoading: meLoading } = useDashboard<MeData>(
    session ? "/api/dashboard/me" : null
  )
  const { data: stats, error: statsError, isLoading: statsLoading } = useDashboard<StatsData>(
    session ? "/api/dashboard/stats" : null
  )
  const { data: pomStats } = useDashboard<PomodoroStats>(
    session ? "/api/dashboard/pomodoro-stats" : null
  )
  const { data: serversData } = useDashboard<{ servers: ServerItem[] }>(
    session ? "/api/dashboard/servers" : null
  )
  const { data: rankData } = useDashboard<{ ranks: RankEntry[] }>(
    session ? "/api/dashboard/rank-summary" : null
  )
  const { data: gemsData } = useDashboard<{ gemBalance: number }>(
    session ? "/api/dashboard/gems" : null
  )
  // --- AI-MODIFIED (2026-03-16) ---
  // Purpose: auto-redirect to live session page when user has an active voice session
  const { data: liveData } = useDashboard<{ active: boolean }>(
    session ? "/api/dashboard/live-session" : null
  )
  useEffect(() => {
    if (liveData?.active && !sessionStorage.getItem("dismissed-session-redirect")) {
      router.replace("/dashboard/session")
    }
    if (liveData && !liveData.active) {
      sessionStorage.removeItem("dismissed-session-redirect")
    }
  }, [liveData, router])
  // --- END AI-MODIFIED ---

  const loading = meLoading || statsLoading
  const error = meError?.message ?? statsError?.message
  // --- AI-MODIFIED (2026-11-03) --- fallback name through t()
  // --- Original code (commented out for rollback) ---
  // const displayName = meData?.user.name || session?.user?.name || "Studier"
  // --- End original code ---
  const displayName = meData?.user.name || session?.user?.name || t("Dashboard.studier")
  // --- END AI-MODIFIED ---
  const servers = serversData?.servers ?? []
  const ranks = rankData?.ranks ?? []

  const todayTrend = stats ? getTrend(stats.studyTime.todayMinutes, stats.studyTime.yesterdayMinutes) : undefined
  const weekTrend = stats ? getTrend(stats.studyTime.thisWeekMinutes, stats.studyTime.lastWeekMinutes) : undefined
  const monthTrend = stats ? getTrend(stats.studyTime.thisMonthMinutes, stats.studyTime.lastMonthMinutes) : undefined

  return (
    <Layout SEO={{ title: t("Dashboard.dashboardLionbot"), description: t("Dashboard.yourLionbotProductivityStatistics") }}>
      <AdminGuard>
        {/* --- AI-REPLACED (2026-03-24) --- */}
        {/* Reason: Migrated to DashboardShell layout wrapper */}
        {/* Original: <div className="min-h-screen ..."><div className="max-w-6xl ..."><DashboardNav /><div className="flex-1 min-w-0 space-y-6"> */}
        <DashboardShell nav={<DashboardNav />}>
              {loading ? (
                <LoadingSkeleton />
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <p className="text-destructive">{error}</p>
                </div>
              ) : (
                <>
                  {/* --- AI-REPLACED (2026-03-24) --- */}
                  {/* Reason: Migrated to shared PageHeader component for consistency */}
                  {/* What the new code does better: Consistent page header styling; personalized greeting kept via dynamic title */}
                  {/* --- Original code (commented out for rollback) --- */}
                  {/* <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-foreground">
                      {getGreeting()}, {displayName}!
                    </h1>
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="text-sm text-muted-foreground">
                        {stats && stats.studyTime.todayMinutes > 0
                          ? `You've studied ${formatMinutes(stats.studyTime.todayMinutes)} today`
                          : "Ready to start studying?"}
                      </p>
                      {stats && stats.streaks.currentStreak > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 text-xs font-medium">
                          <Flame size={12} />
                          {stats.streaks.currentStreak}-day streak
                        </span>
                      )}
                      {meData?.user.firstSeen && (
                        <span className="text-xs text-muted-foreground/60">
                          Member since {new Date(meData.user.firstSeen).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                        </span>
                      )}
                    </div>
                  </div> */}
                  {/* --- End original code --- */}
                  <PageHeader
                    title={getGreeting(t, displayName)}
                    description={
                      stats && stats.studyTime.todayMinutes > 0
                        ? t("Dashboard.productiveToday", { time: formatMinutes(stats.studyTime.todayMinutes, t) })
                        : t("Dashboard.readyToBeProductive")
                    }
                    actions={
                      <div className="flex items-center gap-3 flex-wrap">
                        {stats && stats.streaks.currentStreak > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 text-xs font-medium">
                            <Flame size={12} />
                            {t("Dashboard.streakBadge", { count: stats.streaks.currentStreak })}
                          </span>
                        )}
                        {meData?.user.firstSeen && (
                          <span className="text-xs text-muted-foreground/60">
                            {t("Dashboard.memberSince", { date: new Date(meData.user.firstSeen).toLocaleDateString(undefined, { month: "short", year: "numeric" }) })}
                          </span>
                        )}
                      </div>
                    }
                  />
                  {/* --- END AI-REPLACED --- */}

                  {/* --- AI-MODIFIED (2026-04-25) --- */}
                  {/* Purpose: Premium polish -- icon variety per period (per plan:    */}
                  {/* Today=Sun / Week=CalendarRange / Month=Calendar / All Time=∞),  */}
                  {/* plus stagger entrance via animation-delay (motion-safe).        */}
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard
                      index={0}
                      label={t("Dashboard.today")}
                      value={formatMinutes(stats?.studyTime.todayMinutes ?? 0, t)}
                      icon={Sun}
                      trend={todayTrend}
                    />
                    <StatCard
                      index={1}
                      label={t("Dashboard.thisWeek")}
                      value={formatMinutes(stats?.studyTime.thisWeekMinutes ?? 0, t)}
                      icon={CalendarRange}
                      trend={weekTrend}
                    />
                    <StatCard
                      index={2}
                      label={t("Dashboard.thisMonth")}
                      value={formatMinutes(stats?.studyTime.thisMonthMinutes ?? 0, t)}
                      icon={Calendar}
                      trend={monthTrend}
                    />
                    <StatCard
                      index={3}
                      label={t("Dashboard.allTime")}
                      value={formatMinutes(stats?.studyTime.allTimeMinutes ?? 0, t)}
                      icon={InfinityIcon}
                    />
                  </div>
                  {/* --- END AI-MODIFIED --- */}

                  {/* --- AI-MODIFIED (2026-05-15) --- */}
                  {/* Purpose: Gift CTA banner placed between hero stats and the */}
                  {/* main activity surfaces. Prominent enough to be noticed,    */}
                  {/* compact enough not to push real dashboard content down.   */}
                  <DashboardGiftCallout variant="overview" />
                  {/* --- END AI-MODIFIED --- */}

                  {/* Weekly Insight */}
                  {stats && <WeeklyInsight stats={stats} pomStats={pomStats ?? null} />}

                  {/* Study Activity Chart */}
                  <Card className="border-border bg-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-foreground text-base">{t("Dashboard.activity")}</CardTitle>
                      <p className="text-xs text-muted-foreground">{t("Dashboard.last30Days")}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[220px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stats?.dailyStudy ?? []} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                            <defs>
                              <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.9} />
                                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.5} />
                            <XAxis
                              dataKey="date"
                              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                              tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                              interval="preserveStartEnd"
                            />
                            <YAxis
                              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                              tickFormatter={(v) => t("formatMinutes.minutes", { value: v })}
                              width={40}
                            />
                            <Tooltip content={<ChartTooltip />} cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }} />
                            <Bar dataKey="minutes" fill="url(#barGrad)" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Streak Calendar + Achievements */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Card className="border-border bg-card">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-foreground text-base">{t("Dashboard.streakCalendar")}</CardTitle>
                          {stats && stats.streaks.currentStreak > 0 && (
                            <span className="flex items-center gap-1 text-xs font-semibold text-orange-400">
                              <Flame size={14} />
                              {stats.streaks.currentStreak}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span><Trans t={t} i18nKey="Dashboard.current" components={{ c0: <strong className="text-foreground" /> }} values={{ value: stats?.streaks.currentStreak ?? 0 }} /></span>
                          <span><Trans t={t} i18nKey="Dashboard.longest" components={{ c0: <strong className="text-foreground" /> }} values={{ value: stats?.streaks.longestStreak ?? 0 }} /></span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <StreakCalendar activeDays={stats?.streaks.activeDays ?? []} />
                      </CardContent>
                    </Card>

                    <Card className="border-border bg-card">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-foreground text-base">{t("Dashboard.achievements")}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {(stats?.achievements ?? []).map((a) => {
                          const Icon = ACHIEVEMENT_ICONS[a.id] ?? Clock
                          const pct = a.target > 0 ? Math.min(100, (a.current / a.target) * 100) : 0
                          return (
                            <div key={a.id} className="flex items-center gap-3">
                              <div className={cn(
                                "p-1.5 rounded-md flex-shrink-0",
                                a.unlocked ? "bg-amber-500/20 text-amber-400" : "bg-muted text-muted-foreground"
                              )}>
                                {a.unlocked ? <Check size={14} /> : <Icon size={14} />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between text-xs">
                                  <span className={cn("font-medium", a.unlocked ? "text-amber-400" : "text-foreground")}>{a.label}</span>
                                  <span className="text-muted-foreground">{a.current} / {a.target}</span>
                                </div>
                                <div className="h-1.5 mt-1 rounded-full bg-muted overflow-hidden">
                                  <div
                                    className={cn(
                                      "h-full rounded-full transition-all",
                                      a.unlocked ? "bg-amber-400" : "bg-primary/70"
                                    )}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Pomodoro Focus (if data) */}
                  {pomStats && pomStats.totalSessions > 0 && (
                    <Card className="border-border bg-card">
                      <CardContent className="pt-5 pb-4">
                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                          <Timer size={16} className="text-primary" />
                          {t("Dashboard.pomodoroFocus")}
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xl font-bold text-foreground">{t("Dashboard.m", { Math: Math.round(pomStats.todayMinutes) })}</p>
                            <p className="text-xs text-muted-foreground">{t("Dashboard.today2")}</p>
                          </div>
                          <div>
                            <p className="text-xl font-bold text-foreground">{pomStats.totalSessions}</p>
                            <p className="text-xs text-muted-foreground">{t("Dashboard.sessions")}</p>
                          </div>
                          <div>
                            <p className="text-xl font-bold text-foreground">{t("Dashboard.h", { value: Math.round(pomStats.weekMinutes / 60 * 10) / 10 })}</p>
                            <p className="text-xs text-muted-foreground">{t("Dashboard.thisWeek2")}</p>
                          </div>
                          <div>
                            <p className="text-xl font-bold text-foreground">{pomStats.currentStreak}</p>
                            <p className="text-xs text-muted-foreground">{t("Dashboard.dayStreak")}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Recent Activity + Server Quick Access */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Recent Activity */}
                    <Card className="border-border bg-card">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-foreground text-base">{t("Dashboard.recentActivity")}</CardTitle>
                          <Link href="/dashboard/history">
                            <a className="text-xs text-primary hover:text-primary/80 flex items-center gap-0.5">
                              {t("Dashboard.viewAll")}{" "}<ChevronRight className="rtl:-scale-x-100" size={12} />
                            </a>
                          </Link>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {(!meData?.recentSessions || meData.recentSessions.length === 0) ? (
                          // --- AI-MODIFIED (2026-04-25) ---
                          // Purpose: Replace plain <p> with EmptyState for consistent look + a11y
                          <EmptyState
                            compact
                            icon={<Clock size={36} strokeWidth={1.25} />}
                            title={t("Dashboard.noRecentSessions")}
                            description={t("Dashboard.joinAnyVoiceChannelIn")}
                          />
                          // --- END AI-MODIFIED ---
                        ) : (
                          <div className="space-y-2">
                            {meData.recentSessions.slice(0, 5).map((s) => {
                              const serverMatch = servers.find(sv => sv.guildId === s.guildId)
                              const hasVideo = s.videoDurationMinutes > 0
                              const hasStream = s.streamDurationMinutes > 0
                              return (
                                <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                                  {serverMatch?.iconUrl ? (
                                    <img src={serverMatch.iconUrl} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                      <Server size={14} className="text-muted-foreground" />
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-foreground truncate">
                                      {s.guildName || serverMatch?.guildName || t("Dashboard.unknownServer")}
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                      <span>{formatMinutes(s.durationMinutes, t)}</span>
                                      {hasVideo && (
                                        <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 text-[10px] font-medium">{t("Dashboard.video")}</span>
                                      )}
                                      {hasStream && (
                                        <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-400 text-[10px] font-medium">{t("Dashboard.stream")}</span>
                                      )}
                                    </div>
                                  </div>
                                  <span className="text-xs text-muted-foreground/60 flex-shrink-0">
                                    {timeAgo(s.startTime, t)}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Server Quick Access */}
                    <Card className="border-border bg-card">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-foreground text-base">{t("Dashboard.yourServers")}</CardTitle>
                          <Link href="/dashboard/servers">
                            <a className="text-xs text-primary hover:text-primary/80 flex items-center gap-0.5">
                              {t("Dashboard.viewAll")}{" "}<ChevronRight className="rtl:-scale-x-100" size={12} />
                            </a>
                          </Link>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {servers.length === 0 ? (
                          // --- AI-MODIFIED (2026-04-25) ---
                          // Purpose: Consistent EmptyState in place of plain text
                          <EmptyState
                            compact
                            icon={<Server size={36} strokeWidth={1.25} />}
                            title={t("Dashboard.noServersYet")}
                            description={t("Dashboard.addLionbotToADiscord")}
                          />
                          // --- END AI-MODIFIED ---
                        ) : (
                          <div className="space-y-2">
                            {servers.slice(0, 4).map((sv) => {
                              const href = (sv.role === "admin" || sv.role === "moderator")
                                ? `/dashboard/servers/${sv.guildId}`
                                : "/dashboard/servers"
                              return (
                                <Link key={sv.guildId} href={href}>
                                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                                    {sv.iconUrl ? (
                                      <img src={sv.iconUrl} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
                                    ) : (
                                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                        <Server size={14} className="text-muted-foreground" />
                                      </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-foreground truncate">{sv.guildName}</p>
                                      <p className="text-xs text-muted-foreground">{t("Dashboard.studied", { value: formatHours(sv.trackedTimeHours, t) })}</p>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-shrink-0">
                                      {sv.role === "admin" && (
                                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-medium flex items-center gap-0.5">
                                          <Crown size={10} />{" "}{t("Dashboard.admin")}
                                        </span>
                                      )}
                                      {sv.role === "moderator" && (
                                        <span className="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-400 text-[10px] font-medium flex items-center gap-0.5">
                                          <Shield size={10} />{" "}{t("Dashboard.mod")}
                                        </span>
                                      )}
                                      <ChevronRight size={14} className="text-muted-foreground/40 rtl:-scale-x-100" />
                                    </div>
                                  </div>
                                </Link>
                              )
                            })}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  {/* Rank Progress */}
                  {ranks.length > 0 && (
                    <Card className="border-border bg-card">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-foreground text-base flex items-center gap-2">
                          <Trophy size={16} className="text-amber-400" />
                          {t("Dashboard.rankProgress")}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {ranks.slice(0, 2).map((r) => (
                          <div key={r.guildId} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {r.guildIcon ? (
                                  <img src={r.guildIcon} alt="" className="w-5 h-5 rounded-full" />
                                ) : (
                                  <Server size={14} className="text-muted-foreground" />
                                )}
                                <span className="text-sm font-medium text-foreground">{r.guildName}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                  {r.rankType}
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatRankValue(r.currentValue, r.rankType, t)}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${r.progress}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <Trans t={t} i18nKey="Dashboard.toNextRank" components={{ c0: <span /> }} values={{ progress: r.progress }} />
                              {r.nextRankRequired != null && (
                                <span>{t("Dashboard.remaining", { value: formatRankValue(r.nextRankRequired - r.currentValue, r.rankType, t) })}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {/* Gems / Supporter CTA */}
                  <div className="relative overflow-hidden rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/5 via-amber-500/10 to-orange-500/5 p-5">
                    <div className="flex items-start gap-4 sm:flex-col">
                      <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 flex-shrink-0">
                        <Heart size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-semibold text-foreground">{t("Dashboard.supportLionbot")}</h3>
                          {gemsData && (
                            <span className="text-xs text-amber-400 font-medium flex items-center gap-1">
                              <Gem size={12} />
                              {t("Dashboard.gems", { gemBalance: gemsData.gemBalance.toLocaleString() })}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed max-w-lg">
                          {t("Dashboard.lionbotIsFreeAndOpen")}
                        </p>
                      </div>
                      <Link href="/dashboard/gems">
                        <a className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 text-sm font-medium transition-colors cursor-pointer">
                          <Gem size={14} />
                          {t("Dashboard.getGems")}
                        </a>
                      </Link>
                    </div>
                  </div>

                  {/* Quick Links */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {quickLinks.map(({ href, label, icon: Icon }) => (
                      <Link key={href} href={href}>
                        <div className="bg-card rounded-xl p-3.5 border border-border hover:border-primary/30 hover:shadow-md transition-all cursor-pointer flex items-center gap-3 group">
                          <div className="p-2 rounded-lg bg-muted/50 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                            <Icon size={16} className="text-foreground/70 group-hover:text-primary transition-colors" />
                          </div>
                          <span className="font-medium text-sm text-foreground">{t(label)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
      </AdminGuard>
    </Layout>
  )
}

// --- Loading Skeleton ---

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-12 rounded-xl" />
      <Skeleton className="h-56 rounded-lg" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-64 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
      </div>
    </div>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-overview"])),
  },
})
