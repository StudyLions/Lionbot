// @ts-nocheck
// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-01
// Updated: 2026-04-01
// Purpose: Text Branding dashboard -- premium feature for
//          customizing all bot text strings per server.
//          Features: Start Here curated grid, color-graded type
//          badges, inline placeholder highlighting, Discord
//          context mockups, safety indicators, breadcrumbs.
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
import { SectionCard, PageHeader, toast, ConfirmModal } from "@/components/dashboard/ui"
import DiscordContextMockup from "@/components/dashboard/ui/DiscordContextMockup"
import { useDashboard } from "@/hooks/useDashboard"
import { useRouter } from "next/router"
import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import {
  Type, Search, ChevronDown, ChevronRight, RotateCcw,
  Download, Upload, Save, Sparkles, AlertTriangle,
  X, Shield, Star, Heart, Image, Hash,
  MessageSquare, SquareMousePointer, ListFilter, Cog,
  Bell, FileText, ChevronUp,
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-text-branding.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

// ── Types ────────────────────────────────────────────────────

interface StringEntry {
  key: string
  default: string
  default_plural?: string
  category: string
  has_plural: boolean
  string_type: string
  safety: string
  breadcrumb: string
  context_type: string
  context_region: string
  popular?: boolean
  placeholders?: { name: string; required: boolean }[]
}

interface DomainData {
  display_name: string
  count: number
  strings: StringEntry[]
}

interface CatalogData {
  version: string
  total_strings: number
  total_domains: number
  domains: Record<string, DomainData>
}

interface Override {
  text_key: string
  domain: string
  custom_text: string
  custom_text_plural?: string | null
  updated_at?: string | null
  updated_by?: string | null
}

interface OverridesResponse {
  overrides: Override[]
  count: number
  isPremium: boolean
  maxOverrides: number
}

// ── Color System ─────────────────────────────────────────────

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: label below is a translation key (typeBadges.*) from public/locales/en/server-text-branding.json;
// TypeBadge shows it through t(). Colors and icons are unchanged.
// --- END AI-MODIFIED ---
const TYPE_COLORS: Record<string, { bg: string; text: string; border: string; label: string; icon: typeof MessageSquare }> = {
  gui:          { bg: "bg-fuchsia-500/15", text: "text-fuchsia-400", border: "border-fuchsia-500/20", label: "typeBadges.gui",          icon: Image },
  embed:        { bg: "bg-violet-500/15",  text: "text-violet-400",  border: "border-violet-500/20",  label: "typeBadges.embed",        icon: Hash },
  button:       { bg: "bg-emerald-500/15", text: "text-emerald-400", border: "border-emerald-500/20", label: "typeBadges.button",       icon: SquareMousePointer },
  select:       { bg: "bg-teal-500/15",    text: "text-teal-400",    border: "border-teal-500/20",    label: "typeBadges.select",       icon: ListFilter },
  modal:        { bg: "bg-amber-500/15",   text: "text-amber-400",   border: "border-amber-500/20",   label: "typeBadges.modal",        icon: FileText },
  command:      { bg: "bg-blue-500/15",    text: "text-blue-400",    border: "border-blue-500/20",    label: "typeBadges.command",      icon: MessageSquare },
  notification: { bg: "bg-orange-500/15",  text: "text-orange-400",  border: "border-orange-500/20",  label: "typeBadges.notification", icon: Bell },
  setting:      { bg: "bg-sky-500/15",     text: "text-sky-400",     border: "border-sky-500/20",     label: "typeBadges.setting",      icon: Cog },
  text:         { bg: "bg-slate-500/15",   text: "text-slate-400",   border: "border-slate-500/20",   label: "typeBadges.text",         icon: MessageSquare },
}

function TypeBadge({ type }: { type: string }) {
  // --- AI-MODIFIED (2026-11-03) --- badge labels are translation keys (typeBadges.*)
  const { t } = useTranslation("server-text-branding")
  // --- END AI-MODIFIED ---
  const c = TYPE_COLORS[type] || TYPE_COLORS.text
  const Icon = c.icon
  return (
    <span className={`inline-flex items-center gap-1 ${c.bg} ${c.text} border ${c.border} text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap`}>
      <Icon size={10} />
      {t(c.label)}
    </span>
  )
}

// ── Placeholder Highlighting ─────────────────────────────────

function HighlightedText({ text, truncate }: { text: string; truncate?: number }) {
  let display = text
  if (truncate && display.length > truncate) {
    display = display.slice(0, truncate) + "..."
  }
  const parts = display.split(/(\{[^}]+\})/)
  return (
    <span className="text-xs text-muted-foreground font-mono leading-relaxed">
      {parts.map((part, i) =>
        part.startsWith("{") && part.endsWith("}") ? (
          <span key={i} className="bg-cyan-500/20 text-cyan-300 rounded px-1 py-0.5 border border-cyan-500/20 text-[11px]">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  )
}

// ── Feature Groups ───────────────────────────────────────────

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: label below is a translation key (featureGroups.<group>) from public/locales/en/server-text-branding.json;
// the page shows it through t(). icon and domains (string-catalog domains) are unchanged.
// --- END AI-MODIFIED ---
const FEATURE_GROUPS: Record<string, { label: string; icon: typeof Star; domains: string[] }> = {
  ranks:       { label: "featureGroups.ranks",       icon: Star,    domains: ["ranks"] },
  welcome:     { label: "featureGroups.welcome",     icon: Heart,   domains: ["config", "member_admin"] },
  economy:     { label: "featureGroups.economy",     icon: Hash,    domains: ["economy", "shop"] },
  schedule:    { label: "featureGroups.schedule",    icon: Cog,     domains: ["schedule", "voice-tracker"] },
  reminders:   { label: "featureGroups.reminders",   icon: Bell,    domains: ["reminders"] },
  tasks:       { label: "featureGroups.tasks",       icon: FileText, domains: ["tasklist"] },
  pomodoro:    { label: "featureGroups.pomodoro",    icon: Cog,     domains: ["Pomodoro", "timer-gui"] },
  moderation:  { label: "featureGroups.moderation",  icon: Shield,  domains: ["moderation"] },
  profile:     { label: "featureGroups.profile",     icon: Image,   domains: ["statistics", "profile-gui", "stats-gui", "weekly-gui", "monthly-gui"] },
  leaderboard: { label: "featureGroups.leaderboard", icon: Star,    domains: ["leaderboard-gui", "leaderboard_autopost"] },
  rooms:       { label: "featureGroups.rooms",       icon: Hash,    domains: ["rooms"] },
  rolemenus:   { label: "featureGroups.rolemenus",   icon: ListFilter, domains: ["rolemenus"] },
  language:    { label: "featureGroups.language",    icon: Type,    domains: ["babel"] },
  liongotchi:  { label: "featureGroups.liongotchi",  icon: Heart,   domains: ["liongotchi"] },
  ui:          { label: "featureGroups.ui",          icon: SquareMousePointer, domains: ["utils", "settings_base"] },
  permissions: { label: "featureGroups.permissions", icon: Shield,  domains: ["wards"] },
  video:       { label: "featureGroups.video",       icon: Image,   domains: ["video", "screen"] },
  meta:        { label: "featureGroups.meta",        icon: MessageSquare, domains: ["meta"] },
  core:        { label: "featureGroups.core",        icon: Cog,     domains: ["lion-core", "text-tracker"] },
  goals:       { label: "featureGroups.goals",       icon: Star,    domains: ["goals-gui"] },
  topgg:       { label: "featureGroups.topgg",       icon: Star,    domains: ["topgg"] },
  sticky:      { label: "featureGroups.sticky",      icon: FileText, domains: ["sticky_messages"] },
  shared:      { label: "featureGroups.shared",      icon: FileText, domains: ["shared_tasklist"] },
  userconf:    { label: "featureGroups.userconf",    icon: Cog,     domains: ["user_config"] },
}

// ── Start Here Curations ─────────────────────────────────────

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: title / desc are translation keys (startHereCards.<card>.title / .desc) from
// public/locales/en/server-text-branding.json; the page shows them through t(). key is the string-catalog key and stays.
// --- END AI-MODIFIED ---
const START_HERE_CARDS = [
  { key: "guildset:greeting_message|default", title: "startHereCards.welcomeMessage.title", desc: "startHereCards.welcomeMessage.desc", icon: Heart },
  { key: "guildset:returning_message|default", title: "startHereCards.returningMember.title", desc: "startHereCards.returningMember.desc", icon: Heart },
  { key: "event:rank_update|embed:notify", title: "startHereCards.rankNotification.title", desc: "startHereCards.rankNotification.desc", icon: Star },
  { key: "timer|status|stage:focus|statusline", title: "startHereCards.focusTimerStart.title", desc: "startHereCards.focusTimerStart.desc", icon: Cog },
  { key: "skin:leaderboard|mode:study|header_text", title: "startHereCards.leaderboardTitle.title", desc: "startHereCards.leaderboardTitle.desc", icon: Image },
  { key: "cmd:economy_balance|embed:single|desc", title: "startHereCards.balanceCheck.title", desc: "startHereCards.balanceCheck.desc", icon: Hash },
  { key: "skin:profile|header:achievements", title: "startHereCards.profileHeader.title", desc: "startHereCards.profileHeader.desc", icon: Image },
  { key: "skin:stats|mode:study|header:col2", title: "startHereCards.statsStreak.title", desc: "startHereCards.statsStreak.desc", icon: Image },
  { key: "timer|status|warningline", title: "startHereCards.timerWarning.title", desc: "startHereCards.timerWarning.desc", icon: Bell },
  { key: "cmd:tasks_edit|resp:success|desc", title: "startHereCards.taskUpdated.title", desc: "startHereCards.taskUpdated.desc", icon: FileText },
  { key: "timer|status|stage:break|statusline", title: "startHereCards.breakTimerStart.title", desc: "startHereCards.breakTimerStart.desc", icon: Cog },
  { key: "ui:reminderlist|button:new|modal|title", title: "startHereCards.newReminder.title", desc: "startHereCards.newReminder.desc", icon: Bell },
]

// ── String Editor ────────────────────────────────────────────

function StringEditor({
  entry,
  domain,
  override,
  serverId,
  onSaved,
  isPremium,
  overrideCount,
  maxOverrides,
}: {
  entry: StringEntry
  domain: string
  override?: Override
  serverId: string
  onSaved: () => void
  isPremium: boolean
  overrideCount: number
  maxOverrides: number
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  const [expanded, setExpanded] = useState(false)
  const [text, setText] = useState(override?.custom_text || "")
  const [saving, setSaving] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setText(override?.custom_text || "")
  }, [override?.custom_text])

  const isModified = !!override
  const isDirty = text.trim() !== "" && text !== entry.default && text !== (override?.custom_text || "")
  const missingPlaceholders = useMemo(() => {
    if (!entry.placeholders || !text.trim()) return []
    return entry.placeholders.filter(p => p.required && !text.includes(`{${p.name}}`))
  }, [text, entry.placeholders])

  const insertPlaceholder = useCallback((name: string) => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end = ta.selectionEnd
    const before = text.slice(0, start)
    const after = text.slice(end)
    const inserted = `{${name}}`
    setText(before + inserted + after)
    requestAnimationFrame(() => {
      ta.focus()
      ta.selectionStart = ta.selectionEnd = start + inserted.length
    })
  }, [text])

  const handleSave = async () => {
    if (!text.trim() || text === entry.default) return
    if (missingPlaceholders.length > 0) {
      toast.error(t("StringEditor.missingRequiredPlaceholders", { missingPlaceholders: missingPlaceholders.map(p => `{${p.name}}`).join(", ") }))
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/dashboard/servers/${serverId}/text-overrides`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text_key: entry.key, domain, custom_text: text }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.requiresPremium) {
          toast.error(t("StringEditor.upgradeToPremiumForUnlimited"))
        } else if (data.error === "missing_placeholders") {
          toast.error(data.message)
        } else {
          toast.error(data.error || t("StringEditor.failedToSave"))
        }
        return
      }
      toast.success(t("StringEditor.saved"))
      onSaved()
    } catch {
      toast.error(t("StringEditor.networkError"))
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setSaving(true)
    try {
      await fetch(`/api/dashboard/servers/${serverId}/text-overrides`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text_key: entry.key }),
      })
      setText("")
      toast.success(t("StringEditor.resetToDefault"))
      onSaved()
    } catch {
      toast.error(t("StringEditor.failedToReset"))
    } finally {
      setSaving(false)
    }
  }

  const typeColor = TYPE_COLORS[entry.string_type] || TYPE_COLORS.text

  return (
    <div className={`border-b border-border/30 last:border-b-0 transition-colors ${expanded ? "bg-card/30" : "hover:bg-card/20"}`}>
      {/* --- AI-MODIFIED (2026-04-25) --- */}
      {/* Purpose: type=button + aria-expanded + focus-visible ring on collapsible row */}
      {/* Collapsed row */}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-start px-4 py-3 flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
      {/* --- END AI-MODIFIED --- */}
        <div className="pt-0.5 flex-shrink-0">
          {expanded ? <ChevronDown size={14} className="text-muted-foreground" /> : <ChevronRight size={14} className="text-muted-foreground rtl:-scale-x-100" />}
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <TypeBadge type={entry.string_type} />
            <span className="text-[10px] text-muted-foreground/50">{entry.breadcrumb}</span>
            {entry.safety === "restricted" && (
              <span className="text-orange-400" title={t("StringEditor.manyRequiredPlaceholders")}>
                <Shield size={12} />
              </span>
            )}
            {entry.safety === "caution" && (
              <span className="text-yellow-400/60" title={t("StringEditor.hasRequiredPlaceholders")}>
                <AlertTriangle size={10} />
              </span>
            )}
          </div>
          <div className="pe-4">
            <HighlightedText text={entry.default} truncate={120} />
          </div>
        </div>
        <div className="flex-shrink-0 pt-1">
          {isModified && (
            <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[10px] font-medium px-1.5 py-0.5 rounded-full">
              {t("StringEditor.modified")}
            </span>
          )}
        </div>
      </button>

      {/* Expanded editor */}
      {expanded && (
        <div className="px-4 pb-4 pt-1">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-4">
            {/* Left: editor */}
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-medium text-muted-foreground mb-1 uppercase tracking-wider">{t("StringEditor.default")}</p>
                <div className="bg-muted/30 rounded-lg px-3 py-2 border border-border/50">
                  <HighlightedText text={entry.default} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-medium text-muted-foreground mb-1 uppercase tracking-wider">{t("StringEditor.yourVersion")}</p>
                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={entry.default}
                  rows={Math.max(2, Math.ceil(entry.default.length / 70))}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-xs font-mono text-foreground placeholder:text-muted-foreground/30 resize-y focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>

              {entry.placeholders && entry.placeholders.length > 0 && (
                <div>
                  <p className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wider">{t("StringEditor.placeholdersClickToInsert")}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.placeholders.map((ph) => (
                      <button
                        key={ph.name}
                        onClick={() => insertPlaceholder(ph.name)}
                        className="bg-cyan-500/15 text-cyan-300 border border-cyan-500/20 text-[11px] font-mono px-2 py-0.5 rounded hover:bg-cyan-500/25 transition-colors cursor-pointer"
                      >
                        {`{${ph.name}}`}
                        {ph.required && <span className="text-red-400 ms-0.5">*</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {missingPlaceholders.length > 0 && text.trim() && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 flex items-start gap-2">
                  <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-amber-300 text-[11px]">
                    {t("StringEditor.missingRequiredTheBotNeeds", { missingPlaceholders: missingPlaceholders.map(p => `{${p.name}}`).join(", ") })}
                  </p>
                </div>
              )}

              {entry.safety === "restricted" && (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2 flex items-start gap-2">
                  <Shield size={14} className="text-orange-400 flex-shrink-0 mt-0.5" />
                  <p className="text-orange-300 text-[11px]">
                    {t("StringEditor.thisMessageUsesDynamicValues", { value: entry.placeholders?.length || 0 })}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                {isModified && (
                  <button
                    onClick={handleReset}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors disabled:opacity-50"
                  >
                    <RotateCcw size={12} />
                    {t("StringEditor.reset")}
                  </button>
                )}
                <button
                  onClick={handleSave}
                  disabled={saving || !isDirty || missingPlaceholders.length > 0}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ms-auto"
                >
                  <Save size={12} />
                  {saving ? t("StringEditor.saving") : t("StringEditor.save")}
                </button>
              </div>
            </div>

            {/* Right: Discord mockup */}
            <div className="hidden lg:block">
              <p className="text-[10px] font-medium text-muted-foreground mb-1 uppercase tracking-wider">{t("StringEditor.whereThisAppears")}</p>
              <DiscordContextMockup
                contextType={entry.context_type as any}
                contextRegion={entry.context_region}
                text={text || entry.default}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────

export default function TextBrandingPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  const router = useRouter()
  const { id } = router.query
  const guildId = typeof id === "string" ? id : ""
  const { data: dashData } = useDashboard<{ serverName: string; isAdmin: boolean; isMod: boolean }>(guildId, "overview")
  const serverName = dashData?.serverName || t("TextBrandingPage.server") // AI-MODIFIED (2026-11-03): visible fallback via t()
  const isAdmin = dashData?.isAdmin ?? false

  const [catalog, setCatalog] = useState<CatalogData | null>(null)
  const [overridesData, setOverridesData] = useState<OverridesResponse | null>(null)
  const [search, setSearch] = useState("")
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [startHereCollapsed, setStartHereCollapsed] = useState(false)

  useEffect(() => {
    fetch("/string-catalog.json")
      .then((r) => r.json())
      .then(setCatalog)
      .catch(() => toast.error(t("TextBrandingPage.failedToLoadStringCatalog")))
  }, [])

  const loadOverrides = useCallback(() => {
    if (!guildId) return
    fetch(`/api/dashboard/servers/${guildId}/text-overrides`)
      .then((r) => r.json())
      .then(setOverridesData)
      .catch(() => {})
  }, [guildId])

  useEffect(() => { loadOverrides() }, [loadOverrides])

  const overrideMap = useMemo(() => {
    const m = new Map<string, Override>()
    if (overridesData?.overrides) {
      for (const o of overridesData.overrides) {
        m.set(o.text_key, o)
      }
    }
    return m
  }, [overridesData])

  const allStrings = useMemo(() => {
    if (!catalog) return []
    const result: Array<{ entry: StringEntry; domain: string }> = []
    for (const [domain, domData] of Object.entries(catalog.domains)) {
      for (const entry of domData.strings) {
        result.push({ entry, domain })
      }
    }
    return result
  }, [catalog])

  const featureGroupData = useMemo(() => {
    if (!catalog) return []
    return Object.entries(FEATURE_GROUPS).map(([key, group]) => {
      const strings: Array<{ entry: StringEntry; domain: string }> = []
      for (const domain of group.domains) {
        const domData = catalog.domains[domain]
        if (domData) {
          for (const entry of domData.strings) {
            strings.push({ entry, domain })
          }
        }
      }
      const modified = strings.filter(s => overrideMap.has(s.entry.key)).length
      return { key, ...group, strings, total: strings.length, modified }
    }).filter(g => g.total > 0)
  }, [catalog, overrideMap])

  const searchResults = useMemo(() => {
    if (!search.trim()) return null
    const q = search.toLowerCase()
    return allStrings.filter(({ entry }) =>
      entry.default.toLowerCase().includes(q) ||
      entry.breadcrumb.toLowerCase().includes(q) ||
      entry.key.toLowerCase().includes(q) ||
      overrideMap.get(entry.key)?.custom_text?.toLowerCase().includes(q)
    ).slice(0, 80)
  }, [search, allStrings, overrideMap])

  const groupStrings = useMemo(() => {
    if (!selectedGroup) return null
    const group = FEATURE_GROUPS[selectedGroup]
    if (!group || !catalog) return null
    const strings: Array<{ entry: StringEntry; domain: string }> = []
    for (const domain of group.domains) {
      const domData = catalog.domains[domain]
      if (domData) {
        for (const entry of domData.strings) {
          strings.push({ entry, domain })
        }
      }
    }
    const typeOrder = ["gui", "embed", "command", "button", "select", "modal", "notification", "setting", "text"]
    strings.sort((a, b) => typeOrder.indexOf(a.entry.string_type) - typeOrder.indexOf(b.entry.string_type))
    return strings
  }, [selectedGroup, catalog])

  const popularStrings = useMemo(() => {
    return allStrings.filter(s => s.entry.popular)
  }, [allStrings])

  const handleExport = async () => {
    try {
      const res = await fetch(`/api/dashboard/servers/${guildId}/text-overrides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "export" }),
      })
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `text-branding-${guildId}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t("TextBrandingPage.exported"))
    } catch {
      toast.error(t("TextBrandingPage.exportFailed"))
    }
  }

  const handleImport = async () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const data = JSON.parse(text)
        const res = await fetch(`/api/dashboard/servers/${guildId}/text-overrides`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "import", overrides: data.overrides || [] }),
        })
        const result = await res.json()
        if (!res.ok) {
          if (result.requiresPremium) toast.error(t("TextBrandingPage.importRequiresPremium"))
          else toast.error(result.error || t("TextBrandingPage.importFailed"))
          return
        }
        // --- AI-MODIFIED (2026-11-03) --- one translated sentence per case instead of an English template literal
        // --- Original code (commented out for rollback) ---
        // toast.success(`Imported ${result.imported} strings${result.skipped ? `, ${result.skipped} skipped` : ""}`)
        // --- End original code ---
        toast.success(
          result.skipped
            ? t("TextBrandingPage.importedStringsSkipped", { imported: result.imported, skipped: result.skipped })
            : t("TextBrandingPage.importedStrings", { imported: result.imported })
        )
        // --- END AI-MODIFIED ---
        loadOverrides()
      } catch {
        toast.error(t("TextBrandingPage.invalidFile"))
      }
    }
    input.click()
  }

  const handleResetAll = async () => {
    try {
      await fetch(`/api/dashboard/servers/${guildId}/text-overrides`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset-all" }),
      })
      toast.success(t("TextBrandingPage.allCustomizationsReset"))
      loadOverrides()
    } catch {
      toast.error(t("TextBrandingPage.resetFailed"))
    }
    setShowResetConfirm(false)
  }

  if (!catalog) {
    return (
      <Layout SEO={{ title: t("TextBrandingPage.textBrandingLionbot"), description: t("TextBrandingPage.customizeBotText") }}>
        <AdminGuard>
          <ServerGuard requiredLevel="admin">
            <DashboardShell wide nav={<ServerNav serverId={guildId} serverName={serverName} isAdmin={isAdmin} isMod />}>
              <div className="space-y-4 max-w-4xl">
                <div className="h-10 bg-muted/30 rounded-lg animate-pulse" />
                <div className="h-64 bg-muted/20 rounded-xl animate-pulse" />
              </div>
            </DashboardShell>
          </ServerGuard>
        </AdminGuard>
      </Layout>
    )
  }

  const isPremium = overridesData?.isPremium ?? false
  const overrideCount = overridesData?.count ?? 0
  const maxOverrides = overridesData?.maxOverrides ?? 3

  const renderStringList = (strings: Array<{ entry: StringEntry; domain: string }>) => (
    <div className="border border-border/50 rounded-xl overflow-hidden bg-card/20">
      {strings.length === 0 ? (
        <p className="text-center text-muted-foreground text-sm py-8">{t("TextBrandingPage.noStringsFound")}</p>
      ) : (
        strings.map(({ entry, domain }) => (
          <StringEditor
            key={entry.key}
            entry={entry}
            domain={domain}
            override={overrideMap.get(entry.key)}
            serverId={guildId}
            onSaved={loadOverrides}
            isPremium={isPremium}
            overrideCount={overrideCount}
            maxOverrides={maxOverrides}
          />
        ))
      )}
    </div>
  )

  return (
    <Layout SEO={{ title: t("TextBrandingPage.textBrandingLionbot"), description: t("TextBrandingPage.customizeEveryMessageLeoSends") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
          <DashboardShell wide nav={<ServerNav serverId={guildId} serverName={serverName} isAdmin={isAdmin} isMod />}>
            <div className="space-y-6 max-w-5xl">

              {/* Header */}
              <PageHeader
                title={t("TextBrandingPage.textBranding")}
                description={t("TextBrandingPage.makeLeoSpeakYourLanguage")}
              />

              {/* Premium banner + stats */}
              <div className={`rounded-xl border px-5 py-4 flex items-center justify-between flex-wrap gap-3 ${
                isPremium
                  ? "bg-emerald-500/[0.04] border-emerald-500/20"
                  : "bg-gradient-to-r from-amber-500/[0.04] via-rose-500/[0.04] to-violet-500/[0.04] border-amber-500/20"
              }`}>
                <div className="flex items-center gap-3">
                  {isPremium ? (
                    <Sparkles size={18} className="text-emerald-400" />
                  ) : (
                    <Sparkles size={18} className="text-amber-400" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {isPremium ? t("TextBrandingPage.premiumActive") : t("TextBrandingPage.freeTier")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {/* --- AI-MODIFIED (2026-11-03) --- the free-tier text is one translated sentence instead of an English suffix glued on */}
                      {/* --- Original code (commented out for rollback) ---
                      {t("TextBrandingPage.customized", { overrideCount })}{!isPremium && ` (${overrideCount}/${maxOverrides} free)`}
                      --- End original code --- */}
                      {isPremium
                        ? t("TextBrandingPage.customized", { overrideCount })
                        : t("TextBrandingPage.customizedFree", { overrideCount, maxOverrides })}
                      {/* --- END AI-MODIFIED --- */}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors">
                    <Download size={12} />{" "}{t("TextBrandingPage.export")}
                  </button>
                  <button onClick={handleImport} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted/30 transition-colors">
                    <Upload size={12} />{" "}{t("TextBrandingPage.import")}
                  </button>
                  {overrideCount > 0 && (
                    <button onClick={() => setShowResetConfirm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-xs text-red-400 hover:bg-red-500/10 transition-colors">
                      <RotateCcw size={12} />{" "}{t("TextBrandingPage.resetAll")}
                    </button>
                  )}
                </div>
              </div>

              {/* Start Here */}
              <div>
                <button
                  onClick={() => setStartHereCollapsed(!startHereCollapsed)}
                  className="flex items-center gap-2 mb-3 group"
                >
                  <h2 className="text-lg font-semibold text-foreground">{t("TextBrandingPage.startHere")}</h2>
                  <Trans t={t} i18nKey="TextBrandingPage.mostPopularCustomizations" components={{ c0: <span className="text-xs text-muted-foreground/60" /> }} />
                  {startHereCollapsed ? <ChevronDown size={14} className="text-muted-foreground" /> : <ChevronUp size={14} className="text-muted-foreground" />}
                </button>
                {!startHereCollapsed && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {START_HERE_CARDS.map((card) => {
                      const match = popularStrings.find(s => s.entry.key === card.key)
                      if (!match) return null
                      const isCustomized = overrideMap.has(card.key)
                      const Icon = card.icon
                      const typeColor = TYPE_COLORS[match.entry.string_type] || TYPE_COLORS.text

                      return (
                        <button
                          key={card.key}
                          onClick={() => {
                            setSearch(card.key)
                            setSelectedGroup(null)
                          }}
                          className={`text-start rounded-xl border border-border/50 bg-card/30 hover:bg-card/50 hover:border-primary/30 transition-all p-4 space-y-2 ${isCustomized ? "ring-1 ring-amber-500/20" : ""}`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`w-7 h-7 rounded-lg ${typeColor.bg} flex items-center justify-center`}>
                                <Icon size={14} className={typeColor.text} />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-foreground">{t(card.title)}</p>
                                <p className="text-[10px] text-muted-foreground">{t(card.desc)}</p>
                              </div>
                            </div>
                            {isCustomized && (
                              <span className="bg-amber-500/15 text-amber-400 text-[9px] px-1.5 py-0.5 rounded-full border border-amber-500/20">
                                {t("TextBrandingPage.modified")}
                              </span>
                            )}
                          </div>
                          <div className="bg-[#2f3136] rounded-lg px-2.5 py-1.5">
                            <p className="text-[10px] text-[#dcddde] line-clamp-2 font-mono">
                              {isCustomized ? overrideMap.get(card.key)?.custom_text : match.entry.default}
                            </p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setSelectedGroup(null) }}
                  placeholder={t("TextBrandingPage.whatDoYouWantTo")}
                  className="w-full ps-10 pe-10 py-3 bg-card/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Search results */}
              {searchResults && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">{t("TextBrandingPage.results", { length: searchResults.length })}</p>
                  {renderStringList(searchResults)}
                </div>
              )}

              {/* Group detail view */}
              {!searchResults && selectedGroup && groupStrings && (
                <div>
                  <button
                    onClick={() => setSelectedGroup(null)}
                    className="flex items-center gap-1.5 text-xs text-primary hover:underline mb-3"
                  >
                    <ChevronRight size={12} className="rotate-180 rtl:rotate-0" />
                    {t("TextBrandingPage.backToAllFeatures")}
                  </button>
                  <h3 className="text-base font-semibold text-foreground mb-3">
                    {FEATURE_GROUPS[selectedGroup]?.label ? t(FEATURE_GROUPS[selectedGroup].label) : null}
                    <span className="text-muted-foreground font-normal ms-2 text-sm">({groupStrings.length})</span>
                  </h3>
                  {renderStringList(groupStrings)}
                </div>
              )}

              {/* Feature group browser */}
              {!searchResults && !selectedGroup && (
                <div>
                  <h2 className="text-lg font-semibold text-foreground mb-3">{t("TextBrandingPage.browseByFeature")}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {featureGroupData.map((group) => {
                      const Icon = group.icon
                      return (
                        <button
                          key={group.key}
                          onClick={() => setSelectedGroup(group.key)}
                          className="text-start rounded-xl border border-border/50 bg-card/30 hover:bg-card/50 hover:border-primary/30 transition-all px-4 py-3 flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-3">
                            <Icon size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
                            <div>
                              <p className="text-sm font-medium text-foreground">{t(group.label)}</p>
                              <p className="text-[10px] text-muted-foreground">{t("TextBrandingPage.strings", { total: group.total })}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {group.modified > 0 && (
                              <span className="bg-amber-500/15 text-amber-400 border border-amber-500/20 text-[10px] font-medium px-1.5 py-0.5 rounded-full">
                                {t("TextBrandingPage.customized2", { modified: group.modified })}
                              </span>
                            )}
                            <ChevronRight size={14} className="text-muted-foreground rtl:-scale-x-100" />
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

            </div>

            <ConfirmModal
              open={showResetConfirm}
              onClose={() => setShowResetConfirm(false)}
              onConfirm={handleResetAll}
              title={t("TextBrandingPage.resetAllCustomizations")}
              description={t("TextBrandingPage.thisWillDeleteAllCustom", { overrideCount })}
              confirmLabel={t("TextBrandingPage.resetEverything")}
              destructive
            />
          </DashboardShell>
        </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "server-text-branding", "server", "dashboard"])),
  },
})
