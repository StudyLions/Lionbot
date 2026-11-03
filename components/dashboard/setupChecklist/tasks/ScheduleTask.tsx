// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Setup Checklist Task 7 \u2014 Optional Accountability sessions.
//
//          Off by default. When the admin enables it, the channel pickers
//          go directly to the CORRECT table (schedule_guild_config) via
//          /api/dashboard/servers/[id]/schedule \u2014 not the dead
//          accountability_lobby/category guild_config columns the legacy
//          wizard wrote to (now also fixed in config.ts but this drawer
//          is the canonical source going forward).
// ============================================================
import { useEffect, useRef, useState } from "react"
import { Calendar } from "lucide-react"
// --- AI-MODIFIED (2026-04-30) ---
// Purpose: SWR mutate for the BotPermBadge Try-again handler.
import { mutate as globalMutate } from "swr"
// --- END AI-MODIFIED ---
import TaskDrawer from "../TaskDrawer"
import SettingRow from "../SettingRow"
import DrawerFooter from "../DrawerFooter"
import MobileSlider from "../MobileSlider"
import RecommendedPill from "../RecommendedPill"
import BotPermBadge, { type PermStatus } from "../BotPermBadge"
import ChannelSelect from "@/components/dashboard/ui/ChannelSelect"
import Toggle from "@/components/dashboard/ui/Toggle"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ScheduleData {
  lobby_channel: string | null
  room_channel: string | null
  schedule_cost: number | null
  reward: number | null
  bonus_reward: number | null
}

interface BotPermResp {
  bot_present: boolean
  perms: { move_members: boolean; connect: boolean; speak: boolean; manage_channels: boolean }
}

const RECOMMENDED = { cost: 250, reward: 200, bonus: 100 }

export default function ScheduleTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const apiKey = `/api/dashboard/servers/${guildId}/schedule`
  const permsKey = `/api/dashboard/servers/${guildId}/bot-permissions`
  const { data } = useDashboard<ScheduleData & Record<string, any>>(open ? apiKey : null)
  const { data: perms } = useDashboard<BotPermResp>(open ? permsKey : null)
  const [enabled, setEnabled] = useState(false)
  const [draft, setDraft] = useState<ScheduleData>({
    lobby_channel: null,
    room_channel: null,
    schedule_cost: RECOMMENDED.cost,
    reward: RECOMMENDED.reward,
    bonus_reward: RECOMMENDED.bonus,
  })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Local "checking..." state for BotPermBadge Try-again button.
  const [retryingPerms, setRetryingPerms] = useState(false)
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: hydratedRef prevents late-arriving fetch from overwriting user edits
  const hydratedRef = useRef(false)
  useEffect(() => { if (!open) hydratedRef.current = false }, [open])
  useEffect(() => {
    if (!data || hydratedRef.current) return
    hydratedRef.current = true
    const isEnabled = !!(data.lobby_channel || data.room_channel)
    setEnabled(isEnabled)
    setDraft({
      lobby_channel: data.lobby_channel ?? null,
      room_channel: data.room_channel ?? null,
      schedule_cost: data.schedule_cost ?? RECOMMENDED.cost,
      reward: data.reward ?? RECOMMENDED.reward,
      bonus_reward: data.bonus_reward ?? RECOMMENDED.bonus,
    })
    setDirty(false)
  }, [data, open])
  // --- END AI-MODIFIED ---

  function update<K extends keyof ScheduleData>(k: K, v: ScheduleData[K]) {
    setDraft((d) => ({ ...d, [k]: v }))
    setDirty(true)
  }

  function toggleEnabled(v: boolean) {
    setEnabled(v)
    if (!v) {
      // Disabling = clear lobby + room. Sliders persist for next time.
      setDraft((d) => ({ ...d, lobby_channel: null, room_channel: null }))
    }
    setDirty(true)
  }

  async function save() {
    // --- AI-MODIFIED (2026-05-10) ---
    // Purpose: Validate that required channels are set when enabling the feature.
    // Without both channels the bot silently does nothing.
    if (enabled && (!draft.lobby_channel || !draft.room_channel)) {
      toast.error(t("ScheduleTask.pickALobbyChannelAnd"))
      return
    }
    // --- END AI-MODIFIED ---
    setSaving(true)
    try {
      await dashboardMutate("PATCH", apiKey, draft)
      invalidate(apiKey)
      invalidate(`/api/dashboard/servers/${guildId}/setup-checklist`)
      toast.success(t("ScheduleTask.saved"))
      onComplete()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || t("ScheduleTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  let permStatus: PermStatus = "unknown"
  let permMessage = ""
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: retryable flag so we can pass it selectively to BotPermBadge
  // (only true when the error is the bot-not-in-server case).
  let permRetryable = false
  // --- END AI-MODIFIED ---
  if (perms && enabled) {
    if (!perms.bot_present) {
      permStatus = "error"
      // --- AI-MODIFIED (2026-04-30) ---
      // Purpose: Empty message lets BotPermBadge default to its softer
      // "couldn't see the bot right now" copy paired with Try-again.
      permMessage = ""
      permRetryable = true
      // --- END AI-MODIFIED ---
    } else if (
      !perms.perms.move_members ||
      !perms.perms.connect ||
      !perms.perms.speak ||
      !perms.perms.manage_channels
    ) {
      permStatus = "error"
      const missing = [
        !perms.perms.move_members && "Move Members",
        !perms.perms.connect && "Connect",
        !perms.perms.speak && "Speak",
        !perms.perms.manage_channels && "Manage Channels",
      ].filter(Boolean).join(", ")
      permMessage = `The bot needs these permissions to run sessions: ${missing}.`
    } else {
      permStatus = "ok"
    }
  }

  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Same Retry handler as Welcome/Notifications -- skip the API's
  // 5s negative cache and overwrite SWR's cache with the fresh payload.
  async function retryPermsLookup() {
    setRetryingPerms(true)
    try {
      const res = await fetch(`${permsKey}?refresh=true`)
      if (!res.ok) throw new Error(`Lookup failed (${res.status})`)
      const fresh = await res.json()
      await globalMutate(permsKey, fresh, { revalidate: false })
      // --- AI-MODIFIED (2026-05-10) ---
      // Purpose: Refresh server list when bot presence confirmed
      if (fresh?.bot_present) {
        globalMutate("/api/dashboard/servers")
      } else {
        toast(t("ScheduleTask.stillCanTSeeThe"))
      }
      // --- END AI-MODIFIED ---
    } catch (err: any) {
      toast.error(err?.message || t("ScheduleTask.couldnTReCheckThe"))
    } finally {
      setRetryingPerms(false)
    }
  }
  // --- END AI-MODIFIED ---

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("ScheduleTask.accountabilitySessions")}
      subtitle={t("ScheduleTask.membersBookA1Hour")}
      icon={Calendar}
      returnFocusTo="setup-task-trigger-schedule"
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
          // --- AI-MODIFIED (2026-05-10) ---
          // Purpose: hasValue requires both channels set (not just enabled toggle).
          // Prevents marking a misconfigured feature as done.
          onComplete={onComplete}
          hasValue={!!(draft.lobby_channel && draft.room_channel)}
          // --- END AI-MODIFIED ---
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("ScheduleTask.usedByGroupsThatWant")}
      </p>

      <SettingRow label={t("ScheduleTask.turnOnAccountabilitySessions")} help="When off, the booking system is hidden from members.">
        <Toggle checked={enabled} onChange={toggleEnabled} disabled={saving} />
      </SettingRow>

      {enabled && (
        <>
          {permStatus !== "unknown" && permStatus !== "ok" && (
            <div className="mb-4">
              {/* --- AI-MODIFIED (2026-04-30) ---
                  Purpose: Pass retryable+onRetry; suppress the role-fix
                  steps in the bot-not-in-server case (they don't apply). */}
              <BotPermBadge
                status={permStatus}
                message={permMessage}
                retryable={permRetryable}
                onRetry={permRetryable ? retryPermsLookup : undefined}
                retrying={retryingPerms}
                fix={
                  permRetryable
                    ? undefined
                    : [
                      "Open Server Settings \u2192 Roles in Discord.",
                      "Find the LionBot role.",
                      "Enable: Move Members, Connect, Speak, Manage Channels.",
                    ]
                }
              />
              {/* --- END AI-MODIFIED --- */}
            </div>
          )}

          <SettingRow
            label={t("ScheduleTask.lobbyVoiceChannel")}
            jargon={["lobby", "voice_category"]}
            help="Where members wait before sessions start. Pick a voice channel."
            required
          >
            <ChannelSelect
              guildId={guildId}
              value={draft.lobby_channel}
              onChange={(v) => update("lobby_channel", typeof v === "string" ? v : null)}
              channelTypes={[2]}
              placeholder={t("ScheduleTask.pickAVoiceChannel")}
              disabled={saving}
            />
          </SettingRow>

          <SettingRow
            label={t("ScheduleTask.sessionsCategory")}
            jargon={["category", "voice_category"]}
            help="The voice category the bot creates session rooms inside."
            required
          >
            <ChannelSelect
              guildId={guildId}
              value={draft.room_channel}
              onChange={(v) => update("room_channel", typeof v === "string" ? v : null)}
              channelTypes={[4]}
              placeholder={t("ScheduleTask.pickAVoiceCategory")}
              disabled={saving}
            />
          </SettingRow>

          <SettingRow
            label={t("ScheduleTask.bookingCostLioncoins")}
            jargon="lioncoin"
            help="What a member pays to book a slot. Higher means slots feel committal; lower means casual."
            recommended={
              <RecommendedPill
                value={RECOMMENDED.cost}
                current={draft.schedule_cost}
                onSnap={() => update("schedule_cost", RECOMMENDED.cost)}
              />
            }
          >
            <MobileSlider
              value={draft.schedule_cost}
              onChange={(v) => update("schedule_cost", v)}
              min={0}
              max={1000}
              step={25}
              unit="coins"
              recommended={RECOMMENDED.cost}
              label={t("ScheduleTask.bookingCost")}
            />
          </SettingRow>

          <SettingRow
            label={t("ScheduleTask.attendanceReward")}
            help="Coins earned for showing up on time."
            recommended={
              <RecommendedPill
                value={RECOMMENDED.reward}
                current={draft.reward}
                onSnap={() => update("reward", RECOMMENDED.reward)}
              />
            }
          >
            <MobileSlider
              value={draft.reward}
              onChange={(v) => update("reward", v)}
              min={0}
              max={1000}
              step={25}
              unit="coins"
              recommended={RECOMMENDED.reward}
              label={t("ScheduleTask.attendanceReward")}
            />
          </SettingRow>

          <SettingRow
            label={t("ScheduleTask.streakBonus")}
            help="Extra coins for consistent attendance across sessions."
            recommended={
              <RecommendedPill
                value={RECOMMENDED.bonus}
                current={draft.bonus_reward}
                onSnap={() => update("bonus_reward", RECOMMENDED.bonus)}
              />
            }
          >
            <MobileSlider
              value={draft.bonus_reward}
              onChange={(v) => update("bonus_reward", v)}
              min={0}
              max={500}
              step={25}
              unit="coins"
              recommended={RECOMMENDED.bonus}
              label={t("ScheduleTask.streakBonus")}
            />
          </SettingRow>
        </>
      )}
    </TaskDrawer>
  )
}
