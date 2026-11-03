// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Feature your server (public
//          listing). Editor at /dashboard/servers/[id]/listing handles
//          the entire profile: theme, cover, sections, invite, DoFollow
//          backlink, analytics, promotion. Way too much to inline.
// ============================================================
import { Sparkles, ExternalLink, Globe, Link2, BarChart3 } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function ListingTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const editorUrl = `/dashboard/servers/${guildId}/listing`

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("ListingTask.featureYourServer")}
      subtitle={t("ListingTask.buildAPublicProfilePage")}
      icon={Sparkles}
      returnFocusTo="setup-task-trigger-listing"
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
        <Trans t={t} i18nKey="ListingTask.getAPublicProfileAt" components={{ c0: <span className="font-mono text-foreground/85" /> }} />
      </p>

      <ul className="space-y-2.5 mb-5 text-sm">
        <li className="flex items-start gap-2.5">
          <Globe size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="ListingTask.customThemedProfilePagePick" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Link2 size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="ListingTask.realDofollowBacklinkLinkOut" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <BarChart3 size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="ListingTask.analyticsDashboardPageViewsInvite" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
      </ul>

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md bg-primary/10 text-primary hover:bg-primary/15 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("ListingTask.openTheListingEditor")}
        <ExternalLink size={14} aria-hidden="true" />
      </a>

      <p className="mt-4 text-[12px] text-muted-foreground/80">
        {t("ListingTask.newListingsGoThroughA")}
      </p>
    </TaskDrawer>
  )
}
