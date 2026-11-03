// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Sticky messages.
//          Editor at /dashboard/servers/[id]/sticky-messages handles
//          per-channel message content, image, footer, and re-post
//          interval. Multi-row management is too much for an inline
//          drawer.
// ============================================================
import { Pin, ExternalLink, MessageSquare, Image, Repeat } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function StickyMessagesTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const editorUrl = `/dashboard/servers/${guildId}/sticky-messages`

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("StickyMessagesTask.stickyMessages")}
      subtitle={t("StickyMessagesTask.aMessageThatAutoReposts")}
      icon={Pin}
      returnFocusTo="setup-task-trigger-sticky_messages"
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
        {t("StickyMessagesTask.pinAPermanentEmbedTo")}
      </p>

      <ul className="space-y-2.5 mb-5 text-sm">
        <li className="flex items-start gap-2.5">
          <MessageSquare size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="StickyMessagesTask.richEmbedContentTitleBody" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Image size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="StickyMessagesTask.optionalImageDropInA" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Repeat size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="StickyMessagesTask.smartRePostIntervalConfigure" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
      </ul>

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md bg-primary/10 text-primary hover:bg-primary/15 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("StickyMessagesTask.manageStickyMessages")}
        <ExternalLink size={14} aria-hidden="true" />
      </a>

      <p className="mt-4 text-[12px] text-muted-foreground/80">
        {t("StickyMessagesTask.youCanHaveOneSticky")}
      </p>
    </TaskDrawer>
  )
}
