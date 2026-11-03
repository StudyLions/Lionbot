// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-03
// Purpose: Recent activity feed for private room detail view.
//          Shows recent voice study sessions with duration and tags.
// ============================================================
import { Activity } from "lucide-react"
import { formatDuration } from "./types"
import type { ActivityEntry } from "./types"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-rooms.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function ActivityPanel({ entries }: { entries: ActivityEntry[] }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-rooms")
  if (entries.length === 0) return null

  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
        <Activity size={14} className="text-blue-400" />{" "}{t("ActivityPanel.recentActivity")}
      </h4>
      <div className="max-h-48 overflow-y-auto space-y-1 pe-1 scrollbar-thin">
        {entries.map((e, i) => (
          <div
            key={i}
            className="flex items-start gap-2 px-3 py-1.5 rounded-lg bg-card/50 text-xs"
          >
            <span className="text-muted-foreground whitespace-nowrap">
              {new Date(e.timestamp).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </span>
            <span className="text-foreground">
              <Trans t={t} i18nKey="ActivityPanel.studiedFor" components={{ c0: <span className="font-medium" /> }} values={{ displayName: e.displayName, value: formatDuration(e.durationSeconds, t) }} />
              {e.tag && (
                <span className="text-muted-foreground ms-1">({e.tag})</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
