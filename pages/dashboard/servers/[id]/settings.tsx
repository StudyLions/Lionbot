// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Server settings command center with navigation, search, presets,
//          import/export, visual change tracking, and live impact context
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
// Purpose: Link component for rooms admin panel cross-link
import Link from "next/link"
// --- END AI-MODIFIED ---
import {
  SectionCard, SettingRow, Toggle, NumberInput, TextInput,
  SearchSelect, ChannelSelect, RoleSelect, SaveBar, PageHeader, toast,
  clearRoleCache, clearChannelCache, ConfirmModal, SettingsNav, DiscordEmbedPreview,
} from "@/components/dashboard/ui"
import type { NavSection } from "@/components/dashboard/ui"
import { useDashboard, dashboardMutate } from "@/hooks/useDashboard"
// --- AI-MODIFIED (2026-03-25) ---
// Purpose: Import currency hook + price helpers for dynamic pricing
import { useCurrency } from "@/hooks/useCurrency"
import { getServerPremiumPrice } from "@/constants/SubscriptionData"
// --- END AI-MODIFIED ---
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useEffect, useState, useCallback, useMemo, useRef } from "react"
import {
  BookOpen, Coins, CheckSquare, Lock, Users, Trophy,
  Shield, Globe, MessageSquare, Dumbbell, Hash, UserCog, Calendar,
  Download, Upload, Wand2, AlertTriangle, Eye, EyeOff, Volume2, Type,
  Bot, BarChart3, ChevronRight, Crown,
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-settings.json
import { Trans, useTranslation } from "next-i18next"
import { LEO_LANGUAGE_OPTIONS } from "@/lib/i18n/leoLanguages" // AI-MODIFIED (2026-11-03): every Leo language
import { DEFAULT_LOCALE, getLocaleInfo } from "@/lib/i18n/locales" // AI-MODIFIED (2026-11-03): default language badge in its own name
// --- END AI-MODIFIED ---

// ── Constants ──────────────────────────────────────────────────────

const TIMEZONE_OPTIONS = [
  "US/Eastern", "US/Central", "US/Mountain", "US/Pacific",
  "Europe/London", "Europe/Paris", "Europe/Berlin", "Europe/Istanbul",
  "Asia/Tokyo", "Asia/Shanghai", "Asia/Kolkata", "Asia/Dubai",
  "Australia/Sydney", "Pacific/Auckland", "America/Sao_Paulo",
  "America/Mexico_City", "Africa/Cairo", "Asia/Jerusalem", "UTC",
].map((tz) => ({ value: tz, label: tz.replace(/_/g, " ") }))

// --- AI-REPLACED (2026-11-03) ---
// Reason: offered only 4 of the 31 languages Leo speaks.
// What the new code does better: every Leo language, each in its own name.
// --- Original code (commented out for rollback) ---
// const LOCALE_OPTIONS = [
//   { value: "en_GB", label: "English" },
//   { value: "pt_BR", label: "Portuguese (Brazil)" },
//   { value: "he_IL", label: "Hebrew" },
//   { value: "tr", label: "Turkish" },
// ]
// --- End original code ---
const LOCALE_OPTIONS = LEO_LANGUAGE_OPTIONS
// --- END AI-REPLACED ---

// --- AI-MODIFIED (2026-04-19) ---
// Purpose: Ticket #0020 — "XP (Combined)" label was misleading. The bot's XP rank type
// only counts text/message activity (TEXT_XP); there is no VOICE_XP being written by the bot.
// Renamed to make the actual behavior clear so admins don't expect voice time to count.
// AI-MODIFIED (2026-11-03): labels are translation keys (server-settings: rankTypes.*); the SearchSelect gets them translated
const RANK_TYPE_OPTIONS = [
  { value: "XP", label: "rankTypes.xp" },
  { value: "VOICE", label: "rankTypes.voice" },
  { value: "MESSAGE", label: "rankTypes.message" },
]
// --- END AI-MODIFIED ---

const DEFAULTS: Record<string, any> = {
  study_hourly_reward: 100,
  study_hourly_live_bonus: 25,
  daily_study_cap: null,
  starting_funds: 0,
  allow_transfers: true,
  coins_per_centixp: 50,
  max_tasks: 20,
  task_reward: 50,
  task_reward_limit: 10,
  renting_price: 1000,
  renting_cap: 25,
  // --- AI-MODIFIED (2026-04-29) ---
  // Reason: Bot ships renting_visible=False (rooms/settings.py line 162). The dashboard
  // was reporting "Default: true" to admins, which silently disagreed with the bot.
  renting_visible: false,
  // --- END AI-MODIFIED ---
  renting_sync_perms: false,
  accountability_price: 100,
  accountability_reward: 200,
  accountability_bonus: 200,
  rank_type: "XP",
  dm_ranks: true,
  // --- AI-MODIFIED (2026-04-29) ---
  // Reason: Was 5; bot ships with xp_per_period=101 (~20 XP/min). Old value claimed
  // "Default: 5" to admins, which was 5% of reality. Aligned with the new checklist
  // and StepRanks.tsx so all surfaces report the same number.
  xp_per_period: 100,
  // --- END AI-MODIFIED ---
  xp_per_centiword: null,
  video_studyban: true,
  video_grace_period: 90,
  // --- AI-MODIFIED (2026-05-19) ---
  // Purpose: Align with bot's actual default. Bot's RolePersistence._default = True
  // (StudyLion/src/modules/member_admin/settings.py:405). Was `false`, which caused
  // the dashboard "Reset to default" + display fallback to misrepresent the bot's
  // behavior for the 99.5% of guilds with NULL persist_roles. Investigated in
  // Support ticket #0092 (1201-1600 Blockmates).
  persist_roles: true,
  // --- END AI-MODIFIED ---
  timezone: "UTC",
  locale: "en_GB",
  force_locale: false,
  min_workout_length: 10,
  workout_reward: 50,
  greeting_message: null,
  returning_message: null,
  season_start: null,
}

interface Preset {
  name: string
  description: string
  icon: typeof BookOpen
  values: Record<string, any>
}

// AI-MODIFIED (2026-11-03): name / description are translation keys (server-settings: presets.*), shown through tr()
const PRESETS: Preset[] = [
  {
    name: "presets.studyFocused.name",
    description: "presets.studyFocused.description",
    icon: BookOpen,
    values: {
      study_hourly_reward: 150,
      study_hourly_live_bonus: 50,
      daily_study_cap: 12,
      task_reward: 25,
      task_reward_limit: 5,
      video_studyban: true,
      video_grace_period: 60,
    },
  },
  {
    name: "presets.casualCommunity.name",
    description: "presets.casualCommunity.description",
    icon: Users,
    values: {
      study_hourly_reward: 50,
      study_hourly_live_bonus: 0,
      daily_study_cap: null,
      starting_funds: 500,
      allow_transfers: true,
      video_studyban: false,
    },
  },
  {
    name: "presets.economyHeavy.name",
    description: "presets.economyHeavy.description",
    icon: Coins,
    values: {
      study_hourly_reward: 100,
      study_hourly_live_bonus: 25,
      task_reward: 100,
      task_reward_limit: 20,
      max_tasks: 50,
      renting_price: 500,
      allow_transfers: true,
    },
  },
]

// Setting labels for diff preview
// --- AI-MODIFIED (2026-11-03) --- values are translation keys (server-settings: settingLabels.*); the page translates them with tr()
const SETTING_LABELS: Record<string, string> = {
  study_hourly_reward: "settingLabels.studyHourlyReward",
  study_hourly_live_bonus: "settingLabels.studyHourlyLiveBonus",
  daily_study_cap: "settingLabels.dailyStudyCap",
  starting_funds: "settingLabels.startingFunds",
  allow_transfers: "settingLabels.allowTransfers",
  coins_per_centixp: "settingLabels.coinsPerCentixp",
  max_tasks: "settingLabels.maxTasks",
  task_reward: "settingLabels.taskReward",
  task_reward_limit: "settingLabels.taskRewardLimit",
  renting_price: "settingLabels.rentingPrice",
  renting_cap: "settingLabels.rentingCap",
  renting_visible: "settingLabels.rentingVisible",
  renting_sync_perms: "settingLabels.rentingSyncPerms",
  renting_notifications: "settingLabels.rentingNotifications",
  renting_inactivity_enabled: "settingLabels.rentingInactivityEnabled",
  renting_inactivity_days: "settingLabels.rentingInactivityDays",
  accountability_price: "settingLabels.accountabilityPrice",
  accountability_reward: "settingLabels.accountabilityReward",
  accountability_bonus: "settingLabels.accountabilityBonus",
  rank_type: "settingLabels.rankType",
  dm_ranks: "settingLabels.dmRanks",
  xp_per_period: "settingLabels.xpPerPeriod",
  xp_per_centiword: "settingLabels.xpPerCentiword",
  video_studyban: "settingLabels.videoStudyban",
  video_grace_period: "settingLabels.videoGracePeriod",
  persist_roles: "settingLabels.persistRoles",
  timezone: "settingLabels.timezone",
  locale: "settingLabels.locale",
  force_locale: "settingLabels.forceLocale",
  min_workout_length: "settingLabels.minWorkoutLength",
  workout_reward: "settingLabels.workoutReward",
  greeting_message: "settingLabels.greetingMessage",
  returning_message: "settingLabels.returningMessage",
  season_start: "settingLabels.seasonStart",
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-21) ---
// Purpose: Add listKeys to SectionDef so list-only sections (tracking, autoroles, etc.)
// properly show modified counts and the save toast accurately reflects list changes.
// Which section each setting belongs to (for search and modified count)
interface SectionDef {
  id: string
  label: string
  icon: typeof BookOpen
  settings: string[]
  listKeys?: string[]
  searchTerms?: string[]
}

// AI-MODIFIED (2026-11-03): label values are translation keys (server-settings: sections.*), shown through tr(); searchTerms stay English on purpose (they are only matched, never shown)
const SECTION_DEFS: SectionDef[] = [
  { id: "study-rewards", label: "sections.studyRewards", icon: BookOpen, settings: ["study_hourly_reward", "study_hourly_live_bonus", "daily_study_cap"], searchTerms: ["voice", "camera", "hourly", "study", "reward", "cap"] },
  { id: "economy", label: "sections.economy", icon: Coins, settings: ["starting_funds", "allow_transfers", "coins_per_centixp"], searchTerms: ["coins", "transfer", "xp", "starting"] },
  { id: "tasks", label: "sections.tasks", icon: CheckSquare, settings: ["max_tasks", "task_reward", "task_reward_limit"], searchTerms: ["task", "todo", "reward", "limit"] },
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Add new room settings to the Private Rooms section
  // --- AI-MODIFIED (2026-04-01) ---
  // Purpose: Add renting_role to rooms section for change tracking
  { id: "rooms", label: "sections.rooms", icon: Lock, settings: ["renting_price", "renting_cap", "renting_visible", "renting_sync_perms", "renting_role", "renting_notifications", "renting_max_per_user", "renting_name_limit", "renting_min_deposit", "renting_auto_extend", "renting_cooldown", "renting_inactivity_enabled", "renting_inactivity_days"], searchTerms: ["room", "rent", "private", "visible", "cooldown", "auto-extend", "deposit", "moderator", "notification", "inactivity", "auto-delete", "inactive"] },
  // --- END AI-MODIFIED ---
  // --- END AI-MODIFIED ---
  { id: "schedule", label: "sections.schedule", icon: Users, settings: ["accountability_price", "accountability_reward", "accountability_bonus"], searchTerms: ["schedule", "session", "booking", "accountability", "attendance"] },
  { id: "ranks", label: "sections.ranks", icon: Trophy, settings: ["rank_type", "dm_ranks", "xp_per_period"], searchTerms: ["rank", "level", "xp", "leaderboard"] },
  { id: "moderation", label: "sections.moderation", icon: Shield, settings: ["video_studyban", "video_grace_period", "persist_roles"], searchTerms: ["video", "ban", "moderate", "roles", "grace"] },
  { id: "general", label: "sections.general", icon: Globe, settings: ["timezone", "locale", "force_locale"], searchTerms: ["timezone", "language", "locale", "region"] },
  { id: "welcome", label: "sections.welcome", icon: MessageSquare, settings: ["greeting_message", "returning_message"], searchTerms: ["welcome", "greeting", "returning", "message", "join"] },
  { id: "workouts", label: "sections.workouts", icon: Dumbbell, settings: ["min_workout_length", "workout_reward"], searchTerms: ["workout", "exercise", "fitness", "gym"] },
  { id: "channels", label: "sections.channels", icon: Hash, settings: [], searchTerms: ["channel", "log", "event", "alert", "greeting"] },
  { id: "roles", label: "sections.roles", icon: UserCog, settings: [], searchTerms: ["role", "admin", "moderator", "permission"] },
  { id: "tracking", label: "sections.tracking", icon: EyeOff, settings: [], listKeys: ["untrackedVoiceChannels", "untrackedTextChannels"], searchTerms: ["untracked", "tracking", "exclude", "ignore"] },
  { id: "autoroles", label: "sections.autoroles", icon: Bot, settings: [], listKeys: ["autoroles", "botAutoroles"], searchTerms: ["autorole", "auto", "join", "new member", "bot"] },
  // --- AI-MODIFIED (2026-03-23) ---
  // Purpose: Removed "Season & Stats" section -- moved to dedicated Leaderboard config page.
  // xp_per_centiword kept in economy section; season_start and unrankedRoles now on /leaderboard page.
  // --- Original code (commented out for rollback) ---
  // { id: "statistics", label: "Season & Stats", icon: Calendar, settings: ["season_start", "xp_per_centiword"], listKeys: ["unrankedRoles"], searchTerms: ["season", "stats", "leaderboard", "unranked", "xp", "word"] },
  // --- End original code ---
  // --- END AI-MODIFIED ---
  { id: "danger", label: "sections.danger", icon: AlertTriangle, settings: [], searchTerms: ["reset", "danger", "delete", "clear"] },
]
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Server Premium subscription management card for settings page
function ServerPremiumCard({ guildId }: { guildId: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-settings")
  const { data: session } = useSession()
  // --- AI-MODIFIED (2026-03-25) ---
  // Purpose: Add currency support for dynamic pricing
  const { currency, symbol } = useCurrency()
  // --- END AI-MODIFIED ---
  const { data: subData, isLoading } = useDashboard<{
    hasSubscription: boolean
    isPremium: boolean
    premiumUntil: string | null
    subscription: {
      plan: string
      status: string
      current_period_end: string | null
    } | null
  }>(
    guildId && session ? `/api/dashboard/servers/${guildId}/subscription` : null
  )
  const [checkingOut, setCheckingOut] = useState(false)

  // --- AI-MODIFIED (2026-03-25) ---
  // Purpose: Pass currency in checkout request for correct Stripe Price
  const handleCheckout = async (plan: string) => {
    setCheckingOut(true)
    try {
      const res = await fetch("/api/subscription/server-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId, plan, currency }),
      })
  // --- END AI-MODIFIED ---
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to start checkout")
      if (data.url) window.location.href = data.url
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || t("ServerPremiumCard.failedToStartCheckout"))
    } finally {
      setCheckingOut(false)
    }
  }

  const handleManage = async () => {
    try {
      const res = await fetch("/api/subscription/server-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to open billing portal")
      if (data.url) window.location.href = data.url
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || t("ServerPremiumCard.failedToOpenBillingPortal"))
    }
  }

  if (isLoading) {
    return (
      <div className="mb-6 bg-card border border-border rounded-xl p-6">
        <div className="animate-pulse flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-muted" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-40 bg-muted rounded" />
            <div className="h-3 w-64 bg-muted rounded" />
          </div>
        </div>
      </div>
    )
  }

  const isActive = subData?.isPremium
  const isCancelling = subData?.subscription?.status === "CANCELLING"
  const periodEnd = subData?.subscription?.current_period_end
    ? new Date(subData.subscription.current_period_end).toLocaleDateString()
    : null

  return (
    <div className={`mb-6 rounded-xl border p-6 ${isActive ? "bg-amber-500/5 border-amber-500/30" : "bg-card border-border"}`}>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <div className={`flex items-center justify-center h-10 w-10 rounded-lg ${isActive ? "bg-amber-500/20" : "bg-muted"}`}>
            <Crown size={20} className={isActive ? "text-amber-400" : "text-muted-foreground"} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              {t("ServerPremiumCard.serverPremium")}
              {isActive && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium uppercase">
                  {isCancelling ? t("ServerPremiumCard.cancelling") : t("ServerPremiumCard.active")}
                </span>
              )}
            </h3>
            {isActive ? (
              <p className="text-sm text-muted-foreground mt-0.5">
                {t("ServerPremiumCard.plan", { value: subData?.subscription?.plan === "YEARLY" ? t("ServerPremiumCard.yearly") : t("ServerPremiumCard.monthly"), value2: isCancelling && periodEnd
                  ? ` \u2014 expires ${periodEnd}`
                  : periodEnd
                    ? ` \u2014 renews ${periodEnd}`
                    : "" })}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground mt-0.5">
                {/* --- AI-MODIFIED (2026-04-01) --- */}
                {/* Purpose: Rename "Branding" to "Visual Branding" for text branding feature */}
                {t("ServerPremiumCard.unlockCustomVisualBrandingPomodoro")}
                {/* --- END AI-MODIFIED --- */}
              </p>
            )}
          </div>
        </div>

        {isActive ? (
          <button
            onClick={handleManage}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-card border border-border hover:border-primary/40 text-foreground transition-colors"
          >
            {t("ServerPremiumCard.manageSubscription")}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCheckout("MONTHLY")}
              disabled={checkingOut}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-card border border-border hover:border-amber-500/40 text-foreground transition-colors disabled:opacity-50"
            >
              {/* --- AI-MODIFIED (2026-03-25) --- */}
              {/* Purpose: Dynamic currency pricing */}
              {checkingOut ? "..." : `${symbol}${getServerPremiumPrice("MONTHLY", currency)}/mo`}
            </button>
            <button
              onClick={() => handleCheckout("YEARLY")}
              disabled={checkingOut}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition-colors disabled:opacity-50"
            >
              {checkingOut ? "..." : `${symbol}${getServerPremiumPrice("YEARLY", currency)}/yr \u2014 Save 17%`}
              {/* --- END AI-MODIFIED --- */}
            </button>
          </div>
        )}
      </div>

      {!isActive && subData?.premiumUntil && new Date(subData.premiumUntil) > new Date() && (
        <p className="text-xs text-muted-foreground mt-3 border-t border-border pt-3">
          {t("ServerPremiumCard.yourExistingPremiumIsActive", { value: new Date(subData.premiumUntil).toLocaleDateString() })}
        </p>
      )}
    </div>
  )
}
// --- END AI-MODIFIED ---

// ── Component ──────────────────────────────────────────────────────

export default function ServerSettings() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("server-settings")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string

  // Data fetching
  const { data: configData, error, isLoading: loading, mutate } = useDashboard<Record<string, any>>(
    id && session ? `/api/dashboard/servers/${id}/config` : null
  )
  const { data: listsData, mutate: mutateLists } = useDashboard<Record<string, string[]>>(
    id && session ? `/api/dashboard/servers/${id}/config-lists` : null
  )
  const { data: contextData } = useDashboard<Record<string, number>>(
    id && session ? `/api/dashboard/servers/${id}/settings-context` : null,
    { revalidateOnFocus: false }
  )

  // State
  const [config, setConfig] = useState<Record<string, any> | null>(null)
  const [original, setOriginal] = useState<Record<string, any> | null>(null)
  const [lists, setLists] = useState<Record<string, string[]>>({})
  const [originalLists, setOriginalLists] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [showPresets, setShowPresets] = useState(false)
  const [presetPreview, setPresetPreview] = useState<Preset | null>(null)
  const [showImportModal, setShowImportModal] = useState(false)
  const [importData, setImportData] = useState<Record<string, any> | null>(null)
  const [importDiff, setImportDiff] = useState<Array<{ key: string; from: any; to: any }>>([])
  const [showDangerConfirm, setShowDangerConfirm] = useState<"season" | "reset" | null>(null)
  const [detectedTimezone, setDetectedTimezone] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Detect browser timezone
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      if (tz) setDetectedTimezone(tz)
    } catch { /* ignore */ }
  }, [])

  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Deep-link from command palette search -- scroll to section and briefly highlight
  useEffect(() => {
    const section = router.query.section as string
    if (section && !loading && config) {
      setTimeout(() => {
        const el = document.getElementById(section)
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" })
          el.classList.add("ring-2", "ring-primary/50", "rounded-xl")
          setTimeout(() => el.classList.remove("ring-2", "ring-primary/50", "rounded-xl"), 2000)
        }
      }, 400)
    }
  }, [router.query.section, loading, config])
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Show toast on premium subscription success/cancel redirect from Stripe
  useEffect(() => {
    if (router.query.premium === "success") {
      toast.success(tr("ServerSettings.serverPremiumActivatedPremiumFeatures"))
      router.replace({ pathname: router.pathname, query: { id: router.query.id } }, undefined, { shallow: true })
    } else if (router.query.premium === "cancelled") {
      // --- AI-MODIFIED (2026-04-25) ---
      // Purpose: Use toast.info for neutral cancellation notification
      toast.info(tr("ServerSettings.premiumCheckoutWasCancelled"))
      // --- END AI-MODIFIED ---
      router.replace({ pathname: router.pathname, query: { id: router.query.id } }, undefined, { shallow: true })
    }
  }, [router.query.premium])
  // --- END AI-MODIFIED ---

  // Sync config data
  useEffect(() => {
    if (configData) {
      setConfig(configData)
      setOriginal({ ...configData })
    } else if (!loading && !configData) {
      setConfig(null)
      setOriginal(null)
    }
  }, [configData, loading])

  // Sync lists data
  useEffect(() => {
    if (listsData) {
      setLists(listsData)
      setOriginalLists({ ...listsData })
    }
  }, [listsData])

  // Keyboard shortcut: Ctrl+S to save
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault()
        if (hasChanges) handleSave()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  })

  // Beforeunload warning
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (hasChanges) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  })

  // Helpers
  const set = useCallback((key: string, value: any) => {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev))
  }, [])

  const setList = useCallback((key: string, value: string[]) => {
    setLists((prev) => ({ ...prev, [key]: value }))
  }, [])

  const isModified = useCallback((key: string) => {
    if (!config || !original) return false
    return JSON.stringify(config[key]) !== JSON.stringify(original[key])
  }, [config, original])

  const resetField = useCallback((key: string) => {
    if (key in DEFAULTS) {
      set(key, DEFAULTS[key])
    }
  }, [set])

  const configHasChanges = config && original && JSON.stringify(config) !== JSON.stringify(original)
  const listsHaveChanges = JSON.stringify(lists) !== JSON.stringify(originalLists)
  const hasChanges = configHasChanges || listsHaveChanges

  // --- AI-MODIFIED (2026-03-21) ---
  // Purpose: Include list changes (untracked channels, autoroles, etc.) in modified counts
  const modifiedCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    if (!config || !original) return counts
    for (const section of SECTION_DEFS) {
      let count = section.settings.filter((key) =>
        JSON.stringify(config[key]) !== JSON.stringify(original[key])
      ).length
      if (section.listKeys) {
        count += section.listKeys.filter((key) =>
          JSON.stringify(lists[key]) !== JSON.stringify(originalLists[key])
        ).length
      }
      counts[section.id] = count
    }
    return counts
  }, [config, original, lists, originalLists])
  // --- END AI-MODIFIED ---

  // Diff for save preview
  const changeDiff = useMemo(() => {
    if (!config || !original) return []
    const diff: Array<{ key: string; from: any; to: any }> = []
    for (const key of Object.keys(config)) {
      if (key === "name" || key === "guildid") continue
      if (JSON.stringify(config[key]) !== JSON.stringify(original[key])) {
        diff.push({ key, from: original[key], to: config[key] })
      }
    }
    return diff
  }, [config, original])

  // Search filtering
  // --- AI-MODIFIED (2026-11-03) --- section and setting labels are translation keys: search matches the translated label
  // --- Original code (commented out for rollback) ---
//   const filteredSections = useMemo(() => {
//     if (!searchQuery.trim()) return SECTION_DEFS.map((s) => s.id)
//     const q = searchQuery.toLowerCase()
//     return SECTION_DEFS
//       .filter((s) => {
//         if (s.label.toLowerCase().includes(q)) return true
//         if (s.searchTerms?.some((t) => t.includes(q))) return true
//         return s.settings.some((key) => {
//           const label = SETTING_LABELS[key]
//           return label && label.toLowerCase().includes(q)
//         })
//       })
//       .map((s) => s.id)
//   }, [searchQuery])
  // --- End original code ---
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return SECTION_DEFS.map((s) => s.id)
    const q = searchQuery.toLowerCase()
    return SECTION_DEFS
      .filter((s) => {
        if (tr(s.label).toLowerCase().includes(q)) return true
        if (s.searchTerms?.some((t) => t.includes(q))) return true
        return s.settings.some((key) => {
          const label = SETTING_LABELS[key] ? tr(SETTING_LABELS[key]) : undefined
          return label && label.toLowerCase().includes(q)
        })
      })
      .map((s) => s.id)
  }, [searchQuery, tr])
  // --- END AI-MODIFIED ---

  const navSections: NavSection[] = SECTION_DEFS.map((s) => ({
    id: s.id,
    label: tr(s.label),
    icon: <s.icon size={14} />,
    modifiedCount: modifiedCounts[s.id] || 0,
  }))

  // Save handler
  const handleSave = async () => {
    if (!config || !original || !hasChanges || !id) return
    setSaving(true)

    try {
      // Save config changes
      if (configHasChanges) {
        const changes: Record<string, any> = {}
        for (const key of Object.keys(config)) {
          if (key === "name" || key === "guildid") continue
          if (JSON.stringify(config[key]) !== JSON.stringify(original[key])) {
            changes[key] = config[key]
          }
        }
        await dashboardMutate("PATCH", `/api/dashboard/servers/${id}/config`, changes)
      }

      // Save list changes
      if (listsHaveChanges) {
        for (const key of Object.keys(lists)) {
          if (JSON.stringify(lists[key]) !== JSON.stringify(originalLists[key])) {
            const added = lists[key].filter((v) => !originalLists[key]?.includes(v))
            const removed = (originalLists[key] || []).filter((v) => !lists[key].includes(v))
            if (added.length > 0) {
              await dashboardMutate("PATCH", `/api/dashboard/servers/${id}/config-lists`, { list: key, action: "add", ids: added })
            }
            if (removed.length > 0) {
              await dashboardMutate("PATCH", `/api/dashboard/servers/${id}/config-lists`, { list: key, action: "remove", ids: removed })
            }
          }
        }
      }

      setOriginal({ ...config })
      setOriginalLists({ ...lists })
      mutate()
      mutateLists()
      clearRoleCache(guildId)
      clearChannelCache(guildId)

      // --- AI-MODIFIED (2026-03-21) ---
      // Purpose: Count both scalar config changes AND list changes in the success toast.
      // Previously only counted config changes, so list-only edits (e.g. untracked channels)
      // showed "Saved 0 settings" making users think nothing was saved.
      const listChangeCount = Object.keys(lists).filter(
        (key) => JSON.stringify(lists[key]) !== JSON.stringify(originalLists[key])
      ).length
      const changeCount = changeDiff.length + listChangeCount
      toast.success(tr("ServerSettings.savedSettingAllow12", { count: changeCount /* AI-MODIFIED (2026-11-03): plural forms */ }))
      // --- END AI-MODIFIED ---
    } catch {
      toast.error(tr("ServerSettings.failedToSaveCheckYour"))
    }
    setSaving(false)
  }

  const handleReset = () => {
    if (original) setConfig({ ...original })
    if (originalLists) setLists({ ...originalLists })
  }

  // Preset application
  const applyPreset = (preset: Preset) => {
    for (const [key, value] of Object.entries(preset.values)) {
      set(key, value)
    }
    setPresetPreview(null)
    setShowPresets(false)
    toast.success(tr("ServerSettings.appliedPresetReviewAndSave", { name: tr(preset.name) }))
  }

  // Export
  const handleExport = async () => {
    try {
      const res = await fetch(`/api/dashboard/servers/${id}/config?format=export`)
      if (!res.ok) throw new Error("Export failed")
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${config?.name || "server"}-settings.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(tr("ServerSettings.settingsExported"))
    } catch {
      toast.error(tr("ServerSettings.failedToExportSettings"))
    }
  }

  // Import
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        setImportData(data)

        const diff: Array<{ key: string; from: any; to: any }> = []
        for (const key of Object.keys(data)) {
          if (key === "name" || key === "guildid" || key === "_exportedAt" || key === "_version") continue
          if (config && JSON.stringify(config[key]) !== JSON.stringify(data[key]) && key in SETTING_LABELS) {
            diff.push({ key, from: config[key], to: data[key] })
          }
        }
        setImportDiff(diff)
        setShowImportModal(true)
      } catch {
        toast.error(tr("ServerSettings.invalidJsonFile"))
      }
    }
    reader.readAsText(file)
    e.target.value = ""
  }

  const applyImport = () => {
    if (!importData || !config) return
    const newConfig = { ...config }
    for (const key of Object.keys(importData)) {
      if (key === "name" || key === "guildid" || key === "_exportedAt" || key === "_version") continue
      if (key in DEFAULTS || key in (original || {})) {
        newConfig[key] = importData[key]
      }
    }
    setConfig(newConfig)

    const listKeys = ["untrackedVoiceChannels", "untrackedTextChannels", "autoroles", "botAutoroles", "unrankedRoles"]
    for (const key of listKeys) {
      if (key in importData && Array.isArray(importData[key])) {
        setList(key, importData[key])
      }
    }

    setShowImportModal(false)
    setImportData(null)
    toast.success(tr("ServerSettings.importAppliedReviewAndSave"))
  }

  // Danger zone actions
  const handleDangerAction = async () => {
    if (showDangerConfirm === "season") {
      set("season_start", new Date().toISOString())
      toast.success(tr("ServerSettings.seasonStartSetToNow"))
    } else if (showDangerConfirm === "reset") {
      for (const [key, value] of Object.entries(DEFAULTS)) {
        set(key, value)
      }
      toast.success(tr("ServerSettings.allSettingsResetToDefaults"))
    }
    setShowDangerConfirm(null)
  }

  // Format a value for display in diff
  const formatValue = (v: any) => {
    if (v === null || v === undefined) return tr("ServerSettings.none")
    if (typeof v === "boolean") return v ? tr("ServerSettings.on") : tr("ServerSettings.off")
    if (typeof v === "string" && v.length > 40) return v.slice(0, 40) + "..."
    return String(v)
  }

  // --- AI-MODIFIED (2026-11-03) --- SETTING_LABELS values are translation keys
  const settingLabel = (key: string) => (SETTING_LABELS[key] ? tr(SETTING_LABELS[key]) : key)
  // --- END AI-MODIFIED ---

  const ctx = contextData || {} as Record<string, number>

  // --- AI-MODIFIED (2026-03-14) ---
  // Purpose: calculated impact previews, dependency warnings, and setup progress
  const calcPreviews = useMemo(() => {
    if (!config) return {} as Record<string, string>
    const hr = config.study_hourly_reward ?? DEFAULTS.study_hourly_reward
    const cam = config.study_hourly_live_bonus ?? DEFAULTS.study_hourly_live_bonus
    const cap = config.daily_study_cap
    const taskR = config.task_reward ?? DEFAULTS.task_reward
    const taskL = config.task_reward_limit ?? DEFAULTS.task_reward_limit
    const rent = config.renting_price ?? DEFAULTS.renting_price
    const accP = config.accountability_price ?? DEFAULTS.accountability_price
    const accR = config.accountability_reward ?? DEFAULTS.accountability_reward
    const funds = config.starting_funds ?? DEFAULTS.starting_funds
    const minW = config.min_workout_length ?? DEFAULTS.min_workout_length
    const wReward = config.workout_reward ?? DEFAULTS.workout_reward

    const p: Record<string, string> = {}
    // --- AI-MODIFIED (2026-11-03) --- impact previews go through tr(); memo also depends on tr
    // --- Original code (commented out for rollback) ---
//     if (hr > 0) p.study_hourly_reward = `3 hours of study earns ~${(hr * 3).toLocaleString()} coins (${((hr + cam) * 3).toLocaleString()} with camera)`
//     if (cam > 0 && hr > 0) p.study_hourly_live_bonus = `Camera adds ${Math.round((cam / hr) * 100)}% bonus on top of base reward`
//     p.daily_study_cap = cap != null && hr > 0 ? `Caps daily study earnings at ~${(cap * hr).toLocaleString()} coins` : "No limit on daily study earnings"
//     if (taskR > 0 && taskL > 0) p.task_reward = `Members can earn up to ${(taskR * taskL).toLocaleString()} coins/day from tasks`
//     if (rent > 0 && hr > 0) p.renting_price = `Room owners need ~${Math.ceil(rent / hr)}h of study to cover daily rent`
//     if (accP > 0 || accR > 0) {
//       const profit = accR - accP
//       p.accountability_price = profit >= 0 ? `Members profit ${profit.toLocaleString()} coins if they attend` : `Members lose ${Math.abs(profit).toLocaleString()} coins even when attending`
//     }
//     if (funds > 0 && rent > 0) p.starting_funds = `New members can afford ${Math.floor(funds / rent)} day${Math.floor(funds / rent) !== 1 ? "s" : ""} of room rent`
//     if (wReward > 0 && minW > 0) p.workout_reward = `A ${minW}-minute workout earns ${wReward} coins`
//     return p
//   }, [config])
    // --- End original code ---
    if (hr > 0) p.study_hourly_reward = tr("ServerSettings.calcStudyReward", { coins: (hr * 3).toLocaleString(), withCamera: ((hr + cam) * 3).toLocaleString() })
    if (cam > 0 && hr > 0) p.study_hourly_live_bonus = tr("ServerSettings.calcCameraBonus", { percent: Math.round((cam / hr) * 100) })
    p.daily_study_cap = cap != null && hr > 0 ? tr("ServerSettings.calcDailyCap", { coins: (cap * hr).toLocaleString() }) : tr("ServerSettings.calcNoDailyCap")
    if (taskR > 0 && taskL > 0) p.task_reward = tr("ServerSettings.calcTaskReward", { coins: (taskR * taskL).toLocaleString() })
    if (rent > 0 && hr > 0) p.renting_price = tr("ServerSettings.calcRent", { hours: Math.ceil(rent / hr) })
    if (accP > 0 || accR > 0) {
      const profit = accR - accP
      p.accountability_price = profit >= 0 ? tr("ServerSettings.calcProfit", { coins: profit.toLocaleString() }) : tr("ServerSettings.calcLoss", { coins: Math.abs(profit).toLocaleString() })
    }
    if (funds > 0 && rent > 0) p.starting_funds = tr("ServerSettings.calcStartingFunds", { count: Math.floor(funds / rent) })
    if (wReward > 0 && minW > 0) p.workout_reward = tr("ServerSettings.calcWorkout", { minutes: minW, coins: wReward })
    return p
  }, [config, tr])
    // --- END AI-MODIFIED ---

  const warnings = useMemo(() => {
    if (!config) return [] as Array<{ sectionId: string; message: string }>
    const hr = config.study_hourly_reward ?? DEFAULTS.study_hourly_reward
    const taskR = config.task_reward ?? DEFAULTS.task_reward
    const accP = config.accountability_price ?? DEFAULTS.accountability_price
    const accR = config.accountability_reward ?? DEFAULTS.accountability_reward
    const rent = config.renting_price ?? DEFAULTS.renting_price
    const funds = config.starting_funds ?? DEFAULTS.starting_funds
    const w: Array<{ sectionId: string; message: string }> = []
    // --- AI-MODIFIED (2026-11-03) --- warning texts go through tr(); memo also depends on tr
    // --- Original code (commented out for rollback) ---
//     if (hr > 200 && config.daily_study_cap == null) w.push({ sectionId: "study-rewards", message: "High hourly reward with no daily cap could lead to rapid coin inflation." })
//     if (taskR > hr && hr > 0) w.push({ sectionId: "tasks", message: "Task reward is higher than hourly study reward -- members may prefer spamming tasks over studying." })
//     if (config.allow_transfers !== false && funds > 100) w.push({ sectionId: "economy", message: "Transfers enabled with high starting funds -- members could create alt accounts to funnel coins." })
//     if (config.video_studyban === false && (ctx.videoChannelCount ?? 0) > 0) w.push({ sectionId: "moderation", message: `Video study ban is off but you have ${ctx.videoChannelCount} video-required channels -- violations won't be penalized.` })
//     if (accP > accR && accR > 0) w.push({ sectionId: "schedule", message: `Booking cost (${accP}) exceeds attendance reward (${accR}) -- members lose coins even when they attend.` })
//     if (rent > 0 && hr === 0) w.push({ sectionId: "rooms", message: "Room rent costs coins but hourly study reward is 0 -- members can't earn coins to pay rent." })
//     return w
//   }, [config, ctx])
    // --- End original code ---
    if (hr > 200 && config.daily_study_cap == null) w.push({ sectionId: "study-rewards", message: tr("ServerSettings.warnHighHourlyNoCap") })
    if (taskR > hr && hr > 0) w.push({ sectionId: "tasks", message: tr("ServerSettings.warnTaskHigherThanStudy") })
    if (config.allow_transfers !== false && funds > 100) w.push({ sectionId: "economy", message: tr("ServerSettings.warnTransfersHighFunds") })
    if (config.video_studyban === false && (ctx.videoChannelCount ?? 0) > 0) w.push({ sectionId: "moderation", message: tr("ServerSettings.warnVideoBanOff", { channels: ctx.videoChannelCount }) })
    if (accP > accR && accR > 0) w.push({ sectionId: "schedule", message: tr("ServerSettings.warnBookingCost", { cost: accP, reward: accR }) })
    if (rent > 0 && hr === 0) w.push({ sectionId: "rooms", message: tr("ServerSettings.warnRentNoReward") })
    return w
  }, [config, ctx, tr])
    // --- END AI-MODIFIED ---

  const getWarnings = useCallback((sectionId: string) => warnings.filter((w) => w.sectionId === sectionId), [warnings])

  const REQUIRED_SELECTORS: Record<string, string[]> = {
    channels: ["event_log_channel", "mod_log_channel"],
    roles: ["admin_role", "mod_role"],
  }

  const setupStatuses = useMemo(() => {
    if (!config) return {} as Record<string, "defaults" | "configured" | "partial">
    const s: Record<string, "defaults" | "configured" | "partial"> = {}
    for (const sec of SECTION_DEFS) {
      if (sec.id === "danger") continue
      const req = REQUIRED_SELECTORS[sec.id]
      if (req) {
        const anyNull = req.some((k) => config[k] == null)
        const anySet = req.some((k) => config[k] != null) || sec.settings.some((k) => k in DEFAULTS && JSON.stringify(config[k]) !== JSON.stringify(DEFAULTS[k]))
        s[sec.id] = anySet ? (anyNull ? "partial" : "configured") : "defaults"
      } else if (sec.settings.length === 0) {
        s[sec.id] = "configured"
      } else {
        s[sec.id] = sec.settings.some((k) => k in DEFAULTS && JSON.stringify(config[k]) !== JSON.stringify(DEFAULTS[k])) ? "configured" : "defaults"
      }
    }
    return s
  }, [config])

  function badgeProps(sectionId: string, modCount?: number): { badge?: string; badgeVariant?: "primary" | "gray" | "amber" | "green" } {
    if (modCount) return { badge: tr("ServerSettings.modifiedCount", { modCount }), badgeVariant: "primary" }
    const st = setupStatuses[sectionId]
    if (st === "partial") return { badge: tr("ServerSettings.needsSetup"), badgeVariant: "amber" }
    if (st === "defaults") return { badge: tr("ServerSettings.allDefaults"), badgeVariant: "gray" }
    if (st === "configured") return { badge: tr("ServerSettings.configured"), badgeVariant: "green" }
    return {}
  }

  function combineImpact(ctxText: string | undefined, calcKey: string): string | undefined {
    const parts = [ctxText, calcPreviews[calcKey]].filter(Boolean)
    return parts.length > 0 ? parts.join(" · ") : undefined
  }

  function WarningBanners({ sectionId }: { sectionId: string }) {
    const sectionWarnings = getWarnings(sectionId)
    if (sectionWarnings.length === 0) return null
    return (
      <div className="space-y-2 mb-3">
        {sectionWarnings.map((w, i) => (
          <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300/90 leading-relaxed">{w.message}</p>
          </div>
        ))}
      </div>
    )
  }
  // --- END AI-MODIFIED ---

  return (
    <Layout SEO={{ title: tr("ServerSettings.settingsLionbot", { serverName: config?.name || tr("ServerSettings.server") }), description: tr("ServerSettings.serverSettings") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell. Settings page uses 3-column layout
            (ServerNav + SettingsNav + content), so SettingsNav and content are wrapped
            in a flex row inside the shell's main area. Uses wide prop for extra space.
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-6xl mx-auto flex gap-8">
                <ServerNav serverId={guildId} serverName={...} isAdmin isMod />
                <SettingsNav sections={navSections} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
                <div className="flex-1 min-w-0">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={guildId} serverName={config?.name || "..."} isAdmin isMod />} wide className="!max-w-none !space-y-0">
            <div className="flex gap-6">
            <SettingsNav
              sections={navSections}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
            <div className="flex-1 min-w-0 space-y-6">
        {/* --- END AI-REPLACED --- */}
              <PageHeader
                title={tr("ServerSettings.serverSettings2")}
                description={tr("ServerSettings.configureHowLionbotWorksIn")}
              />

              {/* --- AI-MODIFIED (2026-03-22) --- */}
              {/* Purpose: Server Premium subscription management card */}
              <ServerPremiumCard guildId={guildId} />
              {/* --- END AI-MODIFIED --- */}

              {/* Action bar: presets, import, export */}
              {!loading && config && (
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setShowPresets(!showPresets)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg bg-card border border-border hover:border-primary/40 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Wand2 size={14} />
                    {tr("ServerSettings.presets")}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg bg-card border border-border hover:border-primary/40 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Upload size={14} />
                    {tr("ServerSettings.import")}
                  </button>
                  <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg bg-card border border-border hover:border-primary/40 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Download size={14} />
                    {tr("ServerSettings.export")}
                  </button>

                  {changeDiff.length > 0 && (
                    <span className="ms-auto text-xs text-amber-400 font-medium">
                      {tr("ServerSettings.unsavedChange", { count: changeDiff.length /* AI-MODIFIED (2026-11-03): plural forms */ })}
                    </span>
                  )}
                </div>
              )}

              {/* Presets panel */}
              {showPresets && (
                <div className="mb-4 bg-card/50 border border-border rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-foreground mb-3">{tr("ServerSettings.quickPresets")}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{tr("ServerSettings.applyAPresetToFill")}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setPresetPreview(preset)}
                        className="text-start p-3 rounded-lg border border-border hover:border-primary/40 bg-background/50 hover:bg-accent/10 transition-colors"
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <preset.icon size={16} className="text-primary" />
                          <span className="text-sm font-medium text-foreground">{tr(preset.name)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{tr(preset.description)}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-card/50 border border-border rounded-xl p-6 animate-pulse">
                      <div className="h-5 bg-muted rounded w-1/4 mb-4" />
                      <div className="space-y-3">
                        <div className="h-10 bg-muted rounded" />
                        <div className="h-10 bg-muted rounded w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !config ? (
                <div className="text-center py-20">
                  <p className="text-muted-foreground">{tr("ServerSettings.unableToLoadSettingsYou")}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Study Rewards */}
                  {filteredSections.includes("study-rewards") && (
                    <div id="study-rewards">
                      <SectionCard
                        title={tr("ServerSettings.studyRewards")}
                        description={tr("ServerSettings.controlHowMembersEarnCoins")}
                        icon={<BookOpen size={18} />}
                        {...badgeProps("study-rewards", modifiedCounts["study-rewards"])}
                      >
                        <WarningBanners sectionId="study-rewards" />
                        <SettingRow
                          label={tr("ServerSettings.hourlyReward")}
                          description={tr("ServerSettings.howManyCoinsAMember")}
                          tooltip={tr("ServerSettings.membersReceiveThisAmountOf")}
                          defaultBadge={String(DEFAULTS.study_hourly_reward)}
                          isModified={isModified("study_hourly_reward")}
                          onReset={() => resetField("study_hourly_reward")}
                          impactText={combineImpact(ctx.activeMembersWeek ? tr("ServerSettings.impactMembersStudiedThisWeek", { members: ctx.activeMembersWeek }) : undefined, "study_hourly_reward")}
                        >
                          <NumberInput value={config.study_hourly_reward} onChange={(v) => set("study_hourly_reward", v)} unit={tr("ServerSettings.units.coinsPerHour")} min={0} defaultValue={DEFAULTS.study_hourly_reward} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.study_hourly_reward })} />
                        </SettingRow>
                        <SettingRow
                          label={tr("ServerSettings.cameraBonus")}
                          description={tr("ServerSettings.extraCoinsPerHourWhen")}
                          tooltip={tr("ServerSettings.membersWhoTurnOnTheir")}
                          defaultBadge={String(DEFAULTS.study_hourly_live_bonus)}
                          isModified={isModified("study_hourly_live_bonus")}
                          onReset={() => resetField("study_hourly_live_bonus")}
                          impactText={calcPreviews.study_hourly_live_bonus}
                        >
                          <NumberInput value={config.study_hourly_live_bonus} onChange={(v) => set("study_hourly_live_bonus", v)} unit={tr("ServerSettings.units.coinsPerHour")} min={0} defaultValue={DEFAULTS.study_hourly_live_bonus} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.study_hourly_live_bonus })} />
                        </SettingRow>
                        <SettingRow
                          label={tr("ServerSettings.dailyStudyCap")}
                          description={tr("ServerSettings.maximumHoursOfStudyThat")}
                          tooltip={tr("ServerSettings.afterThisManyHoursOf")}
                          defaultBadge={tr("ServerSettings.noLimit")}
                          isModified={isModified("daily_study_cap")}
                          onReset={() => resetField("daily_study_cap")}
                          impactText={combineImpact(ctx.avgDailyStudyHours ? tr("ServerSettings.impactAvgDailyStudy", { hours: ctx.avgDailyStudyHours }) : undefined, "daily_study_cap")}
                        >
                          <NumberInput value={config.daily_study_cap} onChange={(v) => set("daily_study_cap", v)} unit={tr("ServerSettings.units.hours")} min={1} placeholder={tr("ServerSettings.noLimit")} allowNull />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Economy */}
                  {filteredSections.includes("economy") && (
                    <div id="economy">
                      <SectionCard
                        title={tr("ServerSettings.economy")}
                        description={tr("ServerSettings.manageTheServerSCoin")}
                        icon={<Coins size={18} />}
                        {...badgeProps("economy", modifiedCounts["economy"])}
                      >
                        <WarningBanners sectionId="economy" />
                        <SettingRow
                          label={tr("ServerSettings.startingCoins")}
                          description={tr("ServerSettings.coinsGivenToNewMembers")}
                          tooltip={tr("ServerSettings.everyNewMemberStartsWith")}
                          defaultBadge={String(DEFAULTS.starting_funds)}
                          isModified={isModified("starting_funds")}
                          onReset={() => resetField("starting_funds")}
                          impactText={combineImpact(ctx.totalCoins ? tr("ServerSettings.impactTotalCoins", { coins: ctx.totalCoins.toLocaleString() }) : undefined, "starting_funds")}
                        >
                          <NumberInput value={config.starting_funds} onChange={(v) => set("starting_funds", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.starting_funds} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.starting_funds })} />
                        </SettingRow>
                        <SettingRow
                          label={tr("ServerSettings.allowTransfers")}
                          description={tr("ServerSettings.letMembersSendCoinsTo")}
                          tooltip={tr("ServerSettings.whenEnabledMembersCanUse")}
                          isModified={isModified("allow_transfers")}
                          onReset={() => resetField("allow_transfers")}
                          impactText={ctx.transfersThisWeek ? tr("ServerSettings.impactTransfersThisWeek", { transfers: ctx.transfersThisWeek }) : undefined}
                        >
                          <Toggle checked={config.allow_transfers ?? true} onChange={(v) => set("allow_transfers", v)} />
                        </SettingRow>
                        <SettingRow
                          label={tr("ServerSettings.coinsPer100Xp")}
                          description={tr("ServerSettings.howManyCoins100Xp")}
                          tooltip={tr("ServerSettings.thisSetsTheConversionRate")}
                          defaultBadge={String(DEFAULTS.coins_per_centixp)}
                          isModified={isModified("coins_per_centixp")}
                          onReset={() => resetField("coins_per_centixp")}
                        >
                          <NumberInput value={config.coins_per_centixp} onChange={(v) => set("coins_per_centixp", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.coins_per_centixp} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.coins_per_centixp })} />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Tasks */}
                  {filteredSections.includes("tasks") && (
                    <div id="tasks">
                      <SectionCard
                        title={tr("ServerSettings.tasks")}
                        description={tr("ServerSettings.taskCompletionRewardsAndLimits")}
                        icon={<CheckSquare size={18} />}
                        {...badgeProps("tasks", modifiedCounts["tasks"])}
                      >
                        <WarningBanners sectionId="tasks" />
                        <SettingRow label={tr("ServerSettings.maxTasks")} description={tr("ServerSettings.maximumNumberOfTasksA")} tooltip={tr("ServerSettings.limitsHowManyToDo")} defaultBadge={String(DEFAULTS.max_tasks)} isModified={isModified("max_tasks")} onReset={() => resetField("max_tasks")}>
                          <NumberInput value={config.max_tasks} onChange={(v) => set("max_tasks", v)} min={1} max={100} defaultValue={DEFAULTS.max_tasks} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.max_tasks })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.taskReward")} description={tr("ServerSettings.coinsEarnedWhenAMember")} defaultBadge={String(DEFAULTS.task_reward)} isModified={isModified("task_reward")} onReset={() => resetField("task_reward")} impactText={combineImpact(ctx.taskRewardsToday ? tr("ServerSettings.impactTaskRewardsToday", { rewards: ctx.taskRewardsToday }) : undefined, "task_reward")}>
                          <NumberInput value={config.task_reward} onChange={(v) => set("task_reward", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.task_reward} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.task_reward })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.dailyRewardLimit")} description={tr("ServerSettings.maxTaskRewardsAMember")} tooltip={tr("ServerSettings.preventsMembersFromFarmingCoins")} defaultBadge={String(DEFAULTS.task_reward_limit)} isModified={isModified("task_reward_limit")} onReset={() => resetField("task_reward_limit")}>
                          <NumberInput value={config.task_reward_limit} onChange={(v) => set("task_reward_limit", v)} min={0} defaultValue={DEFAULTS.task_reward_limit} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.task_reward_limit })} />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Private Rooms */}
                  {filteredSections.includes("rooms") && (
                    <div id="rooms">
                      <SectionCard
                        title={tr("ServerSettings.privateRooms")}
                        description={tr("ServerSettings.settingsForRentablePrivateStudy")}
                        icon={<Lock size={18} />}
                        {...badgeProps("rooms", modifiedCounts["rooms"])}
                      >
                        <WarningBanners sectionId="rooms" />
                        <SettingRow label={tr("ServerSettings.dailyRent")} description={tr("ServerSettings.coinsItCostsToRent")} tooltip={tr("ServerSettings.membersPayThisAmountDaily")} defaultBadge={String(DEFAULTS.renting_price)} isModified={isModified("renting_price")} onReset={() => resetField("renting_price")} impactText={combineImpact(ctx.activeRooms ? tr("ServerSettings.impactActiveRooms", { rooms: ctx.activeRooms }) : undefined, "renting_price")}>
                          <NumberInput value={config.renting_price} onChange={(v) => set("renting_price", v)} unit={tr("ServerSettings.units.coinsPerDay")} min={0} defaultValue={DEFAULTS.renting_price} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.renting_price })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.maxMembers")} description={tr("ServerSettings.maximumPeopleAllowedInA")} defaultBadge={String(DEFAULTS.renting_cap)} isModified={isModified("renting_cap")} onReset={() => resetField("renting_cap")}>
                          <NumberInput value={config.renting_cap} onChange={(v) => set("renting_cap", v)} min={1} defaultValue={DEFAULTS.renting_cap} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.renting_cap })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.visibleToOthers")} description={tr("ServerSettings.nonMembersCanSeePrivate")} isModified={isModified("renting_visible")} onReset={() => resetField("renting_visible")}>
                          {/* --- AI-MODIFIED (2026-05-19) ---
                              Purpose: Align fallback with bot default. Bot's Visible._default = False
                              (StudyLion/src/modules/rooms/settings.py:162). Previously `?? true` made
                              the toggle claim rooms were visible for NULL guilds while the bot was
                              actually creating them invisible. Same desync class as persist_roles.
                              --- Original code (commented out for rollback) ---
                              <Toggle checked={config.renting_visible ?? true} onChange={(v) => set("renting_visible", v)} />
                              --- End original code --- */}
                          <Toggle checked={config.renting_visible ?? false} onChange={(v) => set("renting_visible", v)} />
                          {/* --- END AI-MODIFIED --- */}
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.roomCategory")} description={tr("ServerSettings.discordCategoryWherePrivateRooms")} tooltip={tr("ServerSettings.newPrivateStudyRoomsWill")}>
                          <ChannelSelect guildId={guildId} value={config.renting_category ?? null} onChange={(v) => set("renting_category", (v as string) || null)} channelTypes={[4]} placeholder={tr("ServerSettings.selectRoomCategory")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.syncPermissions")} description={tr("ServerSettings.syncRoomPermissionsWithThe")} isModified={isModified("renting_sync_perms")} onReset={() => resetField("renting_sync_perms")}>
                          <Toggle checked={config.renting_sync_perms ?? false} onChange={(v) => set("renting_sync_perms", v)} />
                        </SettingRow>
                        {/* --- AI-MODIFIED (2026-04-01) --- */}
                        {/* Purpose: Room moderator role selector for auto-permissions on private rooms */}
                        <SettingRow label={tr("ServerSettings.roomModeratorRole")} description={tr("ServerSettings.thisRoleAutomaticallyGetsPermissions")} tooltip={tr("ServerSettings.usefulForModerationLetsStaff")} isModified={isModified("renting_role")} onReset={() => resetField("renting_role")}>
                          <RoleSelect guildId={guildId} value={config.renting_role ?? null} onChange={(v) => set("renting_role", (v as string) || null)} placeholder={tr("ServerSettings.selectModeratorRoleForRooms")} excludeManaged excludeEveryone />
                        </SettingRow>
                        {/* --- END AI-MODIFIED --- */}
                        {/* --- AI-MODIFIED (2026-04-04) --- */}
                        {/* Purpose: Toggle for join/leave notification embeds in private rooms */}
                        <SettingRow label={tr("ServerSettings.roomNotifications")} description={tr("ServerSettings.postJoinLeaveNotificationEmbeds")} tooltip={tr("ServerSettings.whenEnabledTheBotSends")} isModified={isModified("renting_notifications")} onReset={() => resetField("renting_notifications")}>
                          <Toggle checked={config.renting_notifications ?? true} onChange={(v) => set("renting_notifications", v)} />
                        </SettingRow>
                        {/* --- END AI-MODIFIED --- */}
                        {/* --- AI-MODIFIED (2026-03-22) --- */}
                        {/* Purpose: New advanced room settings + link to admin rooms panel */}
                        <SettingRow label={tr("ServerSettings.maxRoomsPerUser")} description={tr("ServerSettings.limitHowManyRoomsOne")} isModified={isModified("renting_max_per_user")} onReset={() => resetField("renting_max_per_user")}>
                          <NumberInput value={config.renting_max_per_user} onChange={(v) => set("renting_max_per_user", v)} min={1} allowNull placeholder={tr("ServerSettings.noLimit")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.nameCharacterLimit")} description={tr("ServerSettings.maxCharactersForRoomNames")} isModified={isModified("renting_name_limit")} onReset={() => resetField("renting_name_limit")}>
                          <NumberInput value={config.renting_name_limit} onChange={(v) => set("renting_name_limit", v)} min={1} allowNull placeholder={tr("ServerSettings.noLimit")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.minimumInitialDeposit")} description={tr("ServerSettings.coinsRequiredUpfrontWhenRenting")} isModified={isModified("renting_min_deposit")} onReset={() => resetField("renting_min_deposit")}>
                          <NumberInput value={config.renting_min_deposit} onChange={(v) => set("renting_min_deposit", v)} min={0} allowNull placeholder="0" />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.autoExtend")} description={tr("ServerSettings.automaticallyDeductFromOwnerBalance")} isModified={isModified("renting_auto_extend")} onReset={() => resetField("renting_auto_extend")}>
                          <Toggle checked={config.renting_auto_extend ?? false} onChange={(v) => set("renting_auto_extend", v)} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.creationCooldown")} description={tr("ServerSettings.minutesBetweenRoomCreationsPer")} isModified={isModified("renting_cooldown")} onReset={() => resetField("renting_cooldown")}>
                          <NumberInput value={config.renting_cooldown} onChange={(v) => set("renting_cooldown", v)} min={0} allowNull placeholder={tr("ServerSettings.noCooldown")} unit={tr("ServerSettings.units.minutes")} />
                        </SettingRow>
                        {/* --- AI-MODIFIED (2026-04-06) --- */}
                        {/* Purpose: Inactivity auto-delete toggle and configurable period */}
                        <SettingRow label={tr("ServerSettings.autoDeleteInactiveRooms")} description={tr("ServerSettings.automaticallyDeleteRoomsAfterA")} tooltip={tr("ServerSettings.whenEnabledRoomsWithNo")} isModified={isModified("renting_inactivity_enabled")} onReset={() => resetField("renting_inactivity_enabled")}>
                          <Toggle checked={config.renting_inactivity_enabled ?? false} onChange={(v) => set("renting_inactivity_enabled", v)} />
                        </SettingRow>
                        {(config.renting_inactivity_enabled ?? false) && (
                          <SettingRow label={tr("ServerSettings.inactivityPeriod")} description={tr("ServerSettings.daysOfInactivityBeforeA")} isModified={isModified("renting_inactivity_days")} onReset={() => resetField("renting_inactivity_days")}>
                            <NumberInput value={config.renting_inactivity_days} onChange={(v) => set("renting_inactivity_days", v)} min={1} allowNull placeholder={tr("ServerSettings.eG14")} unit={tr("ServerSettings.units.days")} />
                          </SettingRow>
                        )}
                        {/* --- END AI-MODIFIED --- */}
                        <div className="flex items-center justify-center gap-2 py-3 border-t border-border">
                          <Link href={`/dashboard/servers/${guildId}/rooms`}>
                            <Trans t={tr} i18nKey="ServerSettings.manageRoomsAndViewAnalytics" components={{ c0: <a className="text-xs text-primary hover:text-primary/80 flex items-center gap-1.5" /> }} />
                          </Link>
                        </div>
                        {/* --- END AI-MODIFIED --- */}
                      </SectionCard>
                    </div>
                  )}

                  {/* Accountability Sessions */}
                  {filteredSections.includes("schedule") && (
                    <div id="schedule">
                      <SectionCard title={tr("ServerSettings.accountabilitySessions")} description={tr("ServerSettings.settingsForScheduledGroupStudy")} icon={<Users size={18} />} {...badgeProps("schedule", modifiedCounts["schedule"])}>
                        <WarningBanners sectionId="schedule" />
                        <SettingRow label={tr("ServerSettings.bookingCost")} description={tr("ServerSettings.coinsToBookAStudy")} tooltip={tr("ServerSettings.membersPayThisToSchedule")} defaultBadge={String(DEFAULTS.accountability_price)} isModified={isModified("accountability_price")} onReset={() => resetField("accountability_price")} impactText={calcPreviews.accountability_price}>
                          <NumberInput value={config.accountability_price} onChange={(v) => set("accountability_price", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.accountability_price} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.accountability_price })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.attendanceReward")} description={tr("ServerSettings.coinsEarnedForAttendingA")} defaultBadge={String(DEFAULTS.accountability_reward)} isModified={isModified("accountability_reward")} onReset={() => resetField("accountability_reward")}>
                          <NumberInput value={config.accountability_reward} onChange={(v) => set("accountability_reward", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.accountability_reward} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.accountability_reward })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.fullGroupBonus")} description={tr("ServerSettings.extraCoinsWhenEveryBooked")} tooltip={tr("ServerSettings.allMembersInTheSession")} defaultBadge={String(DEFAULTS.accountability_bonus)} isModified={isModified("accountability_bonus")} onReset={() => resetField("accountability_bonus")}>
                          <NumberInput value={config.accountability_bonus} onChange={(v) => set("accountability_bonus", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.accountability_bonus} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.accountability_bonus })} />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Ranks */}
                  {filteredSections.includes("ranks") && (
                    <div id="ranks">
                      <SectionCard title={tr("ServerSettings.ranks")} description={tr("ServerSettings.configureActivityBasedRankProgression")} icon={<Trophy size={18} />} {...badgeProps("ranks", modifiedCounts["ranks"])}>
                        {/* --- AI-MODIFIED (2026-04-19) --- */}
                        {/* Purpose: Ticket #0020 — corrected misleading rank type and XP per Period descriptions. */}
                        {/* XP only counts text activity (no voice XP exists). XP per Period is text-active periods. */}
                        <SettingRow label={tr("ServerSettings.rankType")} description={tr("ServerSettings.whichActivityDrivesRankProgression")} tooltip={tr("ServerSettings.textXpWordWeightedText")} defaultBadge={DEFAULTS.rank_type} isModified={isModified("rank_type")} onReset={() => resetField("rank_type")} impactText={ctx.rankUpsThisWeek ? tr("ServerSettings.impactMembersRanked", { members: ctx.rankUpsThisWeek }) : undefined}>
                          <SearchSelect options={RANK_TYPE_OPTIONS.map((o) => ({ ...o, label: tr(o.label) }))} value={config.rank_type || null} onChange={(v) => set("rank_type", v)} placeholder={tr("ServerSettings.selectRankType")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.dmRankUpNotifications")} description={tr("ServerSettings.sendMembersADmWhen")} isModified={isModified("dm_ranks")} onReset={() => resetField("dm_ranks")}>
                          <Toggle checked={config.dm_ranks ?? true} onChange={(v) => set("dm_ranks", v)} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.xpPerPeriod")} description={tr("ServerSettings.textXpPer5Minute")} tooltip={tr("ServerSettings.every5MinutesAMember")} defaultBadge={String(DEFAULTS.xp_per_period)} isModified={isModified("xp_per_period")} onReset={() => resetField("xp_per_period")}>
                          <NumberInput value={config.xp_per_period} onChange={(v) => set("xp_per_period", v)} unit="XP" min={0} defaultValue={DEFAULTS.xp_per_period} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.xp_per_period })} />
                        </SettingRow>
                        {/* --- END AI-MODIFIED --- */}
                        <SettingRow label={tr("ServerSettings.rankUpChannel")} description={tr("ServerSettings.fallbackChannelForRankUp")} tooltip={tr("ServerSettings.whenDmNotificationsFailRank")}>
                          <ChannelSelect guildId={guildId} value={config.rank_channel ?? null} onChange={(v) => set("rank_channel", (v as string) || null)} channelTypes={[0, 5]} placeholder={tr("ServerSettings.selectRankUpChannel")} />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Moderation */}
                  {filteredSections.includes("moderation") && (
                    <div id="moderation">
                      <SectionCard title={tr("ServerSettings.moderation")} description={tr("ServerSettings.moderationAndEnforcementSettings")} icon={<Shield size={18} />} {...badgeProps("moderation", modifiedCounts["moderation"])}>
                        <WarningBanners sectionId="moderation" />
                        <SettingRow label={tr("ServerSettings.videoStudyBan")} description={tr("ServerSettings.banMembersFromStudyChannels")} tooltip={tr("ServerSettings.whenEnabledMembersWhoRepeatedly")} isModified={isModified("video_studyban")} onReset={() => resetField("video_studyban")} impactText={ctx.videoChannelCount ? tr("ServerSettings.impactVideoChannels", { channels: ctx.videoChannelCount }) : undefined}>
                          <Toggle checked={config.video_studyban ?? true} onChange={(v) => set("video_studyban", v)} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.cameraGracePeriod")} description={tr("ServerSettings.secondsBeforeAMemberIs")} tooltip={tr("ServerSettings.whenAMemberJoinsA")} defaultBadge={tr("ServerSettings.defaultSeconds", { value: DEFAULTS.video_grace_period })} isModified={isModified("video_grace_period")} onReset={() => resetField("video_grace_period")}>
                          <NumberInput value={config.video_grace_period} onChange={(v) => set("video_grace_period", v)} unit={tr("ServerSettings.units.seconds")} min={10} defaultValue={DEFAULTS.video_grace_period} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.video_grace_period })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.persistRoles")} description={tr("ServerSettings.restoreMemberRolesWhenThey")} tooltip={tr("ServerSettings.whenAMemberLeavesAnd")} isModified={isModified("persist_roles")} onReset={() => resetField("persist_roles")}>
                          {/* --- AI-MODIFIED (2026-05-19) ---
                              Purpose: Align fallback with bot default. Bot's RolePersistence._default = True
                              (StudyLion/src/modules/member_admin/settings.py:405). DB column has no default
                              so 77,679 of 78,023 guilds (99.5%) have NULL persist_roles. The old `?? false`
                              displayed OFF for those guilds while the bot was actively persisting roles —
                              the core misrepresentation behind support ticket #0092 (1201-1600 Blockmates).
                              --- Original code (commented out for rollback) ---
                              <Toggle checked={config.persist_roles ?? false} onChange={(v) => set("persist_roles", v)} />
                              --- End original code --- */}
                          <Toggle checked={config.persist_roles ?? true} onChange={(v) => set("persist_roles", v)} />
                          {/* --- END AI-MODIFIED --- */}
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* General */}
                  {filteredSections.includes("general") && (
                    <div id="general">
                      <SectionCard title={tr("ServerSettings.general")} description={tr("ServerSettings.languageTimezoneAndRegionalSettings")} icon={<Globe size={18} />} {...badgeProps("general", modifiedCounts["general"])}>
                        <SettingRow label={tr("ServerSettings.timezone")} description={tr("ServerSettings.serverTimezoneForSchedulesAnd")} defaultBadge="UTC" isModified={isModified("timezone")} onReset={() => resetField("timezone")}>
                          <div className="space-y-2">
                            <SearchSelect
                              options={
                                detectedTimezone && !TIMEZONE_OPTIONS.some((o) => o.value === detectedTimezone)
                                  ? [{ value: detectedTimezone, label: detectedTimezone.replace(/_/g, " ") }, ...TIMEZONE_OPTIONS]
                                  : TIMEZONE_OPTIONS
                              }
                              value={config.timezone || null}
                              onChange={(v) => set("timezone", v)}
                              placeholder={tr("ServerSettings.selectTimezone")}
                            />
                            {(!config.timezone || config.timezone === "") && detectedTimezone && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Trans t={tr} i18nKey="ServerSettings.detected" components={{ c0: <span /> }} values={{ detectedTimezone: detectedTimezone.replace(/_/g, " ") }} />
                                <button type="button" onClick={() => set("timezone", detectedTimezone)} className="text-primary hover:text-primary/90 font-medium">{tr("ServerSettings.useThis")}</button>
                              </div>
                            )}
                          </div>
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.language")} description={tr("ServerSettings.botLanguageForThisServer")} defaultBadge={getLocaleInfo(DEFAULT_LOCALE).name} isModified={isModified("locale")} onReset={() => resetField("locale")}>
                          <SearchSelect options={LOCALE_OPTIONS} value={config.locale || null} onChange={(v) => set("locale", v)} placeholder={tr("ServerSettings.selectLanguage")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.forceLanguage")} description={tr("ServerSettings.overrideIndividualMemberLanguagePreferen")} tooltip={tr("ServerSettings.whenEnabledAllMembersSee")} isModified={isModified("force_locale")} onReset={() => resetField("force_locale")}>
                          <Toggle checked={config.force_locale ?? false} onChange={(v) => set("force_locale", v)} />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Welcome Messages */}
                  {filteredSections.includes("welcome") && (
                    <div id="welcome">
                      <SectionCard title={tr("ServerSettings.welcomeMessages")} description={tr("ServerSettings.greetNewAndReturningMembers")} icon={<MessageSquare size={18} />} {...badgeProps("welcome", modifiedCounts["welcome"])}>
                        <SettingRow label={tr("ServerSettings.greetingChannel")} description={tr("ServerSettings.channelWhereWelcomeMessagesAre")} tooltip={tr("ServerSettings.whenANewMemberJoins")}>
                          <ChannelSelect guildId={guildId} value={config.greeting_channel ?? null} onChange={(v) => set("greeting_channel", (v as string) || null)} channelTypes={[0, 5]} placeholder={tr("ServerSettings.selectGreetingChannel")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.welcomeMessage")} description={tr("ServerSettings.sentWhenANewMember")} isModified={isModified("greeting_message")} onReset={() => resetField("greeting_message")}>
                          <div className="space-y-2">
                            <TextInput value={config.greeting_message || ""} onChange={(v) => set("greeting_message", v || null)} multiline rows={3} placeholder={tr("ServerSettings.welcomeToServerNameMention")} maxLength={2000} />
                            <div className="flex flex-wrap gap-2">
                              <button type="button" onClick={() => set("greeting_message", `Welcome to {server_name}, {mention}! We're glad you're here. Start studying to earn coins and climb the leaderboard!`)} className="text-xs px-2.5 py-1.5 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors">{tr("ServerSettings.friendly")}</button>
                              <button type="button" onClick={() => set("greeting_message", "Hey {mention}, welcome! Use /profile to see your stats.")} className="text-xs px-2.5 py-1.5 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors">{tr("ServerSettings.simple")}</button>
                              <button type="button" onClick={() => set("greeting_message", "{mention} just joined {server_name}! Ready to level up your study game? Join a voice channel to start tracking your progress.")} className="text-xs px-2.5 py-1.5 rounded-md bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors">{tr("ServerSettings.motivational")}</button>
                            </div>
                            <DiscordEmbedPreview message={config.greeting_message || ""} serverName={config.name || tr("ServerSettings.yourServer")} />
                          </div>
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.returningMemberMessage")} description={tr("ServerSettings.sentWhenAMemberWho")} isModified={isModified("returning_message")} onReset={() => resetField("returning_message")}>
                          <div className="space-y-2">
                            <TextInput value={config.returning_message || ""} onChange={(v) => set("returning_message", v || null)} multiline rows={3} placeholder={tr("ServerSettings.welcomeBackMentionGoodTo")} maxLength={2000} />
                            {config.returning_message && (
                              <DiscordEmbedPreview message={config.returning_message} serverName={config.name || tr("ServerSettings.yourServer")} userName="ReturningMember" />
                            )}
                          </div>
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Workouts */}
                  {filteredSections.includes("workouts") && (
                    <div id="workouts">
                      <SectionCard title={tr("ServerSettings.workouts")} description={tr("ServerSettings.workoutTrackingAndRewards")} icon={<Dumbbell size={18} />} {...badgeProps("workouts", modifiedCounts["workouts"])}>
                        <SettingRow label={tr("ServerSettings.minimumLength")} description={tr("ServerSettings.shortestWorkoutThatCountsFor")} defaultBadge={tr("ServerSettings.defaultMinutes", { value: DEFAULTS.min_workout_length })} isModified={isModified("min_workout_length")} onReset={() => resetField("min_workout_length")}>
                          <NumberInput value={config.min_workout_length} onChange={(v) => set("min_workout_length", v)} unit={tr("ServerSettings.units.minutes")} min={1} defaultValue={DEFAULTS.min_workout_length} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.min_workout_length })} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.workoutReward")} description={tr("ServerSettings.coinsEarnedPerWorkoutSession")} defaultBadge={String(DEFAULTS.workout_reward)} isModified={isModified("workout_reward")} onReset={() => resetField("workout_reward")} impactText={calcPreviews.workout_reward}>
                          <NumberInput value={config.workout_reward} onChange={(v) => set("workout_reward", v)} unit={tr("ServerSettings.units.coins")} min={0} defaultValue={DEFAULTS.workout_reward} allowNull placeholder={tr("ServerSettings.defaultValue", { value: DEFAULTS.workout_reward })} />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Channels */}
                  {filteredSections.includes("channels") && (
                    <div id="channels">
                      <SectionCard title={tr("ServerSettings.channels")} description={tr("ServerSettings.logAndNotificationChannels")} icon={<Hash size={18} />} {...badgeProps("channels", modifiedCounts["channels"])}>
                        <SettingRow label={tr("ServerSettings.eventLogChannel")} description={tr("ServerSettings.channelForAuditStyleEvent")} tooltip={tr("ServerSettings.lionbotLogsServerEventsJoins")}>
                          <ChannelSelect guildId={guildId} value={config.event_log_channel ?? null} onChange={(v) => set("event_log_channel", (v as string) || null)} channelTypes={[0, 5]} placeholder={tr("ServerSettings.selectEventLogChannel")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.moderationLogChannel")} description={tr("ServerSettings.channelForModerationRecordLogs")}>
                          <ChannelSelect guildId={guildId} value={config.mod_log_channel ?? null} onChange={(v) => set("mod_log_channel", (v as string) || null)} channelTypes={[0, 5]} placeholder={tr("ServerSettings.selectModLogChannel")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.alertChannel")} description={tr("ServerSettings.channelForBotAlertsAnd")}>
                          <ChannelSelect guildId={guildId} value={config.alert_channel ?? null} onChange={(v) => set("alert_channel", (v as string) || null)} channelTypes={[0, 5]} placeholder={tr("ServerSettings.selectAlertChannel")} />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.pomodoroChannel")} description={tr("ServerSettings.defaultChannelForPomodoroTimer")}>
                          {/* --- AI-MODIFIED (2026-06-10) --- Ticket #0111: allow voice channels (type 2) --- */}
                          <ChannelSelect guildId={guildId} value={config.pomodoro_channel ?? null} onChange={(v) => set("pomodoro_channel", (v as string) || null)} channelTypes={[0, 5, 2]} placeholder={tr("ServerSettings.selectPomodoroChannel")} />
                          {/* --- END AI-MODIFIED --- */}
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Roles */}
                  {filteredSections.includes("roles") && (
                    <div id="roles">
                      <SectionCard title={tr("ServerSettings.roles")} description={tr("ServerSettings.adminAndModeratorRoleAssignments")} icon={<UserCog size={18} />} {...badgeProps("roles", modifiedCounts["roles"])}>
                        <SettingRow label={tr("ServerSettings.adminRole")} description={tr("ServerSettings.roleThatGrantsAdminAccess")} tooltip={tr("ServerSettings.membersWithThisRoleCan")}>
                          <RoleSelect guildId={guildId} value={config.admin_role ?? null} onChange={(v) => set("admin_role", (v as string) || null)} placeholder={tr("ServerSettings.selectAdminRole")} excludeManaged excludeEveryone />
                        </SettingRow>
                        <SettingRow label={tr("ServerSettings.moderatorRole")} description={tr("ServerSettings.roleThatGrantsModeratorAccess")} tooltip={tr("ServerSettings.membersWithThisRoleCan2")}>
                          <RoleSelect guildId={guildId} value={config.mod_role ?? null} onChange={(v) => set("mod_role", (v as string) || null)} placeholder={tr("ServerSettings.selectModeratorRole")} excludeManaged excludeEveryone />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* Tracking (new) */}
                  {filteredSections.includes("tracking") && (
                    <div id="tracking">
                      <SectionCard title={tr("ServerSettings.trackingExclusions")} description={tr("ServerSettings.channelsOrWholeCategoriesExcluded")} icon={<EyeOff size={18} />} {...badgeProps("tracking", modifiedCounts["tracking"])}>
                        {/* --- AI-MODIFIED (2026-04-19) --- */}
                        {/* Purpose: Add category (type 4) support to both selectors so admins
                            can untrack a whole category in one click instead of every child
                            channel. The bot already supports this -- the dashboard was the
                            limiting factor. Same change motivated the Anti-AFK bug fix shipped
                            today: untracked categories now also auto-skip AFK checks. */}
                        <SettingRow
                          label={tr("ServerSettings.untrackedVoiceChannels")}
                          description={tr("ServerSettings.voiceChannelsOrWholeCategories")}
                          tooltip={tr("ServerSettings.membersInTheseChannelsWon")}
                          impactText={ctx.untrackedVoiceCount !== undefined ? tr("ServerSettings.impactChannelsExcluded", { count: ctx.untrackedVoiceCount }) : undefined}
                        >
                          <ChannelSelect guildId={guildId} value={lists.untrackedVoiceChannels || []} onChange={(v) => setList("untrackedVoiceChannels", (v as string[]) || [])} channelTypes={[2, 13, 4]} placeholder={tr("ServerSettings.selectChannelsOrCategoriesTo")} multiple />
                        </SettingRow>
                        <SettingRow
                          label={tr("ServerSettings.untrackedTextChannels")}
                          description={tr("ServerSettings.textChannelsOrWholeCategories")}
                          tooltip={tr("ServerSettings.messagesInTheseChannelsWon")}
                          impactText={ctx.untrackedTextCount !== undefined ? tr("ServerSettings.impactChannelsExcluded", { count: ctx.untrackedTextCount }) : undefined}
                        >
                          <ChannelSelect guildId={guildId} value={lists.untrackedTextChannels || []} onChange={(v) => setList("untrackedTextChannels", (v as string[]) || [])} channelTypes={[0, 5, 15, 4]} placeholder={tr("ServerSettings.selectChannelsOrCategoriesTo")} multiple />
                        </SettingRow>
                        {/* --- END AI-MODIFIED --- */}
                      </SectionCard>
                    </div>
                  )}

                  {/* Auto-Roles (new) */}
                  {filteredSections.includes("autoroles") && (
                    <div id="autoroles">
                      <SectionCard title={tr("ServerSettings.autoRoles")} description={tr("ServerSettings.rolesAutomaticallyAssignedToNew")} icon={<Bot size={18} />} {...badgeProps("autoroles", modifiedCounts["autoroles"])}>
                        <SettingRow
                          label={tr("ServerSettings.memberAutoRoles")}
                          description={tr("ServerSettings.rolesAutomaticallyGivenToNew")}
                          tooltip={tr("ServerSettings.theseRolesAreAssignedImmediately")}
                          impactText={ctx.autoroleCount !== undefined ? `${ctx.autoroleCount} autorole${ctx.autoroleCount !== 1 ? "s" : ""} configured` : undefined}
                        >
                          <RoleSelect guildId={guildId} value={lists.autoroles || []} onChange={(v) => setList("autoroles", (v as string[]) || [])} placeholder={tr("ServerSettings.selectRolesForNewMembers")} multiple excludeManaged excludeEveryone />
                        </SettingRow>
                        <SettingRow
                          label={tr("ServerSettings.botAutoRoles")}
                          description={tr("ServerSettings.rolesAutomaticallyGivenToNew2")}
                          tooltip={tr("ServerSettings.usefulForRestrictingOrIdentifying")}
                        >
                          <RoleSelect guildId={guildId} value={lists.botAutoroles || []} onChange={(v) => setList("botAutoroles", (v as string[]) || [])} placeholder={tr("ServerSettings.selectRolesForNewBots")} multiple excludeEveryone />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )}

                  {/* --- AI-MODIFIED (2026-03-23) --- */}
                  {/* Purpose: Season & Stats section removed -- moved to dedicated /leaderboard config page */}
                  {/* --- Original code (commented out for rollback) --- */}
                  {/* {filteredSections.includes("statistics") && (
                    <div id="statistics">
                      <SectionCard title="Season & Statistics" description="Season tracking, text XP, and leaderboard settings" icon={<BarChart3 size={18} />} {...badgeProps("statistics", modifiedCounts["statistics"])}>
                        <SettingRow label="Season Start Date" description="When the current ranking season started" tooltip="Leaderboards and rank progress are reset at the start of each season. Set a date to begin a new season, or leave empty for all-time tracking." isModified={isModified("season_start")} onReset={() => resetField("season_start")}>
                          <input
                            type="date"
                            value={config.season_start ? new Date(config.season_start).toISOString().split("T")[0] : ""}
                            onChange={(e) => set("season_start", e.target.value ? new Date(e.target.value).toISOString() : null)}
                            className="bg-background border border-input text-foreground rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          />
                        </SettingRow>
                        <SettingRow label="XP per Word" description="Text XP earned per word in messages" tooltip="Members earn this much XP for every word in their messages. Higher values make text activity more rewarding." isModified={isModified("xp_per_centiword")} onReset={() => resetField("xp_per_centiword")}>
                          <NumberInput value={config.xp_per_centiword} onChange={(v) => set("xp_per_centiword", v)} unit="XP/word" min={0} allowNull />
                        </SettingRow>
                        <SettingRow
                          label="Unranked Roles"
                          description="Roles hidden from the leaderboard"
                          tooltip="Members with any of these roles won't appear on the server leaderboard. Useful for moderators or bots."
                          impactText={ctx.unrankedRoleCount !== undefined ? `${ctx.unrankedRoleCount} role${ctx.unrankedRoleCount !== 1 ? "s" : ""} currently hidden` : undefined}
                        >
                          <RoleSelect guildId={guildId} value={lists.unrankedRoles || []} onChange={(v) => setList("unrankedRoles", (v as string[]) || [])} placeholder="Select roles to hide from leaderboard" multiple excludeEveryone />
                        </SettingRow>
                      </SectionCard>
                    </div>
                  )} */}
                  {/* --- End original code --- */}
                  {/* --- END AI-MODIFIED --- */}

                  {/* Danger Zone */}
                  {filteredSections.includes("danger") && (
                    <div id="danger">
                      <div className="bg-red-500/5 border border-red-500/20 rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-red-500/20">
                          <div className="flex items-center gap-3">
                            <AlertTriangle size={18} className="text-red-400" />
                            <div>
                              <h3 className="text-sm font-semibold text-red-400">{tr("ServerSettings.dangerZone")}</h3>
                              <p className="text-xs text-muted-foreground">{tr("ServerSettings.destructiveActionsThatCannotBe")}</p>
                            </div>
                          </div>
                        </div>
                        <div className="px-5 py-4 space-y-3">
                          <div className="flex items-center justify-between gap-4 py-3 border-b border-border/50">
                            <div>
                              <p className="text-sm font-medium text-foreground/90">{tr("ServerSettings.resetSeason")}</p>
                              <p className="text-xs text-muted-foreground">{tr("ServerSettings.setTheSeasonStartTo")}</p>
                              {ctx.totalMembers && (
                                <p className="text-[11px] text-red-400/60 mt-0.5">{tr("ServerSettings.thisAffectsMembers", { totalMembers: ctx.totalMembers })}</p>
                              )}
                            </div>
                            <button type="button" onClick={() => setShowDangerConfirm("season")} className="flex-shrink-0 px-4 py-2 text-sm font-medium text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/10 transition-colors">
                              {tr("ServerSettings.resetSeason")}
                            </button>
                          </div>
                          <div className="flex items-center justify-between gap-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-foreground/90">{tr("ServerSettings.resetAllSettings")}</p>
                              <p className="text-xs text-muted-foreground">{tr("ServerSettings.revertEverySettingOnThis")}</p>
                            </div>
                            <button type="button" onClick={() => setShowDangerConfirm("reset")} className="flex-shrink-0 px-4 py-2 text-sm font-medium text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/10 transition-colors">
                              {tr("ServerSettings.resetAll")}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Save bar with diff summary */}
              <SaveBar
                show={!!hasChanges}
                onSave={handleSave}
                onReset={handleReset}
                saving={saving}
                // --- AI-MODIFIED (2026-11-03) --- summary built from a whole-sentence key (saveBarSummary) with translated setting labels
                // --- Original code (commented out for rollback) ---
                // label={changeDiff.length > 0
                //   ? `${changeDiff.length} change${changeDiff.length !== 1 ? "s" : ""}: ${changeDiff.slice(0, 3).map((d) => `${SETTING_LABELS[d.key] || d.key} ${formatValue(d.from)} → ${formatValue(d.to)}`).join(", ")}${changeDiff.length > 3 ? ` +${changeDiff.length - 3} more` : ""}`
                // --- End original code ---
                label={changeDiff.length > 0
                  ? tr("ServerSettings.saveBarSummary", { count: changeDiff.length, details: changeDiff.slice(0, 3).map((d) => `${settingLabel(d.key)} ${formatValue(d.from)} → ${formatValue(d.to)}`).join(", "), more: changeDiff.length > 3 ? ` ${tr("ServerSettings.plusMore", { count: changeDiff.length - 3 })}` : "" })
                  : listsHaveChanges ? tr("ServerSettings.listSettingsChanged") : undefined}
                // --- END AI-MODIFIED ---
              />
        {/* --- AI-REPLACED (2026-03-24) --- Original: </div></div></div> --- */}
            </div>{/* end content column */}
            </div>{/* end flex wrapper for SettingsNav + content */}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}

        {/* Preset preview modal */}
        <ConfirmModal
          open={!!presetPreview}
          onConfirm={() => presetPreview && applyPreset(presetPreview)}
          onCancel={() => setPresetPreview(null)}
          title={tr("ServerSettings.applyPreset", { name: presetPreview ? tr(presetPreview.name) : undefined })}
          // --- AI-MODIFIED (2026-11-03) --- message built from a whole-sentence key with translated setting labels
          // --- Original code (commented out for rollback) ---
          // message={presetPreview ? `This will change ${Object.keys(presetPreview.values).length} settings:\n\n${Object.entries(presetPreview.values).map(([k, v]) => `• ${SETTING_LABELS[k] || k}: ${formatValue(v)}`).join("\n")}\n\nYou can still review and modify before saving.` : ""}
          // --- End original code ---
          message={presetPreview ? tr("ServerSettings.presetChangeMessage", { settings: Object.keys(presetPreview.values).length, changes: Object.entries(presetPreview.values).map(([k, v]) => `• ${settingLabel(k)}: ${formatValue(v)}`).join("\n") }) : ""}
          // --- END AI-MODIFIED ---
          confirmLabel={tr("ServerSettings.applyPreset2")}
          variant="info"
        />

        {/* Import diff modal */}
        <ConfirmModal
          open={showImportModal}
          onConfirm={applyImport}
          onCancel={() => { setShowImportModal(false); setImportData(null) }}
          title={tr("ServerSettings.importSettings")}
          message={importDiff.length > 0
            // --- AI-MODIFIED (2026-11-03) --- message built from a whole-sentence key (importChangeMessage) with translated setting labels
            // --- Original code (commented out for rollback) ---
            // ? `This import will change ${importDiff.length} setting${importDiff.length !== 1 ? "s" : ""}:\n\n${importDiff.slice(0, 10).map((d) => `• ${SETTING_LABELS[d.key] || d.key}: ${formatValue(d.from)} → ${formatValue(d.to)}`).join("\n")}${importDiff.length > 10 ? `\n\n...and ${importDiff.length - 10} more` : ""}\n\nYou can still review and modify before saving.`
            // --- End original code ---
            ? tr("ServerSettings.importChangeMessage", { count: importDiff.length, changes: importDiff.slice(0, 10).map((d) => `• ${settingLabel(d.key)}: ${formatValue(d.from)} → ${formatValue(d.to)}`).join("\n"), more: importDiff.length > 10 ? `\n\n${tr("ServerSettings.andMore", { count: importDiff.length - 10 })}` : "" })
            // --- END AI-MODIFIED ---
            : tr("ServerSettings.noDifferencesFoundBetweenThe")}
          confirmLabel={tr("ServerSettings.applyImport")}
          variant="info"
        />

        {/* Danger zone confirmation */}
        <ConfirmModal
          open={!!showDangerConfirm}
          onConfirm={handleDangerAction}
          onCancel={() => setShowDangerConfirm(null)}
          title={showDangerConfirm === "season" ? tr("ServerSettings.resetSeason2") : tr("ServerSettings.resetAllSettings2")}
          message={showDangerConfirm === "season"
            // --- AI-MODIFIED (2026-11-03) --- two whole-sentence keys instead of gluing an optional sentence into the middle
            // --- Original code (commented out for rollback) ---
            // ? `This will set the season start to right now. Leaderboard rankings will be recalculated from this point forward.${ctx.totalMembers ? ` This affects ${ctx.totalMembers} members.` : ""} The change is not applied until you save.`
            // --- End original code ---
            ? (ctx.totalMembers ? tr("ServerSettings.seasonResetMessageWithMembers", { totalMembers: ctx.totalMembers }) : tr("ServerSettings.seasonResetMessage"))
            // --- END AI-MODIFIED ---
            : tr("ServerSettings.thisWillRevertEverySetting")}
          confirmLabel={showDangerConfirm === "season" ? tr("ServerSettings.resetSeason") : tr("ServerSettings.resetAllSettings")}
          variant="danger"
        />
      </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-settings"])),
  },
})
