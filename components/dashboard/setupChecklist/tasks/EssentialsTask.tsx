// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Setup Checklist Task 1 \u2014 Server essentials.
//          Three short fields: timezone, admin role, moderator role.
//          See docs/setup-copy.md for the canonical copy.
// ============================================================
import { useEffect, useRef, useState } from "react"
import { Settings } from "lucide-react"
import TaskDrawer from "../TaskDrawer"
import SettingRow from "../SettingRow"
import DrawerFooter from "../DrawerFooter"
import TimezoneSelect from "../TimezoneSelect"
import RoleSelect from "@/components/dashboard/ui/RoleSelect"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface EssentialsConfig {
  timezone: string | null
  admin_role: string | null
  mod_role: string | null
}

export default function EssentialsTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const apiKey = `/api/dashboard/servers/${guildId}/config`
  const { data: server } = useDashboard<EssentialsConfig & Record<string, any>>(open ? apiKey : null)
  const [draft, setDraft] = useState<EssentialsConfig>({ timezone: null, admin_role: null, mod_role: null })
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: hydratedRef prevents late-arriving fetch from overwriting user edits
  const hydratedRef = useRef(false)
  useEffect(() => { if (!open) hydratedRef.current = false }, [open])
  useEffect(() => {
    if (!server || hydratedRef.current) return
    hydratedRef.current = true
    setDraft({
      timezone: server.timezone ?? null,
      admin_role: server.admin_role ?? null,
      mod_role: server.mod_role ?? null,
    })
    setDirty(false)
  }, [server, open])
  // --- END AI-MODIFIED ---

  function update<K extends keyof EssentialsConfig>(key: K, value: EssentialsConfig[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
    setDirty(true)
  }

  async function save(thenComplete = true) {
    setSaving(true)
    try {
      await dashboardMutate("PATCH", apiKey, draft)
      invalidate(apiKey)
      invalidate(`/api/dashboard/servers/${guildId}/setup-checklist`)
      toast.success(t("EssentialsTask.saved"))
      if (thenComplete) {
        onComplete()
        onClose()
      }
    } catch (err: any) {
      toast.error(err?.message || t("EssentialsTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("EssentialsTask.serverEssentials")}
      subtitle={t("EssentialsTask.threeQuickBasicsSoThe")}
      icon={Settings}
      returnFocusTo="setup-task-trigger-essentials"
      footer={
        <DrawerFooter
          onSkip={() => {
            onSkip()
            onClose()
          }}
          onSave={() => save(true)}
          onClose={onClose}
          saving={saving}
          dirty={dirty}
          isLoading={!server}
          // --- AI-MODIFIED (2026-04-30) ---
          // Purpose: hasValue if the server has any of the 3 essentials set.
          // Previously this same logic powered the bespoke "These look right
          // \u2014 mark as done" link below; now DrawerFooter handles it for
          // every task and the duplicate link below has been removed.
          onComplete={onComplete}
          // --- AI-MODIFIED (2026-05-10) ---
          // Purpose: Use draft (unsaved user changes) not server (stale fetched state).
          // Fixes silent data loss when admin clears fields and hits "mark as done".
          hasValue={!!(draft.timezone || draft.admin_role || draft.mod_role)}
          // --- END AI-MODIFIED ---
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("EssentialsTask.withoutTheseLeaderboardsShowThe")}
      </p>

      <SettingRow
        label={t("EssentialsTask.serverTimezone")}
        help="Used for daily resets and your &quot;today&quot; statistics."
        required
      >
        <TimezoneSelect
          value={draft.timezone}
          onChange={(v) => update("timezone", v)}
          disabled={saving}
        />
      </SettingRow>

      <SettingRow
        label={t("EssentialsTask.adminRole")}
        jargon="role"
        help="Members with this role can change every bot setting."
      >
        <RoleSelect
          guildId={guildId}
          value={draft.admin_role}
          onChange={(v) => update("admin_role", typeof v === "string" ? v : null)}
          placeholder={t("EssentialsTask.noneDiscordOwnersOnly")}
          disabled={saving}
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          {t("EssentialsTask.emptyOnlyDiscordServerOwners")}
        </p>
      </SettingRow>

      <SettingRow
        label={t("EssentialsTask.moderatorRole")}
        jargon="role"
        help="Mods can warn, mute and remove people."
      >
        <RoleSelect
          guildId={guildId}
          value={draft.mod_role}
          onChange={(v) => update("mod_role", typeof v === "string" ? v : null)}
          placeholder={t("EssentialsTask.noneAdminsOnly")}
          disabled={saving}
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          {t("EssentialsTask.emptyModerationFeaturesOnlyWork")}
        </p>
      </SettingRow>

      {/* --- AI-REPLACED (2026-04-30) ---
          Reason: The bespoke "These look right \u2014 mark as done" shortcut
          was a workaround for the dirty-state bug in DrawerFooter. Now that
          DrawerFooter has a three-state primary button (Save / Mark-done /
          Close) and ALL 8 task drawers benefit from it, we no longer need
          the duplicate per-task link.
          What the new code does better: One canonical primary action sits
          at the bottom of every drawer (in the sticky footer). Removes the
          visual confusion of two competing "save/done" buttons in the
          Essentials drawer specifically.
          --- Original code (commented out for rollback) ---
          {!dirty && server && (server.timezone || server.admin_role || server.mod_role) && (
            <div className="mt-5 pt-4 border-t border-border/40">
              <button
                type="button"
                onClick={() => {
                  onComplete()
                  onClose()
                }}
                disabled={saving}
                className="text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                These look right \u2014 mark as done
              </button>
            </div>
          )}
          --- End original code --- */}
      {/* --- END AI-REPLACED --- */}

      {/* --- AI-MODIFIED (2026-04-29) ---
          Purpose: Fill the empty space at the bottom of the drawer with a
          reassuring note. Without this the panel reads as "is this broken?"
          when the form is short. Doubles as a trust signal: nothing here
          is permanent. */}
      <div className="mt-8 pt-5 border-t border-border/30 text-[12px] text-muted-foreground/80 leading-relaxed">
        <p>
          <Trans t={t} i18nKey="EssentialsTask.youCanChangeAllOf" components={{ c0: <strong className="font-medium text-foreground/80" /> }} />
        </p>
      </div>
      {/* --- END AI-MODIFIED --- */}
    </TaskDrawer>
  )
}
