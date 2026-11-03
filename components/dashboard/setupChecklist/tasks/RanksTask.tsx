// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Setup Checklist Task 2 \u2014 How members rank up.
//
//          Fixes the legacy wizard's artificial "pick one rank type" UI.
//          The bot already supports multi-tracking via voice_ranks_enabled,
//          msg_ranks_enabled and xp_ranks_enabled flags
//          (StudyLion/src/modules/ranks/cog.py line 199), so the dashboard
//          should let admins enable any combination.
//
//          Three independent toggles + DM rank-ups + announcement channel.
//          Validates that at least one rank type is on before save (otherwise
//          members rank up to nothing).
// ============================================================
import { useEffect, useRef, useState } from "react"
import { Trophy } from "lucide-react"
import TaskDrawer from "../TaskDrawer"
import SettingRow from "../SettingRow"
import DrawerFooter from "../DrawerFooter"
import Toggle from "@/components/dashboard/ui/Toggle"
import ChannelSelect from "@/components/dashboard/ui/ChannelSelect"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface RanksApiResponse {
  voiceRanksEnabled: boolean
  msgRanksEnabled: boolean
  xpRanksEnabled: boolean
  dmRanks: boolean
  rankChannel: string | null
}

interface Draft {
  voice: boolean
  msg: boolean
  xp: boolean
  dm: boolean
  channel: string | null
}

export default function RanksTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const ranksKey = `/api/dashboard/servers/${guildId}/ranks`
  const configKey = `/api/dashboard/servers/${guildId}/config`
  const { data } = useDashboard<RanksApiResponse>(open ? ranksKey : null)
  const [draft, setDraft] = useState<Draft>({ voice: true, msg: false, xp: false, dm: false, channel: null })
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
      voice: data.voiceRanksEnabled,
      msg: data.msgRanksEnabled,
      xp: data.xpRanksEnabled,
      dm: data.dmRanks,
      channel: data.rankChannel,
    })
    setDirty(false)
  }, [data, open])
  // --- END AI-MODIFIED ---

  function update<K extends keyof Draft>(k: K, v: Draft[K]) {
    setDraft((d) => ({ ...d, [k]: v }))
    setDirty(true)
  }

  async function save() {
    if (!draft.voice && !draft.msg && !draft.xp) {
      toast.error(t("RanksTask.pickAtLeastOneType"))
      return
    }
    setSaving(true)
    try {
      // --- AI-MODIFIED (2026-05-10) ---
      // Purpose: Sequential save — PUT ranks first, then PATCH config. If PUT
      // fails, config is never touched, avoiding partial state.
      const putRes = await fetch(ranksKey, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          voiceRanksEnabled: draft.voice,
          msgRanksEnabled: draft.msg,
          xpRanksEnabled: draft.xp,
        }),
      })
      if (!putRes.ok) {
        const body = await putRes.json().catch(() => null)
        throw new Error(body?.error || `Failed to save ranks (HTTP ${putRes.status})`)
      }
      await dashboardMutate("PATCH", configKey, {
        dm_ranks: draft.dm,
        rank_channel: draft.channel,
      })
      // --- END AI-MODIFIED ---
      invalidate(ranksKey)
      invalidate(configKey)
      invalidate(`/api/dashboard/servers/${guildId}/setup-checklist`)
      toast.success(t("RanksTask.saved"))
      onComplete()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || t("RanksTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  const enabledCount = (draft.voice ? 1 : 0) + (draft.msg ? 1 : 0) + (draft.xp ? 1 : 0)

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("RanksTask.howMembersRankUp")}
      subtitle={t("RanksTask.chooseWhatCountsYouCan")}
      icon={Trophy}
      returnFocusTo="setup-task-trigger-ranks"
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
          // Purpose: hasValue once at least one rank type is enabled. With
          // all three off the validation in save() would also block, so this
          // matches the same logic for the no-write completion path.
          onComplete={onComplete}
          hasValue={enabledCount > 0}
          // --- END AI-MODIFIED ---
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("RanksTask.ranksAreHowMembersSee")}
      </p>

      <SettingRow
        label={t("RanksTask.countVoiceTime")}
        help="Hours spent in voice channels."
      >
        <Toggle checked={draft.voice} onChange={(v) => update("voice", v)} disabled={saving} />
      </SettingRow>

      <SettingRow
        label={t("RanksTask.countMessages")}
        help="Number of messages sent in text channels."
      >
        <Toggle checked={draft.msg} onChange={(v) => update("msg", v)} disabled={saving} />
      </SettingRow>

      <SettingRow
        label={t("RanksTask.countXpCombined")}
        jargon="xp"
        help="Awarded for both voice and messages. Useful as an overall activity ladder."
      >
        <Toggle checked={draft.xp} onChange={(v) => update("xp", v)} disabled={saving} />
      </SettingRow>

      {enabledCount === 0 && (
        <p className="mb-4 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-md px-3 py-2">
          {t("RanksTask.pickAtLeastOneType2")}
        </p>
      )}
      {enabledCount > 1 && (
        <p className="mb-4 text-xs text-muted-foreground bg-muted/40 rounded-md px-3 py-2">
          {t("RanksTask.membersWillAppearOnSeparate", { enabledCount })}
        </p>
      )}

      <SettingRow
        label={t("RanksTask.sendADmWhenSomeone")}
        jargon="dm"
        help="A short congratulatory message in their inbox."
      >
        <Toggle checked={draft.dm} onChange={(v) => update("dm", v)} disabled={saving} />
      </SettingRow>

      <SettingRow
        label={t("RanksTask.whereToAnnounceRankUps")}
        jargon="channel"
        help="Pick a text channel — leave blank to disable announcements."
      >
        <ChannelSelect
          guildId={guildId}
          value={draft.channel}
          onChange={(v) => update("channel", typeof v === "string" ? v : null)}
          channelTypes={[0, 5]}
          placeholder={t("RanksTask.noneSilent")}
          disabled={saving}
        />
        {!draft.dm && !draft.channel && enabledCount > 0 && (
          <p className="mt-1.5 text-[11px] text-amber-400">
            {t("RanksTask.dmsAreOffAndNo")}
          </p>
        )}
      </SettingRow>
    </TaskDrawer>
  )
}
