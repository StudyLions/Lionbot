// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-21
// Purpose: Leaderboard auto-post config dashboard page
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
import { relativeTime } from "@/utils/relativeTime"
import {
  SectionCard, SettingRow, Toggle, NumberInput, TextInput,
  ChannelSelect, RoleSelect, SaveBar, PageHeader, toast,
  ConfirmModal, EmptyState, Badge,
} from "@/components/dashboard/ui"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { useRouter } from "next/router"
import { useState, useCallback } from "react"
import {
  Trophy, Plus, Trash2, Play, Eye, Zap,
  Clock, Hash, Send, Bell, Shield,
  BarChart3, CheckCircle, XCircle, Loader2,
  Coins, Settings2, Medal,
} from "lucide-react"
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Premium gate component for non-premium servers
import PremiumGate from "@/components/dashboard/PremiumGate"
// --- END AI-MODIFIED ---
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-leaderboard-autopost.json
import { Trans, useTranslation } from "next-i18next"
import type { TFunction } from "i18next"
// --- END AI-MODIFIED ---

// ── Types ──────────────────────────────────────────────────

interface RewardTier {
  from: number
  to: number
  coins: number
}

interface EmbedField {
  name: string
  value: string
  inline: boolean
}

interface AutopostConfig {
  configid: number
  guildid: string
  config_name: string
  enabled: boolean
  lb_type: string
  messages_metric: string
  frequency: string
  seasonal_mode: string | null
  week_starts_on: string
  top_count: number
  post_channel: string | null
  post_day: number | null
  post_hour: number
  post_minute: number
  top1_roles: string[]
  topn_roles: string[]
  auto_remove_roles: boolean
  reward_tiers: RewardTier[]
  announce_content: string | null
  embed_title: string | null
  embed_description: string | null
  embed_footer: string | null
  embed_color: number | null
  embed_url: string | null
  embed_author_name: string | null
  embed_author_url: string | null
  embed_fields: EmbedField[]
  include_image: boolean
  mention_winners: boolean
  pin_post: boolean
  delete_previous: boolean
  min_threshold: number | null
  notify_public_post: boolean
  notify_dm_winners: boolean
  dm_scope: string
  dm_template_title: string | null
  dm_template_body: string | null
  dm_stagger_seconds: number
  top1_dm_enabled: boolean
  top1_dm_template_title: string | null
  top1_dm_template_body: string | null
  notify_mod_log: boolean
  mod_log_channel: string | null
  skip_if_empty: boolean
  skip_if_same_as_last: boolean
  continue_on_partial: boolean
  max_coins_per_user: number | null
  last_posted_at: string | null
  last_message_id: string | null
  last_winner_ids: any
  created_at: string | null
}

interface HistoryEntry {
  historyid: number
  configid: number
  posted_at: string
  top_users: any
  roles_added: number
  roles_removed: number
  coins_awarded: number
  dms_sent: number
  dms_failed: number
  status: string
  error_message: string | null
}

// ── Presets ─────────────────────────────────────────────────

// --- AI-MODIFIED (2026-11-03) --- _label / _desc are translation keys (presets.*), shown through t().
// config_name, embed_* and announce_content stay English on purpose: they are saved to the bot and posted in Discord.
const PRESETS: Record<string, Partial<AutopostConfig> & { _label: string; _desc: string; _color: string }> = {
  weekly_study_buddies: {
    _label: "presets.weeklyStudyBuddies.label",
    _desc: "presets.weeklyStudyBuddies.desc",
    _color: "text-yellow-400",
    config_name: "Weekly Study Buddies",
    lb_type: "study",
    frequency: "weekly",
    top_count: 10,
    post_day: 6,
    post_hour: 20,
    post_minute: 0,
    week_starts_on: "monday",
    embed_color: 16766720,
    include_image: true,
    announce_content: "{topn_role} The following LionCoins are awarded to you!\n{reward_summary}",
    embed_title: "TOP {top_count} WEEKLY STUDY BUDDIES",
    embed_description: "Here are our {topn_role} for the week of **{period}**:",
    embed_footer: "{server_name}",
    embed_fields: [{ name: "Note:", value: "The users below will hold the role for one (1) week. If you wish to have the role removed, please contact a Server Moderator.", inline: false }],
    reward_tiers: [
      { from: 1, to: 1, coins: 3000 },
      { from: 2, to: 2, coins: 2000 },
      { from: 3, to: 3, coins: 1500 },
      { from: 4, to: 10, coins: 1000 },
    ],
  },
  daily_grind: {
    _label: "presets.dailyGrind.label",
    _desc: "presets.dailyGrind.desc",
    _color: "text-blue-400",
    config_name: "Daily Grind",
    lb_type: "study",
    frequency: "daily",
    top_count: 5,
    post_hour: 22,
    post_minute: 0,
    embed_color: 3447003,
    include_image: true,
    embed_title: "DAILY TOP {top_count} STUDY LEADERBOARD",
    embed_description: "Top studiers for **{period}**:",
    embed_footer: "{server_name}",
    reward_tiers: [
      { from: 1, to: 1, coins: 500 },
      { from: 2, to: 5, coins: 200 },
    ],
  },
  monthly_champions: {
    _label: "presets.monthlyChampions.label",
    _desc: "presets.monthlyChampions.desc",
    _color: "text-purple-400",
    config_name: "Monthly Champions",
    lb_type: "study",
    frequency: "monthly",
    top_count: 10,
    post_day: 1,
    post_hour: 12,
    post_minute: 0,
    embed_color: 10181046,
    include_image: true,
    embed_title: "MONTHLY CHAMPIONS",
    embed_description: "Our top {top_count} studiers for **{period}**:",
    embed_footer: "{server_name}",
    reward_tiers: [
      { from: 1, to: 1, coins: 10000 },
      { from: 2, to: 3, coins: 5000 },
      { from: 4, to: 10, coins: 2000 },
    ],
  },
}
// --- END AI-MODIFIED ---

// ── Helpers ─────────────────────────────────────────────────

// --- AI-MODIFIED (2026-11-03) --- labels are translation keys (days.*, frequencyOptions.*, lbTypes.*, dmScopes.*,
// weekStartOptions.*, seasonalModes.*); every place that shows one wraps it in t(). value fields are unchanged (sent to the API).
const DAYS_OF_WEEK = ["days.monday", "days.tuesday", "days.wednesday", "days.thursday", "days.friday", "days.saturday", "days.sunday"]
const FREQUENCY_OPTIONS = [
  { value: "daily", label: "frequencyOptions.daily" },
  { value: "weekly", label: "frequencyOptions.weekly" },
  { value: "monthly", label: "frequencyOptions.monthly" },
  { value: "seasonal", label: "frequencyOptions.seasonal" },
]
const LB_TYPE_OPTIONS = [
  { value: "study", label: "lbTypes.study", icon: <Clock size={14} /> },
  { value: "messages", label: "lbTypes.messages", icon: <Hash size={14} /> },
  { value: "coins", label: "lbTypes.coins", icon: <BarChart3 size={14} /> },
]
const DM_SCOPE_OPTIONS = [
  { value: "top_1", label: "dmScopes.top1" },
  { value: "top_3", label: "dmScopes.top3" },
  { value: "top_n", label: "dmScopes.topN" },
]
const WEEK_START_OPTIONS = [
  { value: "monday", label: "days.monday" },
  { value: "sunday", label: "days.sunday" },
  { value: "match_dashboard", label: "weekStartOptions.matchDashboard" },
]
const SEASONAL_MODE_OPTIONS = [
  { value: "guild_season", label: "seasonalModes.guildSeason" },
  { value: "calendar_quarter", label: "seasonalModes.calendarQuarter" },
]

// Label of the option whose value matches, translated; undefined when the value is not in the list.
function optionLabel(options: Array<{ value: string; label: string }>, value: string, t: TFunction): string | undefined {
  const o = options.find((x) => x.value === value)
  return o ? t(o.label) : undefined
}
// --- END AI-MODIFIED ---

function colorIntToHex(n: number | null): string {
  if (!n) return "#FFD700"
  return "#" + n.toString(16).padStart(6, "0")
}
function hexToColorInt(hex: string): number {
  return parseInt(hex.replace("#", ""), 16)
}

// --- AI-REPLACED (2026-03-24) ---
// Reason: Replaced local formatRelativeTime with shared relativeTime from @/utils/relativeTime
// --- Original code (commented out for rollback) ---
// function formatRelativeTime(iso: string | null): string {
//   if (!iso) return "Never"
//   const d = new Date(iso)
//   const now = new Date()
//   const diff = now.getTime() - d.getTime()
//   const mins = Math.floor(diff / 60000)
//   if (mins < 1) return "Just now"
//   if (mins < 60) return `${mins}m ago`
//   const hours = Math.floor(mins / 60)
//   if (hours < 24) return `${hours}h ago`
//   const days = Math.floor(hours / 24)
//   return `${days}d ago`
// }
// --- End original code ---
function formatRelativeTime(iso: string | null): string {
  if (!iso) return "Never"
  return relativeTime(iso)
}
// --- END AI-REPLACED ---

function makeDefaultConfig(): Partial<AutopostConfig> {
  return {
    config_name: "Leaderboard",
    enabled: true,
    lb_type: "study",
    messages_metric: "count",
    frequency: "weekly",
    seasonal_mode: null,
    week_starts_on: "monday",
    top_count: 10,
    post_channel: null,
    post_day: 0,
    post_hour: 20,
    post_minute: 0,
    top1_roles: [],
    topn_roles: [],
    auto_remove_roles: true,
    reward_tiers: [],
    announce_content: null,
    embed_title: null,
    embed_description: null,
    embed_footer: null,
    embed_color: 16766720,
    embed_url: null,
    embed_author_name: null,
    embed_author_url: null,
    embed_fields: [],
    include_image: true,
    mention_winners: false,
    pin_post: false,
    delete_previous: false,
    min_threshold: 0,
    notify_public_post: true,
    notify_dm_winners: false,
    dm_scope: "top_n",
    dm_template_title: null,
    dm_template_body: null,
    dm_stagger_seconds: 2,
    top1_dm_enabled: false,
    top1_dm_template_title: null,
    top1_dm_template_body: null,
    notify_mod_log: false,
    mod_log_channel: null,
    skip_if_empty: true,
    skip_if_same_as_last: false,
    continue_on_partial: true,
    max_coins_per_user: null,
  }
}

// ── Variable chips ──────────────────────────────────────────

const TEMPLATE_VARIABLES = [
  "{server_name}", "{frequency}", "{type}", "{type_unit}", "{top_count}",
  "{period}", "{top1_name}", "{top1_mention}", "{top1_value}",
  "{topn_role}", "{top1_role}", "{reward_summary}", "{winner_list}",
]

const DM_EXTRA_VARIABLES = ["{mention}", "{rank}", "{value}", "{coins}"]

// ── Reward tier editor ──────────────────────────────────────

function RewardTierEditor({
  tiers,
  onChange,
}: {
  tiers: RewardTier[]
  onChange: (t: RewardTier[]) => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("server-leaderboard-autopost")
  const addTier = () => {
    const lastTo = tiers.length > 0 ? tiers[tiers.length - 1].to : 0
    onChange([...tiers, { from: lastTo + 1, to: lastTo + 1, coins: 500 }])
  }
  const removeTier = (i: number) => onChange(tiers.filter((_, idx) => idx !== i))
  const updateTier = (i: number, field: keyof RewardTier, val: number) => {
    const copy = [...tiers]
    copy[i] = { ...copy[i], [field]: val }
    onChange(copy)
  }

  return (
    <div className="space-y-2">
      {tiers.map((tier, i) => (
        <div key={i} className="flex items-center gap-2 flex-wrap">
          <Trans t={tr} i18nKey="RewardTierEditor.rank" components={{ c0: <span className="text-xs text-muted-foreground w-10" /> }} />
          <input
            type="number" min={1} max={25}
            value={tier.from}
            onChange={(e) => updateTier(i, "from", parseInt(e.target.value) || 1)}
            className="w-14 px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded"
          />
          <Trans t={tr} i18nKey="RewardTierEditor.to" components={{ c0: <span className="text-xs text-muted-foreground" /> }} />
          <input
            type="number" min={tier.from} max={25}
            value={tier.to}
            onChange={(e) => updateTier(i, "to", parseInt(e.target.value) || tier.from)}
            className="w-14 px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded"
          />
          <span className="text-xs text-muted-foreground">:</span>
          <input
            type="number" min={0}
            value={tier.coins}
            onChange={(e) => updateTier(i, "coins", parseInt(e.target.value) || 0)}
            className="w-24 px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded"
          />
          <Trans t={tr} i18nKey="RewardTierEditor.lioncoins" components={{ c0: <span className="text-xs text-muted-foreground" /> }} />
          <button onClick={() => removeTier(i)} className="text-red-400 hover:text-red-300 ms-auto">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        onClick={addTier}
        className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 mt-1"
      >
        <Plus size={12} />{" "}{tr("RewardTierEditor.addTier")}
      </button>
    </div>
  )
}

// ── Embed field editor ──────────────────────────────────────

function EmbedFieldEditor({
  fields,
  onChange,
}: {
  fields: EmbedField[]
  onChange: (f: EmbedField[]) => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-leaderboard-autopost")
  const addField = () => {
    if (fields.length >= 6) return
    onChange([...fields, { name: "", value: "", inline: false }])
  }
  const removeField = (i: number) => onChange(fields.filter((_, idx) => idx !== i))
  const updateField = (i: number, key: keyof EmbedField, val: any) => {
    const copy = [...fields]
    copy[i] = { ...copy[i], [key]: val }
    onChange(copy)
  }

  return (
    <div className="space-y-3">
      {fields.map((field, i) => (
        <div key={i} className="p-3 bg-gray-800/50 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <Trans t={t} i18nKey="EmbedFieldEditor.field" components={{ c0: <span className="text-xs text-muted-foreground" /> }} values={{ value: i + 1 }} />
            <button onClick={() => removeField(i)} className="text-red-400 hover:text-red-300">
              <Trash2 size={12} />
            </button>
          </div>
          <input
            placeholder={t("EmbedFieldEditor.fieldName")} maxLength={256}
            value={field.name}
            onChange={(e) => updateField(i, "name", e.target.value)}
            className="w-full px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded"
          />
          <textarea
            placeholder={t("EmbedFieldEditor.fieldValueSupportsTemplateVariables")} maxLength={1024}
            value={field.value}
            onChange={(e) => updateField(i, "value", e.target.value)}
            className="w-full px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded resize-none"
            rows={2}
          />
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox" checked={field.inline}
              onChange={(e) => updateField(i, "inline", e.target.checked)}
              className="rounded"
            />
            {t("EmbedFieldEditor.inline")}
          </label>
        </div>
      ))}
      {fields.length < 6 && (
        <button
          onClick={addField}
          className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80"
        >
          <Plus size={12} />{" "}{t("EmbedFieldEditor.addEmbedField6", { length: fields.length })}
        </button>
      )}
    </div>
  )
}

// ── Variable chips inserter ─────────────────────────────────

function VariableChips({
  variables,
  onInsert,
}: {
  variables: string[]
  onInsert: (v: string) => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-leaderboard-autopost")
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {variables.map((v) => (
        <button
          key={v}
          onClick={() => onInsert(v)}
          className="px-1.5 py-0.5 text-[10px] bg-gray-700 text-gray-300 rounded hover:bg-gray-600 transition-colors font-mono"
          title={t("VariableChips.clickToCopy", { v })}
        >
          {v}
        </button>
      ))}
    </div>
  )
}

// ── Live preview ────────────────────────────────────────────

const SAMPLE_VARS: Record<string, string> = {
  "{server_name}": "My Server",
  "{frequency}": "Weekly",
  "{type}": "Study Time",
  "{type_unit}": "hours",
  "{top_count}": "10",
  "{period}": "March 15 to March 21, 2026",
  "{top1_name}": "alice",
  "{top1_mention}": "@alice",
  "{top1_value}": "112",
  "{topn_role}": "@Top Studier",
  "{top1_role}": "@Study Champion",
  "{reward_summary}": "Top 1 – 3,000 LionCoins\nTop 2 – 2,000 LionCoins\nTop 3 – 1,500 LionCoins",
  "{winner_list}": "1. alice – 112 hours\n2. bob – 98 hours\n3. charlie – 85 hours",
  "{mention}": "@alice",
  "{rank}": "1",
  "{value}": "112",
  "{coins}": "3,000",
}

function renderPreview(text: string | null): string {
  if (!text) return ""
  let result = text
  for (const [key, val] of Object.entries(SAMPLE_VARS)) {
    result = result.split(key).join(val)
  }
  return result
}

function EmbedPreview({ config }: { config: Partial<AutopostConfig> }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-leaderboard-autopost")
  const colorHex = colorIntToHex(config.embed_color ?? 16766720)

  return (
    <div className="bg-[#2f3136] rounded-lg p-4 max-w-lg">
      {config.announce_content && (
        <div className="text-sm text-gray-200 mb-2 whitespace-pre-wrap">
          {renderPreview(config.announce_content)}
        </div>
      )}
      <div className="flex" style={{ borderLeft: `3px solid ${colorHex}` }}>
        <div className="ps-3 py-1 flex-1 min-w-0">
          {config.embed_author_name && (
            <div className="text-[11px] text-gray-400 mb-0.5">
              {renderPreview(config.embed_author_name)}
            </div>
          )}
          {config.embed_title && (
            <div className="text-sm font-semibold text-blue-400 mb-1">
              {renderPreview(config.embed_title)}
            </div>
          )}
          {config.embed_description && (
            <div className="text-sm text-gray-300 whitespace-pre-wrap">
              {renderPreview(config.embed_description)}
            </div>
          )}
          {config.include_image && (
            <div className="mt-2 bg-gray-700/50 rounded h-24 flex items-center justify-center text-xs text-gray-500">
              {t("EmbedPreview.leaderboardImage")}
            </div>
          )}
          {(config.embed_fields ?? []).map((f, i) => (
            <div key={i} className={`mt-2 ${f.inline ? "inline-block me-4" : "block"}`}>
              <div className="text-xs font-semibold text-gray-300">
                {renderPreview(f.name) || "\u200b"}
              </div>
              <div className="text-xs text-gray-400 whitespace-pre-wrap">
                {renderPreview(f.value) || "\u200b"}
              </div>
            </div>
          ))}
          {config.embed_footer && (
            <div className="text-[10px] text-gray-500 mt-2 pt-1 border-t border-gray-700">
              {renderPreview(config.embed_footer)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main config editor ──────────────────────────────────────

function ConfigEditor({
  serverId,
  config,
  isNew,
  onClose,
  onSaved,
}: {
  serverId: string
  config: Partial<AutopostConfig>
  isNew: boolean
  onClose: () => void
  onSaved: () => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("server-leaderboard-autopost")
  const [form, setForm] = useState<Partial<AutopostConfig>>({ ...config })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [showRunConfirm, setShowRunConfirm] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [simulateResult, setSimulateResult] = useState<any>(null)
  const [showPreview, setShowPreview] = useState(true)

  const apiBase = `/api/dashboard/servers/${serverId}/leaderboard-autopost`
  const actionApi = `/api/dashboard/servers/${serverId}/leaderboard-autopost-action`

  const update = useCallback((field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setDirty(true)
  }, [])

  const handleSave = async () => {
    if (!form.post_channel) {
      toast.error(tr("ConfigEditor.pleaseSelectAPostChannel"))
      return
    }
    setSaving(true)
    try {
      if (isNew) {
        await dashboardMutate("POST", apiBase, form)
        toast.success(tr("ConfigEditor.configCreated"))
      } else {
        await dashboardMutate("PATCH", apiBase, { configid: form.configid, ...form })
        toast.success(tr("ConfigEditor.configSavedAllow12"))
      }
      setDirty(false)
      onSaved()
    } catch (e: any) {
      toast.error(e.message || tr("ConfigEditor.failedToSave"))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!form.configid) return
    try {
      await dashboardMutate("DELETE", `${apiBase}?configid=${form.configid}`, undefined)
      toast.success(tr("ConfigEditor.configDeleted"))
      onSaved()
      onClose()
    } catch (e: any) {
      toast.error(e.message || tr("ConfigEditor.failedToDelete"))
    }
  }

  const handleAction = async (action: string) => {
    if (!form.configid) {
      toast.error(tr("ConfigEditor.saveTheConfigFirst"))
      return
    }
    setActionLoading(action)
    setSimulateResult(null)
    try {
      const { queueid } = await dashboardMutate("POST", actionApi, {
        configid: form.configid,
        action,
      })
      if (action === "simulate") {
        let tries = 0
        while (tries < 30) {
          await new Promise((r) => setTimeout(r, 2000))
          const res = await fetch(`${actionApi}?queueid=${queueid}&id=${serverId}`)
          const data = await res.json()
          if (data.status === "done") {
            const parsed = typeof data.result === "string" ? JSON.parse(data.result) : data.result
            setSimulateResult(parsed)
            toast.success(tr("ConfigEditor.simulationComplete"))
            break
          }
          if (data.status === "failed") {
            const err = typeof data.result === "string" ? JSON.parse(data.result) : data.result
            toast.error(err?.error || tr("ConfigEditor.simulationFailed"))
            break
          }
          tries++
        }
        if (tries >= 30) toast.error(tr("ConfigEditor.simulationTimedOut"))
      } else {
        // --- AI-MODIFIED (2026-04-15) ---
        // Purpose: Differentiated toast messages for test_dm action
        const queueMsg = action === "test" ? tr("ConfigEditor.testPostQueued") : action === "test_dm" ? tr("ConfigEditor.sendingTestDm") : tr("ConfigEditor.fullCycleQueued")
        toast.success(queueMsg)
        // --- END AI-MODIFIED ---
        let tries = 0
        while (tries < 20) {
          await new Promise((r) => setTimeout(r, 2000))
          const res = await fetch(`${actionApi}?queueid=${queueid}&id=${serverId}`)
          const data = await res.json()
          if (data.status === "done" || data.status === "failed") {
            if (data.status === "done") {
              // --- AI-MODIFIED (2026-04-15) ---
              // Purpose: Specific success message for test DM
              toast.success(action === "test_dm" ? tr("ConfigEditor.testDmSentCheckYour") : tr("ConfigEditor.actionCompleted"))
              // --- END AI-MODIFIED ---
            } else {
              const err = typeof data.result === "string" ? JSON.parse(data.result) : data.result
              toast.error(err?.error || tr("ConfigEditor.actionFailed"))
            }
            break
          }
          tries++
        }
      }
    } catch (e: any) {
      toast.error(e.message || tr("ConfigEditor.actionFailed"))
    } finally {
      setActionLoading(null)
    }
  }

  const copyVariable = (v: string) => {
    navigator.clipboard.writeText(v)
    toast.success(tr("ConfigEditor.copied", { v }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">
          {tr("ConfigEditor.backToConfigs")}
        </button>
        {!isNew && (
          <button onClick={handleDelete} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1">
            <Trash2 size={14} />{" "}{tr("ConfigEditor.delete")}
          </button>
        )}
      </div>

      {/* Basics */}
      <SectionCard title={tr("ConfigEditor.basics")} icon={<BarChart3 size={16} />} defaultOpen>
        <SettingRow label={tr("ConfigEditor.configName")} description={tr("ConfigEditor.uniqueNameForThisLeaderboard")}>
          <TextInput
            value={form.config_name || ""}
            onChange={(v) => update("config_name", v)}
            placeholder={tr("ConfigEditor.weeklyStudyBuddies")}
            maxLength={64}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.enabled")}>
          <Toggle checked={form.enabled ?? true} onChange={(v) => update("enabled", v)} />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.leaderboardType")}>
          <div className="flex gap-2">
            {LB_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => update("lb_type", opt.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                  form.lb_type === opt.value
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-gray-800 text-muted-foreground border border-gray-700 hover:border-gray-600"
                }`}
              >
                {opt.icon} {tr(opt.label)}
              </button>
            ))}
          </div>
        </SettingRow>
        {form.lb_type === "messages" && (
          <SettingRow label={tr("ConfigEditor.messagesMetric")} description={tr("ConfigEditor.countRawMessagesOrUse")}>
            <div className="flex gap-2">
              {[{ value: "count", label: tr("ConfigEditor.messageCount") }, { value: "xp", label: tr("ConfigEditor.messageXp") }].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update("messages_metric", opt.value)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                    form.messages_metric === opt.value
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : "bg-gray-800 text-muted-foreground border border-gray-700"
                  }`}
                >
                  {tr(opt.label)}
                </button>
              ))}
            </div>
          </SettingRow>
        )}
        <SettingRow label={tr("ConfigEditor.frequency")}>
          <div className="flex gap-2">
            {FREQUENCY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => update("frequency", opt.value)}
                className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                  form.frequency === opt.value
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "bg-gray-800 text-muted-foreground border border-gray-700"
                }`}
              >
                {tr(opt.label)}
              </button>
            ))}
          </div>
        </SettingRow>
        {form.frequency === "seasonal" && (
          <SettingRow label={tr("ConfigEditor.seasonalMode")}>
            <div className="flex gap-2 flex-wrap">
              {SEASONAL_MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update("seasonal_mode", opt.value)}
                  className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                    form.seasonal_mode === opt.value
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : "bg-gray-800 text-muted-foreground border border-gray-700"
                  }`}
                >
                  {tr(opt.label)}
                </button>
              ))}
            </div>
          </SettingRow>
        )}
        <SettingRow label={tr("ConfigEditor.postChannel")} description={tr("ConfigEditor.whereToPostTheLeaderboard")}>
          <ChannelSelect
            guildId={serverId}
            value={form.post_channel || ""}
            onChange={(v) => update("post_channel", v)}
            channelTypes={[0, 5]}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.topNCount")} description={tr("ConfigEditor.numberOfEntries125")}>
          <NumberInput
            value={form.top_count ?? 10}
            onChange={(v) => update("top_count", v)}
            min={1} max={25}
          />
        </SettingRow>
      </SectionCard>

      {/* Schedule */}
      <SectionCard title={tr("ConfigEditor.schedule")} icon={<Clock size={16} />} defaultOpen>
        {form.frequency === "weekly" && (
          <>
            <SettingRow label={tr("ConfigEditor.weekStartsOn")}>
              <div className="flex gap-2 flex-wrap">
                {WEEK_START_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => update("week_starts_on", opt.value)}
                    className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                      form.week_starts_on === opt.value
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "bg-gray-800 text-muted-foreground border border-gray-700"
                    }`}
                  >
                    {tr(opt.label)}
                  </button>
                ))}
              </div>
            </SettingRow>
            <SettingRow label={tr("ConfigEditor.postDay")} description={tr("ConfigEditor.dayOfWeekToPost")}>
              <select
                value={form.post_day ?? 0}
                onChange={(e) => update("post_day", parseInt(e.target.value))}
                className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-md text-sm"
              >
                {DAYS_OF_WEEK.map((day, i) => (
                  <option key={i} value={i}>{tr(day)}</option>
                ))}
              </select>
            </SettingRow>
          </>
        )}
        {form.frequency === "monthly" && (
          <SettingRow label={tr("ConfigEditor.postDay")} description={tr("ConfigEditor.dayOfMonthClampedTo")}>
            <NumberInput
              value={form.post_day ?? 1}
              onChange={(v) => update("post_day", v)}
              min={1} max={31}
            />
          </SettingRow>
        )}
        <SettingRow label={tr("ConfigEditor.postHour")} description={tr("ConfigEditor.hourInServerTimezone0")}>
          <NumberInput
            value={form.post_hour ?? 20}
            onChange={(v) => update("post_hour", v)}
            min={0} max={23}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.postMinute")} description={tr("ConfigEditor.minute059")}>
          <NumberInput
            value={form.post_minute ?? 0}
            onChange={(v) => update("post_minute", v)}
            min={0} max={59}
          />
        </SettingRow>
        <div className="text-xs text-muted-foreground px-1">
          {tr("ConfigEditor.usesYourServerTimezoneFrom")}
        </div>
      </SectionCard>

      {/* Roles */}
      <SectionCard title={tr("ConfigEditor.roles")} icon={<Trophy size={16} />} defaultOpen={false}>
        <SettingRow label={tr("ConfigEditor.top1Roles")} description={tr("ConfigEditor.allRolesAssignedToThe")}>
          <RoleSelect
            guildId={serverId}
            value={form.top1_roles ?? []}
            onChange={(v) => update("top1_roles", v || [])}
            multiple
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.topNRoles")} description={tr("ConfigEditor.rolesAssignedToAllWinners")}>
          <RoleSelect
            guildId={serverId}
            value={form.topn_roles ?? []}
            onChange={(v) => update("topn_roles", v || [])}
            multiple
          />
        </SettingRow>
        <SettingRow
          label={tr("ConfigEditor.autoRemoveOldRoles")}
          description={tr("ConfigEditor.removeRolesFromPreviousHolders")}
        >
          <Toggle
            checked={form.auto_remove_roles ?? true}
            onChange={(v) => update("auto_remove_roles", v)}
          />
        </SettingRow>
      </SectionCard>

      {/* Rewards */}
      <SectionCard title={tr("ConfigEditor.lioncoinRewards")} icon={<BarChart3 size={16} />} defaultOpen={false}>
        <SettingRow label={tr("ConfigEditor.rewardTiers")} description={tr("ConfigEditor.coinsAwardedPerRankRange")}>
          <RewardTierEditor
            tiers={form.reward_tiers ?? []}
            onChange={(t) => update("reward_tiers", t)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.maxCoinsPerUser")} description={tr("ConfigEditor.optionalPerRunCapLeave")}>
          <NumberInput
            value={form.max_coins_per_user ?? 0}
            onChange={(v) => update("max_coins_per_user", v || null)}
            min={0}
          />
        </SettingRow>
      </SectionCard>

      {/* Notifications */}
      <SectionCard title={tr("ConfigEditor.notifications")} icon={<Bell size={16} />} defaultOpen={false}>
        <SettingRow label={tr("ConfigEditor.postToChannel")} description={tr("ConfigEditor.mainLeaderboardPost")}>
          <Toggle
            checked={form.notify_public_post ?? true}
            onChange={(v) => update("notify_public_post", v)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.dmWinners")}>
          <Toggle
            checked={form.notify_dm_winners ?? false}
            onChange={(v) => update("notify_dm_winners", v)}
          />
        </SettingRow>
        {form.notify_dm_winners && (
          <>
            <SettingRow label={tr("ConfigEditor.dmScope")}>
              <div className="flex gap-2">
                {DM_SCOPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => update("dm_scope", opt.value)}
                    className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                      form.dm_scope === opt.value
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "bg-gray-800 text-muted-foreground border border-gray-700"
                    }`}
                  >
                    {tr(opt.label)}
                  </button>
                ))}
              </div>
            </SettingRow>
            <SettingRow label={tr("ConfigEditor.dmStaggerSeconds")} description={tr("ConfigEditor.delayBetweenEachDm1")}>
              <NumberInput
                value={form.dm_stagger_seconds ?? 2}
                onChange={(v) => update("dm_stagger_seconds", v)}
                min={1} max={10}
              />
            </SettingRow>
            <SettingRow label={tr("ConfigEditor.dmTitle")} description={tr("ConfigEditor.optionalEmbedTitleForWinner")}>
              <TextInput
                value={form.dm_template_title || ""}
                onChange={(v) => update("dm_template_title", v || null)}
                placeholder={tr("ConfigEditor.congratulations")}
                maxLength={256}
              />
            </SettingRow>
            <SettingRow label={tr("ConfigEditor.dmBody")} description={tr("ConfigEditor.embedDescriptionForWinnerDms")}>
              <textarea
                value={form.dm_template_body || ""}
                onChange={(e) => update("dm_template_body", e.target.value || null)}
                placeholder={tr("ConfigEditor.youPlacedRankOnThe")}
                className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded-md resize-none"
                rows={3}
                maxLength={4096}
              />
              <VariableChips variables={[...TEMPLATE_VARIABLES, ...DM_EXTRA_VARIABLES]} onInsert={copyVariable} />
            </SettingRow>
            {/* --- AI-MODIFIED (2026-04-15) --- */}
            {/* Purpose: Separate Top 1 DM template UI */}
            <SettingRow label={tr("ConfigEditor.separateTop1Dm")} description={tr("ConfigEditor.sendADifferentDmTo")}>
              <Toggle
                checked={form.top1_dm_enabled ?? false}
                onChange={(v) => update("top1_dm_enabled", v)}
              />
            </SettingRow>
            {form.top1_dm_enabled && (
              <>
                <SettingRow label={tr("ConfigEditor.top1DmTitle")} description={tr("ConfigEditor.embedTitleForThe1")}>
                  <TextInput
                    value={form.top1_dm_template_title || ""}
                    onChange={(v) => update("top1_dm_template_title", v || null)}
                    placeholder={tr("ConfigEditor.youRe1")}
                    maxLength={256}
                  />
                </SettingRow>
                <SettingRow label={tr("ConfigEditor.top1DmBody")} description={tr("ConfigEditor.embedDescriptionForThe1")}>
                  <textarea
                    value={form.top1_dm_template_body || ""}
                    onChange={(e) => update("top1_dm_template_body", e.target.value || null)}
                    placeholder={tr("ConfigEditor.youPlaced1OnThe")}
                    className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded-md resize-none"
                    rows={3}
                    maxLength={4096}
                  />
                  <VariableChips variables={[...TEMPLATE_VARIABLES, ...DM_EXTRA_VARIABLES]} onInsert={copyVariable} />
                </SettingRow>
              </>
            )}
            {/* --- END AI-MODIFIED --- */}
          </>
        )}
        <SettingRow label={tr("ConfigEditor.modLog")}>
          <Toggle
            checked={form.notify_mod_log ?? false}
            onChange={(v) => update("notify_mod_log", v)}
          />
        </SettingRow>
        {form.notify_mod_log && (
          <SettingRow label={tr("ConfigEditor.modLogChannel")}>
            <ChannelSelect
              guildId={serverId}
              value={form.mod_log_channel || ""}
              onChange={(v) => update("mod_log_channel", v || null)}
              channelTypes={[0, 5]}
            />
          </SettingRow>
        )}
      </SectionCard>

      {/* Embed editor */}
      <SectionCard title={tr("ConfigEditor.messageEmbed")} icon={<Send size={16} />} defaultOpen={false}>
        <SettingRow label={tr("ConfigEditor.announcementContent")} description={tr("ConfigEditor.textAboveTheEmbed")}>
          <textarea
            value={form.announce_content || ""}
            onChange={(e) => update("announce_content", e.target.value || null)}
            className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded-md resize-none"
            rows={3}
            maxLength={2000}
            placeholder={tr("ConfigEditor.topnRoleCongratulationsToThis")}
          />
          <div className="flex justify-between mt-1">
            <VariableChips variables={TEMPLATE_VARIABLES} onInsert={copyVariable} />
            <span className="text-[10px] text-muted-foreground">{(form.announce_content || "").length}/2000</span>
          </div>
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.embedTitle")}>
          <TextInput
            value={form.embed_title || ""}
            onChange={(v) => update("embed_title", v || null)}
            placeholder={tr("ConfigEditor.topTopCountWeeklyStudy")}
            maxLength={256}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.embedUrl")} description={tr("ConfigEditor.linkWhenClickingTheTitle")}>
          <TextInput
            value={form.embed_url || ""}
            onChange={(v) => update("embed_url", v || null)}
            placeholder="https://..."
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.embedDescription")}>
          <textarea
            value={form.embed_description || ""}
            onChange={(e) => update("embed_description", e.target.value || null)}
            className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded-md resize-none"
            rows={3}
            maxLength={4096}
          />
          <VariableChips variables={TEMPLATE_VARIABLES} onInsert={copyVariable} />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.embedColor")}>
          <input
            type="color"
            value={colorIntToHex(form.embed_color ?? 16766720)}
            onChange={(e) => update("embed_color", hexToColorInt(e.target.value))}
            className="w-10 h-8 rounded cursor-pointer"
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.authorName")}>
          <TextInput
            value={form.embed_author_name || ""}
            onChange={(v) => update("embed_author_name", v || null)}
            maxLength={256}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.authorUrl")}>
          <TextInput
            value={form.embed_author_url || ""}
            onChange={(v) => update("embed_author_url", v || null)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.embedFooter")}>
          <TextInput
            value={form.embed_footer || ""}
            onChange={(v) => update("embed_footer", v || null)}
            placeholder={tr("ConfigEditor.serverName")}
            maxLength={2048}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.embedFields")} description={tr("ConfigEditor.additionalEmbedFieldsMax6")}>
          <EmbedFieldEditor
            fields={form.embed_fields ?? []}
            onChange={(f) => update("embed_fields", f)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.includeLeaderboardImage")}>
          <Toggle
            checked={form.include_image ?? true}
            onChange={(v) => update("include_image", v)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.mentionWinners")} description={tr("ConfigEditor.mentionEachWinnerInThe")}>
          <Toggle
            checked={form.mention_winners ?? false}
            onChange={(v) => update("mention_winners", v)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.pinPost")}>
          <Toggle checked={form.pin_post ?? false} onChange={(v) => update("pin_post", v)} />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.deletePreviousPost")}>
          <Toggle
            checked={form.delete_previous ?? false}
            onChange={(v) => update("delete_previous", v)}
          />
        </SettingRow>
        <SettingRow label={tr("ConfigEditor.minThreshold")} description={tr("ConfigEditor.minimumValueToQualify0")}>
          <NumberInput
            value={form.min_threshold ?? 0}
            onChange={(v) => update("min_threshold", v)}
            min={0}
          />
        </SettingRow>
      </SectionCard>

      {/* Safety */}
      <SectionCard title={tr("ConfigEditor.safetyBehavior")} icon={<Shield size={16} />} defaultOpen={false}>
        <SettingRow label={tr("ConfigEditor.skipIfEmpty")} description={tr("ConfigEditor.donTPostIfNobody")}>
          <Toggle
            checked={form.skip_if_empty ?? true}
            onChange={(v) => update("skip_if_empty", v)}
          />
        </SettingRow>
        <SettingRow
          label={tr("ConfigEditor.continueOnPartialFailure")}
          description={tr("ConfigEditor.stillAwardCoinsDmsIf")}
        >
          <Toggle
            checked={form.continue_on_partial ?? true}
            onChange={(v) => update("continue_on_partial", v)}
          />
        </SettingRow>
        <SettingRow
          label={tr("ConfigEditor.skipIfSameWinners")}
          description={tr("ConfigEditor.advancedSkipIfTheWinner")}
        >
          <Toggle
            checked={form.skip_if_same_as_last ?? false}
            onChange={(v) => update("skip_if_same_as_last", v)}
          />
        </SettingRow>
      </SectionCard>

      {/* Live Preview */}
      <SectionCard
        title={tr("ConfigEditor.preview")}
        icon={<Eye size={16} />}
        defaultOpen
        badge={tr("ConfigEditor.live")}
        badgeVariant="green"
      >
        <div className="space-y-4">
          <div>
            <div className="text-xs text-muted-foreground mb-2">{tr("ConfigEditor.channelPostPreview")}</div>
            <EmbedPreview config={form} />
          </div>
          {/* --- AI-MODIFIED (2026-04-15) --- */}
          {/* Purpose: Show both regular DM and Top 1 DM previews */}
          {form.notify_dm_winners && (
            <div className="space-y-3">
              <div>
                <div className="text-xs text-muted-foreground mb-2">
                  {form.top1_dm_enabled ? tr("ConfigEditor.dmPreviewRank2") : tr("ConfigEditor.dmPreviewSampleRank3")}
                </div>
                <div className="bg-[#2f3136] rounded-lg p-3 max-w-sm">
                  <div className="flex" style={{ borderLeft: `3px solid ${colorIntToHex(form.embed_color ?? 16766720)}` }}>
                    <div className="ps-3 py-1">
                      {form.dm_template_title && (
                        <div className="text-sm font-semibold text-blue-400 mb-1">
                          {renderPreview(form.dm_template_title)}
                        </div>
                      )}
                      <div className="text-sm text-gray-300 whitespace-pre-wrap">
                        {form.dm_template_body
                          ? renderPreview(form.dm_template_body)
                          : tr("ConfigEditor.congratulationsYouPlaced3On")}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {form.top1_dm_enabled && (
                <div>
                  <div className="text-xs text-muted-foreground mb-2">{tr("ConfigEditor.top1DmPreview")}</div>
                  <div className="bg-[#2f3136] rounded-lg p-3 max-w-sm">
                    <div className="flex" style={{ borderLeft: `3px solid ${colorIntToHex(form.embed_color ?? 16766720)}` }}>
                      <div className="ps-3 py-1">
                        {form.top1_dm_template_title && (
                          <div className="text-sm font-semibold text-blue-400 mb-1">
                            {renderPreview(form.top1_dm_template_title)}
                          </div>
                        )}
                        <div className="text-sm text-gray-300 whitespace-pre-wrap">
                          {form.top1_dm_template_body
                            ? renderPreview(form.top1_dm_template_body)
                            : tr("ConfigEditor.congratulationsYouPlaced1On")}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          {/* --- END AI-MODIFIED --- */}
        </div>
      </SectionCard>

      {/* Actions */}
      {!isNew && (
        <SectionCard title={tr("ConfigEditor.actions")} icon={<Zap size={16} />} defaultOpen>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleAction("test")}
              disabled={!!actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md text-sm transition-colors disabled:opacity-50"
            >
              {actionLoading === "test" ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
              {tr("ConfigEditor.testPost")}
            </button>
            {/* --- AI-MODIFIED (2026-04-15) --- */}
            {/* Purpose: Test DM button to preview DMs */}
            <button
              onClick={() => handleAction("test_dm")}
              disabled={!!actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 rounded-md text-sm transition-colors disabled:opacity-50"
            >
              {actionLoading === "test_dm" ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              {tr("ConfigEditor.testDm")}
            </button>
            {/* --- END AI-MODIFIED --- */}
            <button
              onClick={() => handleAction("simulate")}
              disabled={!!actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 rounded-md text-sm transition-colors disabled:opacity-50"
            >
              {actionLoading === "simulate" ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
              {tr("ConfigEditor.simulate")}
            </button>
            <button
              onClick={() => setShowRunConfirm(true)}
              disabled={!!actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 hover:bg-red-600/30 rounded-md text-sm transition-colors disabled:opacity-50"
            >
              {actionLoading === "run_now" ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
              {tr("ConfigEditor.runNow")}
            </button>
          </div>
          <div className="mt-2 text-xs text-muted-foreground space-y-1">
            <p><Trans t={tr} i18nKey="ConfigEditor.testPostPostsToChannel" components={{ c0: <strong /> }} /></p>
            <p><Trans t={tr} i18nKey="ConfigEditor.testDmSendsASample" components={{ c0: <strong /> }} /></p>
            <p><Trans t={tr} i18nKey="ConfigEditor.simulateShowsWhatWouldHappen" components={{ c0: <strong /> }} /></p>
            <p><Trans t={tr} i18nKey="ConfigEditor.runNowFullProductionCycle" components={{ c0: <strong /> }} /></p>
          </div>

          {simulateResult && (
            <div className="mt-4 p-4 bg-gray-800/50 rounded-lg space-y-2">
              <div className="text-sm font-semibold text-foreground">{tr("ConfigEditor.simulationResults")}</div>
              <div className="text-xs text-muted-foreground">{tr("ConfigEditor.period")}{" "}{simulateResult.period}</div>
              <div className="text-xs space-y-1">
                <p>{tr("ConfigEditor.winners")}{" "}{simulateResult.winners?.length ?? 0}</p>
                <p>{tr("ConfigEditor.rolesToAdd")}{" "}{simulateResult.roles_add}{tr("ConfigEditor.remove")}{" "}{simulateResult.roles_remove}</p>
                <p>{tr("ConfigEditor.totalCoins")}{" "}{(simulateResult.total_coins ?? 0).toLocaleString()}</p>
                <p>{tr("ConfigEditor.dmsToSend")}{" "}{simulateResult.dms_would_send}</p>
              </div>
              {simulateResult.winners?.length > 0 && (
                <div className="mt-2">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-start text-muted-foreground">
                        <th className="py-1 pe-2">#</th>
                        <th className="py-1 pe-2">{tr("ConfigEditor.user")}</th>
                        <th className="py-1 pe-2">{tr("ConfigEditor.value")}</th>
                        <th className="py-1 pe-2">{tr("ConfigEditor.coins")}</th>
                        <th className="py-1">{tr("ConfigEditor.role")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {simulateResult.winners.map((w: any) => (
                        <tr key={w.userid} className="border-t border-gray-700/50">
                          <td className="py-1 pe-2">{w.rank}</td>
                          <td className="py-1 pe-2">{w.name}</td>
                          <td className="py-1 pe-2">{w.value}</td>
                          <td className="py-1 pe-2">{(w.would_get_coins ?? 0).toLocaleString()}</td>
                          <td className="py-1">
                            {w.would_get_role ? <CheckCircle size={12} className="text-green-400" /> : <XCircle size={12} className="text-gray-600" />}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </SectionCard>
      )}

      <SaveBar show={dirty} onSave={handleSave} onReset={() => { setForm({ ...config }); setDirty(false) }} saving={saving} />

      <ConfirmModal
        open={showRunConfirm}
        onCancel={() => setShowRunConfirm(false)}
        onConfirm={() => { setShowRunConfirm(false); handleAction("run_now") }}
        title={tr("ConfigEditor.runFullCycleNow")}
        message={tr("ConfigEditor.thisWillPostTheLeaderboard")}
        confirmLabel={tr("ConfigEditor.runNow")}
        variant="danger"
      />
    </div>
  )
}

// ── Main page ───────────────────────────────────────────────

interface PageData {
  configs: AutopostConfig[]
  history: HistoryEntry[]
  // --- AI-MODIFIED (2026-03-21) ---
  // Purpose: Premium gate flag from API
  isPremium: boolean
  // --- END AI-MODIFIED ---
}

export default function LeaderboardAutopostPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-leaderboard-autopost")
  const router = useRouter()
  const serverId = router.query.id as string
  const apiUrl = serverId ? `/api/dashboard/servers/${serverId}/leaderboard-autopost` : null

  const { data, isLoading, mutate } = useDashboard<PageData>(apiUrl)
  // --- AI-MODIFIED (2026-03-24) ---
  // Purpose: Fetch server name so ServerNav shows actual name instead of "..."
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    serverId ? `/api/dashboard/servers/${serverId}` : null
  )
  const serverName = serverData?.server?.name || t("LeaderboardAutopostPage.server")
  // --- END AI-MODIFIED ---
  const [editing, setEditing] = useState<{ config: Partial<AutopostConfig>; isNew: boolean } | null>(null)
  const [historyConfigId, setHistoryConfigId] = useState<number | null>(null)

  const { data: historyData } = useDashboard<PageData>(
    historyConfigId ? `${apiUrl}?history=${historyConfigId}` : null
  )

  const configs = data?.configs ?? []
  // --- AI-MODIFIED (2026-03-21) ---
  // Purpose: Premium gate
  const isPremium = data?.isPremium ?? false
  // --- END AI-MODIFIED ---

  const startNew = (preset?: Partial<AutopostConfig>) => {
    const base = makeDefaultConfig()
    setEditing({ config: { ...base, ...preset }, isNew: true })
  }

  // --- AI-MODIFIED (2026-03-24) --- Purpose: Removed <main> wrapper, DashboardShell provides it. Original: <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl"> ---
  const pageContent = editing ? (
    <>
      <PageHeader
        title={editing.isNew ? t("LeaderboardAutopostPage.newLeaderboardConfig") : t("LeaderboardAutopostPage.editName", { name: editing.config.config_name })}
        description={t("LeaderboardAutopostPage.configureAutomatedLeaderboardPosting")}
      />
      <ConfigEditor
        serverId={serverId}
        config={editing.config}
        isNew={editing.isNew}
        onClose={() => setEditing(null)}
        onSaved={() => { mutate(); setEditing(null) }}
      />
    </>
  ) : (
    <>
      <PageHeader
        title={t("LeaderboardAutopostPage.leaderboardAutoPost")}
        description={t("LeaderboardAutopostPage.automaticallyPostLeaderboardsAssignRoles")}
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-800/50 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : !isPremium ? (
        <PremiumGate
          title={t("LeaderboardAutopostPage.leaderboardAutoPost")}
          subtitle={t("LeaderboardAutopostPage.automateYourServerSCompetitive")}
        >
          {/* Feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            {[
              { icon: <Clock size={18} />, label: t("LeaderboardAutopostPage.featureScheduledPosting"), desc: t("LeaderboardAutopostPage.featureScheduledPostingDesc") },
              { icon: <Shield size={18} />, label: t("LeaderboardAutopostPage.featureRoleRewards"), desc: t("LeaderboardAutopostPage.featureRoleRewardsDesc") },
              { icon: <Coins size={18} />, label: t("LeaderboardAutopostPage.featureCoinPrizes"), desc: t("LeaderboardAutopostPage.featureCoinPrizesDesc") },
              { icon: <Bell size={18} />, label: t("LeaderboardAutopostPage.featureWinnerDms"), desc: t("LeaderboardAutopostPage.featureWinnerDmsDesc") },
              { icon: <Settings2 size={18} />, label: t("LeaderboardAutopostPage.featureUpTo10Configs"), desc: t("LeaderboardAutopostPage.featureUpTo10ConfigsDesc") },
              { icon: <Zap size={18} />, label: t("LeaderboardAutopostPage.featureCustomEmbeds"), desc: t("LeaderboardAutopostPage.featureCustomEmbedsDesc") },
            ].map((f) => (
              <div
                key={f.label}
                className="p-4 rounded-xl bg-gray-800/60 border border-gray-700/50 hover:border-amber-500/20 transition-colors"
              >
                <div className="text-amber-400/80 mb-2">{f.icon}</div>
                <p className="text-sm font-semibold text-gray-200">{f.label}</p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Mock Discord embed preview */}
          <div className="rounded-xl bg-gray-800/40 border border-gray-700/40 p-4 sm:p-5">
            <p className="text-[11px] font-medium text-gray-500 mb-3 uppercase tracking-wider">
              {t("LeaderboardAutopostPage.previewWhatItLooksLike")}
            </p>
            <div className="flex gap-3">
              {/* Bot avatar */}
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <Trophy size={16} className="text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                {/* Bot name + timestamp */}
                <div className="flex items-center gap-2 mb-1">
                  <Trans t={t} i18nKey="LeaderboardAutopostPage.lionbotBotTodayAt12" components={{ c0: <span className="text-sm font-semibold text-amber-400" />, c1: <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded font-medium" />, c2: <span className="text-[10px] text-gray-600" /> }} />
                </div>
                {/* Discord embed */}
                <div className="rounded bg-[#2b2d31] border-s-4 border-amber-500 p-3 sm:p-4 max-w-md">
                  <p className="text-xs font-bold text-white mb-0.5">{t("LeaderboardAutopostPage.weeklyStudyLeaderboard")}</p>
                  <p className="text-[11px] text-gray-400 mb-3">{t("LeaderboardAutopostPage.topPerformersThisWeek")}</p>
                  <div className="space-y-1.5">
                    {[
                      { medal: "🥇", name: "StudyQueen", hours: "42h 15m", role: true },
                      { medal: "🥈", name: "FocusMaster", hours: "38h 02m", role: true },
                      { medal: "🥉", name: "NightOwl99", hours: "35h 48m", role: true },
                      { medal: " 4.", name: "DeepWorkFan", hours: "31h 20m", role: false },
                      { medal: " 5.", name: "CalmCoder", hours: "28h 55m", role: false },
                    ].map((row) => (
                      <div key={row.name} className="flex items-center gap-2 text-[12px]">
                        <span className="w-6 text-center flex-shrink-0">{row.medal}</span>
                        <span className="text-white font-medium flex-1 truncate">{row.name}</span>
                        <span className="text-gray-400 flex-shrink-0">{row.hours}</span>
                        {row.role && (
                          <span className="flex items-center gap-1 text-[10px] bg-amber-500/15 text-amber-400 px-1.5 py-0.5 rounded-full flex-shrink-0">
                            <Medal size={8} />{" "}{t("LeaderboardAutopostPage.role")}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-700/50 flex items-center justify-between">
                    <Trans t={t} i18nKey="LeaderboardAutopostPage.n1500LioncoinsAwardedNext" components={{ c0: <span className="text-[10px] text-gray-500" />, c1: <span className="text-[10px] text-gray-600" /> }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </PremiumGate>
      ) : configs.length === 0 ? (
        <div className="space-y-6">
          <EmptyState
            icon={<Trophy size={32} />}
            title={t("LeaderboardAutopostPage.automateYourLeaderboards")}
            description={t("LeaderboardAutopostPage.createScheduledLeaderboardPostsWith")}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => startNew(preset)}
                className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg text-start hover:border-primary/30 hover:bg-gray-800 transition-colors"
              >
                <div className={`text-sm font-semibold ${preset._color}`}>{t(preset._label)}</div>
                <div className="text-xs text-muted-foreground mt-1">{t(preset._desc)}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {t("LeaderboardAutopostPage.n10Configs", { length: configs.length })}
            </div>
            {configs.length < 10 && (
              <button
                onClick={() => startNew()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/20 text-primary rounded-md text-sm hover:bg-primary/30 transition-colors"
              >
                <Plus size={14} />{" "}{t("LeaderboardAutopostPage.addLeaderboard")}
              </button>
            )}
          </div>

          {configs.map((cfg) => (
            <div
              key={cfg.configid}
              className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg hover:border-gray-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {cfg.config_name}
                    </span>
                    <Badge variant="default">
                      {cfg.enabled ? t("LeaderboardAutopostPage.active") : t("LeaderboardAutopostPage.disabled")}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                    {/* --- AI-MODIFIED (2026-11-03) --- frequency and type labels now come from the option lists through t()
                        --- Original code (commented out for rollback) ---
                        <Trans t={t} i18nKey="LeaderboardAutopostPage.top" components={{ c0: <span />, c1: <span />, c2: <span />, c3: <span />, c4: <span />, c5: <span /> }} values={{ value: cfg.frequency.charAt(0).toUpperCase() + cfg.frequency.slice(1), value2: (LB_TYPE_OPTIONS.find(o => o.value === cfg.lb_type) || {}).label || cfg.lb_type, top_count: cfg.top_count }} />
                        --- End original code --- */}
                    <Trans t={t} i18nKey="LeaderboardAutopostPage.top" components={{ c0: <span />, c1: <span />, c2: <span />, c3: <span />, c4: <span />, c5: <span /> }} values={{ value: optionLabel(FREQUENCY_OPTIONS, cfg.frequency, t) ?? (cfg.frequency.charAt(0).toUpperCase() + cfg.frequency.slice(1)), value2: optionLabel(LB_TYPE_OPTIONS, cfg.lb_type, t) ?? cfg.lb_type, top_count: cfg.top_count }} />
                    {/* --- AI-REPLACED (2026-03-24) --- */}
{/* Reason: Use shared relativeTime, handle null for "Never" */}
{/* --- Original code: <span>Last: {formatRelativeTime(cfg.last_posted_at)}</span> --- */}
                    <Trans t={t} i18nKey="LeaderboardAutopostPage.last" components={{ c0: <span /> }} values={{ value: cfg.last_posted_at ? relativeTime(cfg.last_posted_at, t) : t("LeaderboardAutopostPage.never") }} />
{/* --- END AI-REPLACED --- */}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setHistoryConfigId(cfg.configid)}
                    className="text-xs text-muted-foreground hover:text-foreground"
                    title={t("LeaderboardAutopostPage.viewHistory")}
                  >
                    <Clock size={14} />
                  </button>
                  <button
                    onClick={() => setEditing({ config: cfg, isNew: false })}
                    className="px-3 py-1.5 text-xs bg-gray-700 hover:bg-gray-600 rounded-md transition-colors"
                  >
                    {t("LeaderboardAutopostPage.edit")}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {historyConfigId && historyData?.history && historyData.history.length > 0 && (
            <SectionCard title={t("LeaderboardAutopostPage.recentRuns")} icon={<Clock size={16} />} defaultOpen>
              <div className="space-y-2">
                {historyData.history.map((h) => (
                  <div key={h.historyid} className="flex items-center gap-3 text-xs py-2 border-b border-gray-700/50 last:border-0">
                    <Trans t={t} i18nKey="LeaderboardAutopostPage.rolesCoinsDms" components={{ c0: <span className="text-muted-foreground w-32 flex-shrink-0" />, c1: <span className={
                      h.status === "success" ? "text-green-400" :
                      h.status === "partial" ? "text-yellow-400" :
                      h.status === "failed" ? "text-red-400" :
                      "text-muted-foreground"
                    } />, c2: <span className="text-muted-foreground" />, c3: <span className="text-muted-foreground" />, c4: <span className="text-muted-foreground" /> }} values={{ value: new Date(h.posted_at).toLocaleString(), status: h.status, roles_added: h.roles_added, roles_removed: h.roles_removed, value2: (h.coins_awarded ?? 0).toLocaleString(), dms_sent: h.dms_sent, value3: (h.dms_sent ?? 0) + (h.dms_failed ?? 0) }} />
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      )}
    </>
  )
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-03-21) ---
  // Purpose: Add missing SEO prop required by Layout component
  return (
    <Layout SEO={{ title: t("LeaderboardAutopostPage.leaderboardAutoPost"), description: t("LeaderboardAutopostPage.configureAutomaticLeaderboardPosting") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
  {/* --- END AI-MODIFIED --- */}
          {/* --- AI-REPLACED (2026-03-24) ---
              Reason: Migrate to DashboardShell for consistent layout
              --- Original code (commented out for rollback) ---
              <div className="min-h-screen bg-background pt-6 pb-20 px-4">
                <div className="max-w-6xl mx-auto flex gap-8">
                  <ServerNav serverId={serverId} serverName="..." isAdmin isMod />
                  {pageContent}
                </div>
              </div>
              --- End original code --- */}
          {/* --- AI-MODIFIED (2026-03-24) --- Purpose: Use fetched serverName instead of hardcoded "..." --- */}
          <DashboardShell nav={<ServerNav serverId={serverId} serverName={serverName} isAdmin isMod />}>
          {/* --- END AI-MODIFIED --- */}
              {pageContent}
          </DashboardShell>
          {/* --- END AI-REPLACED --- */}
        </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-leaderboard-autopost"])),
  },
})
