// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Ambient sounds.
//          The full editor (channel pickers, sound assignments per slot,
//          volume, voting toggles) lives at /dashboard/servers/[id]/ambient-sounds
//          and is too dense to inline here. So this drawer is a
//          benefit-first summary + a single "Open ambient sounds editor"
//          jump. The admin marks the task done either by Save-and-close
//          after configuring (next page-load picks up the configured
//          state via the API's Promise.all) or by clicking "Looks good --
//          mark as done" if they're happy with the defaults.
// ============================================================
import { Music2, ExternalLink, Volume2, Cloud, Headphones } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function AmbientSoundsTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const editorUrl = `/dashboard/servers/${guildId}/ambient-sounds`

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("AmbientSoundsTask.ambientSounds")}
      subtitle={t("AmbientSoundsTask.quietLoopingBackgroundAudioIn")}
      icon={Music2}
      returnFocusTo="setup-task-trigger-ambient_sounds"
      footer={
        <DrawerFooter
          onSkip={() => {
            onSkip()
            onClose()
          }}
          onClose={onClose}
          onComplete={onComplete}
          // hasValue is true so the primary button always reads
          // "Looks good -- mark as done" rather than the bare "Close".
          // Marking done from here is OK because the editor opens in a
          // new tab and the admin will configure things separately.
          hasValue
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("AmbientSoundsTask.addGentleBackgroundSoundTo")}
      </p>

      <ul className="space-y-2.5 mb-5 text-sm">
        <li className="flex items-start gap-2.5">
          <Volume2 size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="AmbientSoundsTask.perChannelVolumeEachAmbient" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Cloud size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="AmbientSoundsTask.n6SoundPacksRainOcean" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <Headphones size={16} className="shrink-0 mt-0.5 text-amber-400/85" aria-hidden="true" />
          <span className="text-foreground/90">
            <Trans t={t} i18nKey="AmbientSoundsTask.memberVotingOptionalMembersCan" components={{ c0: <strong className="font-medium text-foreground" />, c1: <span className="text-muted-foreground" /> }} />
          </span>
        </li>
      </ul>

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md bg-primary/10 text-primary hover:bg-primary/15 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("AmbientSoundsTask.openAmbientSoundsEditor")}
        <ExternalLink size={14} aria-hidden="true" />
      </a>

      <p className="mt-4 text-[12px] text-muted-foreground/80">
        {t("AmbientSoundsTask.editorOpensInANew")}
      </p>
    </TaskDrawer>
  )
}
