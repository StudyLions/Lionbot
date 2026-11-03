// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-06
// Purpose: Anti AFK System premium feature dashboard page.
//          Admins configure activity checks for voice channel
//          users. Website-only config, no bot commands.
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
import {
  PageHeader, SectionCard, Toggle, NumberInput,
  ChannelSelect, RoleSelect, SaveBar, toast,
} from "@/components/dashboard/ui"
import PremiumGate from "@/components/dashboard/PremiumGate"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { useRouter } from "next/router"
import { useState, useCallback, useEffect, useMemo } from "react"
import {
  ShieldAlert, UserX, Pause, ArrowRightLeft,
  Video, Users, Bell, MessageSquare, Info, AlertTriangle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-anti-afk.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

// ── Types ────────────────────────────────────────────────

interface AntiAfkConfig {
  guildid: string
  enabled: boolean
  check_interval: number
  grace_period: number
  action: string
  max_warnings: number
  min_users: number
  warning_message: string
  exempt_roles: string[]
  target_channels: string[]
  exclude_channels: string[]
  use_dms: boolean
  prompt_channelid: string | null
  fallback_channelid: string | null
  skip_streaming: boolean
  notify_on_action: boolean
  notification_channelid: string | null
  max_actions_per_hour: number
}

// --- AI-MODIFIED (2026-04-08) ---
// Purpose: Add hasAfkChannel and afkTimeout for move_afk gating and conflict warnings
interface ApiResponse {
  config: AntiAfkConfig
  isPremium: boolean
  hasAfkChannel: boolean
  afkTimeout: number
}
// --- END AI-MODIFIED ---

const DEFAULT_CONFIG: AntiAfkConfig = {
  guildid: "",
  enabled: false,
  check_interval: 60,
  grace_period: 5,
  action: "kick",
  max_warnings: 1,
  min_users: 1,
  warning_message: "Are you still studying?",
  exempt_roles: [],
  target_channels: [],
  exclude_channels: [],
  use_dms: false,
  prompt_channelid: null,
  fallback_channelid: null,
  skip_streaming: true,
  notify_on_action: true,
  notification_channelid: null,
  max_actions_per_hour: 100,
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: label and description are translation keys now (English in server-anti-afk.json);
//   they are translated with t() where the options are shown
const ACTION_OPTIONS = [
  {
    id: "kick",
    label: "AntiAfkPage.actions.kick.label",
    description: "AntiAfkPage.actions.kick.description",
    Icon: UserX,
  },
  {
    id: "pause",
    label: "AntiAfkPage.actions.pause.label",
    description: "AntiAfkPage.actions.pause.description",
    Icon: Pause,
  },
  {
    id: "move_afk",
    label: "AntiAfkPage.actions.moveAfk.label",
    description: "AntiAfkPage.actions.moveAfk.description",
    Icon: ArrowRightLeft,
  },
] as const
// --- END AI-MODIFIED ---

// ── Component ────────────────────────────────────────────

export default function AntiAfkPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-anti-afk")
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string

  const apiUrl = id ? `/api/dashboard/servers/${id}/anti-afk` : null
  const { data: apiData, isLoading } = useDashboard<ApiResponse>(apiUrl)
  const { data: serverData } = useDashboard<any>(
    id ? `/api/dashboard/servers/${id}` : null,
  )
  const serverName = serverData?.server?.name || t("AntiAfkPage.server")
  const isPremium = apiData?.isPremium ?? false
  // --- AI-MODIFIED (2026-04-08) ---
  // Purpose: Track AFK channel and timeout for move_afk gating + conflict warning
  const hasAfkChannel = apiData?.hasAfkChannel ?? false
  const afkTimeoutSeconds = apiData?.afkTimeout ?? 0
  const afkTimeoutMinutes = Math.floor(afkTimeoutSeconds / 60)
  // --- END AI-MODIFIED ---

  const [config, setConfig] = useState<AntiAfkConfig>(DEFAULT_CONFIG)
  const [original, setOriginal] = useState<AntiAfkConfig>(DEFAULT_CONFIG)

  // --- AI-MODIFIED (2026-04-13) ---
  // Purpose: Fix ReferenceError -- was accessing config.check_interval before useState declaration
  const hasAfkConflict = hasAfkChannel && afkTimeoutSeconds > 0 && afkTimeoutMinutes <= config.check_interval
  // --- END AI-MODIFIED ---

  useEffect(() => {
    if (!apiData?.config) return
    // --- AI-MODIFIED (2026-04-07) ---
    // Purpose: If move_afk was saved but guild lost its AFK channel, fall back to kick
    const loaded = { ...apiData.config }
    if (loaded.action === "move_afk" && apiData.hasAfkChannel === false) {
      loaded.action = "kick"
    }
    // --- END AI-MODIFIED ---
    setConfig(loaded)
    setOriginal(loaded)
  }, [apiData])

  const hasChanges = useMemo(
    () => JSON.stringify(config) !== JSON.stringify(original),
    [config, original],
  )

  const update = useCallback((patch: Partial<AntiAfkConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleSave = useCallback(async () => {
    try {
      const body: any = {}
      for (const key of Object.keys(config) as (keyof AntiAfkConfig)[]) {
        if (JSON.stringify(config[key]) !== JSON.stringify(original[key])) {
          body[key] = config[key]
        }
      }
      if (Object.keys(body).length === 0) return

      const result = await dashboardMutate(
        "PATCH",
        `/api/dashboard/servers/${guildId}/anti-afk`,
        body,
      )
      invalidate(apiUrl!)
      if (result?.config) {
        setConfig(result.config)
        setOriginal(result.config)
      }
      toast.success(t("AntiAfkPage.antiAfkSettingsSavedChanges"))
    } catch (err: any) {
      toast.error(err?.message || t("AntiAfkPage.failedToSaveSettings"))
    }
  }, [config, original, guildId, apiUrl])

  const handleReset = useCallback(() => {
    setConfig(original)
  }, [original])

  return (
    <Layout SEO={{ title: t("AntiAfkPage.antiAfkSystemLionbotDashboard"), description: t("AntiAfkPage.configureVoiceChannelActivityChecks") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
          <DashboardShell nav={<ServerNav serverId={guildId} serverName={serverName} isAdmin isMod />}>
            <PageHeader
              title={t("AntiAfkPage.antiAfkSystem")}
              description={t("AntiAfkPage.automaticallyCheckIfVoiceChannel")}
            />

            {isLoading ? (
              <div className="space-y-4 mt-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-32 bg-gray-800/50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : !isPremium ? (
              <PremiumGate
                title={t("AntiAfkPage.antiAfkSystem")}
                subtitle={t("AntiAfkPage.keepYourVoiceChannelsHonest")}
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  {ACTION_OPTIONS.map(({ id, label, description, Icon }) => (
                    <div
                      key={id}
                      className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 border border-white/10"
                    >
                      <Icon size={24} className="text-amber-400/70" />
                      <span className="text-sm font-medium text-gray-200">{t(label)}</span>
                      <span className="text-xs text-gray-400 text-center">{t(description)}</span>
                    </div>
                  ))}
                </div>
              </PremiumGate>
            ) : (
              <div className="space-y-6 mt-6">
                {/* ── Section 1: System Control ── */}
                <SectionCard
                  title={t("AntiAfkPage.systemControl")}
                  description={t("AntiAfkPage.enableOrDisableTheAnti")}
                  icon={<ShieldAlert size={16} />}
                >
                  <div className="flex items-center justify-between pt-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full",
                          config.enabled ? "bg-green-400" : "bg-gray-500",
                        )}
                      />
                      <span className="text-sm text-gray-400">
                        {config.enabled ? t("AntiAfkPage.active") : t("AntiAfkPage.inactive")}
                      </span>
                    </div>
                    <Toggle
                      checked={config.enabled}
                      onChange={(v) => update({ enabled: v })}
                    />
                  </div>
                </SectionCard>

                {/* ── Section 2: Check Settings ── */}
                <SectionCard title={t("AntiAfkPage.checkSettings")} icon={<ShieldAlert size={16} />}>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.checkIntervalMinutes")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        <Trans t={t} i18nKey="AntiAfkPage.howOftenEachUserIs" components={{ c0: <span className="text-gray-500" /> }} />
                      </p>
                      <NumberInput
                        value={config.check_interval}
                        onChange={(v) => update({ check_interval: v ?? 60 })}
                        min={15}
                        max={180}
                      />
                      {/* --- AI-MODIFIED (2026-04-08) --- */}
                      {/* Purpose: Warn when Discord's AFK timeout will move users before LionBot checks */}
                      {hasAfkConflict && (
                        <div className="flex items-start gap-2.5 p-3 mt-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                          <AlertTriangle size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />
                          <div className="text-xs text-amber-200/90 space-y-1">
                            <p className="font-medium text-amber-300">
                              {t("AntiAfkPage.discordSAfkTimeoutMay")}
                            </p>
                            <p>
                              <Trans t={t} i18nKey="AntiAfkPage.thisServerSDiscordAfk" components={{ c0: <strong /> }} values={{ afkTimeoutMinutes, value: afkTimeoutMinutes !== 1 ? t("AntiAfkPage.s") : "", check_interval: config.check_interval, value2: config.check_interval === afkTimeoutMinutes ? t("AntiAfkPage.theSame") : t("AntiAfkPage.longer") }} />
                            </p>
                            <p>
                              {afkTimeoutMinutes > 15
                                ? <><Trans t={t} i18nKey="AntiAfkPage.toFixThisEitherSet" components={{ c0: <strong /> }} values={{ afkTimeoutMinutes }} /></>
                                : <><Trans t={t} i18nKey="AntiAfkPage.toFixThisRemoveThe" components={{ c0: <strong /> }} /></>
                              }
                            </p>
                          </div>
                        </div>
                      )}
                      {/* --- END AI-MODIFIED --- */}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.gracePeriodMinutes")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        <Trans t={t} i18nKey="AntiAfkPage.howLongUsersHaveTo" components={{ c0: <span className="text-gray-500" /> }} />
                      </p>
                      <NumberInput
                        value={config.grace_period}
                        onChange={(v) => update({ grace_period: v ?? 5 })}
                        min={2}
                        max={14}
                      />
                    </div>

                    {/* --- AI-MODIFIED (2026-04-07) --- */}
                    {/* Purpose: Disable Move to AFK when server has no AFK channel */}
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        {t("AntiAfkPage.actionOnFailure")}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {ACTION_OPTIONS.map(({ id, label, description, Icon }) => {
                          const disabled = id === "move_afk" && !hasAfkChannel
                          return (
                            <button
                              key={id}
                              onClick={() => !disabled && update({ action: id })}
                              disabled={disabled}
                              className={cn(
                                "flex flex-col items-center gap-2 p-4 rounded-lg border transition-all",
                                disabled
                                  ? "bg-gray-800/30 border-gray-700/50 text-gray-600 cursor-not-allowed opacity-50"
                                  : config.action === id
                                    ? "bg-amber-500/15 border-amber-500/50 text-amber-400"
                                    : "bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300",
                              )}
                            >
                              <Icon size={20} />
                              <span className="text-sm font-medium">{t(label)}</span>
                              <span className="text-[11px] text-center opacity-70">
                                {disabled ? t("AntiAfkPage.noAfkChannelInThis") : t(description)}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    {/* --- END AI-MODIFIED --- */}

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.maxWarningsBeforeAction")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        <Trans t={t} i18nKey="AntiAfkPage.numberOfMissedChecksBefore" components={{ c0: <span className="text-gray-500" /> }} />
                      </p>
                      <NumberInput
                        value={config.max_warnings}
                        onChange={(v) => update({ max_warnings: v ?? 1 })}
                        min={1}
                        max={5}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.minUsersInChannel")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        <Trans t={t} i18nKey="AntiAfkPage.onlyRunChecksWhenThis" components={{ c0: <span className="text-gray-500" /> }} />
                      </p>
                      <NumberInput
                        value={config.min_users}
                        onChange={(v) => update({ min_users: v ?? 1 })}
                        min={1}
                        max={10}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.customWarningMessage")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        {t("AntiAfkPage.theTextShownToUsers")}
                      </p>
                      <textarea
                        value={config.warning_message}
                        onChange={(e) => update({ warning_message: e.target.value })}
                        maxLength={500}
                        rows={2}
                        className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 resize-none"
                        placeholder={t("AntiAfkPage.areYouStillStudying")}
                      />
                      <p className="text-xs text-gray-500 mt-1 text-end">
                        {config.warning_message.length}/500
                      </p>

                      {/* Live preview */}
                      <div className="mt-3 p-3 bg-gray-800/80 rounded-lg border border-gray-700/50">
                        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider font-medium">{t("AntiAfkPage.preview")}</p>
                        <div className="bg-[#2b2d31] rounded-md p-3 border-s-4 border-amber-500">
                          <div className="flex items-center gap-2 mb-1">
                            <ShieldAlert size={14} className="text-amber-400" />
                            <Trans t={t} i18nKey="AntiAfkPage.antiAfkCheck" components={{ c0: <span className="text-xs font-semibold text-amber-400" /> }} />
                          </div>
                          <p className="text-sm text-gray-300">
                            {t("AntiAfkPage.you", { value: config.warning_message || t("AntiAfkPage.areYouStillStudying") })}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            <Trans t={t} i18nKey="AntiAfkPage.clickTheButtonBelowWithin" components={{ c0: <strong /> }} values={{ grace_period: config.grace_period, value: config.grace_period !== 1 ? t("AntiAfkPage.s") : "" }} />
                          </p>
                          <div className="mt-2 inline-flex items-center gap-1.5 bg-[#248046] text-white text-xs px-3 py-1.5 rounded">
                            {t("AntiAfkPage.iMStillHere")}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </SectionCard>

                {/* ── Section 3: Delivery Method ── */}
                {/* --- AI-MODIFIED (2026-04-07) --- */}
                {/* Purpose: Add "Custom Channel" as a third delivery option */}
                <SectionCard title={t("AntiAfkPage.deliveryMethod")} icon={<MessageSquare size={16} />}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        {t("AntiAfkPage.howShouldPromptsBeDelivered")}
                      </label>
                      {(() => {
                        const mode = config.prompt_channelid ? "custom" : config.use_dms ? "dm" : "vc"
                        return (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <button
                                onClick={() => update({ use_dms: false, prompt_channelid: null })}
                                className={cn(
                                  "flex flex-col items-start gap-1 p-4 rounded-lg border transition-all text-start",
                                  mode === "vc"
                                    ? "bg-amber-500/15 border-amber-500/50"
                                    : "bg-gray-800/50 border-gray-700 hover:border-gray-600",
                                )}
                              >
                                <Trans t={t} i18nKey="AntiAfkPage.voiceChannelTextRecommendedPrompts" components={{ c0: <span className={cn("text-sm font-medium", mode === "vc" ? "text-amber-400" : "text-gray-300")} />, c1: <span className="text-xs text-gray-400" /> }} />
                              </button>
                              <button
                                onClick={() => update({ use_dms: false, prompt_channelid: "__pending" })}
                                className={cn(
                                  "flex flex-col items-start gap-1 p-4 rounded-lg border transition-all text-start",
                                  mode === "custom"
                                    ? "bg-amber-500/15 border-amber-500/50"
                                    : "bg-gray-800/50 border-gray-700 hover:border-gray-600",
                                )}
                              >
                                <Trans t={t} i18nKey="AntiAfkPage.customChannelAllPromptsSent" components={{ c0: <span className={cn("text-sm font-medium", mode === "custom" ? "text-amber-400" : "text-gray-300")} />, c1: <span className="text-xs text-gray-400" /> }} />
                              </button>
                              <button
                                onClick={() => update({ use_dms: true, prompt_channelid: null })}
                                className={cn(
                                  "flex flex-col items-start gap-1 p-4 rounded-lg border transition-all text-start",
                                  mode === "dm"
                                    ? "bg-amber-500/15 border-amber-500/50"
                                    : "bg-gray-800/50 border-gray-700 hover:border-gray-600",
                                )}
                              >
                                <Trans t={t} i18nKey="AntiAfkPage.directMessagesPrivateSentTo" components={{ c0: <span className={cn("text-sm font-medium", mode === "dm" ? "text-amber-400" : "text-gray-300")} />, c1: <span className="text-xs text-gray-400" /> }} />
                              </button>
                            </div>

                            {mode === "vc" && (
                              <div className="flex items-start gap-2 p-3 mt-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                <Info size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                                <p className="text-xs text-blue-300">
                                  <Trans t={t} i18nKey="AntiAfkPage.promptsAreSentInThe" components={{ c0: <strong /> }} />
                                </p>
                              </div>
                            )}

                            {mode === "custom" && (
                              <div className="mt-3">
                                <label className="block text-sm font-medium text-gray-200 mb-1">
                                  {t("AntiAfkPage.promptChannel")}
                                </label>
                                <p className="text-xs text-gray-400 mb-2">
                                  {t("AntiAfkPage.allAreYouStudyingPrompts")}
                                </p>
                                <ChannelSelect
                                  guildId={guildId}
                                  value={config.prompt_channelid === "__pending" ? null : config.prompt_channelid}
                                  onChange={(v) => update({ prompt_channelid: (v as string) || null })}
                                  channelTypes={[0]}
                                />
                              </div>
                            )}

                            {mode === "dm" && (
                              <div className="mt-3">
                                <label className="block text-sm font-medium text-gray-200 mb-1">
                                  {t("AntiAfkPage.fallbackChannel")}
                                </label>
                                <p className="text-xs text-gray-400 mb-2">
                                  {t("AntiAfkPage.whereToMentionUsersIf")}
                                </p>
                                <ChannelSelect
                                  guildId={guildId}
                                  value={config.fallback_channelid ?? null}
                                  onChange={(v) => update({ fallback_channelid: (v as string) || null })}
                                  channelTypes={[0]}
                                />
                              </div>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </div>
                </SectionCard>
                {/* --- END AI-MODIFIED --- */}

                {/* ── Section 4: Smart Exemptions ── */}
                <SectionCard title={t("AntiAfkPage.smartExemptions")} icon={<Users size={16} />}>
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-sm font-medium text-gray-200">
                          {t("AntiAfkPage.skipStreamingCameraUsers")}
                        </label>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {t("AntiAfkPage.usersWithCameraOrScreen")}
                        </p>
                      </div>
                      <Toggle
                        checked={config.skip_streaming}
                        onChange={(v) => update({ skip_streaming: v })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.exemptRoles")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        {t("AntiAfkPage.membersWithTheseRolesWill")}
                      </p>
                      <RoleSelect
                        guildId={guildId}
                        value={config.exempt_roles}
                        onChange={(v) => update({ exempt_roles: (v as string[]) || [] })}
                        multiple
                      />
                    </div>

                    {/* --- AI-MODIFIED (2026-04-24) --- */}
                    {/* Purpose: Add category type (4) to channel selectors so
                        admins can target/exclude entire categories at once */}
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.targetChannels")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        {t("AntiAfkPage.onlyCheckUsersInThese")}
                      </p>
                      <ChannelSelect
                        guildId={guildId}
                        value={config.target_channels}
                        onChange={(v) => update({ target_channels: (v as string[]) || [] })}
                        channelTypes={[2, 4, 13]}
                        multiple
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-1">
                        {t("AntiAfkPage.excludeChannels")}
                      </label>
                      <p className="text-xs text-gray-400 mb-2">
                        {t("AntiAfkPage.neverCheckUsersInThese")}
                      </p>
                      <ChannelSelect
                        guildId={guildId}
                        value={config.exclude_channels}
                        onChange={(v) => update({ exclude_channels: (v as string[]) || [] })}
                        channelTypes={[2, 4, 13]}
                        multiple
                      />
                    </div>
                    {/* --- END AI-MODIFIED --- */}

                    {/* --- AI-MODIFIED (2026-04-19) --- */}
                    {/* Purpose: Make it explicit that untracked channels (set in
                        the Voice Tracker config) are auto-excluded from AFK
                        checks. Bug fix shipped same day -- user in GOSS got an
                        AFK check inside an untracked HANGOUT CHAT category. */}
                    <div className="flex items-start gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <Info size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                      <p className="text-xs text-blue-300">
                        <Trans t={t} i18nKey="AntiAfkPage.usersInActivePomodoroTimers" components={{ c0: <span className="font-semibold" /> }} />
                      </p>
                    </div>
                    {/* --- END AI-MODIFIED --- */}
                  </div>
                </SectionCard>

                {/* ── Section 5: Logging ── */}
                <SectionCard title={t("AntiAfkPage.logging")} icon={<Bell size={16} />}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-sm font-medium text-gray-200">
                          {t("AntiAfkPage.notifyOnAction")}
                        </label>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {t("AntiAfkPage.postALogMessageWhen")}
                        </p>
                      </div>
                      <Toggle
                        checked={config.notify_on_action}
                        onChange={(v) => update({ notify_on_action: v })}
                      />
                    </div>

                    {config.notify_on_action && (
                      <div>
                        <label className="block text-sm font-medium text-gray-200 mb-1">
                          {t("AntiAfkPage.notificationChannel")}
                        </label>
                        <p className="text-xs text-gray-400 mb-2">
                          {t("AntiAfkPage.whereToPostActionLog")}
                        </p>
                        <ChannelSelect
                          guildId={guildId}
                          value={config.notification_channelid ?? null}
                          onChange={(v) => update({ notification_channelid: (v as string) || null })}
                          channelTypes={[0]}
                        />
                      </div>
                    )}
                  </div>
                </SectionCard>

                {/* ── SaveBar ── */}
                <SaveBar
                  show={hasChanges}
                  onSave={handleSave}
                  onReset={handleReset}
                />
              </div>
            )}
          </DashboardShell>
        </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "server-anti-afk", "server", "dashboard"])),
  },
})
