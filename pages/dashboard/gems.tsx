// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: LionGems/Premium page
// ============================================================
// --- AI-MODIFIED (2026-03-13) ---
// Purpose: design system migration - color classes (bg-background, text-foreground, etc.)
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-13) ---
// Purpose: prominent balance, quick-buy buttons, Premium for Your Server section
// --- END AI-MODIFIED ---
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import DashboardNav from "@/components/dashboard/DashboardNav"
import {
  PageHeader,
  Badge,
  SectionCard,
  DataTable,
  EmptyState,
  toast,
  DashboardShell,
} from "@/components/dashboard/ui"
import type { Column } from "@/components/dashboard/ui"
import { useSession } from "next-auth/react"
import { useDashboard } from "@/hooks/useDashboard"
import Link from "next/link"
import { Gem, Star, CreditCard, Gift } from "lucide-react"
// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Use shared Skeleton for consistent loading shape
import { Skeleton } from "@/components/ui/skeleton"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add i18n imports for serverSideTranslations
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-gems.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: labels are translation keys (dashboard-gems.json, "QuickBuyPacks.*"); translated where shown.
const QUICK_BUY_PACKS = [
  { gems: 300, label: "QuickBuyPacks.gems300" },
  { gems: 1550, label: "QuickBuyPacks.gems1550" },
  { gems: 5100, label: "QuickBuyPacks.gems5100" },
]
// --- END AI-MODIFIED ---

interface GemTransaction {
  transactionId: number
  type: string
  amount: number
  userAmount: number
  description: string
  note: string | null
  timestamp: string | null
  fromAccount: string | null
  toAccount: string | null
}

interface GemsData {
  gemBalance: number
  transactions: GemTransaction[]
  premiumGuildIds: string[]
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: labels are translation keys (dashboard-gems.json, "txTypes.*"); translated where shown.
// Unknown transaction types still show their raw type code (see the Type column).
const txTypeConfig: Record<string, { label: string; variant: "success" | "warning" | "info" | "purple" | "default" }> = {
  PURCHASE: { label: "txTypes.purchase", variant: "success" },
  AUTOMATIC: { label: "txTypes.automatic", variant: "info" },
  GIFT: { label: "txTypes.gift", variant: "purple" },
  ADMIN: { label: "txTypes.admin", variant: "warning" },
}
// --- END AI-MODIFIED ---

export default function GemsPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-gems")
  const { data: session } = useSession()
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Removed gem-based server premium purchase (now uses Stripe subscriptions)
  const { data, error, isLoading: loading } = useDashboard<GemsData>(session ? "/api/dashboard/gems" : null)
  // --- END AI-MODIFIED ---

  const transactionColumns: Column<GemTransaction>[] = [
    {
      key: "type",
      label: t("GemsPage.type"),
      sortable: false,
      render: (row) => {
        const cfg = txTypeConfig[row.type] || { label: row.type, variant: "default" as const }
        // --- AI-MODIFIED (2026-11-03) --- known types are translated, unknown ones keep the raw code
        return <Badge variant={cfg.variant}>{txTypeConfig[row.type] ? t(cfg.label) : cfg.label}</Badge>
        // --- END AI-MODIFIED ---
      },
    },
    {
      key: "description",
      label: t("GemsPage.description"),
      sortable: false,
      render: (row) => (
        <span className="text-foreground/80">{row.description || "—"}</span>
      ),
    },
    {
      key: "userAmount",
      label: t("GemsPage.amount"),
      sortable: true,
      render: (row) => (
        <span
          className={`font-mono font-medium ${
            row.userAmount >= 0 ? "text-success" : "text-destructive"
          }`}
        >
          {row.userAmount >= 0 ? "+" : ""}
          {row.userAmount}
        </span>
      ),
    },
    {
      key: "timestamp",
      label: t("GemsPage.date"),
      sortable: true,
      render: (row) => (
        <span className="text-muted-foreground text-xs">
          {row.timestamp
            ? new Date(row.timestamp).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "—"}
        </span>
      ),
    },
  ]

  return (
    <Layout
      SEO={{
        title: t("GemsPage.liongemsLionbotDashboard"),
        description: t("GemsPage.yourLiongemsBalanceAndPremium"),
      }}
    >
      <AdminGuard>
        {/* --- AI-REPLACED (2026-03-24) --- */}
        {/* Reason: Migrated to DashboardShell layout wrapper */}
        {/* Original: <div className="min-h-screen ..."><div className="max-w-6xl ..."><DashboardNav /><div className="flex-1 min-w-0"> */}
        <DashboardShell nav={<DashboardNav />}>
              <PageHeader
                title="LionGems"
                description={t("GemsPage.liongemsAreLionbotSPremium")}
                breadcrumbs={[
                  { label: t("GemsPage.dashboard"), href: "/dashboard" },
                  { label: "LionGems" },
                ]}
              />

              {loading ? (
                // --- AI-MODIFIED (2026-04-25) ---
                // Purpose: Shared Skeleton primitive for consistent pulse + shapes
                <div className="space-y-6" aria-busy="true" aria-live="polite" aria-label={t("GemsPage.loadingLiongems")}>
                  <Skeleton className="rounded-xl h-32" />
                  <Skeleton className="rounded-xl h-48" />
                  <Skeleton className="rounded-xl h-64" />
                </div>
                // --- END AI-MODIFIED ---
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <p className="text-destructive">{error.message}</p>
                </div>
              ) : (
                <>
                  {/* Prominent gem balance */}
                  <div className="relative overflow-hidden rounded-2xl mb-8 bg-gradient-to-br from-amber-600/40 via-amber-700/30 to-amber-900/50 border border-amber-500/40 p-8 shadow-xl">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(251,191,36,0.15),transparent_50%)]" />
                    <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="p-4 rounded-2xl bg-amber-500/25">
                          <Gem size={40} className="text-amber-300" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-amber-200/90 uppercase tracking-wider mb-1">
                            {t("GemsPage.yourBalance")}
                          </p>
                          <p className="text-4xl sm:text-5xl font-bold text-amber-50">
                            <Trans t={t} i18nKey="GemsPage.gems" components={{ c0: <span className="text-2xl font-normal text-amber-200/80 ms-2" /> }} values={{ value: (data?.gemBalance ?? 0).toLocaleString() }} />
                          </p>
                        </div>
                      </div>
                      {/* --- AI-MODIFIED (2026-04-25) --- */}
                      {/* Purpose: Add focus-visible ring to top CTA */}
                      <Link href="/donate">
                        <a className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-amber-500/30 text-amber-100 hover:bg-amber-500/40 border border-amber-400/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                          <CreditCard size={20} />
                          {t("GemsPage.getMoreGems")}
                        </a>
                      </Link>
                      {/* --- END AI-MODIFIED --- */}
                    </div>
                  </div>

                  {/* Quick-buy packs */}
                  <div className="mb-8">
                    <h3 className="text-base font-semibold text-foreground mb-3">{t("GemsPage.quickBuy")}</h3>
                    <div className="flex flex-wrap gap-3">
                      {/* --- AI-MODIFIED (2026-04-25) --- */}
                      {/* Purpose: focus-visible ring + hover-lift for quick-buy cards */}
                      {QUICK_BUY_PACKS.map((pack) => (
                        <Link key={pack.gems} href="/donate">
                          <a className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-card border border-border hover:border-amber-500/50 hover:bg-amber-500/5 transition-all motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                            <Gem size={18} className="text-amber-500" />
                            <Trans t={t} i18nKey="GemsPage.buy" components={{ c0: <span className="font-medium text-foreground" />, c1: <span className="text-sm text-muted-foreground" /> }} values={{ label: t(pack.label) }} />
                          </a>
                        </Link>
                      ))}
                      {/* --- END AI-MODIFIED --- */}
                    </div>
                  </div>

                  {/* Premium Benefits */}
                  <SectionCard
                    title={t("GemsPage.premiumBenefits")}
                    description={t("GemsPage.whatYouCanDoWith")}
                    icon={<Star size={18} />}
                    defaultOpen={true}
                  >
                    <ul className="space-y-2 text-sm text-foreground/80">
                      <li className="flex items-center gap-2">
                        <Gift size={16} className="text-amber-500 flex-shrink-0" />
                        {t("GemsPage.buyCustomProfileSkinsFrom")}
                      </li>
                      <li className="flex items-center gap-2">
                        <Star size={16} className="text-amber-500 flex-shrink-0" />
                        {t("GemsPage.giftGemsToFriendsAnd")}
                      </li>
                      <li className="flex items-center gap-2">
                        <Gem size={16} className="text-amber-500 flex-shrink-0" />
                        {t("GemsPage.unlockExclusiveProfileCardCustomizations")}
                      </li>
                    </ul>
                    {/* --- AI-MODIFIED (2026-04-25) --- */}
                    <Link href="/donate">
                      <a className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary hover:bg-primary/90 text-foreground text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                        <CreditCard size={16} />
                        {t("GemsPage.purchaseGems")}
                      </a>
                    {/* --- END AI-MODIFIED --- */}
                    </Link>
                  </SectionCard>

                  {/* Transaction History */}
                  <SectionCard
                    title={t("GemsPage.transactionHistory")}
                    description={t("GemsPage.recentGemActivity")}
                    icon={<CreditCard size={18} />}
                    defaultOpen={true}
                  >
                    {!data?.transactions?.length ? (
                      <EmptyState
                        icon={
                          <Gem size={48} className="text-muted-foreground" strokeWidth={1} />
                        }
                        title={t("GemsPage.noTransactionsYet")}
                        description={t("GemsPage.yourGemPurchasesAndActivity")}
                        action={{
                          label: t("GemsPage.getGems"),
                          onClick: () => (window.location.href = "/donate"),
                        }}
                      />
                    ) : (
                      <DataTable<GemTransaction>
                        data={data.transactions}
                        columns={transactionColumns}
                        keyExtractor={(row) => String(row.transactionId)}
                        searchable={false}
                        pageSize={10}
                        emptyMessage={t("GemsPage.noTransactionsFound")}
                      />
                    )}
                  </SectionCard>
                </>
              )}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
      </AdminGuard>
    </Layout>
  )
}

// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add getServerSideProps for i18n serverSideTranslations
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-gems"])),
  },
})
// --- END AI-MODIFIED ---
