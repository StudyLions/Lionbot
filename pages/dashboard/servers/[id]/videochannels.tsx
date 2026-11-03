// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Video channels configuration page
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: Removed unused Badge import (dead code cleanup)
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
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-04-20) ---
// Purpose: Use the SWR `invalidate` helper so the page can refetch
//   itself after the bulk Clear-All-Blacklists action completes.
import { useDashboard, invalidate } from "@/hooks/useDashboard"
// --- END AI-MODIFIED ---
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useEffect, useState, useCallback } from "react"
// --- AI-MODIFIED (2026-04-20) ---
// Purpose: Add icons used by the new "Auto-Blacklisting" SectionCard +
//   "Clear All Active Blacklists" CTA. Built for support ticket #0037.
import { Video, ShieldAlert, ShieldOff, Plus, X, AlertTriangle, CheckCircle2, Info } from "lucide-react"
import ClearBlacklistsModal from "@/components/dashboard/ClearBlacklistsModal"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add i18n imports for serverSideTranslations
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-videochannels.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

interface VideoChannelsData {
  videoGracePeriod: number | null
  studybanRole: string | null
  videoChannelIds: string[]
  exemptRoleIds: string[]
  studybanDurations: { rowid: number; duration: number }[]
  // --- AI-MODIFIED (2026-04-20) ---
  // Purpose: Surface the count of currently active STUDY_BAN tickets
  //   so the "Auto-Blacklisting" card can show how many members would
  //   be cleared by the new bulk action. Exposed by videochannels GET.
  activeBlacklistCount?: number
  // --- END AI-MODIFIED ---
}

export default function VideoChannelsPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-videochannels")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string
  // --- AI-MODIFIED (2026-03-13) ---
  // Purpose: migrated from useEffect+fetch to SWR for proper caching and error handling
  const { data: vcData, error, isLoading: loading, mutate } = useDashboard<VideoChannelsData>(
    id && session ? `/api/dashboard/servers/${id}/videochannels` : null
  )
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    id && session ? `/api/dashboard/servers/${id}` : null
  )
  const serverName = serverData?.server?.name || "Server"
  const [data, setData] = useState<VideoChannelsData | null>(null)
  const [original, setOriginal] = useState<VideoChannelsData | null>(null)
  useEffect(() => {
    if (vcData) {
      setData(vcData)
      setOriginal({ ...vcData })
    } else if (vcData === undefined && !loading) {
      setData(null)
      setOriginal(null)
    }
  }, [vcData, loading])
  // --- END AI-MODIFIED ---
  const [saving, setSaving] = useState(false)
  // --- AI-MODIFIED (2026-04-20) ---
  // Purpose: State for the new "Clear All Active Blacklists" modal
  //   triggered from the Auto-Blacklisting card. Built for support
  //   ticket #0037.
  const [clearModalOpen, setClearModalOpen] = useState(false)
  // --- END AI-MODIFIED ---

  const set = useCallback((updates: Partial<VideoChannelsData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  // --- AI-MODIFIED (2026-03-13) ---
  // Purpose: include studybanRole and studybanDurations in change detection
  const hasChanges =
    data &&
    original &&
    (data.videoGracePeriod !== original.videoGracePeriod ||
      data.studybanRole !== original.studybanRole ||
      JSON.stringify(data.videoChannelIds?.sort()) !== JSON.stringify(original.videoChannelIds?.sort()) ||
      JSON.stringify(data.exemptRoleIds?.sort()) !== JSON.stringify(original.exemptRoleIds?.sort()) ||
      JSON.stringify(data.studybanDurations?.map(d => d.duration).sort()) !== JSON.stringify(original.studybanDurations?.map(d => d.duration).sort()))
  // --- END AI-MODIFIED ---

  const handleSave = async () => {
    if (!data || !original || !hasChanges) return
    setSaving(true)
    try {
      const res = await fetch(`/api/dashboard/servers/${id}/videochannels`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // --- AI-MODIFIED (2026-03-13) ---
        // Purpose: include studybanRole and studybanDurations in save
        body: JSON.stringify({
          videoGracePeriod: data.videoGracePeriod,
          studybanRole: data.studybanRole,
          videoChannelIds: data.videoChannelIds || [],
          exemptRoleIds: data.exemptRoleIds || [],
          studybanDurations: data.studybanDurations?.map(d => d.duration) || [],
        }),
        // --- END AI-MODIFIED ---
      })
      if (!res.ok) throw new Error("Save failed")
      setOriginal({ ...data })
      mutate()
      toast.success(t("VideoChannelsPage.videoChannelsSettingsSavedAllow"))
    } catch {
      toast.error(t("VideoChannelsPage.failedToSaveCheckYour"))
    }
    setSaving(false)
  }

  const handleReset = () => {
    if (original) setData({ ...original })
  }

  return (
    <Layout
      SEO={{
        title: t("VideoChannelsPage.videoChannelsLionbot", { serverName }),
        description: t("VideoChannelsPage.configureVideoRequiredChannelsAnd"),
      }}
    >
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-5xl mx-auto flex gap-8">
                <ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin isMod />
                <div className="flex-1 min-w-0">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin isMod />}>
        {/* --- END AI-REPLACED --- */}
              {/* --- AI-MODIFIED (2026-04-20) --- */}
              {/* Purpose: clarify that auto-blacklisting is a separate, opt-in
                  layer on top of the kick — and is configured below. */}
              <PageHeader
                title={t("VideoChannelsPage.videoChannels")}
                description={t("VideoChannelsPage.setWhichVoiceChannelsRequire")}
              />
              {/* --- END AI-MODIFIED --- */}

              <FirstTimeBanner
                storageKey="videochannels-intro"
                title={t("VideoChannelsPage.whatAreVideoChannels")}
                description={t("VideoChannelsPage.videoChannelsAreVoiceChannels")}
                icon={<Video size={22} />}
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
                    {t("VideoChannelsPage.unableToLoadVideoChannels")}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <SectionCard
                    title={t("VideoChannelsPage.videoRequiredChannels")}
                    description={t("VideoChannelsPage.voiceChannelsWhereMembersMust")}
                    icon={<Video size={18} />}
                  >
                    <SettingRow
                      label={t("VideoChannelsPage.channels")}
                      description={t("VideoChannelsPage.selectVoiceChannelsThatRequire")}
                    >
                      <ChannelSelect
                        guildId={guildId}
                        value={data.videoChannelIds || []}
                        onChange={(v) => set({ videoChannelIds: Array.isArray(v) ? v : v ? [v] : [] })}
                        placeholder={t("VideoChannelsPage.selectVoiceChannels")}
                        multiple
                        channelTypes={[2]}
                      />
                    </SettingRow>
                  </SectionCard>

                  <SectionCard
                    title={t("VideoChannelsPage.exemptRoles")}
                    description={t("VideoChannelsPage.rolesThatDonTNeed")}
                    icon={<ShieldAlert size={18} />}
                  >
                    <SettingRow
                      label={t("VideoChannelsPage.roles")}
                      description={t("VideoChannelsPage.membersWithTheseRolesCan")}
                    >
                      <RoleSelect
                        guildId={guildId}
                        value={data.exemptRoleIds || []}
                        onChange={(v) => set({ exemptRoleIds: Array.isArray(v) ? v : v ? [v] : [] })}
                        placeholder={t("VideoChannelsPage.selectExemptRoles")}
                        multiple
                      />
                    </SettingRow>
                  </SectionCard>

                  <SectionCard
                    title={t("VideoChannelsPage.enforcement")}
                    description={t("VideoChannelsPage.howLongMembersGetTo")}
                    icon={<ShieldAlert size={18} />}
                  >
                    <SettingRow
                      label={t("VideoChannelsPage.gracePeriod")}
                      description={t("VideoChannelsPage.secondsBeforeAMemberWithout")}
                      defaultBadge={t("VideoChannelsPage.defaultSeconds", { count: 90 }) /* AI-MODIFIED (2026-11-03) */}
                    >
                      <NumberInput
                        value={data.videoGracePeriod}
                        onChange={(v) => set({ videoGracePeriod: v })}
                        unit="seconds"
                        min={10}
                        max={600}
                        defaultValue={90}
                        allowNull
                      />
                    </SettingRow>
                  </SectionCard>

                  {/* --- AI-MODIFIED (2026-04-20) --- */}
                  {/* Purpose: New Auto-Blacklisting card. Built for support
                      ticket #0037 ("Study Space - How to completely remove
                      blacklists?"). The previous UI buried the studyban-role
                      selector in the Enforcement card with no indication of
                      the on/off implications. This card:
                        - shows a clear "ON" / "OFF" status banner driven by
                          whether `studybanRole` is set
                        - explains exactly what will happen in each state
                        - shows how many members are currently auto-blacklisted
                        - exposes a "Clear All Active Blacklists" CTA that
                          calls /api/dashboard/servers/[id]/blacklists/clear-all
                  */}
                  <SectionCard
                    title={t("VideoChannelsPage.autoBlacklisting")}
                    description={t("VideoChannelsPage.optionalAutomaticallyPunishRepeatCamera")}
                    icon={<ShieldOff size={18} />}
                  >
                    {data.studybanRole ? (
                      <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3 mb-4 flex items-start gap-2.5">
                        <CheckCircle2 size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                        <div className="text-xs text-emerald-200/90 leading-relaxed">
                          <Trans t={t} i18nKey="VideoChannelsPage.autoBlacklistingIsOnRepeat" components={{ c0: <span className="font-semibold text-emerald-100" /> }} />
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg bg-muted/40 border border-border/60 p-3 mb-4 flex items-start gap-2.5">
                        <Info size={16} className="text-muted-foreground mt-0.5 shrink-0" />
                        <div className="text-xs text-muted-foreground leading-relaxed">
                          <Trans t={t} i18nKey="VideoChannelsPage.autoBlacklistingIsOffMembers" components={{ c0: <span className="font-semibold text-foreground" /> }} />
                        </div>
                      </div>
                    )}

                    {(data.activeBlacklistCount ?? 0) > 0 && (
                      <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3 mb-4 flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <AlertTriangle size={16} className="text-amber-400 mt-0.5 shrink-0" />
                          <div className="text-xs leading-relaxed">
                            <div className="text-amber-100 font-semibold">
                              {t("VideoChannelsPage.memberCurrentlyAutoBlacklisted", { count: data.activeBlacklistCount /* AI-MODIFIED (2026-11-03): plural forms */ })}
                            </div>
                            <div className="text-amber-200/80">
                              {t("VideoChannelsPage.pardonThemAllAndRemove")}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setClearModalOpen(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shrink-0"
                        >
                          <ShieldOff size={14} />
                          {t("VideoChannelsPage.clearAllActiveBlacklists")}
                        </button>
                      </div>
                    )}

                    <SettingRow
                      label={t("VideoChannelsPage.blacklistRole")}
                      description={t("VideoChannelsPage.roleAssignedToRepeatOffenders")}
                      tooltip={t("VideoChannelsPage.whenAMemberIsAuto")}
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex-1 min-w-[200px]">
                          <RoleSelect
                            guildId={guildId}
                            value={data.studybanRole}
                            onChange={(v) => set({ studybanRole: (v as string) || null })}
                            placeholder={t("VideoChannelsPage.selectBlacklistRoleOrLeave")}
                          />
                        </div>
                        {data.studybanRole && (
                          <button
                            onClick={() => set({ studybanRole: null })}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-muted-foreground bg-muted hover:bg-accent hover:text-foreground rounded-lg transition-colors"
                            title={t("VideoChannelsPage.disableAutoBlacklisting")}
                          >
                            <X size={12} />
                            {t("VideoChannelsPage.disable")}
                          </button>
                        )}
                      </div>
                    </SettingRow>
                    <SettingRow
                      label={t("VideoChannelsPage.blacklistDurations")}
                      description={t("VideoChannelsPage.howLongTheRoleIs")}
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          {(data.studybanDurations || []).map((d, i) => (
                            <div key={i} className="flex items-center gap-1 bg-muted rounded-lg px-2 py-1">
                              <input
                                type="number"
                                value={d.duration}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value) || 0
                                  const updated = [...(data.studybanDurations || [])]
                                  updated[i] = { ...updated[i], duration: val }
                                  set({ studybanDurations: updated })
                                }}
                                className="w-20 bg-card border border-border text-white rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                                min={1}
                              />
                              <Trans t={t} i18nKey="VideoChannelsPage.s" components={{ c0: <span className="text-muted-foreground text-xs" /> }} />
                              <button
                                onClick={() => {
                                  const updated = (data.studybanDurations || []).filter((_, j) => j !== i)
                                  set({ studybanDurations: updated })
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
                            const last = data.studybanDurations?.length
                              ? data.studybanDurations[data.studybanDurations.length - 1].duration * 2
                              : 300
                            set({
                              studybanDurations: [
                                ...(data.studybanDurations || []),
                                { rowid: 0, duration: last },
                              ],
                            })
                          }}
                          className="flex items-center gap-1 text-sm text-indigo-400 hover:text-primary transition-colors"
                        >
                          <Plus size={14} />
                          {t("VideoChannelsPage.addDuration")}
                        </button>
                      </div>
                    </SettingRow>
                  </SectionCard>
                  {/* --- END AI-MODIFIED --- */}
                </div>
              )}

              {/* --- AI-MODIFIED (2026-04-20) --- */}
              {/* Purpose: Render the bulk Clear-All-Blacklists modal. */}
              <ClearBlacklistsModal
                open={clearModalOpen}
                onClose={() => setClearModalOpen(false)}
                serverId={guildId}
                serverName={serverName}
                defaultType="STUDY_BAN"
                activeCounts={{
                  STUDY_BAN: data?.activeBlacklistCount ?? 0,
                  SCREEN_BAN: 0,
                }}
                onComplete={() => {
                  mutate()
                  invalidate(`/api/dashboard/servers/${id}/tickets`)
                }}
              />
              {/* --- END AI-MODIFIED --- */}

              <SaveBar
                show={!!hasChanges}
                onSave={handleSave}
                onReset={handleReset}
                saving={saving}
              />
        {/* --- AI-REPLACED (2026-03-24) --- Original: </div></div></div> --- */}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
      </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add getServerSideProps for i18n serverSideTranslations
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-videochannels"])),
  },
})
// --- END AI-MODIFIED ---
