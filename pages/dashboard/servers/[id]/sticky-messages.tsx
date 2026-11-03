// @ts-nocheck
// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-22
// Purpose: Sticky messages dashboard page (premium feature)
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
  SectionCard, SettingRow, Toggle, NumberInput, TextInput,
  ChannelSelect, SaveBar, PageHeader, toast,
  ConfirmModal, EmptyState, Badge,
} from "@/components/dashboard/ui"
import PremiumGate from "@/components/dashboard/PremiumGate"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { useRouter } from "next/router"
import { useState, useCallback, useMemo, useEffect } from "react"
import {
  Pin, Plus, Trash2, Pencil, X, Eye,
  MessageSquare, Clock, Hash, Megaphone, BookOpen, Info, AlertTriangle,
} from "lucide-react"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-sticky-messages.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface StickyMessage {
  stickyid: number
  guildid: string
  channelid: string
  title: string | null
  content: string
  color: number | null
  image_url: string | null
  footer_text: string | null
  interval_seconds: number
  last_posted_id: string | null
  enabled: boolean
  created_by: string | null
  created_at: string | null
}

interface PageData {
  stickies: StickyMessage[]
  isPremium: boolean
  limit: number
}

interface StickyForm {
  channelid: string
  title: string
  content: string
  color: number
  image_url: string
  footer_text: string
  interval_seconds: number
  enabled: boolean
}

function colorIntToHex(n: number | null): string {
  if (!n) return "#3498db"
  return "#" + n.toString(16).padStart(6, "0")
}

function hexToColorInt(hex: string): number {
  return parseInt(hex.replace("#", ""), 16)
}

function makeDefaultForm(): StickyForm {
  return {
    channelid: "",
    title: "",
    content: "",
    color: 3447003,
    image_url: "",
    footer_text: "",
    interval_seconds: 60,
    enabled: true,
  }
}

function formFromSticky(s: StickyMessage): StickyForm {
  return {
    channelid: s.channelid,
    title: s.title ?? "",
    content: s.content,
    color: s.color ?? 3447003,
    image_url: s.image_url ?? "",
    footer_text: s.footer_text ?? "",
    interval_seconds: s.interval_seconds,
    enabled: s.enabled,
  }
}

function EmbedPreview({ form }: { form: StickyForm }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-sticky-messages")
  const borderColor = colorIntToHex(form.color)
  const hasContent = form.title || form.content

  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Use semantic tokens for the OUTER preview container (placeholder
  // + wrapper). The inner Discord-look bubble keeps its hardcoded #2b2d31 to
  // accurately mimic Discord's surface.
  if (!hasContent) {
    return (
      <div className="rounded-lg bg-card border border-border p-6 text-center">
        <Eye size={20} className="mx-auto text-muted-foreground mb-2" />
        <p className="text-xs text-muted-foreground">{t("EmbedPreview.fillInTheTitleOr")}</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg bg-card border border-border p-4">
      <p className="text-[11px] font-medium text-muted-foreground mb-3 uppercase tracking-wider">
        {t("EmbedPreview.previewHowItLooksIn")}
      </p>
      {/* --- END AI-MODIFIED --- */}
      <div className="flex gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex-shrink-0 flex items-center justify-center">
          <Pin size={14} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Trans t={t} i18nKey="EmbedPreview.lionbotBot" components={{ c0: <span className="text-sm font-semibold text-white" />, c1: <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium" /> }} />
          </div>
          <div
            className="rounded-md overflow-hidden border-s-4 bg-[#2b2d31] max-w-md"
            style={{ borderLeftColor: borderColor }}
          >
            <div className="p-3 space-y-1.5">
              <p className="text-[11px] text-gray-400 font-medium">
                {t("EmbedPreview.stickyMessage")}
              </p>
              {form.title && (
                <p className="text-sm font-semibold text-white">{form.title}</p>
              )}
              {form.content && (
                <p className="text-[13px] text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                  {form.content.length > 500 ? form.content.slice(0, 500) + "..." : form.content}
                </p>
              )}
              {form.image_url && (
                <div className="mt-2 rounded bg-gray-700/40 h-32 flex items-center justify-center text-xs text-gray-500">
                  {t("EmbedPreview.image", { value: form.image_url.length > 40 ? form.image_url.slice(0, 40) + "..." : form.image_url })}
                </div>
              )}
              {form.footer_text && (
                <p className="text-[11px] text-gray-500 pt-1 border-t border-gray-700/30 mt-2">
                  {form.footer_text}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StickyEditor({
  form,
  onChange,
  onSave,
  onCancel,
  saving,
  isNew,
  serverId,
}: {
  form: StickyForm
  onChange: (f: StickyForm) => void
  onSave: () => void
  onCancel: () => void
  saving: boolean
  isNew: boolean
  serverId: string
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-sticky-messages")
  const update = <K extends keyof StickyForm>(key: K, val: StickyForm[K]) => {
    onChange({ ...form, [key]: val })
  }

  return (
    <div className="space-y-6">
      <SectionCard
        title={isNew ? t("StickyEditor.newStickyMessage") : t("StickyEditor.editStickyMessage")}
        icon={<Pin size={16} />}
        defaultOpen
      >
        <div className="space-y-4">
          <SettingRow label={t("StickyEditor.channel")} description={t("StickyEditor.theTextChannelWhereThis")}>
            <ChannelSelect
              guildId={serverId}
              value={form.channelid}
              onChange={(v) => update("channelid", v)}
              channelTypes={[0]}
            />
          </SettingRow>

          <SettingRow label={t("StickyEditor.title")} description={t("StickyEditor.optionalBoldHeadingAtThe")}>
            <TextInput
              value={form.title}
              onChange={(v) => update("title", v)}
              maxLength={256}
              placeholder={t("StickyEditor.eGServerRules")}
            />
          </SettingRow>

          <SettingRow label={t("StickyEditor.content")} description={t("StickyEditor.theMainMessageBodyMax")}>
            <TextInput
              value={form.content}
              onChange={(v) => update("content", v)}
              maxLength={2000}
              placeholder={t("StickyEditor.writeYourStickyMessageContent")}
              multiline
              rows={6}
            />
          </SettingRow>

          <SettingRow label={t("StickyEditor.embedColor")} description={t("StickyEditor.theColoredBarOnThe")}>
            <input
              type="color"
              value={colorIntToHex(form.color)}
              onChange={(e) => update("color", hexToColorInt(e.target.value))}
              className="w-10 h-8 rounded cursor-pointer border border-gray-700"
            />
          </SettingRow>

          <SettingRow label={t("StickyEditor.imageUrl")} description={t("StickyEditor.optionalImageDisplayedInThe")}>
            <TextInput
              value={form.image_url}
              onChange={(v) => update("image_url", v)}
              placeholder="https://example.com/image.png"
            />
          </SettingRow>

          <SettingRow label={t("StickyEditor.footerText")} description={t("StickyEditor.smallTextAtTheBottom")}>
            <TextInput
              value={form.footer_text}
              onChange={(v) => update("footer_text", v)}
              maxLength={256}
              placeholder={t("StickyEditor.eGLastUpdatedMarch")}
            />
          </SettingRow>

          <SettingRow
            label={t("StickyEditor.repostInterval")}
            description={t("StickyEditor.minimumSecondsBetweenRepostsWhen")}
          >
            <NumberInput
              value={form.interval_seconds}
              onChange={(v) => update("interval_seconds", v ?? 60)}
              min={30}
              max={300}
              unit={t("StickyEditor.seconds")}
            />
          </SettingRow>

          <SettingRow label={t("StickyEditor.enabled")} description={t("StickyEditor.toggleThisStickyOnOr")}>
            <Toggle
              checked={form.enabled}
              onChange={(v) => update("enabled", v)}
            />
          </SettingRow>
        </div>
      </SectionCard>

      <EmbedPreview form={form} />

      <SaveBar
        show
        onSave={onSave}
        onReset={onCancel}
        saving={saving}
        label={isNew ? t("StickyEditor.createSticky") : t("StickyEditor.saveChanges")}
      />
    </div>
  )
}

// --- AI-MODIFIED (2026-04-07) ---
// Purpose: Resolve channel names for sticky list + flag deleted channels
interface DiscordChannel {
  id: string
  name: string
  type: number
}

function useGuildChannels(guildId: string | undefined) {
  const [channelMap, setChannelMap] = useState<Map<string, DiscordChannel>>(new Map())
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!guildId) return
    fetch(`/api/discord/guild/${guildId}/channels`)
      .then((r) => r.ok ? r.json() : [])
      .then((channels: DiscordChannel[]) => {
        const map = new Map<string, DiscordChannel>()
        channels.forEach((ch) => map.set(ch.id, ch))
        setChannelMap(map)
      })
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [guildId])

  return { channelMap, loaded }
}
// --- END AI-MODIFIED ---

export default function StickyMessagesPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-sticky-messages")
  const router = useRouter()
  const serverId = router.query.id as string
  const apiUrl = serverId ? `/api/dashboard/servers/${serverId}/sticky-messages` : null

  const { data, isLoading } = useDashboard<PageData>(apiUrl)
  // --- AI-MODIFIED (2026-03-24) ---
  // Purpose: Fetch server name so ServerNav shows actual name instead of "..."
  const { data: serverData } = useDashboard<{ server?: { name?: string } }>(
    serverId ? `/api/dashboard/servers/${serverId}` : null
  )
  const serverName = serverData?.server?.name || t("StickyMessagesPage.server")
  // --- END AI-MODIFIED ---

  const [editing, setEditing] = useState<{ form: StickyForm; stickyid: number | null; isNew: boolean } | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<StickyMessage | null>(null)
  const [deleting, setDeleting] = useState(false)

  // --- AI-MODIFIED (2026-04-07) ---
  // Purpose: Fetch channel names to display instead of raw IDs
  const { channelMap, loaded: channelsLoaded } = useGuildChannels(serverId)
  // --- END AI-MODIFIED ---

  const stickies = data?.stickies ?? []
  const isPremium = data?.isPremium ?? false
  const limit = data?.limit ?? 5

  const startNew = useCallback(() => {
    setEditing({ form: makeDefaultForm(), stickyid: null, isNew: true })
  }, [])

  const startEdit = useCallback((s: StickyMessage) => {
    setEditing({ form: formFromSticky(s), stickyid: s.stickyid, isNew: false })
  }, [])

  const cancelEdit = useCallback(() => setEditing(null), [])

  const handleSave = useCallback(async () => {
    if (!editing || !apiUrl) return
    setSaving(true)
    try {
      if (!editing.form.content.trim()) {
        toast.error(t("StickyMessagesPage.contentIsRequired"))
        setSaving(false)
        return
      }
      if (!editing.form.channelid) {
        toast.error(t("StickyMessagesPage.pleaseSelectAChannel"))
        setSaving(false)
        return
      }

      if (editing.isNew) {
        await dashboardMutate("POST", apiUrl, editing.form)
        toast.success(t("StickyMessagesPage.stickyMessageCreated"))
      } else {
        await dashboardMutate("PATCH", apiUrl, {
          stickyid: editing.stickyid,
          ...editing.form,
        })
        toast.success(t("StickyMessagesPage.stickyMessageUpdatedAllow1"))
      }
      setEditing(null)
      invalidate(apiUrl)
    } catch (err: any) {
      toast.error(err.message || t("StickyMessagesPage.failedToSave"))
    } finally {
      setSaving(false)
    }
  }, [editing, apiUrl])

  const handleDelete = useCallback(async () => {
    if (!deleteTarget || !apiUrl) return
    setDeleting(true)
    try {
      await dashboardMutate("DELETE", apiUrl, { stickyid: deleteTarget.stickyid })
      toast.success(t("StickyMessagesPage.stickyMessageDeleted"))
      setDeleteTarget(null)
      invalidate(apiUrl)
    } catch (err: any) {
      toast.error(err.message || t("StickyMessagesPage.failedToDelete"))
    } finally {
      setDeleting(false)
    }
  }, [deleteTarget, apiUrl])

  const handleToggle = useCallback(async (s: StickyMessage, enabled: boolean) => {
    if (!apiUrl) return
    try {
      await dashboardMutate("PATCH", apiUrl, { stickyid: s.stickyid, enabled })
      invalidate(apiUrl)
      toast.success(enabled ? t("StickyMessagesPage.stickyEnabled") : t("StickyMessagesPage.stickyDisabled"))
    } catch (err: any) {
      toast.error(err.message || t("StickyMessagesPage.failedToToggle"))
    }
  }, [apiUrl])

  // --- AI-MODIFIED (2026-03-24) --- Purpose: Removed <main> wrapper, DashboardShell provides it. Original: <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-4xl"> ---
  const pageContent = editing ? (
    <>
      <PageHeader
        title={editing.isNew ? t("StickyMessagesPage.newStickyMessage") : t("StickyMessagesPage.editStickyMessage")}
        description={t("StickyMessagesPage.configureAPersistentMessageThat")}
        actions={
          <button
            onClick={cancelEdit}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={14} />{" "}{t("StickyMessagesPage.cancel")}
          </button>
        }
      />
      <StickyEditor
        form={editing.form}
        onChange={(f) => setEditing({ ...editing, form: f })}
        onSave={handleSave}
        onCancel={cancelEdit}
        saving={saving}
        isNew={editing.isNew}
        serverId={serverId}
      />
    </>
  ) : (
    <>
      <PageHeader
        title={t("StickyMessagesPage.stickyMessages")}
        description={t("StickyMessagesPage.keepImportantMessagesPinnedTo")}
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 rounded-lg bg-gray-800/50 animate-pulse" />
          ))}
        </div>
      ) : !isPremium ? (
        <PremiumGate
          title={t("StickyMessagesPage.stickyMessages")}
          subtitle={t("StickyMessagesPage.keepImportantAnnouncementsRulesAnd")}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            {[
              { icon: <Pin size={18} />, label: t("StickyMessagesPage.features.alwaysVisible.label"), desc: t("StickyMessagesPage.features.alwaysVisible.desc") },
              { icon: <MessageSquare size={18} />, label: t("StickyMessagesPage.features.autoRepost.label"), desc: t("StickyMessagesPage.features.autoRepost.desc") },
              { icon: <Clock size={18} />, label: t("StickyMessagesPage.features.configurableInterval.label"), desc: t("StickyMessagesPage.features.configurableInterval.desc") },
              { icon: <Megaphone size={18} />, label: t("StickyMessagesPage.features.richEmbeds.label"), desc: t("StickyMessagesPage.features.richEmbeds.desc") },
              { icon: <BookOpen size={18} />, label: t("StickyMessagesPage.features.upToFivePerServer.label"), desc: t("StickyMessagesPage.features.upToFivePerServer.desc") },
              { icon: <Eye size={18} />, label: t("StickyMessagesPage.features.livePreview.label"), desc: t("StickyMessagesPage.features.livePreview.desc") },
            ].map((f) => (
              <div
                key={f.label}
                className="p-4 rounded-xl bg-gray-800/60 border border-gray-700/50 hover:border-amber-500/20 transition-colors"
              >
                <div className="text-amber-400/80 mb-2">{f.icon}</div>
                <p className="text-sm font-semibold text-gray-200">{f.label}</p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-gray-800/40 border border-gray-700/40 p-4 sm:p-5">
            <p className="text-[11px] font-medium text-gray-500 mb-3 uppercase tracking-wider">
              {t("StickyMessagesPage.previewWhatItLooksLike")}
            </p>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex-shrink-0 flex items-center justify-center">
                <Pin size={14} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Trans t={t} i18nKey="StickyMessagesPage.lionbotBot" components={{ c0: <span className="text-sm font-semibold text-white" />, c1: <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium" /> }} />
                </div>
                <div className="rounded-md overflow-hidden border-s-4 border-s-amber-500 bg-[#2b2d31] max-w-md">
                  <div className="p-3 space-y-1.5">
                    <p className="text-[11px] text-gray-400 font-medium">{t("StickyMessagesPage.stickyMessage")}</p>
                    <p className="text-sm font-semibold text-white">{t("StickyMessagesPage.serverRules")}</p>
                    <p className="text-[13px] text-gray-300 leading-relaxed">
                      {t("StickyMessagesPage.n1BeRespectfulToAll")}
                    </p>
                    <p className="text-[11px] text-gray-500 pt-1 border-t border-gray-700/30 mt-2">
                      {t("StickyMessagesPage.updatedAutomaticallyByLionbot")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </PremiumGate>
      ) : stickies.length === 0 ? (
        <EmptyState
          icon={<Pin size={32} />}
          title={t("StickyMessagesPage.noStickyMessagesYet")}
          description={t("StickyMessagesPage.createYourFirstStickyMessage")}
          action={{ label: t("StickyMessagesPage.createSticky"), onClick: startNew }}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {t("StickyMessagesPage.stickyMessages2", { length: stickies.length, limit })}
            </div>
            {stickies.length < limit && (
              <button
                onClick={startNew}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/20 text-primary rounded-md text-sm hover:bg-primary/30 transition-colors"
              >
                <Plus size={14} />{" "}{t("StickyMessagesPage.newSticky")}
              </button>
            )}
          </div>

          {/* --- AI-MODIFIED (2026-04-07) ---
              Purpose: Show channel names instead of raw IDs, flag deleted channels */}
          {stickies.map((s) => {
            const channel = channelMap.get(s.channelid)
            const isDeleted = channelsLoaded && !channel
            return (
              <div
                key={s.stickyid}
                className={`rounded-lg border overflow-hidden ${
                  isDeleted
                    ? "border-red-500/30 bg-red-950/20"
                    : "border-gray-700/50 bg-gray-800/40"
                }`}
              >
                <div className="flex items-start gap-4 p-4">
                  <div
                    className="w-1 self-stretch rounded-full flex-shrink-0"
                    style={{ backgroundColor: isDeleted ? "#ef4444" : colorIntToHex(s.color) }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      {isDeleted ? (
                        <AlertTriangle size={14} className="text-red-400" />
                      ) : (
                        <Hash size={14} className="text-muted-foreground" />
                      )}
                      <span className={`text-sm font-medium ${isDeleted ? "text-red-400" : "text-gray-300"}`}>
                        {isDeleted ? t("StickyMessagesPage.deletedChannel") : (channel?.name ?? s.channelid)}
                      </span>
                      {isDeleted ? (
                        <Badge variant="error">{t("StickyMessagesPage.channelDeleted")}</Badge>
                      ) : (
                        <Badge variant={s.enabled ? "success" : "default"}>
                          {s.enabled ? t("StickyMessagesPage.active") : t("StickyMessagesPage.disabled")}
                        </Badge>
                      )}
                      <Badge variant="info">{t("StickyMessagesPage.everyS", { interval_seconds: s.interval_seconds })}</Badge>
                    </div>
                    {isDeleted && (
                      <p className="text-xs text-red-400/80 mt-1">
                        {t("StickyMessagesPage.thisChannelNoLongerExists")}
                      </p>
                    )}
                    {s.title && (
                      <p className="text-sm font-semibold text-white mt-1">{s.title}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {s.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Toggle
                      checked={s.enabled}
                      onChange={(v) => handleToggle(s, v)}
                      silent
                    />
                    <button
                      onClick={() => startEdit(s)}
                      className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                      title={t("StickyMessagesPage.edit")}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(s)}
                      className="p-1.5 text-muted-foreground hover:text-red-400 transition-colors"
                      title={t("StickyMessagesPage.delete")}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
          {/* --- END AI-MODIFIED --- */}
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title={t("StickyMessagesPage.deleteStickyMessage")}
        message={t("StickyMessagesPage.areYouSureYouWant", { value: deleteTarget?.title ? ` "${deleteTarget.title}"` : "" })}
        variant="danger"
      />

      {/* Info box */}
      {isPremium && stickies.length > 0 && (
        <div className="mt-6 rounded-lg bg-gray-800/30 border border-gray-700/30 p-4 flex items-start gap-3">
          <Info size={16} className="text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground leading-relaxed">
            <p className="font-medium text-gray-400 mb-1">{t("StickyMessagesPage.howItWorks")}</p>
            <p>
              {t("StickyMessagesPage.whenSomeoneSendsAMessage")}
            </p>
          </div>
        </div>
      )}
    </>
  )
  // --- END AI-MODIFIED ---

  return (
    <Layout SEO={{ title: t("StickyMessagesPage.stickyMessages"), description: t("StickyMessagesPage.configurePersistentStickyMessagesFor") }}>
      <AdminGuard>
        <ServerGuard requiredLevel="admin">
          {/* --- AI-REPLACED (2026-03-24) ---
              Reason: Migrate to DashboardShell for consistent layout
              --- Original code (commented out for rollback) ---
              <div className="min-h-screen bg-background pt-6 pb-20 px-4">
                <div className="max-w-6xl mx-auto flex gap-8">
                  <ServerNav serverId={serverId} serverName="..." isAdmin isMod />
                  {pageContent}
                </div>
              </div>
              --- End original code --- */}
          {/* --- AI-MODIFIED (2026-03-24) --- Purpose: Use fetched serverName instead of hardcoded "..." --- */}
          <DashboardShell nav={<ServerNav serverId={serverId} serverName={serverName} isAdmin isMod />}>
          {/* --- END AI-MODIFIED --- */}
              {pageContent}
          </DashboardShell>
          {/* --- END AI-REPLACED --- */}
        </ServerGuard>
      </AdminGuard>
    </Layout>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "server", "server-sticky-messages"])),
  },
})
