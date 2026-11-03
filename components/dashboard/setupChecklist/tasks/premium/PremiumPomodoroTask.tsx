// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Premium Pomodoro extras.
//          The free Pomodoro setup happens in the core "Tasks and focus
//          timer" task above. THIS task is for premium-only flourishes:
//          themed timer, animated visuals, group goals, golden hour
//          coin multiplier, focus role.
//          Editor at /dashboard/servers/[id]/pomodoro (the same page as
//          the free Pomodoro config -- the premium fields are gated
//          inside the page itself).
// ============================================================
import { Hourglass, ExternalLink, Sparkles, Users, Sun } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function PremiumPomodoroTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const editorUrl = `/dashboard/servers/${guildId}/pomodoro`

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("PremiumPomodoroTask.premiumPomodoroExtras")}
      subtitle={t("PremiumPomodoroTask.themedTimersGroupGoalsAnd")}
      icon={Hourglass}
      returnFocusTo="setup-task-trigger-premium_pomodoro"
      footer={
        <DrawerFooter
          onSkip={() => {
            onSkip()
            onClose()
          }}
          onClose={onClose}
          onComplete={onComplete}
          hasValue
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("PremiumPomodoroTask.youVeAlreadySetUp")}
      </p>

      <ul className="space-y-2.5 mb-5 text-sm">
        <li className="flex items-start gap-2.5">
          <Sparkles size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="PremiumPomodoroTask.themedAndAnimatedTimerPick" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Users size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="PremiumPomodoroTask.serverWideWeeklyGoalTrack" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Sun size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="PremiumPomodoroTask.goldenHourBonusExtraLioncoins" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
      </ul>

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md bg-primary/10 text-primary hover:bg-primary/15 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("PremiumPomodoroTask.customizeYourPremiumPomodoro")}
        <ExternalLink size={14} aria-hidden="true" />
      </a>

      <p className="mt-4 text-[12px] text-muted-foreground/80">
        {t("PremiumPomodoroTask.thePremiumOnlyFieldsAre")}
      </p>
    </TaskDrawer>
  )
}
