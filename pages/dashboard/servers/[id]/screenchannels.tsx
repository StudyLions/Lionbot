// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-20
// Purpose: Screen-share channels configuration page. Mirrors the
//          Video Channels page but operates on the screen_channels,
//          screen_exempt_roles and screenban_durations tables, plus
//          the screenban_role / screen_grace_period guild_config
//          columns.
//
//          Built for support ticket #0037 ("Study Space - How to
//          completely remove blacklists?") so admins can manage
//          screen-share enforcement (and turn off auto-blacklisting)
//          from the dashboard, instead of needing the slash command.
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
import {
  PageHeader,
  SectionCard,
  SettingRow,
  ChannelSelect,
  RoleSelect,
  NumberInput,
  FirstTimeBanner,
  SaveBar,
  toast,
} from "@/components/dashboard/ui"
import { useDashboard, invalidate } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useEffect, useState, useCallback } from "react"
import {
  MonitorPlay,
  ShieldAlert,
  ShieldOff,
  Plus,
  X,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react"
import ClearBlacklistsModal from "@/components/dashboard/ClearBlacklistsModal"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-screenchannels.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ScreenChannelsData {
  screenGracePeriod: number | null
  screenbanRole: string | null
  screenChannelIds: string[]
  exemptRoleIds: string[]
  screenbanDurations: { rowid: number; duration: number }[]
  activeBlacklistCount?: number
}

export default function ScreenChannelsPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-screenchannels")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string
  const { data: scData, error, isLoading: loading, mutate } = useDashboard<ScreenChannelsData>(
    id && session ? `/api/dashboard/servers/${id}/screenchannels` : null
  )
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    id && session ? `/api/dashboard/servers/${id}` : null
  )
  const serverName = serverData?.server?.name || "Server"
  const [data, setData] = useState<ScreenChannelsData | null>(null)
  const [original, setOriginal] = useState<ScreenChannelsData | null>(null)
  useEffect(() => {
    if (scData) {
      setData(scData)
      setOriginal({ ...scData })
    } else if (scData === undefined && !loading) {
      setData(null)
      setOriginal(null)
    }
  }, [scData, loading])

  const [saving, setSaving] = useState(false)
  const [clearModalOpen, setClearModalOpen] = useState(false)

  const set = useCallback((updates: Partial<ScreenChannelsData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  const hasChanges =
    data &&
    original &&
    (data.screenGracePeriod !== original.screenGracePeriod ||
      data.screenbanRole !== original.screenbanRole ||
      JSON.stringify(data.screenChannelIds?.sort()) !==
        JSON.stringify(original.screenChannelIds?.sort()) ||
      JSON.stringify(data.exemptRoleIds?.sort()) !==
        JSON.stringify(original.exemptRoleIds?.sort()) ||
      JSON.stringify(data.screenbanDurations?.map((d) => d.duration).sort()) !==
        JSON.stringify(original.screenbanDurations?.map((d) => d.duration).sort()))

  const handleSave = async () => {
    if (!data || !original || !hasChanges) return
    setSaving(true)
    try {
      const res = await fetch(`/api/dashboard/servers/${id}/screenchannels`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          screenGracePeriod: data.screenGracePeriod,
          screenbanRole: data.screenbanRole,
          screenChannelIds: data.screenChannelIds || [],
          exemptRoleIds: data.exemptRoleIds || [],
          screenbanDurations: data.screenbanDurations?.map((d) => d.duration) || [],
        }),
      })
      if (!res.ok) throw new Error("Save failed")
      setOriginal({ ...data })
      mutate()
      toast.success(
        t("ScreenChannelsPage.screenChannelsSettingsSavedAllow")
      )
    } catch {
      toast.error(t("ScreenChannelsPage.failedToSaveCheckYour"))
    }
    setSaving(false)
  }

  const handleReset = () => {
    if (original) setData({ ...original })
  }

  return (
    <Layout
      SEO={{
        title: t("ScreenChannelsPage.screenChannelsLionbot", { serverName }),
        description:
          t("ScreenChannelsPage.configureScreenShareRequiredChannels"),
      }}
    >
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
          <DashboardShell
            nav={<ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin isMod />}
          >
            <PageHeader
              title={t("ScreenChannelsPage.screenChannels")}
              description={t("ScreenChannelsPage.setWhichVoiceChannelsRequire")}
            />

            <FirstTimeBanner
              storageKey="screenchannels-intro"
              title={t("ScreenChannelsPage.whatAreScreenChannels")}
              description={t("ScreenChannelsPage.screenChannelsAreVoiceChannels")}
              icon={<MonitorPlay size={22} />}
            />

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-card/50 border border-border rounded-xl p-6 animate-pulse"
                  >
                    <div className="h-5 bg-muted rounded w-1/4 mb-4" />
                    <div className="space-y-3">
                      <div className="h-10 bg-muted rounded" />
                      <div className="h-10 bg-muted rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : !data ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground">
                  {t("ScreenChannelsPage.unableToLoadScreenChannels")}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <SectionCard
                  title={t("ScreenChannelsPage.screenRequiredChannels")}
                  description={t("ScreenChannelsPage.voiceChannelsWhereMembersMust")}
                  icon={<MonitorPlay size={18} />}
                >
                  <SettingRow
                    label={t("ScreenChannelsPage.channels")}
                    description={t("ScreenChannelsPage.selectVoiceChannelsThatRequire")}
                  >
                    <ChannelSelect
                      guildId={guildId}
                      value={data.screenChannelIds || []}
                      onChange={(v) =>
                        set({ screenChannelIds: Array.isArray(v) ? v : v ? [v] : [] })
                      }
                      placeholder={t("ScreenChannelsPage.selectVoiceChannels")}
                      multiple
                      channelTypes={[2]}
                    />
                  </SettingRow>
                </SectionCard>

                <SectionCard
                  title={t("ScreenChannelsPage.exemptRoles")}
                  description={t("ScreenChannelsPage.rolesThatDonTNeed")}
                  icon={<ShieldAlert size={18} />}
                >
                  <SettingRow
                    label={t("ScreenChannelsPage.roles")}
                    description={t("ScreenChannelsPage.membersWithTheseRolesCan")}
                  >
                    <RoleSelect
                      guildId={guildId}
                      value={data.exemptRoleIds || []}
                      onChange={(v) =>
                        set({ exemptRoleIds: Array.isArray(v) ? v : v ? [v] : [] })
                      }
                      placeholder={t("ScreenChannelsPage.selectExemptRoles")}
                      multiple
                    />
                  </SettingRow>
                </SectionCard>

                <SectionCard
                  title={t("ScreenChannelsPage.enforcement")}
                  description={t("ScreenChannelsPage.howLongMembersGetTo")}
                  icon={<ShieldAlert size={18} />}
                >
                  <SettingRow
                    label={t("ScreenChannelsPage.gracePeriod")}
                    description={t("ScreenChannelsPage.secondsBeforeAMemberWithout")}
                    defaultBadge={t("ScreenChannelsPage.defaultSeconds", { count: 90 }) /* AI-MODIFIED (2026-11-03) */}
                  >
                    <NumberInput
                      value={data.screenGracePeriod}
                      onChange={(v) => set({ screenGracePeriod: v })}
                      unit="seconds"
                      min={10}
                      max={600}
                      defaultValue={90}
                      allowNull
                    />
                  </SettingRow>
                </SectionCard>

                {/* Auto-Blacklisting card. Mirrors the same card on the Video
                    Channels page. The on/off banner is purely driven by whether
                    `screenbanRole` is set. Built for support ticket #0037. */}
                <SectionCard
                  title={t("ScreenChannelsPage.autoBlacklisting")}
                  description={t("ScreenChannelsPage.optionalAutomaticallyPunishRepeatScreen")}
                  icon={<ShieldOff size={18} />}
                >
                  {data.screenbanRole ? (
                    <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3 mb-4 flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                      <div className="text-xs text-emerald-200/90 leading-relaxed">
                        <Trans t={t} i18nKey="ScreenChannelsPage.autoBlacklistingIsOnRepeat" components={{ c0: <span className="font-semibold text-emerald-100" /> }} />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg bg-muted/40 border border-border/60 p-3 mb-4 flex items-start gap-2.5">
                      <Info size={16} className="text-muted-foreground mt-0.5 shrink-0" />
                      <div className="text-xs text-muted-foreground leading-relaxed">
                        <Trans t={t} i18nKey="ScreenChannelsPage.autoBlacklistingIsOffMembers" components={{ c0: <span className="font-semibold text-foreground" /> }} />
                      </div>
                    </div>
                  )}

                  {(data.activeBlacklistCount ?? 0) > 0 && (
                    <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3 mb-4 flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AlertTriangle size={16} className="text-amber-400 mt-0.5 shrink-0" />
                        <div className="text-xs leading-relaxed">
                          <div className="text-amber-100 font-semibold">
                            {t("ScreenChannelsPage.memberCurrentlyAutoBlacklisted", { count: data.activeBlacklistCount /* AI-MODIFIED (2026-11-03): plural forms */ })}
                          </div>
                          <div className="text-amber-200/80">
                            {t("ScreenChannelsPage.pardonThemAllAndRemove")}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setClearModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shrink-0"
                      >
                        <ShieldOff size={14} />
                        {t("ScreenChannelsPage.clearAllActiveBlacklists")}
                      </button>
                    </div>
                  )}

                  <SettingRow
                    label={t("ScreenChannelsPage.blacklistRole")}
                    description={t("ScreenChannelsPage.roleAssignedToRepeatOffenders")}
                    tooltip={t("ScreenChannelsPage.whenAMemberIsAuto")}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex-1 min-w-[200px]">
                        <RoleSelect
                          guildId={guildId}
                          value={data.screenbanRole}
                          onChange={(v) => set({ screenbanRole: (v as string) || null })}
                          placeholder={t("ScreenChannelsPage.selectBlacklistRoleOrLeave")}
                        />
                      </div>
                      {data.screenbanRole && (
                        <button
                          onClick={() => set({ screenbanRole: null })}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-muted-foreground bg-muted hover:bg-accent hover:text-foreground rounded-lg transition-colors"
                          title={t("ScreenChannelsPage.disableAutoBlacklisting")}
                        >
                          <X size={12} />
                          {t("ScreenChannelsPage.disable")}
                        </button>
                      )}
                    </div>
                  </SettingRow>
                  <SettingRow
                    label={t("ScreenChannelsPage.blacklistDurations")}
                    description={t("ScreenChannelsPage.howLongTheRoleIs")}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {(data.screenbanDurations || []).map((d, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1 bg-muted rounded-lg px-2 py-1"
                          >
                            <input
                              type="number"
                              value={d.duration}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0
                                const updated = [...(data.screenbanDurations || [])]
                                updated[i] = { ...updated[i], duration: val }
                                set({ screenbanDurations: updated })
                              }}
                              className="w-20 bg-card border border-border text-white rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                              min={1}
                            />
                            <Trans t={t} i18nKey="ScreenChannelsPage.s" components={{ c0: <span className="text-muted-foreground text-xs" /> }} />
                            <button
                              onClick={() => {
                                const updated = (data.screenbanDurations || []).filter(
                                  (_, j) => j !== i
                                )
                                set({ screenbanDurations: updated })
                              }}
                              className="p-0.5 text-muted-foreground hover:text-destructive transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          const last = data.screenbanDurations?.length
                            ? data.screenbanDurations[
                                data.screenbanDurations.length - 1
                              ].duration * 2
                            : 300
                          set({
                            screenbanDurations: [
                              ...(data.screenbanDurations || []),
                              { rowid: 0, duration: last },
                            ],
                          })
                        }}
                        className="flex items-center gap-1 text-sm text-indigo-400 hover:text-primary transition-colors"
                      >
                        <Plus size={14} />
                        {t("ScreenChannelsPage.addDuration")}
                      </button>
                    </div>
                  </SettingRow>
                </SectionCard>
              </div>
            )}

            <ClearBlacklistsModal
              open={clearModalOpen}
              onClose={() => setClearModalOpen(false)}
              serverId={guildId}
              serverName={serverName}
              defaultType="SCREEN_BAN"
              activeCounts={{
                STUDY_BAN: 0,
                SCREEN_BAN: data?.activeBlacklistCount ?? 0,
              }}
              onComplete={() => {
                mutate()
                invalidate(`/api/dashboard/servers/${id}/tickets`)
              }}
            />

            <SaveBar
              show={!!hasChanges}
              onSave={handleSave}
              onReset={handleReset}
              saving={saving}
            />
          </DashboardShell>
        </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-screenchannels"])),
  },
})
