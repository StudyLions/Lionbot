// ============================================================
// AI-GENERATED FILE
// Created: 2026-05-19
// Purpose: /dashboard/anki — manage paired Anki addon devices
//          and the user's "home guild" for Anki review credit.
//
//          Stays out of the main DashboardNav sidebar in Stage 1
//          (the link is wired up at Stage 3 when the addon
//          launches publicly). The page is reachable directly
//          from /anki/connect's "Change home guild" link and from
//          inside the addon's settings panel.
//
//          Visual style follows the gift-claim shell — centered
//          card, no marketing gradients, single source of truth
//          per row.
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import DashboardNav from "@/components/dashboard/DashboardNav"
import { useEffect, useState, useCallback, type ReactNode } from "react"
import { useSession } from "next-auth/react"
import Head from "next/head"
// --- AI-MODIFIED (2026-11-03) --- translations (see getServerSideProps at the end)
import type { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- END AI-MODIFIED ---
import {
  Laptop, Globe, RotateCcw, AlertTriangle,
  Download, X, Pencil, Sparkles, Flame, Trophy, Heart, BookOpenCheck,
} from "lucide-react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-anki.json
import { useTranslation } from "next-i18next"
import type { TFunction } from "i18next" // AI-MODIFIED (2026-11-03): t is passed to formatRelative
// --- END AI-MODIFIED ---

interface DeviceRow {
  device_id: string
  device_name: string
  addon_version: string | null
  os_platform: string | null
  anki_version: string | null
  created_at: string
  last_seen_at: string
  revoked_at: string | null
  revoked_reason: string | null
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: formatRelative takes the component's t so "just now", "5 min ago" ... come from dashboard-anki.json ("relativeTime")
// --- Original code (commented out for rollback) ---
// function formatRelative(iso: string): string {
//   const ms = Date.now() - new Date(iso).getTime()
//   if (ms < 60_000) return "just now"
//   const min = Math.floor(ms / 60_000)
//   if (min < 60) return `${min} min ago`
//   const hr = Math.floor(min / 60)
//   if (hr < 24) return `${hr} hour${hr === 1 ? "" : "s"} ago`
//   const day = Math.floor(hr / 24)
//   if (day < 30) return `${day} day${day === 1 ? "" : "s"} ago`
//   const mo = Math.floor(day / 30)
//   if (mo < 12) return `${mo} month${mo === 1 ? "" : "s"} ago`
//   const yr = Math.floor(mo / 12)
//   return `${yr} year${yr === 1 ? "" : "s"} ago`
// }
// --- End original code ---
function formatRelative(iso: string, t: TFunction): string {
  const ms = Date.now() - new Date(iso).getTime()
  if (ms < 60_000) return t("relativeTime.justNow")
  const min = Math.floor(ms / 60_000)
  if (min < 60) return t("relativeTime.minutesAgo", { count: min })
  const hr = Math.floor(min / 60)
  if (hr < 24) return t("relativeTime.hoursAgo", { count: hr })
  const day = Math.floor(hr / 24)
  if (day < 30) return t("relativeTime.daysAgo", { count: day })
  const mo = Math.floor(day / 30)
  if (mo < 12) return t("relativeTime.monthsAgo", { count: mo })
  const yr = Math.floor(mo / 12)
  return t("relativeTime.yearsAgo", { count: yr })
}
// --- END AI-MODIFIED ---

interface AnkiSummary {
  stats: {
    cards: { today: number; week: number; month: number; all_time: number }
    streak: { days: number; min_cards_per_day: number }
    rank: { scope: string; today: number | null; all_time: number | null }
    daily_progress: { gold: { earned: number; cap: number } }
  }
  pet: {
    name: string | null
    level: number
    xp: number
    food: number
    bath: number
    sleep: number
    expression: string | null
  } | null
}

function StatTile({ label, value, icon, accent }: { label: string; value: number; icon?: ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-lg border border-border ${accent ? "bg-amber-500/5" : "bg-background/40"} p-3`}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-2xl font-semibold text-foreground mt-1 tabular-nums">
        {(value ?? 0).toLocaleString()}
      </div>
    </div>
  )
}

function NeedBar({ label, value }: { label: string; value: number }) {
  const v = Math.max(0, Math.min(8, value ?? 0))
  const pct = (v / 8) * 100
  const color = v >= 6 ? "bg-emerald-500" : v >= 3 ? "bg-amber-500" : "bg-rose-500"
  return (
    <div>
      <div className="flex justify-between text-[11px] text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{v}/8</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary/60 mt-1 overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function AnkiDashboardPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-anki")
  return (
    <AdminGuard>
      <Layout
        SEO={{
          title: t("AnkiDashboardPage.ankiDevicesLionbot"),
          description: t("AnkiDashboardPage.manageAnkiAddonsPairedTo"),
        }}
      >
        <Head>
          <title>{t("AnkiDashboardPage.ankiDevicesLionbot")}</title>
        </Head>
        <div className="flex flex-col lg:flex-row min-h-screen bg-background">
          <DashboardNav />
          <main className="flex-1 p-4 lg:p-8 max-w-4xl mx-auto w-full">
            <PageInner />
          </main>
        </div>
      </Layout>
    </AdminGuard>
  )
}

function PageInner() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-anki")
  const { status: sessionStatus } = useSession()

  const [devices, setDevices] = useState<DeviceRow[] | null>(null)
  const [summary, setSummary] = useState<AnkiSummary | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const loadAll = useCallback(async () => {
    setLoadError(null)
    try {
      const dRes = await fetch("/api/anki/devices")
      if (!dRes.ok) throw new Error(t("PageInner.failedToLoadDevices")) // AI-MODIFIED (2026-11-03)
      const dData = await dRes.json()
      setDevices(dData.devices)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("PageInner.failedToLoad") /* AI-MODIFIED (2026-11-03) */
      setLoadError(msg)
    }
    // Summary (review stats + LionGotchi) is best-effort — it must never block
    // or break the device manager, so failures are swallowed (the section just
    // falls back to its static description).
    try {
      const sRes = await fetch("/api/anki/me/summary")
      if (sRes.ok) setSummary(await sRes.json())
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      loadAll()
    }
  }, [sessionStatus, loadAll])

  async function onRevoke(deviceId: string) {
    if (!confirm(t("PageInner.signOutThisDeviceThe"))) return
    setBusy(deviceId)
    try {
      const res = await fetch("/api/anki/devices?action=revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device_id: deviceId }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        alert(d.message || t("PageInner.couldnTSignOutThat"))
      } else {
        await loadAll()
      }
    } finally {
      setBusy(null)
    }
  }

  async function onRevokeAll() {
    if (!confirm(t("PageInner.signOutAllOfYour"))) return
    setBusy("all")
    try {
      const res = await fetch("/api/anki/devices?action=revoke_all", {
        method: "POST",
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        alert(d.message || t("PageInner.couldnTSignOutDevices"))
      } else {
        await loadAll()
      }
    } finally {
      setBusy(null)
    }
  }

  async function onRename(deviceId: string, currentName: string) {
    const next = prompt(t("PageInner.renameThisDevice"), currentName) /* AI-MODIFIED (2026-11-03) */
    if (!next || next === currentName) return
    setBusy(deviceId)
    try {
      const res = await fetch("/api/anki/devices?action=rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device_id: deviceId, name: next.slice(0, 64) }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        alert(d.message || t("PageInner.couldnTRename"))
      } else {
        await loadAll()
      }
    } finally {
      setBusy(null)
    }
  }

  if (sessionStatus === "loading") return <div className="py-20 text-center text-muted-foreground">{t("PageInner.loading")}</div>
  if (sessionStatus !== "authenticated") return null // AdminGuard handles redirect

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">{t("PageInner.ankiDevices")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("PageInner.manageAnkiAddonsPairedTo")}
          </p>
        </div>
      </header>

      {loadError && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-500 mt-0.5" />
          <div className="text-sm">
            <p className="text-foreground font-medium">{t("PageInner.couldnTLoadSomeData")}</p>
            <p className="text-muted-foreground">{loadError}</p>
          </div>
        </div>
      )}

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-medium text-foreground flex items-center gap-2">
          <Sparkles size={16} />{" "}{t("PageInner.yourAnkiImpact")}
        </h2>
        {summary ? (
          <>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatTile label={t("PageInner.reviewsToday")} value={summary.stats.cards.today} icon={<BookOpenCheck size={14} />} />
              <StatTile label={t("PageInner.thisWeek")} value={summary.stats.cards.week} />
              <StatTile label={t("PageInner.allTime")} value={summary.stats.cards.all_time} />
              <StatTile label={t("PageInner.dayStreak")} value={summary.stats.streak.days} icon={<Flame size={14} />} accent />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
              {summary.stats.rank.all_time != null && (
                <span className="flex items-center gap-1.5">
                  <Trophy size={14} className="text-amber-500" />{" "}{t("PageInner.globalRank", { all_time: summary.stats.rank.all_time.toLocaleString() })}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Globe size={14} />{" "}{t("PageInner.reviewsEarnGoldXpFor")}
              </span>
            </div>
            {summary.pet && (
              <div className="mt-4 rounded-lg border border-border bg-background/40 p-4 flex items-center gap-5 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <Heart size={18} className="text-rose-400" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{summary.pet.name || t("PageInner.yourLiongotchi")}</p>
                    <p className="text-xs text-muted-foreground">{t("PageInner.level", { level: summary.pet.level })}</p>
                  </div>
                </div>
                <div className="flex-1 min-w-[200px] grid grid-cols-3 gap-3">
                  <NeedBar label={t("PageInner.food")} value={summary.pet.food} />
                  <NeedBar label={t("PageInner.bath")} value={summary.pet.bath} />
                  <NeedBar label={t("PageInner.sleep")} value={summary.pet.sleep} />
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground mt-2">
            {t("PageInner.ankiReviewsAreGlobalThey")}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-medium text-foreground flex items-center gap-2">
            <Laptop size={16} />{" "}{t("PageInner.connectedDevices")}
          </h2>
          {devices && devices.some((d) => !d.revoked_at) && (
            <button
              type="button"
              disabled={busy === "all"}
              onClick={onRevokeAll}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-transparent px-2.5 py-1 text-xs text-muted-foreground hover:bg-secondary/50 transition-colors"
            >
              <RotateCcw size={12} />{" "}{t("PageInner.signOutEverywhere")}
            </button>
          )}
        </div>
        <div className="divide-y divide-border">
          {!devices ? (
            <div className="p-5 space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-12 rounded-md bg-secondary/30 animate-pulse" />
              ))}
            </div>
          ) : devices.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              {t("PageInner.noAnkiDevicesPairedYet")}
            </div>
          ) : (
            devices.map((d) => (
              <div key={d.device_id} className="p-5 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground truncate">
                      {d.device_name}
                    </span>
                    {d.revoked_at && (
                      <span className="text-[10px] uppercase tracking-wider rounded-sm bg-amber-500/15 text-amber-500 px-1.5 py-0.5">
                        {t("PageInner.revoked")}
                      </span>
                    )}
                    {!d.revoked_at && d.os_platform && (
                      <span className="text-[10px] uppercase tracking-wider rounded-sm bg-secondary/60 text-muted-foreground px-1.5 py-0.5">
                        {d.os_platform}
                      </span>
                    )}
                    {!d.revoked_at && d.addon_version && (
                      <span className="text-[10px] uppercase tracking-wider rounded-sm bg-secondary/60 text-muted-foreground px-1.5 py-0.5">
                        {t("PageInner.v", { addon_version: d.addon_version })}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t("PageInner.paired", { value: formatRelative(d.created_at, t) })}
                    {d.revoked_at ? (
                      <>
                        {" "}{t("PageInner.revoked2", { value: formatRelative(d.revoked_at, t) })}
                        {d.revoked_reason && (
                          <span className="italic"> ({d.revoked_reason})</span>
                        )}
                      </>
                    ) : (
                      <>
                        {" "}{t("PageInner.lastSeen", { value: formatRelative(d.last_seen_at, t) })}
                      </>
                    )}
                  </p>
                </div>
                {!d.revoked_at && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onRename(d.device_id, d.device_name)}
                      disabled={busy === d.device_id}
                      title={t("PageInner.rename")}
                      className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors disabled:opacity-50"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRevoke(d.device_id)}
                      disabled={busy === d.device_id}
                      title={t("PageInner.signOutThisDevice")}
                      className="p-2 rounded-md text-muted-foreground hover:text-amber-500 hover:bg-secondary/50 transition-colors disabled:opacity-50"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-medium text-foreground">
            {t("PageInner.donTHaveTheAddon")}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {t("PageInner.installLiongotchiForAnkiTo")}
          </p>
        </div>
        <a
          href="/anki/download"
          className="inline-flex items-center gap-2 rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Download size={14} />{" "}{t("PageInner.download")}
        </a>
      </section>
    </div>
  )
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: load translations like every other dashboard page. The header,
// footer and dashboard nav now read their text through t(); without this the
// page would show raw keys instead of English.
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-anki"])),
  },
})
// --- END AI-MODIFIED ---
