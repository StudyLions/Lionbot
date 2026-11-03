// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-23
// Purpose: Dedicated user-preferences page for the LionBot dashboard.
//          Consolidates the existing UI sound toggle and theme picker
//          into a single discoverable page so users don't have to hunt
//          for them in the sidebar. Designed to grow over time
//          (notifications, language, etc.).
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import DashboardNav from "@/components/dashboard/DashboardNav"
import {
  PageHeader,
  DashboardShell,
  Toggle,
  toast,
} from "@/components/dashboard/ui"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { useUISound } from "@/lib/SoundContext"
import {
  Volume2,
  VolumeX,
  Palette,
  Check,
  Play,
  Settings as SettingsIcon,
  Mail,
  AlertTriangle,
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
import { cn } from "@/lib/utils"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-settings.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ThemeOption {
  id: string
  label: string
  colors: { bg: string; card: string; primary: string }
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: theme labels are translation keys (dashboard-settings.json, "themes"); shown through tr(t.label)
const themes: ThemeOption[] = [
  {
    id: "midnight",
    label: "themes.midnight",
    colors: { bg: "hsl(222, 47%, 11%)", card: "hsl(224, 40%, 14%)", primary: "hsl(217, 91%, 60%)" },
  },
  {
    id: "light",
    label: "themes.light",
    colors: { bg: "hsl(210, 20%, 98%)", card: "hsl(0, 0%, 100%)", primary: "hsl(217, 91%, 50%)" },
  },
  {
    id: "ocean",
    label: "themes.ocean",
    colors: { bg: "hsl(200, 50%, 8%)", card: "hsl(200, 45%, 12%)", primary: "hsl(187, 80%, 50%)" },
  },
  {
    id: "forest",
    label: "themes.forest",
    colors: { bg: "hsl(150, 30%, 8%)", card: "hsl(150, 25%, 12%)", primary: "hsl(142, 70%, 50%)" },
  },
  {
    id: "pink",
    label: "themes.pink",
    colors: { bg: "hsl(320, 25%, 8%)", card: "hsl(320, 20%, 12%)", primary: "hsl(330, 80%, 60%)" },
  },
  {
    id: "sunset",
    label: "themes.sunset",
    colors: { bg: "hsl(20, 30%, 8%)", card: "hsl(20, 25%, 12%)", primary: "hsl(28, 90%, 55%)" },
  },
]
// --- END AI-MODIFIED ---

function SettingCard({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-card/50 border border-border rounded-xl p-5">
      <div className="flex items-start gap-3 mb-4">
        <span className="text-muted-foreground mt-0.5">{icon}</span>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed max-w-xl">
            {description}
          </p>
        </div>
      </div>
      <div className="pt-2 border-t border-border/50">{children}</div>
    </div>
  )
}

function SoundCard() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-settings")
  const { soundEnabled, setSoundEnabled, playSound } = useUISound()

  return (
    <SettingCard
      icon={soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      title={t("SoundCard.uiSounds")}
      description={t("SoundCard.tiny8BitClicksAnd")}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pt-3">
        <div className="flex items-center gap-3">
          <Toggle
            checked={soundEnabled}
            onChange={(next) => {
              setSoundEnabled(next)
              if (next) {
                setTimeout(() => playSound("toggleOn"), 50)
              }
            }}
            label={soundEnabled ? t("SoundCard.soundsAreOn") : t("SoundCard.soundsAreOff")}
            silent
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (soundEnabled) playSound("success")
          }}
          disabled={!soundEnabled}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors",
            soundEnabled
              ? "bg-primary/15 text-primary hover:bg-primary/25"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
        >
          <Play size={12} />
          {t("SoundCard.testSound")}
        </button>
      </div>
    </SettingCard>
  )
}

function ThemeCard() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("dashboard-settings")
  const { theme, setTheme } = useTheme()
  const { playSound } = useUISound()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <SettingCard
      icon={<Palette size={18} />}
      title={tr("ThemeCard.theme")}
      description={tr("ThemeCard.pickAColorPaletteFor")}
    >
      <div className="grid grid-cols-2 gap-2 pt-3 sm:grid-cols-3">
        {themes.map((t) => {
          const isActive = mounted && theme === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTheme(t.id)
                playSound("click")
              }}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors border",
                isActive
                  ? "bg-accent text-foreground border-primary/40"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50 border-border/60"
              )}
            >
              <div className="flex gap-0.5 flex-shrink-0">
                <span
                  className="w-4 h-4 rounded-s-md border border-border"
                  style={{ background: t.colors.bg }}
                />
                <span
                  className="w-4 h-4 border-y border-border"
                  style={{ background: t.colors.card }}
                />
                <span
                  className="w-4 h-4 rounded-e-md border border-border"
                  style={{ background: t.colors.primary }}
                />
              </div>
              <span className="flex-1 text-start">{tr(t.label) /* AI-MODIFIED (2026-11-03) */}</span>
              {isActive && <Check size={14} className="text-primary flex-shrink-0" />}
            </button>
          )
        })}
      </div>
    </SettingCard>
  )
}

// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Email notification preferences card. Loads /api/email/preferences
//          on mount, persists changes via PATCH, and includes a master
//          "Unsubscribe from all" red button.

interface EmailPrefsResponse {
  email: string | null
  emailVerified: boolean | null
  unsubscribedAll: boolean
  preferences: Record<string, boolean>
  descriptions: Record<string, { label: string; description: string }>
  sendingEnabled?: boolean
  // --- AI-MODIFIED (2026-09-10): Explicit campaign subscription is separate from legacy defaults. ---
  campaignOptIn?: boolean
  campaignConsentAt?: string | null
  campaignConsentSource?: "dashboard" | "founder_attested_external" | null
  campaignSuppressed?: boolean
  campaignSendingEnabled?: boolean
  // --- END AI-MODIFIED ---
}

const EMAIL_PREF_KEYS = [
  "email_pref_welcome",
  "email_pref_weekly_digest",
  "email_pref_lifecycle",
  "email_pref_premium",
  "email_pref_announcements",
] as const

function EmailNotificationsCard() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-settings")
  const [data, setData] = useState<EmailPrefsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingKey, setSavingKey] = useState<string | null>(null)
  const [confirmingUnsubAll, setConfirmingUnsubAll] = useState(false)

  useEffect(() => {
    let alive = true
    fetch("/api/email/preferences")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.statusText)))
      .then((d: EmailPrefsResponse) => {
        if (alive) setData(d)
      })
      .catch(() => {
        if (alive) toast.error(t("EmailNotificationsCard.couldNotLoadEmailPreferences"))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  async function patch(body: Record<string, boolean>, savingHint: string) {
    setSavingKey(savingHint)
    try {
      const res = await fetch("/api/email/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated.error || t("EmailNotificationsCard.couldNotSaveYourPreferences")) // AI-MODIFIED (2026-11-03)
      setData((prev) =>
        prev
          ? {
              ...prev,
              preferences: updated.preferences,
              unsubscribedAll: updated.unsubscribedAll,
              campaignOptIn: updated.campaignOptIn,
              campaignConsentAt: updated.campaignConsentAt,
              campaignConsentSource: updated.campaignConsentSource,
              campaignSuppressed: updated.campaignSuppressed,
            }
          : prev
      )
      toast.success(t("EmailNotificationsCard.preferencesSaved"))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("EmailNotificationsCard.couldNotSaveYourPreferences"))
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <SettingCard
      icon={<Mail size={18} />}
      title={t("EmailNotificationsCard.emailNotifications")}
      description={t("EmailNotificationsCard.chooseWhatWeEmailYou")}
    >
      <div id="email" className="pt-3 space-y-3">
        {loading ? (
          <div className="text-xs text-muted-foreground py-3">
            {t("EmailNotificationsCard.loadingYourPreferences")}
          </div>
        ) : !data ? (
          <div className="text-xs text-destructive py-3">
            {t("EmailNotificationsCard.couldNotLoadPreferencesPlease")}
          </div>
        ) : (
          <>
            {data.sendingEnabled === false ? (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-amber-200">
                <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                <div className="text-xs leading-relaxed">
                  {t("EmailNotificationsCard.automaticRemindersAndDigestsAre")}
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-1 rounded-lg border border-border/60 bg-background/40 px-3 py-2.5">
              <Trans t={t} i18nKey="EmailNotificationsCard.sendingTo" components={{ c0: <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground" /> }} />
              <span className="text-sm text-foreground break-all">
                {data.email ?? (
                  <span className="text-muted-foreground">
                    {t("EmailNotificationsCard.noEmailOnFileSign")}
                  </span>
                )}
              </span>
              {data.email && data.emailVerified !== true ? (
                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-amber-500">
                  <AlertTriangle size={11} />{" "}{t("EmailNotificationsCard.emailVerificationIsNotYet")}
                </span>
              ) : null}
            </div>

            {EMAIL_PREF_KEYS.map((key) => {
              const meta = data.descriptions[key]
              const value = data.preferences[key] ?? true
              const disabledByMaster = data.unsubscribedAll
              return (
                <div
                  key={key}
                  className={cn(
                    "flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2.5",
                    disabledByMaster && "opacity-60"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-foreground">
                      {meta?.label ?? key}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground leading-snug">
                      {meta?.description ?? ""}
                    </div>
                  </div>
                  <div className="pt-0.5">
                    <Toggle
                      checked={!disabledByMaster && value}
                      disabled={disabledByMaster || savingKey !== null}
                      onChange={(next) =>
                        patch({ [key]: next }, key)
                      }
                    />
                  </div>
                </div>
              )
            })}

            {/* --- AI-MODIFIED (2026-09-10): A default-off, explicit opt-in for fundraising and community news. --- */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-border accent-amber-500"
                  checked={Boolean(data.campaignOptIn) && !data.unsubscribedAll}
                  disabled={data.unsubscribedAll || !data.email || savingKey !== null}
                  onChange={(event) => patch({ campaignOptIn: event.target.checked }, "campaign")}
                />
                <span>
                  <Trans t={t} i18nKey="EmailNotificationsCard.communityUpdatesFromAriAnd" components={{ c0: <span className="block text-sm font-medium text-foreground" />, c1: <span className="mt-1 block text-xs leading-relaxed text-muted-foreground" /> }} />
                </span>
              </label>
              {data.unsubscribedAll ? (
                <p className="mt-2 text-xs text-muted-foreground">{t("EmailNotificationsCard.enableLionbotEmailsBelowFirst")}</p>
              ) : data.campaignOptIn && data.campaignSuppressed ? (
                <p className="mt-2 text-xs text-amber-500">{t("EmailNotificationsCard.yourChoiceIsSavedBut")}</p>
              ) : data.campaignOptIn && data.emailVerified !== true && !(data.emailVerified === null && data.campaignConsentSource === "founder_attested_external") ? (
                <p className="mt-2 text-xs text-amber-500">{t("EmailNotificationsCard.yourChoiceIsSavedWe")}</p>
              ) : data.campaignOptIn && data.campaignConsentSource === "founder_attested_external" ? (
                <p className="mt-2 text-xs text-muted-foreground">{t("EmailNotificationsCard.yourExistingLionbotMailingList")}</p>
              ) : data.campaignOptIn ? (
                <p className="mt-2 text-xs text-muted-foreground">{t("EmailNotificationsCard.youAreSubscribedWithThis")}</p>
              ) : null}
            </div>
            {/* --- END AI-MODIFIED --- */}

            <div className="pt-2">
              {data.unsubscribedAll ? (
                <button
                  type="button"
                  disabled={savingKey === "all"}
                  onClick={() =>
                    patch(
                      {
                        unsubscribedAll: false,
                        email_pref_welcome: true,
                        email_pref_weekly_digest: true,
                        email_pref_lifecycle: true,
                        email_pref_premium: true,
                        email_pref_announcements: true,
                      },
                      "all"
                    )
                  }
                  className="w-full sm:w-auto px-4 py-2 rounded-md text-sm font-medium bg-primary/15 text-primary hover:bg-primary/25 disabled:opacity-50 transition-colors"
                >
                  {t("EmailNotificationsCard.resubscribeToLionbotEmails")}
                </button>
              ) : confirmingUnsubAll ? (
                <div className="flex flex-col sm:flex-row gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3">
                  <Trans t={t} i18nKey="EmailNotificationsCard.stopSendingYouAnyLionbot" components={{ c0: <span className="flex-1 text-xs text-foreground" /> }} />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingUnsubAll(false)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-muted text-muted-foreground hover:bg-muted/80"
                    >
                      {t("EmailNotificationsCard.cancel")}
                    </button>
                    <button
                      type="button"
                      disabled={savingKey === "all"}
                      onClick={async () => {
                        await patch({ unsubscribedAll: true }, "all")
                        setConfirmingUnsubAll(false)
                      }}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
                    >
                      {t("EmailNotificationsCard.yesUnsubscribeFromAll")}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingUnsubAll(true)}
                  className="text-xs font-medium text-destructive hover:underline"
                >
                  {t("EmailNotificationsCard.unsubscribeFromAllLionbotEmails")}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </SettingCard>
  )
}
// --- END AI-MODIFIED ---

export default function SettingsPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-settings")
  return (
    <Layout
      SEO={{
        title: t("SettingsPage.settingsLionbotDashboard"),
        description: t("SettingsPage.manageYourUiPreferencesTheme"),
      }}
    >
      <AdminGuard>
        <DashboardShell nav={<DashboardNav />}>
          <PageHeader
            title={t("SettingsPage.settings")}
            description={t("SettingsPage.personalizeTheDashboardUiPreferences")}
            breadcrumbs={[
              // --- AI-MODIFIED (2026-11-03) --- breadcrumb labels via t()
              { label: t("dashboard:sidebar.sections.dashboard"), href: "/dashboard" },
              { label: t("SettingsPage.settings") },
              // --- END AI-MODIFIED ---
            ]}
          />

          <div className="space-y-4">
            <SoundCard />
            <ThemeCard />
            {/* --- AI-MODIFIED (2026-04-25): email notifications card --- */}
            <EmailNotificationsCard />
            {/* --- END AI-MODIFIED --- */}

            <div className="bg-muted/30 border border-dashed border-border rounded-xl px-4 py-3 flex items-start gap-3 text-xs text-muted-foreground">
              <SettingsIcon size={14} className="mt-0.5 flex-shrink-0" />
              <span>
                <Trans t={t} i18nKey="SettingsPage.morePreferencesComingSoonNotification" components={{ c0: <a href="https://discord.gg/studylions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline" /> }} />
              </span>
            </div>
          </div>
        </DashboardShell>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-settings"])),
  },
})
