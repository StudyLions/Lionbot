// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Role menus editor - rebuilt with RoleSelect, ConfirmModal, proper design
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
  PageHeader, Badge, ConfirmModal, RoleSelect, EmptyState, SearchSelect, toast,
} from "@/components/dashboard/ui"
import { useDashboard } from "@/hooks/useDashboard"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useState, useCallback } from "react"
import { ListChecks, Plus, ChevronDown, ChevronRight, Trash2, ToggleLeft, ToggleRight, Pin, RotateCcw, FileText } from "lucide-react"
// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add i18n imports for serverSideTranslations
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-rolemenus.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

interface RoleEntry {
  roleEntryId: number
  roleId: string
  label: string
  emoji: string | null
  description: string | null
  price: number | null
  duration: number | null
}

interface Menu {
  menuId: number
  name: string
  menuType: string
  enabled: boolean
  // --- AI-MODIFIED (2026-06-10) ---
  // Purpose: Ticket #0113 — surface whether the menu is actually posted in Discord
  messageId: string | null
  // --- END AI-MODIFIED ---
  sticky: boolean
  refunds: boolean
  obtainable: number | null
  defaultPrice: number | null
  eventLog: boolean
  roles: RoleEntry[]
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: label and description are translation keys now (English in server-rolemenus.json);
//   they are translated with t() where the menu type is shown
const MENU_TYPE_CONFIG: Record<string, { label: string; variant: "warning" | "info" | "success"; description: string }> = {
  REACTION: { label: "RoleMenusPage.menuTypes.reaction.label", variant: "warning", description: "RoleMenusPage.menuTypes.reaction.description" },
  BUTTON: { label: "RoleMenusPage.menuTypes.button.label", variant: "info", description: "RoleMenusPage.menuTypes.button.description" },
  DROPDOWN: { label: "RoleMenusPage.menuTypes.dropdown.label", variant: "success", description: "RoleMenusPage.menuTypes.dropdown.description" },
}
// --- END AI-MODIFIED ---

export default function RoleMenusPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-rolemenus")
  const { data: session } = useSession()
  const router = useRouter()
  const { id } = router.query
  const guildId = id as string
  // --- AI-MODIFIED (2026-03-13) ---
  // Purpose: migrated from useEffect+fetch to SWR for proper caching and error handling
  const { data: menusData, error, isLoading: loading, mutate } = useDashboard<{ menus: Menu[] }>(
    id && session ? `/api/dashboard/servers/${id}/rolemenus` : null
  )
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    id && session ? `/api/dashboard/servers/${id}` : null
  )
  const menus = menusData?.menus || []
  const serverName = serverData?.server?.name || t("RoleMenusPage.server")
  // --- END AI-MODIFIED ---
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [newMenu, setNewMenu] = useState({ name: "", menuType: "BUTTON" })
  const [addRole, setAddRole] = useState({ menuId: 0, roleId: "", label: "", emoji: "", price: "", duration: "" })
  const [deleteMenuTarget, setDeleteMenuTarget] = useState<Menu | null>(null)
  const [deleteRoleTarget, setDeleteRoleTarget] = useState<RoleEntry | null>(null)
  const [deletingMenu, setDeletingMenu] = useState(false)
  const [deletingRole, setDeletingRole] = useState(false)

  const api = useCallback((method: string, body: any) =>
    fetch(`/api/dashboard/servers/${id}/rolemenus`, {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }), [id])

  // --- AI-MODIFIED (2026-06-10) ---
  // Purpose: Ticket #0113 — failures showed a generic toast, hiding the actual
  //   reason the server rejected the request. Surface the API error message.
  const apiError = async (res: Response, fallback: string) => {
    const body = await res.json().catch(() => null)
    toast.error(body?.error ? `${fallback}: ${body.error}` : fallback)
  }
  // --- END AI-MODIFIED ---

  const createMenu = async () => {
    if (!newMenu.name) return
    setSaving(true)
    const res = await api("POST", { action: "createMenu", ...newMenu })
    if (res.ok) { toast.success(t("RoleMenusPage.menuCreated")); setNewMenu({ name: "", menuType: "BUTTON" }); mutate() }
    /* --- AI-MODIFIED (2026-06-10) --- show real error (ticket #0113) --- */
    else await apiError(res, t("RoleMenusPage.failedToCreateMenu"))
    /* --- END AI-MODIFIED --- */
    setSaving(false)
  }

  const toggleMenu = async (menu: Menu) => {
    const res = await api("PATCH", { action: "updateMenu", menuId: menu.menuId, enabled: !menu.enabled })
    if (res.ok) {
      toast.success(menu.enabled ? t("RoleMenusPage.menuDisabled") : t("RoleMenusPage.menuEnabled"))
      mutate()
    }
  }

  const confirmDeleteMenu = async () => {
    if (!deleteMenuTarget) return
    setDeletingMenu(true)
    const res = await api("DELETE", { action: "deleteMenu", menuId: deleteMenuTarget.menuId })
    if (res.ok) { toast.success(t("RoleMenusPage.menuDeleted")); mutate() }
    setDeleteMenuTarget(null)
    setDeletingMenu(false)
  }

  const addRoleToMenu = async (menuId: number) => {
    // --- AI-MODIFIED (2026-06-10) ---
    // Purpose: Ticket #0113 — this returned silently when the role or label was
    //   missing, which looked like a dead Add button. Tell the user what's needed.
    if (!addRole.roleId || !addRole.label) {
      toast.error(!addRole.roleId ? t("RoleMenusPage.selectARoleFirst") : t("RoleMenusPage.enterAButtonLabelFirst"))
      return
    }
    // --- END AI-MODIFIED ---
    setSaving(true)
    const res = await api("POST", {
      action: "addRole",
      menuId,
      roleId: addRole.roleId,
      label: addRole.label,
      emoji: addRole.emoji || null,
      price: addRole.price ? parseInt(addRole.price) : null,
      duration: addRole.duration ? parseInt(addRole.duration) : null,
    })
    if (res.ok) { toast.success(t("RoleMenusPage.roleAddedToMenu")); setAddRole({ menuId: 0, roleId: "", label: "", emoji: "", price: "", duration: "" }); mutate() }
    /* --- AI-MODIFIED (2026-06-10) --- show real error (ticket #0113) --- */
    else await apiError(res, t("RoleMenusPage.failedToAddRole"))
    /* --- END AI-MODIFIED --- */
    setSaving(false)
  }

  const confirmDeleteRole = async () => {
    if (!deleteRoleTarget) return
    setDeletingRole(true)
    const res = await api("DELETE", { action: "deleteRole", roleEntryId: deleteRoleTarget.roleEntryId })
    if (res.ok) { toast.success(t("RoleMenusPage.roleRemovedFromMenu")); mutate() }
    setDeleteRoleTarget(null)
    setDeletingRole(false)
  }

  return (
    <Layout SEO={{ title: t("RoleMenusPage.roleMenusLionbot", { serverName }), description: t("RoleMenusPage.manageRoleMenus") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
        {/* --- AI-REPLACED (2026-03-24) ---
            Reason: Migrate to DashboardShell for consistent layout
            --- Original code (commented out for rollback) ---
            <div className="min-h-screen bg-background pt-6 pb-20 px-4">
              <div className="max-w-5xl mx-auto flex gap-8">
                <ServerNav serverId={guildId} serverName={serverName} isAdmin isMod />
                <div className="flex-1 min-w-0">
            --- End original code --- */}
        <DashboardShell nav={<ServerNav serverId={guildId} serverName={serverName} isAdmin isMod />}>
        {/* --- END AI-REPLACED --- */}
            <PageHeader
              title={t("RoleMenusPage.roleMenus")}
              description={t("RoleMenusPage.roleMenusLetMembersAssign")}
            />

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <div key={i} className="bg-card/50 border border-border rounded-xl p-6 animate-pulse h-20" />)}
              </div>
            ) : (
              <>
                {menus.length === 0 ? (
                  <EmptyState
                    icon={<ListChecks size={48} strokeWidth={1} />}
                    title={t("RoleMenusPage.noRoleMenusYet")}
                    description={t("RoleMenusPage.createYourFirstRoleMenu")}
                  />
                ) : (
                  <div className="space-y-3 mb-6">
                    {menus.map((menu) => {
                      const typeConfig = MENU_TYPE_CONFIG[menu.menuType] || MENU_TYPE_CONFIG.BUTTON
                      const isExpanded = expandedId === menu.menuId

                      return (
                        <div key={menu.menuId} className={`bg-card/50 border rounded-xl overflow-hidden transition-all ${menu.enabled ? "border-border" : "border-red-500/20 opacity-75"}`}>
                          <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-accent/30 transition-colors"
                            onClick={() => setExpandedId(isExpanded ? null : menu.menuId)}>
                            <div className="flex items-center gap-3 min-w-0">
                              {isExpanded ? <ChevronDown size={16} className="text-muted-foreground flex-shrink-0" /> : <ChevronRight size={16} className="text-muted-foreground flex-shrink-0 rtl:-scale-x-100" />}
                              <h3 className="text-foreground font-medium truncate">{menu.name}</h3>
                              <Badge variant={typeConfig.variant}>{t(typeConfig.label)}</Badge>
                              {/* --- AI-MODIFIED (2026-06-10) ---
                                  Purpose: Ticket #0113 — menus created here are not posted in Discord
                                  yet, which silently made them look broken. Make that state visible. */}
                              {!menu.messageId && <Badge variant="warning">{t("RoleMenusPage.notPosted")}</Badge>}
                              {/* --- END AI-MODIFIED --- */}
                              <Trans t={t} i18nKey="RoleMenusPage.role" components={{ c0: <span className="text-muted-foreground text-xs" /> }} values={{ length: menu.roles.length, value: menu.roles.length !== 1 ? t("RoleMenusPage.s") : "" }} />
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button onClick={() => toggleMenu(menu)}
                                className={`p-1.5 rounded-lg transition-colors ${menu.enabled ? "text-emerald-400 hover:bg-emerald-400/10" : "text-muted-foreground hover:bg-accent"}`}
                                title={menu.enabled ? t("RoleMenusPage.disableMenu") : t("RoleMenusPage.enableMenu")}>
                                {menu.enabled ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                              </button>
                              <button onClick={() => setDeleteMenuTarget(menu)}
                                className="p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title={t("RoleMenusPage.deleteMenu")}>
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="border-t border-border">
                              <div className="px-4 py-2 bg-card/30 flex flex-wrap gap-2 text-xs">
                                <span className="text-muted-foreground">{t(typeConfig.description)}</span>
                                {menu.sticky && <Badge variant="purple">{t("RoleMenusPage.sticky")}</Badge>}
                                {menu.refunds && <Badge variant="info">{t("RoleMenusPage.refunds")}</Badge>}
                                {menu.eventLog && <Badge variant="default">{t("RoleMenusPage.eventLog")}</Badge>}
                                {menu.obtainable !== null && <Badge variant="default">{t("RoleMenusPage.maxValue", { value: menu.obtainable })}</Badge>}
                                {menu.defaultPrice !== null && <Badge variant="warning">{t("RoleMenusPage.priceValue", { value: menu.defaultPrice })}</Badge>}
                              </div>

                              {menu.roles.length > 0 && (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="border-b border-border bg-card/50">
                                        {/* --- AI-MODIFIED (2026-03-21) --- */}
                                        {/* Purpose: Hide non-essential columns on mobile */}
                                        <th className="px-4 py-2.5 text-start text-xs font-medium text-muted-foreground uppercase">{t("RoleMenusPage.label")}</th>
                                        <th className="px-4 py-2.5 text-start text-xs font-medium text-muted-foreground uppercase hidden sm:table-cell">{t("RoleMenusPage.emoji")}</th>
                                        <th className="px-4 py-2.5 text-start text-xs font-medium text-muted-foreground uppercase">{t("RoleMenusPage.role2")}</th>
                                        <th className="px-4 py-2.5 text-start text-xs font-medium text-muted-foreground uppercase hidden sm:table-cell">{t("RoleMenusPage.price")}</th>
                                        <th className="px-4 py-2.5 text-start text-xs font-medium text-muted-foreground uppercase hidden sm:table-cell">{t("RoleMenusPage.duration")}</th>
                                        <th className="px-4 py-2.5 w-12" />
                                        {/* --- END AI-MODIFIED --- */}
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/30">
                                      {menu.roles.map((role) => (
                                        <tr key={role.roleEntryId} className="hover:bg-card/30 transition-colors">
                                          {/* --- AI-MODIFIED (2026-03-21) --- */}
                                          {/* Purpose: Hide non-essential columns on mobile (matching hidden th above) */}
                                          <td className="px-4 py-2.5 text-foreground">{role.label}</td>
                                          <td className="px-4 py-2.5 hidden sm:table-cell">{role.emoji || "—"}</td>
                                          <td className="px-4 py-2.5 text-muted-foreground font-mono text-xs">{role.roleId}</td>
                                          <td className="px-4 py-2.5 text-warning hidden sm:table-cell">{role.price != null ? `${role.price} coins` : t("RoleMenusPage.free")}</td>
                                          <td className="px-4 py-2.5 text-muted-foreground hidden sm:table-cell">{role.duration != null ? `${Math.round(role.duration / 3600)}h` : t("RoleMenusPage.permanent")}</td>
                                          {/* --- END AI-MODIFIED --- */}
                                          <td className="px-4 py-2.5">
                                            <button onClick={() => setDeleteRoleTarget(role)}
                                              className="p-1 text-muted-foreground hover:text-red-400 hover:bg-red-400/10 rounded transition-colors">
                                              <Trash2 size={14} />
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}

                              <div className="p-4 border-t border-border">
                                {/* --- AI-MODIFIED (2026-06-10) ---
                                    Purpose: Ticket #0113 — explain how dashboard edits reach Discord.
                                    Menus created here have no Discord message until posted via the bot,
                                    and the bot refreshes a menu from the dashboard when its editor opens. */}
                                <p className="text-xs text-amber-300/80 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 mb-3">
                                  {menu.messageId
                                    ? t("RoleMenusPage.changesMadeHereReachDiscord")
                                    : t("RoleMenusPage.thisMenuIsNotPosted")}
                                </p>
                                {/* --- END AI-MODIFIED --- */}
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">{t("RoleMenusPage.addRoleToMenu")}</p>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-1 mb-3">
                                  <RoleSelect
                                    guildId={guildId}
                                    value={addRole.menuId === menu.menuId ? addRole.roleId : ""}
                                    onChange={(v) => setAddRole((f) => ({ ...f, menuId: menu.menuId, roleId: (v as string) || "" }))}
                                    placeholder={t("RoleMenusPage.selectRole")}
                                  />
                                  <input type="text" placeholder={t("RoleMenusPage.buttonLabelRequired")} value={addRole.menuId === menu.menuId ? addRole.label : ""}
                                    onChange={(e) => setAddRole((f) => ({ ...f, menuId: menu.menuId, label: e.target.value }))}
                                    className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                </div>
                                <div className="grid grid-cols-3 gap-3 sm:grid-cols-1 mb-3">
                                  <input type="text" placeholder={t("RoleMenusPage.emojiOptional")} value={addRole.menuId === menu.menuId ? addRole.emoji : ""}
                                    onChange={(e) => setAddRole((f) => ({ ...f, menuId: menu.menuId, emoji: e.target.value }))}
                                    className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                  <input type="number" placeholder={t("RoleMenusPage.priceOptional")} value={addRole.menuId === menu.menuId ? addRole.price : ""}
                                    onChange={(e) => setAddRole((f) => ({ ...f, menuId: menu.menuId, price: e.target.value }))}
                                    className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                  <input type="number" placeholder={t("RoleMenusPage.durationInSecondsOptional")} value={addRole.menuId === menu.menuId ? addRole.duration : ""}
                                    onChange={(e) => setAddRole((f) => ({ ...f, menuId: menu.menuId, duration: e.target.value }))}
                                    className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                                </div>
                                <button onClick={() => addRoleToMenu(menu.menuId)}
                                  disabled={saving || (addRole.menuId === menu.menuId ? !addRole.roleId || !addRole.label : true)}
                                  className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-foreground rounded-lg text-sm font-medium transition-all">
                                  <Plus size={16} /> {saving ? t("RoleMenusPage.adding") : t("RoleMenusPage.addRole")}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Create menu form */}
                <div className="bg-card/50 border border-border rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                    <Plus size={16} />{" "}{t("RoleMenusPage.createNewRoleMenu")}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">{t("RoleMenusPage.chooseANameAndType")}</p>
                  <div className="flex gap-3 flex-wrap">
                    <input type="text" placeholder={t("RoleMenusPage.menuName")} value={newMenu.name}
                      onChange={(e) => setNewMenu((f) => ({ ...f, name: e.target.value }))}
                      className="bg-card border border-border text-foreground rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring flex-1 min-w-0" />
                    <SearchSelect
                      options={[
                        { value: "BUTTON", label: t("RoleMenusPage.menuTypes.button.label") },
                        { value: "DROPDOWN", label: t("RoleMenusPage.menuTypes.dropdown.label") },
                        { value: "REACTION", label: t("RoleMenusPage.menuTypes.reaction.label") },
                      ]}
                      value={newMenu.menuType}
                      onChange={(v) => setNewMenu((f) => ({ ...f, menuType: (v as string) || "BUTTON" }))}
                      placeholder={t("RoleMenusPage.type")}
                      clearable={false}
                    />
                    <button onClick={createMenu} disabled={saving || !newMenu.name}
                      className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-foreground rounded-lg text-sm font-medium transition-all">
                      <Plus size={16} /> {saving ? t("RoleMenusPage.creating") : t("RoleMenusPage.createMenu")}
                    </button>
                  </div>
                </div>
              </>
            )}
        {/* --- AI-REPLACED (2026-03-24) --- Original: </div></div></div> --- */}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}

        <ConfirmModal
          open={!!deleteMenuTarget}
          onConfirm={confirmDeleteMenu}
          onCancel={() => setDeleteMenuTarget(null)}
          title={t("RoleMenusPage.deleteRoleMenu")}
          message={t("RoleMenusPage.thisWillPermanentlyDeleteAnd", { name: deleteMenuTarget?.name })}
          confirmLabel={t("RoleMenusPage.deleteMenu2")}
          variant="danger"
          loading={deletingMenu}
        />

        <ConfirmModal
          open={!!deleteRoleTarget}
          onConfirm={confirmDeleteRole}
          onCancel={() => setDeleteRoleTarget(null)}
          title={t("RoleMenusPage.removeRoleFromMenu")}
          message={t("RoleMenusPage.thisWillRemoveFromThe", { label: deleteRoleTarget?.label })}
          confirmLabel={t("RoleMenusPage.removeRole")}
          variant="warning"
          loading={deletingRole}
        />
      </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add getServerSideProps for i18n serverSideTranslations
export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-rolemenus"])),
  },
})
// --- END AI-MODIFIED ---
