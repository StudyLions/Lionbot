// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-31
// Purpose: Slide-over panel for managing board members
// ============================================================
import { useState } from "react"
import { cn } from "@/lib/utils"
import { X, UserPlus, Crown, Pencil, Eye, Trash2, LogOut } from "lucide-react"
import { toast } from "@/components/dashboard/ui"
import { useSession } from "next-auth/react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-boards-board.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface Member {
  userId: string
  role: string
  joinedAt: string
  name: string | null
  avatarHash: string | null
}

interface MemberPanelProps {
  listId: number
  members: Member[]
  myRole: "owner" | "editor" | "viewer"
  onClose: () => void
  onUpdate: () => void
}

function getDiscordAvatarUrl(userId: string, hash: string | null) {
  if (hash) return `https://cdn.discordapp.com/avatars/${userId}/${hash}.png?size=64`
  const index = Number((BigInt(userId) >> BigInt(22)) % BigInt(6))
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: role labels are translation keys (dashboard-boards-board.json, "MemberPanel"); shown through t(config.label)
const ROLE_CONFIG: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
  owner: { label: "MemberPanel.owner", icon: <Crown size={12} />, cls: "bg-amber-500/20 text-amber-400" },
  editor: { label: "MemberPanel.editor", icon: <Pencil size={12} />, cls: "bg-blue-500/20 text-blue-400" },
  viewer: { label: "MemberPanel.viewer", icon: <Eye size={12} />, cls: "bg-gray-500/20 text-gray-400" },
}
// --- END AI-MODIFIED ---

export default function MemberPanel({ listId, members, myRole, onClose, onUpdate }: MemberPanelProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-boards-board")
  const { data: session } = useSession()
  const myUserId = (session as any)?.discordId || ""
  const [addUserId, setAddUserId] = useState("")
  const [addRole, setAddRole] = useState("editor")
  const [adding, setAdding] = useState(false)

  const canManageMembers = myRole === "owner" || myRole === "editor"

  const handleAdd = async () => {
    if (!addUserId.trim()) return
    setAdding(true)
    try {
      const res = await fetch(`/api/dashboard/boards/${listId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: addUserId.trim(), role: addRole }),
      })
      if (res.ok) {
        setAddUserId("")
        onUpdate()
        toast.success(t("MemberPanel.memberAdded"))
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || t("MemberPanel.failedToAddMember"))
      }
    } catch {
      toast.error(t("MemberPanel.networkError"))
    }
    setAdding(false)
  }

  const handleChangeRole = async (userId: string, role: string) => {
    try {
      const res = await fetch(`/api/dashboard/boards/${listId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role }),
      })
      if (res.ok) {
        onUpdate()
        toast.success(t("MemberPanel.roleUpdated"))
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || t("MemberPanel.failedToUpdateRole"))
      }
    } catch {
      toast.error(t("MemberPanel.networkError"))
    }
  }

  const handleRemove = async (userId: string) => {
    try {
      const res = await fetch(`/api/dashboard/boards/${listId}/members`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      })
      if (res.ok) {
        onUpdate()
        toast.success(t("MemberPanel.memberRemoved"))
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || t("MemberPanel.failedToRemoveMember"))
      }
    } catch {
      toast.error(t("MemberPanel.networkError"))
    }
  }

  const handleLeave = async () => {
    try {
      const res = await fetch(`/api/dashboard/boards/${listId}/members`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      if (res.ok) {
        toast.success(t("MemberPanel.leftTheBoard"))
        window.location.href = "/dashboard/boards"
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || t("MemberPanel.failedToLeave"))
      }
    } catch {
      toast.error(t("MemberPanel.networkError"))
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed end-0 top-0 bottom-0 w-full max-w-md bg-gray-900 border-s border-gray-800 z-50 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white">{t("MemberPanel.members", { length: members.length })}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {canManageMembers && (
            <div className="bg-gray-800/50 rounded-xl p-4 space-y-3 border border-gray-700/50">
              <div className="flex items-center gap-2 text-sm text-gray-300 font-medium">
                <UserPlus size={14} />{" "}{t("MemberPanel.addMember")}
              </div>
              <input
                value={addUserId}
                onChange={(e) => setAddUserId(e.target.value)}
                placeholder={t("MemberPanel.discordUserId")}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex gap-2">
                <select
                  value={addRole}
                  onChange={(e) => setAddRole(e.target.value)}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="editor">{t("MemberPanel.editor")}</option>
                  <option value="viewer">{t("MemberPanel.viewer")}</option>
                </select>
                <button
                  onClick={handleAdd}
                  disabled={!addUserId.trim() || adding}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-colors",
                    addUserId.trim() && !adding
                      ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                      : "bg-gray-700 text-gray-500 cursor-not-allowed"
                  )}
                >
                  {adding ? t("MemberPanel.adding") : t("MemberPanel.add")}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {members.map((m) => {
              const config = ROLE_CONFIG[m.role] || ROLE_CONFIG.viewer
              const isMe = m.userId === myUserId
              return (
                <div key={m.userId} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-800/50 group">
                  <img
                    src={getDiscordAvatarUrl(m.userId, m.avatarHash)}
                    alt={m.name || ""}
                    className="w-9 h-9 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-200 truncate">
                        {m.name || t("MemberPanel.userId", { id: m.userId }) /* AI-MODIFIED (2026-11-03) */}
                      </span>
                      {isMe && <span className="text-xs text-gray-500">{t("MemberPanel.you")}</span>}
                    </div>
                    <span className={cn("inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full mt-0.5", config.cls)}>
                      {config.icon} {t(config.label) /* AI-MODIFIED (2026-11-03) */}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {myRole === "owner" && !isMe && (
                      <>
                        <select
                          value={m.role}
                          onChange={(e) => handleChangeRole(m.userId, e.target.value)}
                          className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none"
                        >
                          <option value="owner">{t("MemberPanel.owner")}</option>
                          <option value="editor">{t("MemberPanel.editor")}</option>
                          <option value="viewer">{t("MemberPanel.viewer")}</option>
                        </select>
                        <button onClick={() => handleRemove(m.userId)} className="p-1 text-gray-500 hover:text-red-400">
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                    {isMe && m.role !== "owner" && (
                      <button onClick={handleLeave} className="p-1 text-gray-500 hover:text-red-400" title={t("MemberPanel.leaveBoard")}>
                        <LogOut size={14} />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
