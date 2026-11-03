// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: Setup Checklist Premium Task -- Card branding.
//          Inline preset picker (7 baseline skins). Per-card color
//          customisation lives in the full editor at
//          /dashboard/servers/[id]/branding.
// ============================================================
import { useEffect, useRef, useState } from "react"
import { Palette, ExternalLink } from "lucide-react"
import TaskDrawer from "../../TaskDrawer"
import DrawerFooter from "../../DrawerFooter"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import type { TaskComponentProps } from "../../SetupChecklist"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface BrandingResponse {
  isPremium: boolean
  baseSkinName: string | null
  availableSkins: string[]
  properties: Record<string, Record<string, string>>
}

// User-friendly labels + a representative swatch color for each preset
// skin. Hex values are picked to evoke the actual rendered card mood;
// the real per-card colors are richer and live in the bot's PIL
// renderer, but a single dot is enough for an at-a-glance inline picker.
// --- AI-MODIFIED (2026-11-03) --- label/subtitle are translation keys (server-overview.json "BrandingTask.skins"), translated where rendered
const SKIN_META: Record<string, { label: string; swatch: string; subtitle: string }> = {
  original:     { label: "BrandingTask.skins.original.label",     swatch: "#DDB21D", subtitle: "BrandingTask.skins.original.subtitle" },
  obsidian:     { label: "BrandingTask.skins.obsidian.label",     swatch: "#1F2937", subtitle: "BrandingTask.skins.obsidian.subtitle" },
  platinum:     { label: "BrandingTask.skins.platinum.label",     swatch: "#E5E7EB", subtitle: "BrandingTask.skins.platinum.subtitle" },
  boston_blue:  { label: "BrandingTask.skins.bostonBlue.label",   swatch: "#1E3A8A", subtitle: "BrandingTask.skins.bostonBlue.subtitle" },
  cotton_candy: { label: "BrandingTask.skins.cottonCandy.label",  swatch: "#F472B6", subtitle: "BrandingTask.skins.cottonCandy.subtitle" },
  blue_bayoux:  { label: "BrandingTask.skins.blueBayoux.label",   swatch: "#5B7B9D", subtitle: "BrandingTask.skins.blueBayoux.subtitle" },
  bubblegum:    { label: "BrandingTask.skins.bubblegum.label",    swatch: "#EC4899", subtitle: "BrandingTask.skins.bubblegum.subtitle" },
}
// --- END AI-MODIFIED ---

export default function BrandingTask({ guildId, open, onClose, onComplete, onSkip }: TaskComponentProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const apiKey = `/api/dashboard/servers/${guildId}/branding`
  const editorUrl = `/dashboard/servers/${guildId}/branding`
  const { data } = useDashboard<BrandingResponse>(open ? apiKey : null)

  const [draftSkin, setDraftSkin] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: hydratedRef prevents late-arriving fetch from overwriting user edits
  const hydratedRef = useRef(false)
  useEffect(() => { if (!open) hydratedRef.current = false }, [open])
  useEffect(() => {
    if (!data || hydratedRef.current) return
    hydratedRef.current = true
    setDraftSkin(data.baseSkinName ?? "original")
    setDirty(false)
  }, [data, open])
  // --- END AI-MODIFIED ---

  async function save() {
    if (!draftSkin) return
    setSaving(true)
    try {
      await dashboardMutate("PATCH", apiKey, { baseSkinName: draftSkin })
      invalidate(apiKey)
      invalidate(`/api/dashboard/servers/${guildId}/setup-checklist`)
      toast.success(t("BrandingTask.themeSaved"))
      onComplete()
      onClose()
    } catch (err: any) {
      toast.error(err?.message || t("BrandingTask.couldnTSaveTryAgain"))
    } finally {
      setSaving(false)
    }
  }

  function pick(skin: string) {
    setDraftSkin(skin)
    setDirty(skin !== (data?.baseSkinName ?? "original"))
  }

  return (
    <TaskDrawer
      open={open}
      onClose={onClose}
      title={t("BrandingTask.cardBranding")}
      subtitle={t("BrandingTask.pickTheColoursUsedOn")}
      icon={Palette}
      returnFocusTo="setup-task-trigger-branding"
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
          // hasValue=true: there's always a current skin to confirm
          // (defaults to "original"), so the no-write path is always
          // available via "Looks good -- mark as done".
          hasValue
        />
      }
    >
      <p className="text-sm text-muted-foreground mb-4">
        {t("BrandingTask.pickABaselineThemeThat")}
      </p>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {Object.entries(SKIN_META).map(([skin, meta]) => {
          const checked = draftSkin === skin
          return (
            <button
              key={skin}
              type="button"
              onClick={() => pick(skin)}
              disabled={saving}
              className={`text-start rounded-lg border px-3 py-2.5 transition-colors min-h-[64px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                checked ? "border-primary bg-primary/10" : "border-border bg-card hover:bg-muted/50"
              }`}
              aria-pressed={checked}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="shrink-0 inline-block w-7 h-7 rounded-full border border-border/40"
                  style={{ background: meta.swatch }}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">{t(meta.label)}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{t(meta.subtitle)}</div>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      <a
        href={editorUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        {t("BrandingTask.moreOptionsPerCardColours")}
        <ExternalLink size={12} aria-hidden="true" />
      </a>
    </TaskDrawer>
  )
}
