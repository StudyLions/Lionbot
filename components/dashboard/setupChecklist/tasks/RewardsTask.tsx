// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Setup Checklist Task 3 \u2014 Member rewards.
//          Coins per hour of study, bonus for being on camera, starting funds.
//          Uses MobileSlider + RecommendedPill so admins can snap to sensible
//          defaults in one tap, and a live "1-hour-with-camera earns X" preview.
// ============================================================
import { useEffect, useRef, useState } from "react"
import { Coins } from "lucide-react"
import TaskDrawer from "../TaskDrawer"
import SettingRow from "../SettingRow"
import DrawerFooter from "../DrawerFooter"
import MobileSlider from "../MobileSlider"
import RecommendedPill from "../RecommendedPill"
import NumberInput from "@/components/dashboard/ui/NumberInput"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ConfigData {
  study_hourly_reward: number | null
  study_hourly_live_bonus: number | null
  starting_funds: number | null
}

const RECOMMENDED = {
  hourly: 100,
  bonus: 50,
  start: 0,
}

export default function RewardsTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const apiKey = `/api/dashboard/servers/${guildId}/config`
  const { data } = useDashboard<ConfigData & Record<string, any>>(open ? apiKey : null)
  const [draft, setDraft] = useState<ConfigData>({
    study_hourly_reward: RECOMMENDED.hourly,
    study_hourly_live_bonus: RECOMMENDED.bonus,
    starting_funds: RECOMMENDED.start,
  })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: hydratedRef prevents late-arriving fetch from overwriting user edits
  const hydratedRef = useRef(false)
  useEffect(() => { if (!open) hydratedRef.current = false }, [open])
  useEffect(() => {
    if (!data || hydratedRef.current) return
    hydratedRef.current = true
    setDraft({
      study_hourly_reward: data.study_hourly_reward ?? RECOMMENDED.hourly,
      study_hourly_live_bonus: data.study_hourly_live_bonus ?? RECOMMENDED.bonus,
      starting_funds: data.starting_funds ?? RECOMMENDED.start,
    })
    setDirty(false)
  }, [data, open])
  // --- END AI-MODIFIED ---

  function update<K extends keyof ConfigData>(k: K, v: ConfigData[K]) {
    setDraft((d) => ({ ...d, [k]: v }))
    setDirty(true)
  }

  async function save() {
    setSaving(true)
    try {
      await dashboardMutate("PATCH", apiKey, draft)
      invalidate(apiKey)
      invalidate(`/api/dashboard/servers/${guildId}/setup-checklist`)
      toast.success(t("RewardsTask.saved"))
      onComplete()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || t("RewardsTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  const previewTotal = (draft.study_hourly_reward ?? 0) + (draft.study_hourly_live_bonus ?? 0)

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("RewardsTask.memberRewards")}
      subtitle={t("RewardsTask.howManyLioncoinsMembersEarn")}
      icon={Coins}
      returnFocusTo="setup-task-trigger-rewards"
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
          // --- AI-MODIFIED (2026-04-30) ---
          // Purpose: Wire the new "mark as done without saving" path.
          // hasValue is always true for Rewards because the bot ships with
          // sensible defaults (100/50/0) -- admins can confirm with one tap.
          onComplete={onComplete}
          hasValue
          // --- END AI-MODIFIED ---
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("RewardsTask.coinsDriveTheInServer")}
      </p>

      <SettingRow
        label={t("RewardsTask.coinsPerHourInVoice")}
        jargon="lioncoin"
        help={t("RewardsTask.helpHourlyRate")}
        recommended={
          <RecommendedPill
            value={RECOMMENDED.hourly}
            current={draft.study_hourly_reward}
            onSnap={() => update("study_hourly_reward", RECOMMENDED.hourly)}
          />
        }
      >
        <MobileSlider
          value={draft.study_hourly_reward}
          onChange={(v) => update("study_hourly_reward", v)}
          min={0}
          max={500}
          step={10}
          unit={t("SetupUnits.coins")}
          recommended={RECOMMENDED.hourly}
          label={t("RewardsTask.coinsPerHour")}
        />
      </SettingRow>

      <SettingRow
        label={t("RewardsTask.bonusForBeingOnCamera")}
        help={t("RewardsTask.helpCameraBonus")}
        recommended={
          <RecommendedPill
            value={RECOMMENDED.bonus}
            current={draft.study_hourly_live_bonus}
            onSnap={() => update("study_hourly_live_bonus", RECOMMENDED.bonus)}
          />
        }
      >
        <MobileSlider
          value={draft.study_hourly_live_bonus}
          onChange={(v) => update("study_hourly_live_bonus", v)}
          min={0}
          max={200}
          step={10}
          unit={t("SetupUnits.coins")}
          recommended={RECOMMENDED.bonus}
          label={t("RewardsTask.cameraBonusPerHour")}
        />
      </SettingRow>

      <SettingRow
        label={t("RewardsTask.startingBalanceForNewMembers")}
        help={t("RewardsTask.helpStartingBalance")}
      >
        <NumberInput
          value={draft.starting_funds}
          onChange={(v) => update("starting_funds", v ?? 0)}
          min={0}
          unit={t("SetupUnits.coins")}
          defaultValue={RECOMMENDED.start}
        />
      </SettingRow>

      {/* Live preview */}
      <div className="mt-2 rounded-lg border border-primary/20 bg-primary/[0.06] px-4 py-3">
        <div className="text-xs text-muted-foreground mb-1">{t("RewardsTask.livePreview")}</div>
        <p className="text-sm text-foreground/90 leading-relaxed">
          <Trans t={t} i18nKey="RewardsTask.aMemberWhoStudies1" components={{ c0: <strong className="text-primary tabular-nums" /> }} values={{ previewTotal }} />
        </p>
      </div>
    </TaskDrawer>
  )
}
