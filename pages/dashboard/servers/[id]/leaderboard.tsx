// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-23
// Purpose: Leaderboard configuration page (season, unranked roles, role filter)
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: DashboardShell layout migration
import DashboardShell from "@/components/dashboard/ui/DashboardShell"
// --- END AI-MODIFIED ---
import {
  PageHeader,
  SectionCard,
  SettingRow,
  RoleSelect,
  FirstTimeBanner,
  SaveBar,
  toast,
} from "@/components/dashboard/ui"
import { useDashboard } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useEffect, useState, useCallback } from "react"
import { BarChart3, EyeOff, Filter, Info, AlertTriangle } from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"

interface LeaderboardConfigData {
  seasonStart: string | null
  roleFilterEnabled: boolean
  unrankedRoleIds: string[]
  filterRoleIds: string[]
}

export default function LeaderboardConfigPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string

  const { data: lbData, isLoading: loading, mutate } = useDashboard<LeaderboardConfigData>(
    id && session ? `/api/dashboard/servers/${id}/leaderboard-config` : null
  )
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    id && session ? `/api/dashboard/servers/${id}` : null
  )
  const serverName = serverData?.server?.name || "Server"

  const [data, setData] = useState<LeaderboardConfigData | null>(null)
  const [original, setOriginal] = useState<LeaderboardConfigData | null>(null)

  useEffect(() => {
    if (lbData) {
      setData(lbData)
      setOriginal({ ...lbData })
    } else if (lbData === undefined && !loading) {
      setData(null)
      setOriginal(null)
    }
  }, [lbData, loading])

  const [saving, setSaving] = useState(false)

  const set = useCallback((updates: Partial<LeaderboardConfigData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev))
  }, [])

  const hasChanges =
    data &&
    original &&
    (data.seasonStart !== original.seasonStart ||
      data.roleFilterEnabled !== original.roleFilterEnabled ||
      JSON.stringify([...data.unrankedRoleIds].sort()) !== JSON.stringify([...original.unrankedRoleIds].sort()) ||
      JSON.stringify([...data.filterRoleIds].sort()) !== JSON.stringify([...original.filterRoleIds].sort()))

  // --- AI-MODIFIED (2026-06-01) ---
  // Purpose: detect an unsaved season-start change so we can surface the
  // "run /ranks -> Refresh" prompt at the moment it's needed. Changing the
  // season start does NOT strip existing rank roles (the bot only re-syncs
  // roles on /ranks Refresh), which surprised real admins after a monthly reset.
  const seasonChanged = !!data && !!original && data.seasonStart !== original.seasonStart
  // --- END AI-MODIFIED ---

  const handleSave = async () => {
    if (!data || !original || !hasChanges) return
    setSaving(true)
    try {
      const res = await fetch(`/api/dashboard/servers/${id}/leaderboard-config`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seasonStart: data.seasonStart,
          roleFilterEnabled: data.roleFilterEnabled,
          unrankedRoleIds: data.unrankedRoleIds || [],
          filterRoleIds: data.filterRoleIds || [],
        }),
      })
      if (!res.ok) throw new Error("Save failed")
      setOriginal({ ...data })
      mutate()
      toast.success("Leaderboard settings saved — allow 1-2 min for changes to take effect")
    } catch {
      toast.error("Failed to save. Check your permissions.")
    }
    setSaving(false)
  }

  const handleReset = () => {
    if (original) setData({ ...original })
  }

  return (
    <Layout
      SEO={{
        title: `Leaderboard - ${serverName} - LionBot`,
        description: "Configure leaderboard settings, seasons, and role filters",
      }}
    >
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-5xl mx-auto flex gap-8">
                <ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin isMod />
                <div className="flex-1 min-w-0">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={guildId} serverName={serverName || "..."} isAdmin isMod />}>
        {/* --- END AI-REPLACED --- */}
              <PageHeader
                title="Leaderboard"
                description="Configure leaderboard seasons, hidden roles, and role-based filtering for the /leaderboard command."
              />

              <FirstTimeBanner
                storageKey="leaderboard-config-intro"
                title="Leaderboard Settings"
                description="Control how the /leaderboard command works in your server. Set a season start date for periodic rankings, hide roles from the leaderboard, and optionally let users filter by specific roles."
                icon={<BarChart3 size={22} />}
              />

              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="bg-card/50 border border-border rounded-xl p-6 animate-pulse"
                    >
                      <div className="h-5 bg-muted rounded w-1/4 mb-4" />
                      <div className="space-y-3">
                        <div className="h-10 bg-muted rounded" />
                        <div className="h-10 bg-muted rounded w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !data ? (
                // --- AI-MODIFIED (2026-04-25) ---
                // Purpose: This page requires admin (see ServerGuard requiredLevel="admin"
                // on line 115); the previous copy said "moderator" which was incorrect.
                <div className="text-center py-20">
                  <p className="text-muted-foreground">
                    Unable to load leaderboard settings. You may not have administrator permissions.
                  </p>
                </div>
                // --- END AI-MODIFIED ---
              ) : (
                <div className="space-y-4">
                  <SectionCard
                    title="General"
                    description="Season and visibility settings"
                    icon={<BarChart3 size={18} />}
                  >
                    <SettingRow
                      label="Season Start Date"
                      description="When the current ranking season started"
                      tooltip="Leaderboards and rank progress are counted from this date. Set a date to start a new season, or leave empty for all-time tracking."
                    >
                      <input
                        type="date"
                        value={data.seasonStart ? new Date(data.seasonStart).toISOString().split("T")[0] : ""}
                        onChange={(e) =>
                          set({ seasonStart: e.target.value ? new Date(e.target.value).toISOString() : null })
                        }
                        className="bg-background border border-input text-foreground rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </SettingRow>

                    {/* --- AI-MODIFIED (2026-06-01) --- */}
                    {/* Purpose: A season-start change does NOT remove the rank
                        roles members already hold; the bot only re-syncs roles
                        on /ranks -> Refresh. Real support gap (a premium guild
                        on 2026-06-01 had 72 members still wearing last season's
                        voice ranks after a monthly reset). This note documents
                        the manual Refresh step and turns amber the moment the
                        date is changed (the teachable moment). */}
                    <div
                      className={`flex items-start gap-3 rounded-lg border px-4 py-3 my-2 text-sm leading-relaxed ${
                        seasonChanged
                          ? "bg-amber-500/10 border-amber-500/30 text-amber-200/90"
                          : "bg-muted/40 border-border/60 text-muted-foreground"
                      }`}
                    >
                      {seasonChanged ? (
                        <AlertTriangle size={18} aria-hidden="true" className="flex-shrink-0 mt-0.5 text-amber-400" />
                      ) : (
                        <Info size={18} aria-hidden="true" className="flex-shrink-0 mt-0.5 text-muted-foreground" />
                      )}
                      <p>
                        {seasonChanged ? (
                          <>
                            <span className="font-semibold text-amber-300">Heads up:</span> after you save, run{" "}
                            <code className="px-1 py-0.5 rounded bg-background/60 text-foreground text-xs">/ranks</code>{" "}
                            in Discord and click <span className="font-medium text-foreground">Refresh</span> to remove
                            old rank roles and reset ranks for the new season. Changing the date alone will not update
                            roles members already have.
                          </>
                        ) : (
                          <>
                            <span className="font-medium text-foreground">Using activity rank roles?</span> Changing
                            the season start does not remove rank roles members already have. To reset ranks for the
                            new season, run{" "}
                            <code className="px-1 py-0.5 rounded bg-background/60 text-foreground text-xs">/ranks</code>{" "}
                            in your server and click <span className="font-medium text-foreground">Refresh</span>.
                          </>
                        )}
                      </p>
                    </div>
                    {/* --- END AI-MODIFIED --- */}

                    {/* --- AI-REPLACED (2026-05-03) ---
                        Reason: Original copy only mentioned the leaderboard,
                        which led real admins to add region/education/vanity
                        roles assuming it was a leaderboard-only filter. The
                        bot also uses this list to skip rank assignment, so
                        members with any of these roles silently stop earning
                        ranks. New copy makes both effects unmissable.
                        What the new code does better: explicit warning in
                        the description plus a stronger tooltip, so admins
                        can't add self-assigned roles by accident.
                        --- Original code (commented out for rollback) ---
                        <SettingRow
                          label="Unranked Roles"
                          description="Roles hidden from the leaderboard"
                          tooltip="Members with any of these roles won't appear on the server leaderboard. Useful for moderators or bots."
                        >
                          <RoleSelect
                            guildId={guildId}
                            value={data.unrankedRoleIds || []}
                            onChange={(v) =>
                              set({ unrankedRoleIds: Array.isArray(v) ? v : v ? [v] : [] })
                            }
                            placeholder="Select roles to hide from leaderboard"
                            multiple
                            excludeEveryone
                          />
                        </SettingRow>
                        --- End original code --- */}
                    <SettingRow
                      label="Unranked Roles"
                      description="Roles excluded from the leaderboard AND from earning activity ranks"
                      tooltip="Members with any of these roles will be hidden from the leaderboard AND will never be assigned rank roles, even if they pass a rank threshold. Only add roles you genuinely want to opt out of the activity system (e.g. Bots, Admin, Moderator). Do NOT add region, education, or other self-assigned roles — every member who picks one will silently stop receiving ranks."
                    >
                      <RoleSelect
                        guildId={guildId}
                        value={data.unrankedRoleIds || []}
                        onChange={(v) =>
                          set({ unrankedRoleIds: Array.isArray(v) ? v : v ? [v] : [] })
                        }
                        placeholder="Select roles to exclude from leaderboard and ranks"
                        multiple
                        excludeEveryone
                      />
                    </SettingRow>
                    {/* --- END AI-REPLACED --- */}
                  </SectionCard>

                  <SectionCard
                    title="Role Filtering"
                    description="Let users filter the leaderboard by role"
                    icon={<Filter size={18} />}
                  >
                    <SettingRow
                      label="Enable Role Filtering"
                      description='When enabled, a "Filter by Role" dropdown appears on the /leaderboard command'
                      tooltip="Users can filter the leaderboard to show only members with a specific role. You choose which roles are available as filter options below."
                    >
                      <button
                        type="button"
                        role="switch"
                        aria-checked={data.roleFilterEnabled}
                        onClick={() => set({ roleFilterEnabled: !data.roleFilterEnabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background ${
                          data.roleFilterEnabled ? "bg-primary" : "bg-muted"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            data.roleFilterEnabled ? "translate-x-6 rtl:-translate-x-6" : "translate-x-1 rtl:-translate-x-1" /* AI-MODIFIED (2026-11-03): rtl knob moves the other way */
                          }`}
                        />
                      </button>
                    </SettingRow>
                    {data.roleFilterEnabled && (
                      <SettingRow
                        label="Filterable Roles"
                        description="Roles users can filter the leaderboard by (max 24)"
                        tooltip="Only these roles will appear as options in the role filter dropdown on the /leaderboard command."
                      >
                        <RoleSelect
                          guildId={guildId}
                          value={data.filterRoleIds || []}
                          onChange={(v) =>
                            set({ filterRoleIds: Array.isArray(v) ? (v as string[]).slice(0, 24) : v ? [v] : [] })
                          }
                          placeholder="Select roles for leaderboard filter"
                          multiple
                          excludeEveryone
                          excludeManaged
                        />
                      </SettingRow>
                    )}
                  </SectionCard>
                </div>
              )}

              <SaveBar
                show={!!hasChanges}
                onSave={handleSave}
                onReset={handleReset}
                saving={saving}
              />
        {/* --- AI-REPLACED (2026-03-24) --- Original: </div></div></div> --- */}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
        </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server"])),
  },
})
