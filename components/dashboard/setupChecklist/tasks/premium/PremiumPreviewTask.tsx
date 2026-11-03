// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist task -- Premium features preview (non-premium
//          servers only). One browse drawer that lays out all 7 premium
//          features with a tiny preview each. The tone is creative and
//          benefit-first per Ari's brief: NO upgrade exclamation marks,
//          NO scarcity tactics, NO animated counters, NO pricing in the
//          per-feature cards. ONE quiet "See pricing" outline button at
//          the bottom plus a "Maybe later" link that marks the task done
//          so the row stops nagging.
// ============================================================
import { Crown, Music2, ShieldOff, Pin, BarChart3, Hourglass, Palette, Sparkles } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

// AI-MODIFIED (2026-11-03): name and blurb are keys in public/locales/en/server-overview.json
// (PremiumPreviewTask.items.*), rendered with t(). Same English, except no dash in the
// ambient sounds blurb and "leaderboard posts" (was "top-studier posts") so it fits
// community servers too.
interface PreviewItem {
  icon: LucideIcon
  name: string
  blurb: string
}

// Order matches the premium tasks array in SetupChecklist.tsx so the
// experience feels consistent if a user upgrades and comes back to find
// the actual checklist rows in the same order.
const ITEMS: PreviewItem[] = [
  {
    icon: Music2,
    name: "PremiumPreviewTask.items.ambientSounds",
    blurb: "PremiumPreviewTask.items.ambientSoundsBlurb",
  },
  {
    icon: ShieldOff,
    name: "PremiumPreviewTask.items.antiAfk",
    blurb: "PremiumPreviewTask.items.antiAfkBlurb",
  },
  {
    icon: Hourglass,
    name: "PremiumPreviewTask.items.pomodoroExtras",
    blurb: "PremiumPreviewTask.items.pomodoroExtrasBlurb",
  },
  {
    icon: BarChart3,
    name: "PremiumPreviewTask.items.leaderboardAutopost",
    blurb: "PremiumPreviewTask.items.leaderboardAutopostBlurb",
  },
  {
    icon: Pin,
    name: "PremiumPreviewTask.items.stickyMessages",
    blurb: "PremiumPreviewTask.items.stickyMessagesBlurb",
  },
  {
    icon: Palette,
    name: "PremiumPreviewTask.items.cardBranding",
    blurb: "PremiumPreviewTask.items.cardBrandingBlurb",
  },
  {
    icon: Sparkles,
    name: "PremiumPreviewTask.items.featureYourServer",
    blurb: "PremiumPreviewTask.items.featureYourServerBlurb",
  },
]

export default function PremiumPreviewTask({ open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("PremiumPreviewTask.premiumFeatures")}
      subtitle={t("PremiumPreviewTask.aShortTourOfWhat")}
      icon={Crown}
      returnFocusTo="setup-task-trigger-premium_preview"
      footer={
        <DrawerFooter
          // "Maybe later" stays as the gentle skip option (the secondary
          // button in DrawerFooter). Marks done so the row stops appearing.
          onSkip={() => {
            onSkip()
            onClose()
          }}
          onClose={onClose}
          // Primary button reads "Looks good -- mark as done" because we
          // pass hasValue. That gives non-premium admins an honest "I've
          // had a look, hide this" path without shaming them into
          // upgrading.
          onComplete={onComplete}
          hasValue
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-5">
        {t("PremiumPreviewTask.hereSWhatYourServer")}
      </p>

      <ul className="space-y-2.5 mb-6">
        {ITEMS.map((item) => (
          <li
            key={item.name}
            className="rounded-lg border border-border bg-card/50 px-3 py-2.5"
          >
            <div className="flex items-start gap-3">
              <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-md bg-amber-500/10 text-amber-400/85">
                <item.icon size={16} aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground">{t(item.name)}</div>
                <div className="text-[12px] text-muted-foreground leading-relaxed mt-0.5">
                  {t(item.blurb)}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Single, quiet CTA. Outline (not primary) so it doesn't dominate
          the drawer — the goal is to inform, not to push. */}
      <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.04] px-4 py-4">
        <p className="text-sm text-foreground/85 leading-relaxed mb-3">
          {t("PremiumPreviewTask.ifAnyOfTheseWould")}
        </p>
        <Trans t={t} i18nKey="PremiumPreviewTask.seePremiumPricing" components={{ c0: <a href="/donate"
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-md border border-amber-500/40 bg-transparent text-amber-300 hover:bg-amber-500/10 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /> }} />
      </div>

      <p className="mt-4 text-[12px] text-muted-foreground/80">
        {t("PremiumPreviewTask.hitSkipForNowBelow")}
      </p>
    </TaskDrawer>
  )
}
