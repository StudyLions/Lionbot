// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Anti-AFK in study rooms.
//          Inline mini-form: enable toggle + action picker (kick / move
//          to AFK / pause tracking) + grace period slider. The full
//          editor (warning message customization, channel allow-list,
//          exempt roles, notification settings) lives at
//          /dashboard/servers/[id]/anti-afk and is reachable via the
//          "More options" link at the bottom.
// ============================================================
import { useEffect, useRef, useState } from "react"
import { ShieldOff, ExternalLink } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import SettingRow from "../../SettingRow"
import DrawerFooter from "../../DrawerFooter"
import MobileSlider from "../../MobileSlider"
import RecommendedPill from "../../RecommendedPill"
import Toggle from "@/components/dashboard/ui/Toggle"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface AntiAfkConfig {
  enabled: boolean
  action: string
  grace_period: number
  check_interval: number
}

interface AntiAfkResponse {
  config: AntiAfkConfig & Record<string, any>
  isPremium: boolean
  hasAfkChannel: boolean
  afkTimeout: number | null
}

const RECOMMENDED = { grace: 5 }

// Action choices that mirror the bot's accepted values. We deliberately
// don't expose "warn" / "max_warnings" / "warning_message" here -- if
// admins want that depth they jump to the full editor.
type Action = "kick" | "pause" | "move_afk"
// --- AI-MODIFIED (2026-11-03) --- title/subtitle are translation keys (server-overview.json "AntiAfkTask.actions"), translated where rendered
const ACTION_LABELS: Record<Action, { title: string; subtitle: string }> = {
  kick: {
    title: "AntiAfkTask.actions.kick.title",
    subtitle: "AntiAfkTask.actions.kick.subtitle",
  },
  move_afk: {
    title: "AntiAfkTask.actions.moveAfk.title",
    subtitle: "AntiAfkTask.actions.moveAfk.subtitle",
  },
  pause: {
    title: "AntiAfkTask.actions.pause.title",
    subtitle: "AntiAfkTask.actions.pause.subtitle",
  },
}
// --- END AI-MODIFIED ---

export default function AntiAfkTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const apiKey = `/api/dashboard/servers/${guildId}/anti-afk`
  const editorUrl = `/dashboard/servers/${guildId}/anti-afk`
  const { data } = useDashboard<AntiAfkResponse>(open ? apiKey : null)

  const [draft, setDraft] = useState<AntiAfkConfig>({
    enabled: false,
    action: "kick",
    grace_period: RECOMMENDED.grace,
    check_interval: 60,
  })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: hydratedRef prevents late-arriving fetch from overwriting user edits
  const hydratedRef = useRef(false)
  useEffect(() => { if (!open) hydratedRef.current = false }, [open])
  useEffect(() => {
    if (!data?.config || hydratedRef.current) return
    hydratedRef.current = true
    setDraft({
      enabled: !!data.config.enabled,
      action: data.config.action || "kick",
      grace_period: data.config.grace_period ?? RECOMMENDED.grace,
      check_interval: data.config.check_interval ?? 60,
    })
    setDirty(false)
  }, [data, open])
  // --- END AI-MODIFIED ---

  function update<K extends keyof AntiAfkConfig>(k: K, v: AntiAfkConfig[K]) {
    setDraft((d) => ({ ...d, [k]: v }))
    setDirty(true)
  }

  async function save() {
    setSaving(true)
    try {
      await dashboardMutate("PATCH", apiKey, {
        enabled: draft.enabled,
        action: draft.action,
        grace_period: draft.grace_period,
        check_interval: draft.check_interval,
      })
      invalidate(apiKey)
      invalidate(`/api/dashboard/servers/${guildId}/setup-checklist`)
      toast.success(t("AntiAfkTask.saved"))
      onComplete()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || t("AntiAfkTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  // Disable the "Move to AFK" choice if the guild has no AFK channel set
  // up in Discord -- the bot API rejects it server-side anyway, so we
  // surface the constraint up front instead of letting Save fail.
  const moveAfkDisabled = !data?.hasAfkChannel

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("AntiAfkTask.antiAfkInVoiceRooms")}
      subtitle={t("AntiAfkTask.quietlyRemoveMembersWhoGo")}
      icon={ShieldOff}
      returnFocusTo="setup-task-trigger-anti_afk"
      footer={
        <DrawerFooter
          onSkip={() => {
            onSkip()
            onClose()
          }}
          onSave={save}
          onClose={onClose}
          saving={saving}
          dirty={dirty}
          isLoading={!data}
          onComplete={onComplete}
          // hasValue once the admin has enabled it OR explicitly toggled
          // any setting. With enabled=false and pristine defaults, the
          // primary button reads "Close" so they don't accidentally mark
          // a never-touched feature as done.
          hasValue={draft.enabled}
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("AntiAfkTask.bigCommunitiesRunIntoThe")}
      </p>

      <SettingRow
        label={t("AntiAfkTask.turnOnAntiAfk")}
        help={t("AntiAfkTask.whenOffMembersCanStayIdle")}
      >
        <Toggle checked={draft.enabled} onChange={(v) => update("enabled", v)} disabled={saving} />
      </SettingRow>

      {draft.enabled && (
        <>
          <div className="mb-4">
            <p className="mb-2 text-sm font-medium text-foreground">{t("AntiAfkTask.whenSomeoneGoesIdle")}</p>
            <div className="space-y-2">
              {(Object.keys(ACTION_LABELS) as Action[]).map((opt) => {
                const isDisabled = opt === "move_afk" && moveAfkDisabled
                const checked = draft.action === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => !isDisabled && update("action", opt)}
                    disabled={saving || isDisabled}
                    className={`w-full text-start rounded-lg border px-3 py-2.5 transition-colors min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      checked
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card hover:bg-muted/50"
                    } ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                    aria-pressed={checked}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`shrink-0 w-4 h-4 rounded-full border-2 ${
                          checked ? "border-primary bg-primary/20" : "border-border"
                        }`}
                      >
                        {checked && (
                          <span className="block w-2 h-2 rounded-full bg-primary mx-auto mt-[3px]" aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground">{t(ACTION_LABELS[opt].title)}</div>
                        <div className="text-[12px] text-muted-foreground leading-relaxed">
                          {t(ACTION_LABELS[opt].subtitle)}
                          {isDisabled && (
                            <span className="block mt-0.5 text-amber-400">
                              {t("AntiAfkTask.setAnAfkChannelIn")}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <SettingRow
            label={t("AntiAfkTask.gracePeriodBeforeAction")}
            help={t("AntiAfkTask.howManyMinutesSilent")}
            recommended={
              <RecommendedPill
                value={RECOMMENDED.grace}
                current={draft.grace_period}
                onSnap={() => update("grace_period", RECOMMENDED.grace)}
              />
            }
          >
            <MobileSlider
              value={draft.grace_period}
              onChange={(v) => update("grace_period", v)}
              min={2}
              max={14}
              step={1}
              unit={t("AntiAfkTask.unitMinutes")}
              recommended={RECOMMENDED.grace}
              label={t("AntiAfkTask.gracePeriod")}
            />
          </SettingRow>
        </>
      )}

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        {t("AntiAfkTask.moreOptionsWarningMessageAllow")}
        <ExternalLink size={12} aria-hidden="true" />
      </a>
    </TaskDrawer>
  )
}
