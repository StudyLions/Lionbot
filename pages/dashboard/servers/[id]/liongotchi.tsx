// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-20
// Purpose: LionGotchi server settings page for admins
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
import {
  SectionCard, SettingRow, Toggle, NumberInput, TextInput,
  ChannelSelect, RoleSelect, SaveBar, PageHeader, toast,
} from "@/components/dashboard/ui"
import { useDashboard, dashboardMutate } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Add useRef for the keydown/beforeunload handler ref pattern
// (lets us add empty dep arrays so listeners only bind once instead of
// every render -- previous code re-bound on every state change.)
import { useEffect, useState, useCallback, useMemo, useRef } from "react"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: Removed unused Hash import (dead code cleanup)
import {
  PawPrint, Bell, Shield, Power,
} from "lucide-react"
// --- END AI-MODIFIED ---
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-liongotchi.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface LGConfig {
  lg_enabled: boolean | null
  lg_drop_channel: string | null
  lg_guild_display_name: string | null
  lg_teaser_enabled: boolean | null
  lg_activity_role: string | null
  lg_drop_delete_after: number | null
}

const DEFAULTS: LGConfig = {
  lg_enabled: true,
  lg_drop_channel: null,
  lg_guild_display_name: null,
  lg_teaser_enabled: true,
  lg_activity_role: null,
  lg_drop_delete_after: null,
}

const DISPLAY_NAME_REGEX = /^[a-zA-Z0-9 ]*$/

export default function LionGotchiSettings() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-liongotchi")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string

  const { data: configData, error, isLoading: loading, mutate } = useDashboard<LGConfig>(
    id && session ? `/api/dashboard/servers/${id}/liongotchi-config` : null
  )
  // --- AI-MODIFIED (2026-03-24) ---
  // Purpose: Fetch server name so ServerNav shows actual name instead of "..."
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    id && session ? `/api/dashboard/servers/${id}` : null
  )
  const serverName = serverData?.server?.name || "Server"
  // --- END AI-MODIFIED ---

  const [config, setConfig] = useState<LGConfig | null>(null)
  const [original, setOriginal] = useState<LGConfig | null>(null)
  const [saving, setSaving] = useState(false)
  const [displayNameError, setDisplayNameError] = useState<string | null>(null)

  useEffect(() => {
    if (configData) {
      setConfig(configData)
      setOriginal({ ...configData })
    } else if (!loading && !configData) {
      setConfig(null)
      setOriginal(null)
    }
  }, [configData, loading])

  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Premium polish -- fix perf bug where these two effects had no dep
  // array, so they re-bound a global keydown + beforeunload listener on EVERY
  // render. With dozens of inputs in this page that's hundreds of unnecessary
  // add/removeEventListener calls. The ref pattern lets us always read the
  // latest hasChanges/handleSave from inside the handler while only binding
  // the listener once on mount. The actual ref assignment happens further
  // down (after hasChanges/handleSave are declared) to avoid TDZ issues.
  // --- Original code (commented out for rollback) ---
  // useEffect(() => {
  //   function handleKeyDown(e: KeyboardEvent) {
  //     if ((e.ctrlKey || e.metaKey) && e.key === "s") {
  //       e.preventDefault()
  //       if (hasChanges) handleSave()
  //     }
  //   }
  //   document.addEventListener("keydown", handleKeyDown)
  //   return () => document.removeEventListener("keydown", handleKeyDown)
  // })
  //
  // useEffect(() => {
  //   function handleBeforeUnload(e: BeforeUnloadEvent) {
  //     if (hasChanges) {
  //       e.preventDefault()
  //       e.returnValue = ""
  //     }
  //   }
  //   window.addEventListener("beforeunload", handleBeforeUnload)
  //   return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  // })
  // --- End original code ---
  const liveSaveRef = useRef<{ hasChanges: boolean; handleSave: () => void }>({
    hasChanges: false,
    handleSave: () => {},
  })

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault()
        if (liveSaveRef.current.hasChanges) liveSaveRef.current.handleSave()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (liveSaveRef.current.hasChanges) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [])
  // --- END AI-MODIFIED ---

  const set = useCallback(<K extends keyof LGConfig>(key: K, value: LGConfig[K]) => {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev))
  }, [])

  const isModified = useCallback((key: keyof LGConfig) => {
    if (!config || !original) return false
    return JSON.stringify(config[key]) !== JSON.stringify(original[key])
  }, [config, original])

  const hasChanges = config && original && JSON.stringify(config) !== JSON.stringify(original)

  const changeCount = useMemo(() => {
    if (!config || !original) return 0
    let count = 0
    for (const key of Object.keys(config) as (keyof LGConfig)[]) {
      if (JSON.stringify(config[key]) !== JSON.stringify(original[key])) count++
    }
    return count
  }, [config, original])

  const handleSave = async () => {
    if (!config || !original || !hasChanges || !id) return

    if (displayNameError) {
      toast.error(displayNameError)
      return
    }

    setSaving(true)
    try {
      const changes: Record<string, any> = {}
      for (const key of Object.keys(config) as (keyof LGConfig)[]) {
        if (JSON.stringify(config[key]) !== JSON.stringify(original[key])) {
          changes[key] = config[key]
        }
      }

      await dashboardMutate("PATCH", `/api/dashboard/servers/${id}/liongotchi-config`, changes)

      setOriginal({ ...config })
      mutate()
      toast.success(t("LionGotchiSettings.savedLiongotchiSettingAllow1", { count: Object.keys(changes).length /* AI-MODIFIED (2026-11-03): plural forms */ }))
    } catch {
      toast.error(t("LionGotchiSettings.failedToSaveCheckYour"))
    }
    setSaving(false)
  }

  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Sync the latest hasChanges + handleSave into the ref used by the
  // mounted-once keydown / beforeunload handlers above. This runs every render
  // (cheap -- two property writes), but the listeners themselves only bind once.
  liveSaveRef.current = { hasChanges: !!hasChanges, handleSave }
  // --- END AI-MODIFIED ---

  const handleReset = () => {
    if (original) setConfig({ ...original })
    setDisplayNameError(null)
  }

  const handleDisplayNameChange = (value: string | null) => {
    const v = value ?? ""
    if (v.length > 12) {
      setDisplayNameError(t("LionGotchiSettings.displayNameMustBe12"))
      return
    }
    if (!DISPLAY_NAME_REGEX.test(v)) {
      setDisplayNameError(t("LionGotchiSettings.onlyEnglishLettersNumbersAnd"))
      return
    }
    setDisplayNameError(null)
    set("lg_guild_display_name", v || null)
  }

  const lgEnabled = config?.lg_enabled ?? true

  return (
    <Layout SEO={{ title: t("LionGotchiSettings.liongotchiSettingsLionbot"), description: t("LionGotchiSettings.liongotchiServerSettings") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-6xl mx-auto flex gap-8">
                <ServerNav serverId={guildId} serverName="..." isAdmin isMod />
                <div className="flex-1 min-w-0">
            --- End original code --- */}
        {/* --- AI-MODIFIED (2026-03-24) --- Purpose: Use fetched serverName instead of hardcoded "..." --- */}
        <DashboardShell nav={<ServerNav serverId={guildId} serverName={serverName} isAdmin isMod />}>
        {/* --- END AI-MODIFIED --- */}
        {/* --- END AI-REPLACED --- */}
              <PageHeader
                title={t("LionGotchiSettings.liongotchiSettings")}
                description={t("LionGotchiSettings.configureHowLiongotchiWorksIn")}
              />

              {loading && (
                <div className="space-y-4 mt-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-card/50 border border-border rounded-xl p-5 animate-pulse">
                      <div className="h-4 bg-muted rounded w-1/3 mb-3" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  ))}
                </div>
              )}

              {error && (
                <div className="mt-6 bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
                  {t("LionGotchiSettings.failedToLoadLiongotchiSettings")}
                </div>
              )}

              {!loading && config && (
                <div className="space-y-5 mt-6">

                  {/* General */}
                  <SectionCard
                    title={t("LionGotchiSettings.general")}
                    description={t("LionGotchiSettings.masterToggleAndServerDisplay")}
                    icon={<PawPrint size={18} />}
                  >
                    <SettingRow
                      label={t("LionGotchiSettings.enableLiongotchi")}
                      description={t("LionGotchiSettings.whenDisabledAllPetActivity")}
                      isModified={isModified("lg_enabled")}
                    >
                      <Toggle
                        checked={config.lg_enabled ?? true}
                        onChange={(v) => set("lg_enabled", v)}
                      />
                    </SettingRow>

                    <SettingRow
                      label={t("LionGotchiSettings.serverDisplayName")}
                      description={t("LionGotchiSettings.customNameShownOnUsers")}
                      tooltip={t("LionGotchiSettings.thisAppearsOnTheGameboy")}
                      defaultBadge={t("LionGotchiSettings.defaultDiscordServerName") /* AI-MODIFIED (2026-11-03) */}
                      isModified={isModified("lg_guild_display_name")}
                    >
                      <div className="w-full max-w-xs">
                        <TextInput
                          value={config.lg_guild_display_name || ""}
                          onChange={handleDisplayNameChange}
                          placeholder={t("LionGotchiSettings.eGStudyhq")}
                          maxLength={12}
                        />
                        {displayNameError && (
                          <p className="mt-1 text-xs text-red-400">{displayNameError}</p>
                        )}
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {t("LionGotchiSettings.n12Characters", { length: (config.lg_guild_display_name || "").length })}
                        </p>
                      </div>
                    </SettingRow>
                  </SectionCard>

                  {/* Drop Notifications */}
                  <SectionCard
                    title={t("LionGotchiSettings.dropNotifications")}
                    description={t("LionGotchiSettings.controlWhereAndHowItem")}
                    icon={<Bell size={18} />}
                  >
                    {!lgEnabled && (
                      <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 mb-3">
                        <Power size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-300/90 leading-relaxed">
                          {t("LionGotchiSettings.liongotchiIsDisabledForThis")}
                        </p>
                      </div>
                    )}

                    <SettingRow
                      label={t("LionGotchiSettings.dropChannel")}
                      description={t("LionGotchiSettings.channelWhereItemDropNotifications")}
                      tooltip={t("LionGotchiSettings.settingADedicatedDropChannel")}
                      isModified={isModified("lg_drop_channel")}
                    >
                      <ChannelSelect
                        guildId={guildId}
                        value={config.lg_drop_channel ?? null}
                        onChange={(v) => set("lg_drop_channel", (v as string) || null)}
                        channelTypes={[0, 5]}
                        placeholder={t("LionGotchiSettings.userSActiveChannel")}
                      />
                    </SettingRow>

                    <SettingRow
                      label={t("LionGotchiSettings.autoDeleteTimer")}
                      description={t("LionGotchiSettings.secondsBeforeDropNotificationsAuto")}
                      tooltip={t("LionGotchiSettings.lowerValuesKeepChannelsCleaner")}
                      defaultBadge={t("LionGotchiSettings.defaultAutoDelete") /* AI-MODIFIED (2026-11-03) */}
                      isModified={isModified("lg_drop_delete_after")}
                    >
                      <NumberInput
                        value={config.lg_drop_delete_after}
                        onChange={(v) => set("lg_drop_delete_after", v)}
                        unit="seconds"
                        min={10}
                        max={600}
                        allowNull
                        placeholder={t("LionGotchiSettings.default")}
                      />
                    </SettingRow>
                  </SectionCard>

                  {/* Activity & Access */}
                  <SectionCard
                    title={t("LionGotchiSettings.activityAccess")}
                    description={t("LionGotchiSettings.controlWhoEarnsPetRewards")}
                    icon={<Shield size={18} />}
                  >
                    {!lgEnabled && (
                      <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 mb-3">
                        <Power size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-amber-300/90 leading-relaxed">
                          {t("LionGotchiSettings.liongotchiIsDisabledForThis")}
                        </p>
                      </div>
                    )}

                    <SettingRow
                      label={t("LionGotchiSettings.activityRole")}
                      description={t("LionGotchiSettings.onlyMembersWithThisRole")}
                      tooltip={t("LionGotchiSettings.usefulForRestrictingLiongotchiTo")}
                      defaultBadge={t("LionGotchiSettings.defaultAllMembers") /* AI-MODIFIED (2026-11-03) */}
                      isModified={isModified("lg_activity_role")}
                    >
                      <RoleSelect
                        guildId={guildId}
                        value={config.lg_activity_role ?? null}
                        onChange={(v) => set("lg_activity_role", (v as string) || null)}
                        placeholder={t("LionGotchiSettings.allMembersNoRestriction")}
                        excludeManaged
                        excludeEveryone
                      />
                    </SettingRow>

                    <SettingRow
                      label={t("LionGotchiSettings.teaserMessages")}
                      description={t("LionGotchiSettings.occasionallyShowGetAPet")}
                      tooltip={t("LionGotchiSettings.teasersHaveA5Chance")}
                      isModified={isModified("lg_teaser_enabled")}
                    >
                      <Toggle
                        checked={config.lg_teaser_enabled ?? true}
                        onChange={(v) => set("lg_teaser_enabled", v)}
                      />
                    </SettingRow>
                  </SectionCard>

                </div>
              )}

              <SaveBar
                show={!!hasChanges}
                onSave={handleSave}
                onReset={handleReset}
                saving={saving}
                label={changeCount > 0 ? `${changeCount} unsaved change${changeCount !== 1 ? "s" : ""}` : undefined}
              />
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
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-liongotchi"])),
  },
})
