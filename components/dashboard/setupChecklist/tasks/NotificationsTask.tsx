// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Setup Checklist Task 5 \u2014 Notification channels.
//          Four channels: activity log, mod log, mod alerts, pomodoro.
//          Each picker shows a one-line "this channel will receive ___"
//          plain-English line and a permission preflight badge.
// ============================================================
import { useEffect, useRef, useState } from "react"
import { Bell } from "lucide-react"
// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Use SWR's mutate to push retry payloads into the cache without
// changing the cache key.
import { mutate as globalMutate } from "swr"
// --- END AI-MODIFIED ---
import TaskDrawer from "../TaskDrawer"
import SettingRow from "../SettingRow"
import DrawerFooter from "../DrawerFooter"
import BotPermBadge, { type PermStatus } from "../BotPermBadge"
import ChannelSelect from "@/components/dashboard/ui/ChannelSelect"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ConfigData {
  event_log_channel: string | null
  mod_log_channel: string | null
  alert_channel: string | null
  pomodoro_channel: string | null
}

interface BotPermResp {
  bot_present: boolean
  perms: { send_messages: boolean; embed_links: boolean }
}

// --- AI-MODIFIED (2026-11-03) --- label/help are translation keys (server-overview.json "NotificationsTask.fields"), translated where rendered
const FIELDS: Array<{ key: keyof ConfigData; label: string; help: string }> = [
  {
    key: "event_log_channel",
    label: "NotificationsTask.fields.eventLog.label",
    help: "NotificationsTask.fields.eventLog.help",
  },
  {
    key: "mod_log_channel",
    label: "NotificationsTask.fields.modLog.label",
    help: "NotificationsTask.fields.modLog.help",
  },
  {
    key: "alert_channel",
    label: "NotificationsTask.fields.alert.label",
    help: "NotificationsTask.fields.alert.help",
  },
  {
    key: "pomodoro_channel",
    label: "NotificationsTask.fields.pomodoro.label",
    help: "NotificationsTask.fields.pomodoro.help",
  },
]
// --- END AI-MODIFIED ---

export default function NotificationsTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const apiKey = `/api/dashboard/servers/${guildId}/config`
  const permsKey = `/api/dashboard/servers/${guildId}/bot-permissions`
  const { data } = useDashboard<ConfigData & Record<string, any>>(open ? apiKey : null)
  const { data: perms } = useDashboard<BotPermResp>(open ? permsKey : null)
  const [draft, setDraft] = useState<ConfigData>({
    event_log_channel: null,
    mod_log_channel: null,
    alert_channel: null,
    pomodoro_channel: null,
  })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Local "checking..." state for the BotPermBadge Try-again button.
  const [retryingPerms, setRetryingPerms] = useState(false)
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: hydratedRef prevents late-arriving fetch from overwriting user edits
  const hydratedRef = useRef(false)
  useEffect(() => { if (!open) hydratedRef.current = false }, [open])
  useEffect(() => {
    if (!data || hydratedRef.current) return
    hydratedRef.current = true
    setDraft({
      event_log_channel: data.event_log_channel ?? null,
      mod_log_channel: data.mod_log_channel ?? null,
      alert_channel: data.alert_channel ?? null,
      pomodoro_channel: data.pomodoro_channel ?? null,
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
      toast.success(t("NotificationsTask.saved"))
      onComplete()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || t("NotificationsTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  // Guild-level perms: if Send Messages or Embed Links is missing at the
  // server level the bot won't be able to post in any channel. Channel
  // overwrites are not yet checked (Phase 2 enhancement).
  let topPerm: PermStatus = "unknown"
  if (perms) {
    if (!perms.bot_present) topPerm = "error"
    else if (!perms.perms.send_messages || !perms.perms.embed_links) topPerm = "warning"
    else topPerm = "ok"
  }

  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Retry handler for the bot-not-in-server false-negative case.
  // Calls the perms endpoint with ?refresh=true so the API skips its 5s
  // negative-result cache, then writes the fresh payload into SWR's cache
  // for the bare permsKey so the rest of the component re-renders without
  // a second round-trip.
  async function retryPermsLookup() {
    setRetryingPerms(true)
    try {
      const res = await fetch(`${permsKey}?refresh=true`)
      if (!res.ok) throw new Error(t("NotificationsTask.lookupFailed", { status: res.status }))
      const fresh = await res.json()
      await globalMutate(permsKey, fresh, { revalidate: false })
      // --- AI-MODIFIED (2026-05-10) ---
      // Purpose: Refresh server list when bot presence confirmed
      if (fresh?.bot_present) {
        globalMutate("/api/dashboard/servers")
      } else {
        toast(t("NotificationsTask.stillCanTSeeThe"))
      }
      // --- END AI-MODIFIED ---
    } catch (err: any) {
      toast.error(err?.message || t("NotificationsTask.couldnTReCheckThe"))
    } finally {
      setRetryingPerms(false)
    }
  }
  // --- END AI-MODIFIED ---

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("NotificationsTask.notificationChannels")}
      subtitle={t("NotificationsTask.whereTheBotSendsLogs")}
      icon={Bell}
      returnFocusTo="setup-task-trigger-notifications"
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
          // Purpose: hasValue=true once any of the 4 channels is set. With
          // all 4 blank there's nothing meaningful for the admin to confirm.
          onComplete={onComplete}
          hasValue={
            !!(
              draft.event_log_channel ||
              draft.mod_log_channel ||
              draft.alert_channel ||
              draft.pomodoro_channel
            )
          }
          // --- END AI-MODIFIED ---
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("NotificationsTask.eachOfTheseIsOptional")}
      </p>

      {topPerm === "warning" && (
        <div className="mb-4">
          <BotPermBadge
            status="warning"
            message={t("NotificationsTask.theBotIsMissingSend")}
            fix={[
              t("NotificationsTask.fix.openServerSettingsRoles"),
              t("NotificationsTask.fix.findTheLionbotRole"),
              t("NotificationsTask.fix.enableSendMessagesEmbedLinks"),
            ]}
          />
        </div>
      )}
      {/* --- AI-MODIFIED (2026-04-30) ---
          Purpose: Pass retryable+onRetry so the badge shows a "Try again"
          button (handles the Discord 404 false-negative case). Drop the
          old hard-coded "isn't in this server yet" copy in favor of
          BotPermBadge's softer default. */}
      {topPerm === "error" && (
        <div className="mb-4">
          <BotPermBadge
            status="error"
            retryable
            onRetry={retryPermsLookup}
            retrying={retryingPerms}
          />
        </div>
      )}
      {/* --- END AI-MODIFIED --- */}

      {FIELDS.map((f) => (
        <SettingRow key={f.key} label={t(f.label)} jargon="channel" help={t(f.help)}>
          <ChannelSelect
            guildId={guildId}
            value={draft[f.key]}
            onChange={(v) => update(f.key, typeof v === "string" ? v : null)}
            channelTypes={[0, 5]}
            placeholder={t("NotificationsTask.noneSilent")}
            disabled={saving}
          />
        </SettingRow>
      ))}
    </TaskDrawer>
  )
}
