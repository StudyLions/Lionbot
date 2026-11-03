// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Leaderboard auto-post.
//          Editor at /dashboard/servers/[id]/leaderboard-autopost handles
//          schedule (frequency, day, time), top-N count, leaderboard type
//          (study time / messages / coins), and reward role tiers. Too
//          much UI for an inline drawer.
// ============================================================
import { BarChart3, ExternalLink, Calendar, Trophy, Award } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function LeaderboardAutopostTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const editorUrl = `/dashboard/servers/${guildId}/leaderboard-autopost`

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("LeaderboardAutopostTask.leaderboardAutoPost")}
      subtitle={t("LeaderboardAutopostTask.scheduleTopStudierPostsDaily")}
      icon={BarChart3}
      returnFocusTo="setup-task-trigger-leaderboard_autopost"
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
        {t("LeaderboardAutopostTask.pickAChannelPickA")}
      </p>

      <ul className="space-y-2.5 mb-5 text-sm">
        <li className="flex items-start gap-2.5">
          <Calendar size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="LeaderboardAutopostTask.flexibleScheduleDailyWeeklyOr" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Trophy size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="LeaderboardAutopostTask.chooseWhatToRankStudy" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Award size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="LeaderboardAutopostTask.tieredRoleRewardsAutoAssign" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
      </ul>

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md bg-primary/10 text-primary hover:bg-primary/15 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("LeaderboardAutopostTask.setUpYourLeaderboardSchedule")}
        <ExternalLink size={14} aria-hidden="true" />
      </a>

      <p className="mt-4 text-[12px] text-muted-foreground/80">
        {t("LeaderboardAutopostTask.editorOpensInANew")}
      </p>
    </TaskDrawer>
  )
}
