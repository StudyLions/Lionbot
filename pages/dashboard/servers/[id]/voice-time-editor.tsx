// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-23
// Purpose: Voice Time Editor admin page - PremiumGate for non-premium,
//          admin config (toggle, limits, auto-disable) for premium servers
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
import { PageHeader, SectionCard, SettingRow, Toggle, NumberInput, SaveBar, toast } from "@/components/dashboard/ui"
import PremiumGate from "@/components/dashboard/PremiumGate"
import { useDashboard, dashboardMutate } from "@/hooks/useDashboard"
import { useRouter } from "next/router"
import { useState, useEffect } from "react"
import {
  Clock, Pencil, Flame, Shield, Settings, BarChart3, Info,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-voice-time-editor.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: label and desc are translation keys now (English in server-voice-time-editor.json);
//   they are translated with t() where the cards are shown
const FEATURE_CARDS = [
  { icon: Clock, label: "featureCards.addMissedSessions.label", desc: "featureCards.addMissedSessions.desc" },
  { icon: Pencil, label: "featureCards.editDuration.label", desc: "featureCards.editDuration.desc" },
  { icon: Flame, label: "featureCards.recoverStreaks.label", desc: "featureCards.recoverStreaks.desc" },
  { icon: Shield, label: "featureCards.auditTrail.label", desc: "featureCards.auditTrail.desc" },
  { icon: Settings, label: "featureCards.adminControls.label", desc: "featureCards.adminControls.desc" },
  { icon: BarChart3, label: "featureCards.monthlyLimits.label", desc: "featureCards.monthlyLimits.desc" },
]
// --- END AI-MODIFIED ---

interface ConfigData {
  isPremium: boolean
  config: {
    manual_sessions_enabled: boolean
    manual_sessions_limit: number
    manual_sessions_until: string | null
  }
  stats: {
    totalEditsThisMonth: number
  }
}

export default function VoiceTimeEditorAdminPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-voice-time-editor")
  const router = useRouter()
  const { id } = router.query
  const serverId = id as string

  const { data, isLoading, mutate } = useDashboard<ConfigData>(
    serverId ? `/api/dashboard/servers/${serverId}/voice-time-editor` : null
  )
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    serverId ? `/api/dashboard/servers/${serverId}` : null
  )
  const serverName = serverData?.server?.name || t("VoiceTimeEditorAdminPage.server")

  const isPremium = data?.isPremium ?? false

  const [enabled, setEnabled] = useState(false)
  const [limit, setLimit] = useState(5)
  const [untilDate, setUntilDate] = useState("")
  const [hasChanges, setHasChanges] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.config) {
      setEnabled(data.config.manual_sessions_enabled)
      setLimit(data.config.manual_sessions_limit)
      setUntilDate(data.config.manual_sessions_until ? data.config.manual_sessions_until.slice(0, 10) : "")
      setHasChanges(false)
    }
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      const resp = await dashboardMutate("PATCH", `/api/dashboard/servers/${serverId}/voice-time-editor`, {
        manual_sessions_enabled: enabled,
        manual_sessions_limit: limit,
        manual_sessions_until: untilDate ? new Date(untilDate + "T23:59:59Z").toISOString() : null,
      })
      if (resp.error) {
        toast.error(resp.error)
      } else {
        toast.success(t("VoiceTimeEditorAdminPage.settingsSavedAllow12"))
        mutate()
        setHasChanges(false)
      }
    } catch {
      toast.error(t("VoiceTimeEditorAdminPage.failedToSaveSettings"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout SEO={{ title: t("VoiceTimeEditorAdminPage.voiceTimeEditorLionbot", { serverName }), description: t("VoiceTimeEditorAdminPage.configureVoiceTimeEditor") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
          {/* --- AI-REPLACED (2026-03-24) ---
              Reason: Migrate to DashboardShell for consistent layout (removes double max-w-4xl nesting)
              --- Original code (commented out for rollback) ---
              <div className="min-h-screen bg-background pt-6 pb-20 px-4">
                <div className="max-w-6xl mx-auto flex gap-8">
                  <ServerNav serverId={serverId} serverName={serverName} isAdmin isMod />
                  <div className="flex-1 min-w-0 max-w-4xl space-y-6">
              --- End original code --- */}
          <DashboardShell nav={<ServerNav serverId={serverId} serverName={serverName} isAdmin isMod />}>
          {/* --- END AI-REPLACED --- */}

                  <PageHeader
                    title={t("VoiceTimeEditorAdminPage.voiceTimeEditor")}
                    description={t("VoiceTimeEditorAdminPage.letMembersAddMissedStudy")}
                  />

                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-20 bg-card/50 rounded-lg animate-pulse" />
                      ))}
                    </div>
                  ) : !isPremium ? (
                    <PremiumGate
                      title={t("VoiceTimeEditorAdminPage.voiceTimeEditor")}
                      subtitle={t("VoiceTimeEditorAdminPage.letYourMembersAddMissed")}
                    >
                      {/* --- AI-MODIFIED (2026-04-25) --- */}
                      {/* Purpose: Map hardcoded greys to semantic tokens for theme + contrast parity */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
                        {FEATURE_CARDS.map(f => (
                          <div
                            key={f.label}
                            className="p-4 rounded-xl bg-card border border-border hover:border-amber-500/20 transition-colors"
                          >
                            <div className="text-amber-400/80 mb-2"><f.icon size={18} /></div>
                            <p className="text-sm font-semibold text-foreground">{t(f.label)}</p>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{t(f.desc)}</p>
                          </div>
                        ))}
                      </div>
                      {/* --- END AI-MODIFIED --- */}
                    </PremiumGate>
                  ) : (
                    <>
                      <SectionCard title={t("VoiceTimeEditorAdminPage.configuration")}>
                        <div className="space-y-0">
                          <SettingRow
                            label={t("VoiceTimeEditorAdminPage.enableVoiceTimeEditor")}
                            description={t("VoiceTimeEditorAdminPage.whenEnabledMembersCanAdd")}
                          >
                            <Toggle
                              checked={enabled}
                              onChange={v => { setEnabled(v); setHasChanges(true) }}
                            />
                          </SettingRow>

                          <SettingRow
                            label={t("VoiceTimeEditorAdminPage.monthlyEditLimitPerUser")}
                            description={t("VoiceTimeEditorAdminPage.howManySessionAddsEdits")}
                          >
                            <NumberInput
                              value={limit}
                              onChange={v => { setLimit(v); setHasChanges(true) }}
                              min={1}
                              max={50}
                            />
                          </SettingRow>

                          <SettingRow
                            label={t("VoiceTimeEditorAdminPage.autoDisableAfterOptional")}
                            description={t("VoiceTimeEditorAdminPage.ifSetTheFeatureAutomatically")}
                          >
                            <input
                              type="date"
                              value={untilDate}
                              onChange={e => { setUntilDate(e.target.value); setHasChanges(true) }}
                              className="bg-muted/30 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                            />
                            {untilDate && (
                              <button
                                onClick={() => { setUntilDate(""); setHasChanges(true) }}
                                className="ms-2 text-xs text-muted-foreground hover:text-foreground"
                              >
                                {t("VoiceTimeEditorAdminPage.clear")}
                              </button>
                            )}
                          </SettingRow>
                        </div>
                      </SectionCard>

                      <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-blue-500/5 border border-blue-500/15">
                        <Info size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-blue-300/80 leading-relaxed space-y-1">
                          <p><Trans t={t} i18nKey="VoiceTimeEditorAdminPage.manualSessionsOnlyAffectStats" components={{ c0: <strong /> }} /></p>
                          <p><Trans t={t} i18nKey="VoiceTimeEditorAdminPage.theyDoNotEarnCoins" components={{ c0: <strong /> }} /></p>
                        </div>
                      </div>

                      {data?.stats && (
                        <SectionCard title={t("VoiceTimeEditorAdminPage.usageThisMonth")}>
                          <div className="flex items-center gap-3 py-2">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <BarChart3 size={18} className="text-primary" />
                            </div>
                            <div>
                              <p className="text-lg font-bold text-foreground">{data.stats.totalEditsThisMonth}</p>
                              <p className="text-xs text-muted-foreground">{t("VoiceTimeEditorAdminPage.totalEditsAcrossAllMembers")}</p>
                            </div>
                          </div>
                        </SectionCard>
                      )}

                      <SaveBar
                        show={hasChanges}
                        onSave={handleSave}
                        onReset={() => {
                          if (data?.config) {
                            setEnabled(data.config.manual_sessions_enabled)
                            setLimit(data.config.manual_sessions_limit)
                            setUntilDate(data.config.manual_sessions_until ? data.config.manual_sessions_until.slice(0, 10) : "")
                          }
                          setHasChanges(false)
                        }}
                        saving={saving}
                      />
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
  props: { ...(await serverSideTranslations(locale ?? "en", ["common", "server-voice-time-editor", "server", "dashboard"])) },
})
