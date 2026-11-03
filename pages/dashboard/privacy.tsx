// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-07
// Purpose: GDPR privacy dashboard page. Users can view a
//          summary of their stored data, download a full
//          export, or request account data deletion.
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import DashboardNav from "@/components/dashboard/DashboardNav"
import { DashboardShell, PageHeader, toast } from "@/components/dashboard/ui"
import { useSession } from "next-auth/react"
import { useState, useEffect, useCallback } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Shield, Download, Trash2, AlertTriangle, CheckCircle,
  XCircle, Clock, Database, FileJson,
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
import Link from "next/link"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-privacy.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface DataCounts {
  voice_sessions: number
  text_sessions: number
  workout_sessions: number
  tasks: number
  reminders: number
  server_memberships: number
  coin_transactions: number
  gem_transactions: number
  moderation_tickets: number
  has_pet: boolean
  pet_inventory_items: number
  farm_plots: number
  // --- AI-MODIFIED (2026-09-10) ---
  // Purpose: Expose campaign data included in account exports and erasure.
  email_campaign_deliveries?: number
  email_campaign_subscriptions?: number
  email_campaign_suppressions?: number
  // --- END AI-MODIFIED ---
}

interface PendingRequest {
  requestId: number
  status: string
  requestedAt: string
  cooloffExpiresAt: string | null
}

export default function PrivacyPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-privacy")
  const { data: session } = useSession()
  const [dataCounts, setDataCounts] = useState<DataCounts | null>(null)
  const [loadingCounts, setLoadingCounts] = useState(true)
  const [pendingRequest, setPendingRequest] = useState<PendingRequest | null>(null)
  const [loadingRequest, setLoadingRequest] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [exportCooldown, setExportCooldown] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [reason, setReason] = useState("")
  const [showConfirm, setShowConfirm] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [countsRes, requestRes] = await Promise.all([
        fetch("/api/privacy/data-summary"),
        fetch("/api/privacy/deletion-request"),
      ])
      if (countsRes.ok) {
        setDataCounts(await countsRes.json())
      }
      if (requestRes.ok) {
        const data = await requestRes.json()
        setPendingRequest(data.hasPending ? data.request : null)
      }
    } catch {}
    setLoadingCounts(false)
    setLoadingRequest(false)
  }, [])

  useEffect(() => {
    if (session) fetchData()
  }, [session, fetchData])

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await fetch("/api/privacy/data-export")
      if (res.status === 429) {
        const data = await res.json()
        setExportCooldown(data.error)
        toast.error(data.error)
        return
      }
      if (!res.ok) {
        toast.error(t("PrivacyPage.exportFailedPleaseTryAgain"))
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      const disposition = res.headers.get("content-disposition")
      const filename = disposition?.match(/filename="(.+)"/)?.[1] || "lionbot-data-export.json"
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success(t("PrivacyPage.yourDataExportHasBeen"))
      setExportCooldown(t("PrivacyPage.youCanExportAgainIn24Hours")) // AI-MODIFIED (2026-11-03)
    } catch {
      toast.error(t("PrivacyPage.exportFailedPleaseTryAgain"))
    } finally {
      setExporting(false)
    }
  }

  const handleSubmitDeletion = async () => {
    setSubmitting(true)
    try {
      const res = await fetch("/api/privacy/deletion-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success(t("PrivacyPage.deletionRequestSubmitted"))
        setPendingRequest({
          requestId: data.requestId,
          status: "PENDING",
          requestedAt: new Date().toISOString(),
          cooloffExpiresAt: data.cooloffExpiresAt,
        })
        setShowConfirm(false)
        setReason("")
      } else {
        toast.error(data.error || t("PrivacyPage.somethingWentWrong"))
      }
    } catch {
      toast.error(t("PrivacyPage.networkErrorPleaseTryAgain"))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async () => {
    setCancelling(true)
    try {
      const res = await fetch("/api/privacy/deletion-request", { method: "DELETE" })
      const data = await res.json()
      if (res.ok) {
        toast.success(t("PrivacyPage.deletionRequestCancelled"))
        setPendingRequest(null)
      } else {
        toast.error(data.error || t("PrivacyPage.somethingWentWrong"))
      }
    } catch {
      toast.error(t("PrivacyPage.networkErrorPleaseTryAgain"))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <Layout SEO={{ title: t("PrivacyPage.privacyLionbotDashboard"), description: t("PrivacyPage.viewExportOrRequestDeletion") }}>
      <AdminGuard>
        <DashboardShell nav={<DashboardNav />}>
          <PageHeader
            title={t("PrivacyPage.privacyData")}
            description={t("PrivacyPage.viewExportOrRequestDeletion2")}
            breadcrumbs={[
              // --- AI-MODIFIED (2026-11-03) --- breadcrumb labels via t()
              { label: t("dashboard:sidebar.sections.dashboard"), href: "/dashboard" },
              { label: t("PrivacyPage.privacy") },
              // --- END AI-MODIFIED ---
            ]}
          />

          {/* Data Summary */}
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Database size={20} className="text-blue-400" />
              <h2 className="text-lg font-semibold text-foreground">{t("PrivacyPage.yourDataSummary")}</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              {t("PrivacyPage.hereIsAnOverviewOf")}
            </p>
            {loadingCounts ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : dataCounts ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <CountCard label={t("PrivacyPage.voiceSessions")} value={dataCounts.voice_sessions} />
                <CountCard label={t("PrivacyPage.textSessions")} value={dataCounts.text_sessions} />
                <CountCard label={t("PrivacyPage.workoutSessions")} value={dataCounts.workout_sessions} />
                <CountCard label={t("PrivacyPage.tasks")} value={dataCounts.tasks} />
                <CountCard label={t("PrivacyPage.reminders")} value={dataCounts.reminders} />
                <CountCard label={t("PrivacyPage.serverMemberships")} value={dataCounts.server_memberships} />
                <CountCard label={t("PrivacyPage.coinTransactions")} value={dataCounts.coin_transactions} />
                <CountCard label={t("PrivacyPage.gemTransactions")} value={dataCounts.gem_transactions} />
                <CountCard label={t("PrivacyPage.moderationTickets")} value={dataCounts.moderation_tickets} />
                {/* --- AI-MODIFIED (2026-09-10) --- */}
                {/* Purpose: Show optional community-email records in the data summary. */}
                <CountCard label={t("PrivacyPage.communityEmailRecords")} value={dataCounts.email_campaign_deliveries ?? 0} />
                <CountCard label={t("PrivacyPage.emailOptInRecords")} value={dataCounts.email_campaign_subscriptions ?? 0} />
                <CountCard label={t("PrivacyPage.emailDeliveryBlocks")} value={dataCounts.email_campaign_suppressions ?? 0} />
                {/* --- END AI-MODIFIED --- */}
                {dataCounts.has_pet && (
                  <>
                    <CountCard label={t("PrivacyPage.petInventory")} value={dataCounts.pet_inventory_items} />
                    <CountCard label={t("PrivacyPage.farmPlots")} value={dataCounts.farm_plots} />
                  </>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t("PrivacyPage.couldNotLoadDataSummary")}</p>
            )}
          </section>

          {/* Data Export */}
          <section className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <FileJson size={20} className="text-green-400" />
              <h2 className="text-lg font-semibold text-foreground">{t("PrivacyPage.downloadMyData")}</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {t("PrivacyPage.downloadACompleteCopyOf")}
            </p>
            <p className="text-xs text-muted-foreground/70 mb-4">
              {t("PrivacyPage.youCanDownloadYourData")}
            </p>
            {exportCooldown && (
              <p className="text-sm text-amber-400 mb-3">{exportCooldown}</p>
            )}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-green-500/25 active:scale-95"
            >
              <Download size={16} />
              {exporting ? t("PrivacyPage.generatingExport") : t("PrivacyPage.downloadMyData")}
            </button>
          </section>

          {/* Data Deletion */}
          <section className="rounded-2xl border-2 border-red-500/20 bg-red-500/5 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 size={20} className="text-red-400" />
              <h2 className="text-lg font-semibold text-foreground">{t("PrivacyPage.requestDataDeletion")}</h2>
            </div>

            {/* Warning box */}
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 mb-6">
              <div className="flex gap-3">
                <AlertTriangle size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm space-y-2">
                  <p className="text-amber-200 font-medium">{t("PrivacyPage.importantReadBeforeRequestingDeletion")}</p>
                  <ul className="text-muted-foreground space-y-1.5 list-disc ps-4">
                    <li>
                      <Trans t={t} i18nKey="PrivacyPage.ifYouRemainInDiscord" components={{ c0: <strong className="text-foreground" /> }} />
                    </li>
                    <li>
                      <Trans t={t} i18nKey="PrivacyPage.toEnsureYourDataIs" components={{ c0: <strong className="text-foreground" /> }} />
                    </li>
                    <li>
                      <Trans t={t} i18nKey="PrivacyPage.forACompleteRemovalFrom" components={{ c0: <strong className="text-foreground" /> }} />
                    </li>
                    <li>
                      <Trans t={t} i18nKey="PrivacyPage.thereIsA14Day" components={{ c0: <strong className="text-foreground" /> }} />
                    </li>
                    <li>
                      <Trans t={t} i18nKey="PrivacyPage.transactionRecordsAndModerationTickets" components={{ c0: <strong className="text-foreground" /> }} />
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {loadingRequest ? (
              <Skeleton className="h-20 rounded-xl" />
            ) : pendingRequest ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/30 p-4">
                  <div className="flex items-start gap-3">
                    <Clock size={18} className="text-yellow-400 mt-0.5" />
                    <div>
                      <p className="text-yellow-400 font-medium">{t("PrivacyPage.pendingDeletionRequest")}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {t("PrivacyPage.requestSubmittedOn", { requestId: pendingRequest.requestId, value: new Date(pendingRequest.requestedAt).toLocaleDateString("en-US", {
                          year: "numeric", month: "long", day: "numeric",
                        }) })}
                      </p>
                      {pendingRequest.cooloffExpiresAt && (
                        <p className="text-sm text-muted-foreground mt-1">
                          <Trans t={t} i18nKey="PrivacyPage.coolingOffPeriodEndsOn" components={{ c0: <span className="text-foreground font-medium" /> }} values={{ value: new Date(pendingRequest.cooloffExpiresAt).toLocaleDateString("en-US", {
                              year: "numeric", month: "long", day: "numeric",
                            }) }} />
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-600 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all active:scale-95"
                >
                  <XCircle size={16} />
                  {cancelling ? t("PrivacyPage.cancelling") : t("PrivacyPage.cancelDeletionRequest")}
                </button>
              </div>
            ) : showConfirm ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="deletion-reason" className="block text-sm font-medium text-muted-foreground mb-2">
                    {t("PrivacyPage.reasonForDeletionOptional")}
                  </label>
                  <textarea
                    id="deletion-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    maxLength={1000}
                    rows={3}
                    placeholder={t("PrivacyPage.youMayOptionallyTellUs")}
                    className="w-full rounded-xl bg-card border border-border px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSubmitDeletion}
                    disabled={submitting}
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-red-500/25 active:scale-95"
                  >
                    <Trash2 size={16} />
                    {submitting ? t("PrivacyPage.submitting") : t("PrivacyPage.confirmDeletionRequest")}
                  </button>
                  <button
                    onClick={() => { setShowConfirm(false); setReason("") }}
                    className="px-5 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-medium transition-all active:scale-95"
                  >
                    {t("PrivacyPage.cancel")}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground/70">
                  {t("PrivacyPage.byClickingConfirmYouAcknowledge")}
                </p>
              </div>
            ) : (
              <button
                onClick={() => setShowConfirm(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-red-500/25 active:scale-95"
              >
                <Trash2 size={16} />
                {t("PrivacyPage.requestDataDeletion")}
              </button>
            )}
          </section>

          {/* Link to privacy policy */}
          <div className="text-center text-sm text-muted-foreground pb-8">
            {t("PrivacyPage.readOurFull")}{" "}
            <Link href="/privacy-policy" className="text-primary hover:underline">
              {t("PrivacyPage.privacyPolicy")}
            </Link>{" "}{t("PrivacyPage.forDetailsOnWhatData")}
          </div>
        </DashboardShell>
      </AdminGuard>
    </Layout>
  )
}

function CountCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-background/50 border border-border/50 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold text-foreground mt-1">{value.toLocaleString()}</p>
    </div>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-privacy"]) /* AI-MODIFIED (2026-11-03): + dashboard (shared dashboard UI text) */),
  },
})
