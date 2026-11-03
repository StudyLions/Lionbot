// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-30
// Purpose: "Feature Your Server" dashboard editor.
//
//          This page lets a premium server admin design the
//          public profile page that lives at /servers/[slug].
//          Layout:
//            - Page header w/ status badge + view-public-page link
//            - PremiumGate fallback for non-premium guilds
//            - Two-pane layout (form left, live-preview iframe right)
//            - Collapsible SectionCards: Basics, Branding,
//              Categorization, Invite, External Link, Sections
//            - SaveBar at the bottom: "Save draft" + "Submit for review"
// ============================================================
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import ServerGuard from "@/components/dashboard/ServerGuard"
import ServerNav from "@/components/dashboard/ServerNav"
import {
  DashboardShell,
  PageHeader,
  SectionCard,
  TextInput,
  Toggle,
  Badge,
  toast,
} from "@/components/dashboard/ui"
import PremiumGate from "@/components/dashboard/PremiumGate"
import { useDashboard, dashboardMutate, invalidate } from "@/hooks/useDashboard"
import { useRouter } from "next/router"
import { useCallback, useMemo, useRef, useState } from "react"
import { upload } from "@vercel/blob/client"
import {
  Globe, Sparkles, Image as ImageIcon, Tags as TagsIcon, Palette,
  Link2, Eye, ExternalLink, RefreshCw,
  Check, AlertTriangle, Send, Save, Trash2, Upload, Info,
  MapPin, Languages, FileText, BadgeCheck,
} from "lucide-react"
import {
  LISTING_CATEGORIES,
  LISTING_THEMES,
  LISTING_COUNTRIES,
  LISTING_LANGUAGES,
  LISTING_AGE_BANDS,
  LISTING_SECTIONS,
  DEFAULT_SECTIONS_ENABLED,
  MAX_GALLERY_IMAGES,
  MAX_SECONDARY_TAGS,
  MAX_DESCRIPTION_LENGTH,
  MAX_TAGLINE_LENGTH,
  MAX_DISPLAY_NAME_LENGTH,
  COVER_RECOMMENDED_WIDTH,
  COVER_RECOMMENDED_HEIGHT,
  // --- AI-MODIFIED (2026-04-30) ---
  // Editorial redesign -- theme/section helpers + gem-promotion constants.
  resolveTheme,
  normalizeSections,
  LISTING_PROMOTION_GEM_COST,
  LISTING_PROMOTION_HOURS,
  // --- END AI-MODIFIED ---
} from "@/constants/ServerListingData"
import { LISTING_IMAGE_CONSTRAINTS } from "@/utils/listingBlob"
import {
  validateListingSlugShape,
  normalizeListingSlug,
  LISTING_SLUG_MAX_LENGTH,
} from "@/utils/listingSlug"
import type { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-listing.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

// ── Types ─────────────────────────────────────────────────────

interface GalleryImage {
  url: string
  caption?: string
}

interface ListingDTO {
  guildid: string
  slug: string
  status: "DRAFT" | "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "ARCHIVED"
  display_name: string
  tagline: string | null
  description: string
  cover_image_url: string | null
  guild_icon_url: string | null
  gallery_images: GalleryImage[]
  category: string
  secondary_tags: string[]
  is_study_server: boolean
  primary_country: string | null
  primary_language: string | null
  audience_age: string | null
  theme_preset: string
  accent_color: string | null
  font_family: string | null
  cover_blend_mode: string
  invite_code: string | null
  invite_managed: boolean
  invite_last_rotated: string | null
  external_link_url: string | null
  external_link_label: string | null
  sections_enabled: Record<string, boolean>
  nsfw_confirmed: boolean
  submitted_at: string | null
  approved_at: string | null
  rejection_reason: string | null
  pending_changes: Record<string, any> | null
  view_count: number
  invite_click_count: number
  promoted_until: string | null
}

interface ListingApiResponse {
  isPremium: boolean
  premiumUntil: string | null
  inGracePeriod: boolean
  graceDaysRemaining: number
  guild: { name: string | null }
  listing: ListingDTO | null
  suggestedSlug: string | null
  previewToken: string | null
}

interface FormState {
  slug: string
  display_name: string
  tagline: string
  description: string
  cover_image_url: string | null
  guild_icon_url: string | null
  gallery_images: GalleryImage[]
  category: string
  secondary_tags: string[]
  is_study_server: boolean
  primary_country: string
  primary_language: string
  audience_age: string
  theme_preset: string
  accent_color: string
  font_family: string
  cover_blend_mode: string
  external_link_url: string
  external_link_label: string
  sections_enabled: Record<string, boolean>
  nsfw_confirmed: boolean
}

type StatusBadgeVariant = "default" | "success" | "warning" | "error" | "info" | "purple"

// --- AI-MODIFIED (2026-11-03) --- label / tooltip are translation keys (server-listing: statusBadges.*), shown through tr()
const STATUS_BADGES: Record<ListingDTO["status"], { variant: StatusBadgeVariant; label: string; tooltip: string }> = {
  DRAFT:    { variant: "default", label: "statusBadges.draft.label", tooltip: "statusBadges.draft.tooltip" },
  PENDING:  { variant: "warning", label: "statusBadges.pending.label", tooltip: "statusBadges.pending.tooltip" },
  APPROVED: { variant: "success", label: "statusBadges.approved.label", tooltip: "statusBadges.approved.tooltip" },
  REJECTED: { variant: "error", label: "statusBadges.rejected.label", tooltip: "statusBadges.rejected.tooltip" },
  EXPIRED:  { variant: "warning", label: "statusBadges.expired.label", tooltip: "statusBadges.expired.tooltip" },
  ARCHIVED: { variant: "default", label: "statusBadges.archived.label", tooltip: "statusBadges.archived.tooltip" },
}
// --- END AI-MODIFIED ---

function emptyForm(suggestedSlug: string, guildName: string): FormState {
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Editorial redesign defaults. New listings start in the
  //   Atlantic theme (most flattering on a server that hasn't yet
  //   uploaded a cover) instead of the v1 "midnight" palette. The
  //   font_family + cover_blend_mode columns persist for backward
  //   compatibility but the renderer no longer reads them, so we
  //   write inert default values.
  const defaultTheme = resolveTheme("atlantic")
  return {
    slug: suggestedSlug || "",
    display_name: guildName || "",
    tagline: "",
    description: "",
    cover_image_url: null,
    guild_icon_url: null,
    gallery_images: [],
    category: LISTING_CATEGORIES[0].id,
    secondary_tags: [],
    is_study_server: true,
    primary_country: "",
    primary_language: "en",
    audience_age: "13+",
    theme_preset: defaultTheme.id,
    accent_color: defaultTheme.defaultAccent,
    font_family: "inter",
    cover_blend_mode: "fade",
    external_link_url: "",
    external_link_label: "",
    sections_enabled: { ...DEFAULT_SECTIONS_ENABLED },
    nsfw_confirmed: false,
  }
  // --- END AI-MODIFIED ---
}

function formFromListing(l: ListingDTO): FormState {
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Editorial redesign -- coerce the persisted theme_preset
  //   through resolveTheme() so legacy palette IDs (midnight/ocean/...)
  //   land on a real editorial theme even before the SQL migration runs.
  //   sections_enabled is run through normalizeSections() so the new
  //   5-key shape is always returned regardless of what shape the row
  //   was last saved in.
  const theme = resolveTheme(l.theme_preset)
  return {
    slug: l.slug,
    display_name: l.display_name,
    tagline: l.tagline ?? "",
    description: l.description ?? "",
    cover_image_url: l.cover_image_url,
    guild_icon_url: l.guild_icon_url,
    gallery_images: l.gallery_images ?? [],
    category: l.category,
    secondary_tags: l.secondary_tags ?? [],
    is_study_server: l.is_study_server,
    primary_country: l.primary_country ?? "",
    primary_language: l.primary_language ?? "",
    audience_age: l.audience_age ?? "",
    theme_preset: theme.id,
    accent_color: l.accent_color ?? theme.defaultAccent,
    font_family: l.font_family ?? "inter",
    cover_blend_mode: l.cover_blend_mode ?? "fade",
    external_link_url: l.external_link_url ?? "",
    external_link_label: l.external_link_label ?? "",
    sections_enabled: normalizeSections(l.sections_enabled),
    nsfw_confirmed: l.nsfw_confirmed,
  }
  // --- END AI-MODIFIED ---
}

// ── The main editor ───────────────────────────────────────────

function ListingEditorInner({ data, mutate }: { data: ListingApiResponse; mutate: () => void }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("server-listing")
  const router = useRouter()
  const guildId = router.query.id as string

  const [form, setForm] = useState<FormState>(() =>
    data.listing ? formFromListing(data.listing) : emptyForm(data.suggestedSlug ?? "", data.guild.name ?? ""),
  )
  const [saving, setSaving] = useState<"draft" | "submit" | null>(null)
  const [coverUploading, setCoverUploading] = useState(false)
  const [galleryUploading, setGalleryUploading] = useState(false)
  const [regenInvite, setRegenInvite] = useState(false)
  const [previewKey, setPreviewKey] = useState(0)

  const slugError = useMemo(() => {
    const normalized = normalizeListingSlug(form.slug)
    return validateListingSlugShape(normalized)
  }, [form.slug])

  const canSubmit = useMemo(() => {
    return (
      !slugError &&
      form.display_name.trim().length > 0 &&
      form.description.trim().length >= 20 &&
      form.category &&
      form.nsfw_confirmed
    )
  }, [slugError, form])

  const updateField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }, [])

  const handleSlugChange = useCallback((raw: string) => {
    const normalized = normalizeListingSlug(raw)
    updateField("slug", normalized)
  }, [updateField])

  const handleSecondaryTagToggle = useCallback((tagId: string) => {
    setForm((prev) => {
      const current = prev.secondary_tags
      if (current.includes(tagId)) {
        return { ...prev, secondary_tags: current.filter((t) => t !== tagId) }
      }
      if (current.length >= MAX_SECONDARY_TAGS) {
        toast.error(tr("ListingEditorInner.youCanPickAtMost", { MAX_SECONDARY_TAGS }))
        return prev
      }
      return { ...prev, secondary_tags: [...current, tagId] }
    })
  }, [])

  const handleCoverUpload = useCallback(async (file: File) => {
    const constraints = LISTING_IMAGE_CONSTRAINTS.cover
    if (file.size > constraints.maxBytes) {
      toast.error(tr("ListingEditorInner.coverImageMustBeMb", { value: (constraints.maxBytes / 1024 / 1024).toFixed(0) }))
      return
    }
    if (!constraints.allowedContentTypes.includes(file.type)) {
      toast.error(tr("ListingEditorInner.coverImageMustBeJpg"))
      return
    }
    setCoverUploading(true)
    try {
      const result = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: `/api/dashboard/servers/${guildId}/listing/upload-token`,
        clientPayload: JSON.stringify({ kind: "cover", filename: file.name }),
      })
      updateField("cover_image_url", result.url)
      toast.success(tr("ListingEditorInner.coverImageUploaded"))
    } catch (err: any) {
      toast.error(err?.message || tr("ListingEditorInner.coverUploadFailed"))
    } finally {
      setCoverUploading(false)
    }
  }, [guildId, updateField])

  const handleGalleryUpload = useCallback(async (file: File) => {
    if (form.gallery_images.length >= MAX_GALLERY_IMAGES) {
      toast.error(tr("ListingEditorInner.upToGalleryImages", { MAX_GALLERY_IMAGES }))
      return
    }
    const constraints = LISTING_IMAGE_CONSTRAINTS.gallery
    if (file.size > constraints.maxBytes) {
      toast.error(tr("ListingEditorInner.galleryImagesMustBeMb", { value: (constraints.maxBytes / 1024 / 1024).toFixed(0) }))
      return
    }
    if (!constraints.allowedContentTypes.includes(file.type)) {
      toast.error(tr("ListingEditorInner.galleryImagesMustBeJpg"))
      return
    }
    setGalleryUploading(true)
    try {
      const result = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: `/api/dashboard/servers/${guildId}/listing/upload-token`,
        clientPayload: JSON.stringify({ kind: "gallery", filename: file.name }),
      })
      setForm((prev) => ({
        ...prev,
        gallery_images: [...prev.gallery_images, { url: result.url }],
      }))
      toast.success(tr("ListingEditorInner.galleryImageAdded"))
    } catch (err: any) {
      toast.error(err?.message || tr("ListingEditorInner.galleryUploadFailed"))
    } finally {
      setGalleryUploading(false)
    }
  }, [form.gallery_images.length, guildId])

  const removeGalleryImage = useCallback((idx: number) => {
    setForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, i) => i !== idx),
    }))
  }, [])

  const handleRegenerateInvite = useCallback(async () => {
    setRegenInvite(true)
    try {
      const res = await dashboardMutate("POST", `/api/dashboard/servers/${guildId}/listing/regenerate-invite`)
      toast.success(tr("ListingEditorInner.inviteCreated", { code: res.invite_code }))
      mutate()
    } catch (err: any) {
      toast.error(err?.message || tr("ListingEditorInner.couldnTCreateTheInvite"))
    } finally {
      setRegenInvite(false)
    }
  }, [guildId, mutate])

  const submitListing = useCallback(async (asSubmit: boolean) => {
    if (asSubmit && !canSubmit) {
      toast.error(tr("ListingEditorInner.pleaseCompleteAllRequiredFields"))
      return
    }
    setSaving(asSubmit ? "submit" : "draft")
    try {
      const body = {
        ...form,
        tagline: form.tagline.trim() || null,
        primary_country: form.primary_country || null,
        primary_language: form.primary_language || null,
        audience_age: form.audience_age || null,
        external_link_url: form.external_link_url.trim() || null,
        external_link_label: form.external_link_label.trim() || null,
        accent_color: form.accent_color || null,
        font_family: form.font_family || null,
        submit: asSubmit,
      }
      const res = await dashboardMutate("PUT", `/api/dashboard/servers/${guildId}/listing`, body)
      toast.success(res.message || (asSubmit ? tr("ListingEditorInner.submittedForReview") : tr("ListingEditorInner.saved")))
      invalidate(`/api/dashboard/servers/${guildId}/listing`)
      mutate()
      setPreviewKey((k) => k + 1)
    } catch (err: any) {
      toast.error(err?.message || tr("ListingEditorInner.saveFailed"))
    } finally {
      setSaving(null)
    }
  }, [form, guildId, canSubmit, mutate])

  const previewUrl = useMemo(() => {
    if (!data.previewToken) return null
    const slug = normalizeListingSlug(form.slug)
    if (!slug) return null
    return `/servers/${slug}?preview=${encodeURIComponent(data.previewToken)}`
  }, [data.previewToken, form.slug])

  const status = data.listing?.status ?? "DRAFT"
  const statusBadge = STATUS_BADGES[status]
  const hasPendingChanges = !!data.listing?.pending_changes

  return (
    <>
      <PageHeader
        title={tr("ListingEditorInner.featureYourServer")}
        description={tr("ListingEditorInner.buildAStunningPublicProfile")}
        breadcrumbs={[
          { label: tr("ListingEditorInner.servers"), href: "/dashboard/servers" },
          { label: data.guild.name ?? tr("ListingEditorInner.server"), href: `/dashboard/servers/${guildId}` },
          { label: tr("ListingEditorInner.featureYourServer") },
        ]}
        actions={
          <div className="flex items-center gap-2" title={tr(statusBadge.tooltip)}>
            <Badge variant={statusBadge.variant} dot>{tr(statusBadge.label)}</Badge>
            {data.listing?.status === "APPROVED" && (
              <a
                href={`/servers/${data.listing.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-medium text-foreground hover:bg-accent transition-colors"
              >
                {tr("ListingEditorInner.viewPublicPage")}{" "}<ExternalLink size={12} />
              </a>
            )}
          </div>
        }
      />

      {data.listing?.rejection_reason && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-red-300">{tr("ListingEditorInner.weNeedAFewChanges")}</p>
              <p className="text-sm text-red-200/80 mt-1 whitespace-pre-line">{data.listing.rejection_reason}</p>
            </div>
          </div>
        </div>
      )}

      {data.listing?.status === "EXPIRED" && data.inGracePeriod && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-300">
                {tr("ListingEditorInner.yourPremiumExpiredListingHides", { graceDaysRemaining: data.graceDaysRemaining, value: data.graceDaysRemaining === 1 ? "" : tr("ListingEditorInner.s") })}
              </p>
              <p className="text-sm text-amber-200/80 mt-1">{tr("ListingEditorInner.renewYourServerPremiumSubscription")}</p>
            </div>
          </div>
        </div>
      )}

      {hasPendingChanges && (
        <div className="mb-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
          <div className="flex items-start gap-3">
            <Info size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-blue-300">{tr("ListingEditorInner.editsArePendingReApproval")}</p>
              <p className="text-sm text-blue-200/80 mt-1">
                {tr("ListingEditorInner.yourLivePageStaysUnchanged")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- AI-MODIFIED (2026-04-30) --- */}
      {/* Purpose: Editorial redesign -- preview column grew from 420px */}
      {/* fixed (~50% on common widths) to a 60/40 split with the form */}
      {/* on the LEFT and the preview taking the bigger share. The */}
      {/* preview becomes the main canvas; the form is the brush. */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(540px,_1.5fr)] gap-6">
        {/* --- END AI-MODIFIED --- */}
        {/* ── Form column ─────────────────────────────────── */}
        <div className="space-y-4 min-w-0">
          {/* --- AI-MODIFIED (2026-04-30) --- */}
          {/* Purpose: Editorial redesign -- content-first ordering. */}
          {/*   We surface "write the story" before "decorate it". The */}
          {/*   theme picker now opens as the headline branding section */}
          {/*   with a 2x3 grid of real rendered theme thumbnails. The */}
          {/*   standalone font + blend-mode pickers are gone -- the */}
          {/*   theme implies them now. */}
          <SectionCard title={tr("ListingEditorInner.theStory")} description={tr("ListingEditorInner.theWordsThatHaveTo")} icon={<FileText size={16} />} defaultOpen>
            <div className="space-y-4 pt-4">
              <TextInput
                label={tr("ListingEditorInner.displayName")}
                value={form.display_name}
                onChange={(v) => updateField("display_name", v)}
                placeholder={tr("ListingEditorInner.yourCommunitySPublicName")}
                maxLength={MAX_DISPLAY_NAME_LENGTH}
              />
              <div>
                <label className="text-sm font-medium text-muted-foreground">{tr("ListingEditorInner.publicUrl")}</label>
                <div className="mt-1 flex items-stretch gap-0 rounded-lg border border-input bg-card overflow-hidden">
                  <Trans t={tr} i18nKey="ListingEditorInner.lionbotOrgServers" components={{ c0: <span className="px-3 py-2 text-sm text-muted-foreground bg-muted/40 border-e border-input flex items-center" /> }} />
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    placeholder={tr("ListingEditorInner.studyHaven")}
                    maxLength={LISTING_SLUG_MAX_LENGTH}
                    className="flex-1 px-3 py-2 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>
                {slugError ? (
                  <p className="mt-1 text-xs text-red-400">{slugError.message}</p>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">{tr("ListingEditorInner.lowercaseLettersNumbersHyphensUnderscore")}</p>
                )}
              </div>
              <TextInput
                label={tr("ListingEditorInner.taglineTheDeck")}
                value={form.tagline}
                onChange={(v) => updateField("tagline", v)}
                placeholder={tr("ListingEditorInner.aOneLineItalicDeck")}
                maxLength={MAX_TAGLINE_LENGTH}
              />
              <TextInput
                label={tr("ListingEditorInner.articleBodyMarkdownSupportedGets")}
                value={form.description}
                onChange={(v) => updateField("description", v)}
                placeholder={tr("ListingEditorInner.tellVisitorsWhyYourCommunity")}
                multiline
                rows={8}
                maxLength={MAX_DESCRIPTION_LENGTH}
              />
              <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
                {tr("ListingEditorInner.editorialThemesApplyADrop")}
              </p>
            </div>
          </SectionCard>

          <SectionCard title={tr("ListingEditorInner.themeAccent")} description={tr("ListingEditorInner.pickAMagazineYouD")} icon={<Palette size={16} />} defaultOpen>
            <div className="space-y-5 pt-4">
              <EditorialThemePickerGrid
                selected={form.theme_preset}
                onSelect={(id) => {
                  const t = LISTING_THEMES.find((x) => x.id === id)
                  setForm((prev) => ({
                    ...prev,
                    theme_preset: id,
                    accent_color: t?.defaultAccent ?? prev.accent_color,
                  }))
                }}
              />

              <div>
                <label className="text-sm font-medium text-muted-foreground">{tr("ListingEditorInner.accentColour")}</label>
                <p className="text-[11px] text-muted-foreground/80 mb-2 mt-0.5 leading-relaxed">
                  {tr("ListingEditorInner.usedSparinglyTheKickerRule")}
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.accent_color}
                    onChange={(e) => updateField("accent_color", e.target.value.toLowerCase())}
                    className="h-10 w-14 rounded-lg border border-input bg-card cursor-pointer"
                    aria-label={tr("ListingEditorInner.accentColour")}
                  />
                  <input
                    type="text"
                    value={form.accent_color}
                    onChange={(e) => updateField("accent_color", e.target.value.toLowerCase())}
                    pattern="^#[0-9a-fA-F]{6}$"
                    className="flex-1 px-3 py-2 bg-card border border-input rounded-lg text-sm text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <CoverUploadField
                value={form.cover_image_url}
                uploading={coverUploading}
                onUpload={handleCoverUpload}
                onClear={() => updateField("cover_image_url", null)}
              />
              <p className="text-[11px] text-muted-foreground/80 leading-relaxed -mt-1">
                {tr("ListingEditorInner.theCoverClaimsTheTop", { COVER_RECOMMENDED_WIDTH, COVER_RECOMMENDED_HEIGHT })}
              </p>
            </div>
          </SectionCard>

          <SectionCard title={tr("ListingEditorInner.categorisation")} description={tr("ListingEditorInner.helpPeopleDiscoverYourServer")} icon={<TagsIcon size={16} />}>
          {/* --- END AI-MODIFIED --- */}
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">{tr("ListingEditorInner.primaryCategory")}</label>
                <select
                  value={form.category}
                  onChange={(e) => {
                    const next = e.target.value
                    setForm((prev) => ({
                      ...prev,
                      category: next,
                      secondary_tags: prev.secondary_tags.filter((t) => t !== next),
                    }))
                  }}
                  className="mt-1 w-full px-3 py-2 bg-card border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {LISTING_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-muted-foreground">{LISTING_CATEGORIES.find((c) => c.id === form.category)?.description}</p>
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <label className="text-sm font-medium text-muted-foreground">{tr("ListingEditorInner.secondaryTags")}</label>
                  <span className="text-xs text-muted-foreground">{form.secondary_tags.length}/{MAX_SECONDARY_TAGS}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {LISTING_CATEGORIES.filter((c) => c.id !== form.category).map((c) => {
                    const active = form.secondary_tags.includes(c.id)
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleSecondaryTagToggle(c.id)}
                        className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                          active
                            ? "bg-primary/15 border-primary/40 text-primary"
                            : "bg-card border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`}
                      >
                        {c.emoji} {c.label}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1"><MapPin size={12} />{" "}{tr("ListingEditorInner.country")}</label>
                  <select
                    value={form.primary_country}
                    onChange={(e) => updateField("primary_country", e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-card border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">--</option>
                    {LISTING_COUNTRIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.flag} {c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground flex items-center gap-1"><Languages size={12} />{" "}{tr("ListingEditorInner.language")}</label>
                  <select
                    value={form.primary_language}
                    onChange={(e) => updateField("primary_language", e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-card border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">--</option>
                    {LISTING_LANGUAGES.map((l) => (
                      <option key={l.id} value={l.id}>{l.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">{tr("ListingEditorInner.audienceAge")}</label>
                  <select
                    value={form.audience_age}
                    onChange={(e) => updateField("audience_age", e.target.value)}
                    className="mt-1 w-full px-3 py-2 bg-card border border-input rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">--</option>
                    {LISTING_AGE_BANDS.map((a) => (
                      <option key={a.id} value={a.id}>{a.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <Toggle
                  label={tr("ListingEditorInner.markAsAStudyServer")}
                  checked={form.is_study_server}
                  onChange={(v) => updateField("is_study_server", v)}
                />
                <p className="text-xs text-muted-foreground ps-[3.5rem]">{tr("ListingEditorInner.serversTaggedAsStudyServers")}</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard title={tr("ListingEditorInner.discordInvite")} description={tr("ListingEditorInner.botManagedLinkYourVisitors")} icon={<Sparkles size={16} />}>
            <div className="space-y-4 pt-4">
              {data.listing?.invite_code ? (
                <div className="p-3 rounded-lg bg-card border border-border flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">{tr("ListingEditorInner.currentInvite")}</div>
                    <div className="text-sm font-mono text-foreground truncate">{tr("ListingEditorInner.discordGg", { invite_code: data.listing?.invite_code })}</div>
                    {data.listing?.invite_last_rotated && (
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        {tr("ListingEditorInner.lastRotated", { value: new Date(data.listing.invite_last_rotated).toLocaleDateString() })}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRegenerateInvite}
                    disabled={regenInvite}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-xs font-medium text-primary hover:bg-primary/20 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={regenInvite ? "animate-spin" : ""} />{" "}{tr("ListingEditorInner.regenerate")}
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-card border border-dashed border-border text-center">
                  <p className="text-sm text-muted-foreground mb-3">{tr("ListingEditorInner.noInviteYetLeoWill")}</p>
                  <button
                    type="button"
                    onClick={handleRegenerateInvite}
                    disabled={regenInvite}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Sparkles size={14} className={regenInvite ? "animate-pulse" : ""} />{" "}{tr("ListingEditorInner.createInviteViaLeo")}
                  </button>
                </div>
              )}
              <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-xs text-blue-200/80 leading-relaxed flex items-start gap-2">
                <Info size={14} className="text-blue-400 flex-shrink-0 mt-0.5" />
                <p><Trans t={tr} i18nKey="ListingEditorInner.makeSureLeoHasThe" components={{ c0: <strong /> }} /></p>
              </div>
            </div>
          </SectionCard>

          {/* --- AI-MODIFIED (2026-04-30) --- */}
          {/* Purpose: Editorial redesign -- gallery promoted to its own */}
          {/*   section so admins think of it as a "photo essay", not a */}
          {/*   sub-toggle inside Branding. Each theme treats the photos */}
          {/*   differently (mono / sepia / duotone). */}
          <SectionCard title={tr("ListingEditorInner.photoEssay")} description={tr("ListingEditorInner.upTo6FullWidth")} icon={<ImageIcon size={16} />}>
            <div className="space-y-4 pt-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                <Trans t={tr} i18nKey="ListingEditorInner.onThePublicPageThese" components={{ c0: <strong />, c1: <strong />, c2: <strong />, c3: <strong />, c4: <strong /> }} />
              </p>
              <GalleryUploadField
                images={form.gallery_images}
                uploading={galleryUploading}
                onUpload={handleGalleryUpload}
                onRemove={removeGalleryImage}
              />
            </div>
          </SectionCard>
          {/* --- END AI-MODIFIED --- */}

          <SectionCard title={tr("ListingEditorInner.websiteLinkDofollowSeo")} description={tr("ListingEditorInner.premiumOnlyBacklinkToYour")} icon={<Link2 size={16} />}>
            <div className="space-y-4 pt-4">
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-xs text-emerald-200/85 leading-relaxed flex items-start gap-2">
                <BadgeCheck size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <p>
                  <Trans t={tr} i18nKey="ListingEditorInner.thisLinkIsRenderedWith" components={{ c0: <code className="font-mono" />, c1: <strong /> }} />
                </p>
              </div>
              <div className="grid sm:grid-cols-[1fr_220px] gap-3">
                <TextInput
                  label={tr("ListingEditorInner.url")}
                  value={form.external_link_url}
                  onChange={(v) => updateField("external_link_url", v)}
                  placeholder="https://your-website.com"
                />
                <TextInput
                  label={tr("ListingEditorInner.buttonLabel")}
                  value={form.external_link_label}
                  onChange={(v) => updateField("external_link_label", v)}
                  placeholder={tr("ListingEditorInner.visitWebsite")}
                  maxLength={80}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard title={tr("ListingEditorInner.whatToShowOnYour")} description={tr("ListingEditorInner.toggleEachPanelOnOr")} icon={<Eye size={16} />}>
            <div className="space-y-2 pt-4">
              {LISTING_SECTIONS.map((s) => {
                const checked = !!form.sections_enabled[s.key]
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setForm((prev) => ({
                      ...prev,
                      sections_enabled: { ...prev.sections_enabled, [s.key]: !checked },
                    }))}
                    className={`w-full text-start flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                      checked
                        ? "bg-primary/5 border-primary/30"
                        : "bg-card border-border hover:bg-accent/30"
                    }`}
                  >
                    <span className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                      checked ? "bg-primary border-primary" : "border-input"
                    }`}>
                      {checked && <Check size={12} className="text-primary-foreground" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">{s.label}</span>
                      <span className="block text-xs text-muted-foreground mt-0.5">{s.description}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </SectionCard>

          <SectionCard title={tr("ListingEditorInner.submitForReview")} description={tr("ListingEditorInner.requiredConfirmYourServerHas")} icon={<Send size={16} />}>
            <div className="space-y-4 pt-4">
              <div className="space-y-1">
                <Toggle
                  label={tr("ListingEditorInner.iConfirmThisServerHas")}
                  checked={form.nsfw_confirmed}
                  onChange={(v) => updateField("nsfw_confirmed", v)}
                />
                <p className="text-xs text-muted-foreground ps-[3.5rem]">{tr("ListingEditorInner.requiredToSubmitThisIs")}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => submitListing(false)}
                  disabled={saving !== null || !!slugError}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-input bg-card text-sm font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50"
                >
                  <Save size={14} /> {saving === "draft" ? tr("ListingEditorInner.saving") : tr("ListingEditorInner.saveDraft")}
                </button>
                <button
                  type="button"
                  onClick={() => submitListing(true)}
                  disabled={saving !== null || !canSubmit}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Send size={14} /> {saving === "submit" ? tr("ListingEditorInner.submitting") : tr("ListingEditorInner.submitForReview")}
                </button>
              </div>
              {!canSubmit && (
                <p className="text-xs text-muted-foreground">
                  {tr("ListingEditorInner.toSubmitChooseACategory")}
                </p>
              )}
            </div>
          </SectionCard>

          {/* --- AI-MODIFIED (2026-04-30) --- */}
          {/* Purpose: Phase 2 -- show the embed snippet generator and the */}
          {/* admin-only analytics card once the listing is approved. We hide */}
          {/* both for DRAFT/PENDING/REJECTED so the editor stays focused on */}
          {/* getting the first version live. */}
          {data.listing?.status === "APPROVED" && (
            <>
              <EmbedSnippetCard slug={data.listing.slug} />
              <ListingAnalyticsCard guildId={guildId} />
              {/* --- AI-MODIFIED (2026-04-30) --- */}
              {/* Phase 3 -- gem-funded promotion to the top of /servers. */}
              <PromotionCard
                guildId={guildId}
                promotedUntil={data.listing.promoted_until}
                onPromoted={() => mutate()}
              />
              {/* --- END AI-MODIFIED --- */}
            </>
          )}
          {/* --- END AI-MODIFIED --- */}
        </div>

        {/* --- AI-MODIFIED (2026-04-30) --- */}
        {/* Purpose: Editorial redesign -- the preview is the main canvas */}
        {/*   now. We grew the iframe vertically (uses the available */}
        {/*   viewport height instead of an arbitrary aspect ratio) and */}
        {/*   the column itself takes the larger share of horizontal space */}
        {/*   via the parent grid (1fr | 1.5fr). */}
        <div className="hidden xl:block">
          <div className="sticky top-6 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <Trans t={tr} i18nKey="ListingEditorInner.livePreview" components={{ c0: <span className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em]" /> }} />
                <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                  {tr("ListingEditorInner.thePageAsYourVisitors")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
              >
                <RefreshCw size={11} />{" "}{tr("ListingEditorInner.refresh")}
              </button>
            </div>
            <div
              className="rounded-xl border border-border bg-card overflow-hidden"
              style={{ height: "calc(100vh - 140px)", minHeight: 600 }}
            >
              {previewUrl ? (
                <iframe
                  key={previewKey}
                  src={previewUrl}
                  className="w-full h-full"
                  title={tr("ListingEditorInner.livePreview2")}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-center px-6">
                  <p className="text-xs text-muted-foreground">{tr("ListingEditorInner.saveTheListingToSee")}</p>
                </div>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground/80 leading-relaxed">
              <Trans t={tr} i18nKey="ListingEditorInner.thePreviewReflectsTheLast" components={{ c0: <strong />, c1: <em /> }} />
            </p>
          </div>
        </div>
        {/* --- END AI-MODIFIED --- */}
      </div>
    </>
  )
}

// ── Sub-components ────────────────────────────────────────────

function CoverUploadField({
  value,
  uploading,
  onUpload,
  onClear,
}: {
  value: string | null
  uploading: boolean
  onUpload: (file: File) => void
  onClear: () => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div>
      <label className="text-sm font-medium text-muted-foreground">{t("CoverUploadField.coverImage")}</label>
      <div className="mt-1 relative aspect-[4/1] w-full rounded-lg overflow-hidden border border-input bg-card">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={t("CoverUploadField.coverPreview")} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 gap-1">
            <ImageIcon size={24} className="text-muted-foreground/60" />
            <p className="text-xs text-muted-foreground">{t("CoverUploadField.recommended41", { COVER_RECOMMENDED_WIDTH, COVER_RECOMMENDED_HEIGHT })}</p>
          </div>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-input text-xs font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50"
        >
          <Upload size={12} /> {uploading ? t("CoverUploadField.uploading") : value ? t("CoverUploadField.replace") : t("CoverUploadField.upload")}
        </button>
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-input text-xs font-medium text-muted-foreground hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-colors"
          >
            <Trash2 size={12} />{" "}{t("CoverUploadField.remove")}
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onUpload(file)
            e.target.value = ""
          }}
        />
      </div>
    </div>
  )
}

function GalleryUploadField({
  images,
  uploading,
  onUpload,
  onRemove,
}: {
  images: GalleryImage[]
  uploading: boolean
  onUpload: (file: File) => void
  onRemove: (idx: number) => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  const inputRef = useRef<HTMLInputElement>(null)
  const canUploadMore = images.length < MAX_GALLERY_IMAGES
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="text-sm font-medium text-muted-foreground">{t("GalleryUploadField.gallery")}</label>
        <span className="text-xs text-muted-foreground">{images.length}/{MAX_GALLERY_IMAGES}</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {images.map((g, i) => (
          <div key={g.url} className="relative aspect-[3/2] rounded-lg overflow-hidden border border-input bg-card group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute top-1 end-1 p-1 rounded bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label={t("GalleryUploadField.removeGalleryImage")}
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
        {canUploadMore && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-[3/2] rounded-lg border border-dashed border-input bg-card hover:bg-accent transition-colors flex flex-col items-center justify-center gap-1 text-muted-foreground disabled:opacity-50"
          >
            <Upload size={16} />
            <span className="text-[11px]">{uploading ? t("GalleryUploadField.uploading") : t("GalleryUploadField.addImage")}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onUpload(file)
          e.target.value = ""
        }}
      />
    </div>
  )
}

// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Editorial redesign -- replaced the old hex-swatch theme
//   picker with a 2x3 grid of *rendered* theme thumbnails. Each tile
//   shows the actual serif headline + body tint + accent treatment
//   for that theme so admins are picking a visual language, not
//   reading a hex code. We also load the display fonts on demand
//   when this picker mounts so the thumbnails look real even before
//   the user saves.
function EditorialThemePickerGrid({
  selected,
  onSelect,
}: {
  selected: string
  onSelect: (id: string) => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("server-listing")
  // Load all 5 display fonts via a single Google Fonts request the
  // first time the picker mounts. We do this inline (not in <Head>)
  // because the editor wraps this in <DashboardShell>, which is the
  // only component rendered between this and <Layout>; pulling in
  // next/head from a deeply-nested helper is messier than the cost.
  return (
    <div>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Spectral:wght@600;700&family=Inter+Tight:wght@800;900&family=EB+Garamond:wght@500;600&family=Playfair+Display:wght@600;700&display=swap"
      />
      <label className="text-sm font-medium text-muted-foreground">{tr("EditorialThemePickerGrid.editorialTheme")}</label>
      <p className="text-[11px] text-muted-foreground/80 mb-3 mt-0.5 leading-relaxed">
        {tr("EditorialThemePickerGrid.eachThemeIsAReal")}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {LISTING_THEMES.map((t) => {
          const active = t.id === selected
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className={`group text-start rounded-lg overflow-hidden border-2 transition-all ${
                active
                  ? "border-primary ring-2 ring-primary/30 shadow-lg shadow-primary/20"
                  : "border-input hover:border-border"
              }`}
              aria-pressed={active}
            >
              <div
                className="aspect-[3/2] relative px-4 py-3 flex flex-col justify-between"
                style={{
                  background: t.bodyBg,
                  color: t.bodyText,
                }}
              >
                {/* Tiny kicker, mirrors the public hero kicker */}
                <div
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: 8,
                    letterSpacing: "0.28em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    color: t.id === "wired" ? t.defaultAccent : t.mutedText,
                  }}
                >
                  {tr("EditorialThemePickerGrid.featuredVolI")}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: t.displayFont,
                      fontSize: 22,
                      fontWeight: t.id === "wired" ? 900 : 700,
                      lineHeight: 1.0,
                      letterSpacing: "-0.02em",
                      textTransform: t.id === "wired" ? "uppercase" : "none",
                      marginBottom: 4,
                      color: t.bodyText,
                    }}
                  >
                    {t.label}
                  </div>
                  <div
                    style={{
                      fontFamily: t.italicDeck ? t.displayFont : t.bodyFont,
                      fontStyle: t.italicDeck ? "italic" : "normal",
                      fontSize: 11,
                      lineHeight: 1.35,
                      color: t.mutedText,
                    }}
                  >
                    {t.inspired}
                  </div>
                </div>
                {/* Hairline rule + accent dot */}
                <div className="flex items-center gap-2">
                  <span
                    className="flex-1"
                    style={{
                      borderTop:
                        t.ruleStyle === "thick"
                          ? `2px solid ${t.defaultAccent}`
                          : t.ruleStyle === "double"
                          ? `3px double ${t.ruleColor}`
                          : t.ruleStyle === "none"
                          ? "none"
                          : `1px solid ${t.ruleColor}`,
                    }}
                  />
                  <span
                    className="w-2.5 h-2.5"
                    style={{
                      background: t.defaultAccent,
                      borderRadius: t.id === "wired" || t.id === "frieze" ? 0 : "50%",
                    }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="px-3 py-2.5 bg-card">
                <div className="text-xs font-semibold text-foreground">{tr("EditorialThemePickerGrid.the", { label: t.label })}</div>
                <div className="text-[11px] text-muted-foreground leading-snug mt-0.5">{t.pitch}</div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
// --- END AI-MODIFIED ---

// ── Outer wrapper: handles loading + premium gating ───────────

function ListingEditorPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  const router = useRouter()
  const { id } = router.query
  const apiKey = id ? `/api/dashboard/servers/${id}/listing` : null
  const { data, error, isLoading, mutate } = useDashboard<ListingApiResponse>(apiKey)
  const serverId = (id as string) || ""
  const serverName = data?.guild.name || "..."

  return (
    <Layout
      SEO={{
        title: t("ListingEditorPage.featureYourServerLionbotDashboard"),
        description: t("ListingEditorPage.designYourServerSPublic"),
      }}
    >
      <AdminGuard>
        <DashboardShell nav={<ServerNav serverId={serverId} serverName={serverName} isAdmin isMod />} wide>
          <ServerGuard requiredLevel="admin">
            {isLoading && (
              <div className="space-y-4">
                <div className="h-8 w-72 bg-muted rounded animate-pulse" />
                <div className="h-4 w-96 bg-muted/60 rounded animate-pulse" />
                <div className="h-72 bg-muted/40 rounded-xl animate-pulse" />
              </div>
            )}
            {error && (
              <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
                {t("ListingEditorPage.couldnTLoadListingData")}
              </div>
            )}
            {data && !data.isPremium && (
              <PremiumGate
                title={t("ListingEditorPage.featureYourServer")}
                subtitle={t("ListingEditorPage.buildAStunningSeoFriendly")}
              >
                <FeatureUpsell />
              </PremiumGate>
            )}
            {data && data.isPremium && <ListingEditorInner data={data} mutate={mutate} />}
          </ServerGuard>
        </DashboardShell>
      </AdminGuard>
    </Layout>
  )
}

function FeatureUpsell() {
  // AI-MODIFIED (2026-11-03): visible text via tr()
  const { t: tr } = useTranslation("server-listing")
  const features = [
    { icon: Globe,      label: tr("FeatureUpsell.customPublicProfilePage") },
    { icon: Palette,    label: tr("FeatureUpsell.themesAccentColours") },
    { icon: Link2,      label: tr("FeatureUpsell.doFollowBacklink") },
    { icon: Sparkles,   label: tr("FeatureUpsell.botManagedInvite") },
    { icon: BadgeCheck, label: tr("FeatureUpsell.verifiedByLeo") },
    { icon: Eye,        label: tr("FeatureUpsell.fullDirectoryListing") },
  ]
  return (
    <div className="grid sm:grid-cols-2 gap-3 text-start">
      {features.map((f, i) => (
        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/15">
          <f.icon size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <span className="text-sm text-foreground/90">{f.label}</span>
        </div>
      ))}
    </div>
  )
}

// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Phase 2 -- "Embed widget" snippet generator.
//   Renders the iframe HTML the admin can paste on their own site.
//   We expose two snippet variants (responsive + fixed-width) so non-
//   technical admins can pick whichever fits their site without
//   editing CSS.
function EmbedSnippetCard({ slug }: { slug: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  const origin = typeof window !== "undefined" ? window.location.origin : "https://lionbot.org"
  const responsive = `<iframe
  src="${origin}/embed/server/${slug}"
  title="Join us on Discord"
  loading="lazy"
  style="border:0;width:100%;max-width:380px;height:280px;border-radius:14px;"
  referrerpolicy="origin"
></iframe>`
  const fixed = `<iframe
  src="${origin}/embed/server/${slug}"
  title="Join us on Discord"
  loading="lazy"
  width="360" height="270"
  style="border:0;border-radius:14px;"
  referrerpolicy="origin"
></iframe>`

  const [activeVariant, setActiveVariant] = useState<"responsive" | "fixed">("responsive")
  const [copied, setCopied] = useState(false)
  const snippet = activeVariant === "responsive" ? responsive : fixed

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error(t("EmbedSnippetCard.couldnTCopySelectThe"))
    }
  }, [snippet])

  return (
    <SectionCard
      title={t("EmbedSnippetCard.embedYourListing")}
      description={t("EmbedSnippetCard.pasteATinyWidgetOn")}
      icon={<ExternalLink size={16} />}
    >
      <div className="space-y-4 pt-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          {t("EmbedSnippetCard.theEmbedShowsYourCover")}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveVariant("responsive")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeVariant === "responsive"
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("EmbedSnippetCard.responsive")}
          </button>
          <button
            type="button"
            onClick={() => setActiveVariant("fixed")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeVariant === "fixed"
                ? "bg-primary/15 text-primary border border-primary/30"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("EmbedSnippetCard.fixed360x270")}
          </button>
        </div>

        <div className="relative">
          <pre className="text-[11px] font-mono leading-relaxed rounded-lg border border-border bg-card/40 px-4 py-3 overflow-x-auto whitespace-pre">
            {snippet}
          </pre>
          <button
            type="button"
            onClick={copy}
            className="absolute top-2 end-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-card border border-border text-[11px] text-muted-foreground hover:text-foreground"
          >
            {copied ? <><Check size={11} />{" "}{t("EmbedSnippetCard.copied")}</> : <><Save size={11} />{" "}{t("EmbedSnippetCard.copy")}</>}
          </button>
        </div>

        <details className="rounded-lg border border-border bg-card/40 px-3 py-2">
          <summary className="cursor-pointer text-xs font-medium text-foreground">{t("EmbedSnippetCard.preview")}</summary>
          <div className="mt-3 flex justify-center">
            <iframe
              src={`${origin}/embed/server/${slug}`}
              title={t("EmbedSnippetCard.embedPreview")}
              className="border-0 rounded-xl"
              style={{ width: 360, height: 280 }}
              loading="lazy"
            />
          </div>
        </details>
      </div>
    </SectionCard>
  )
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Phase 2 -- compact analytics card for the editor. Pulls from
//   our /api/.../listing/analytics endpoint and renders headline numbers
//   plus a 14-day sparkline plus the top referrer hostnames. Kept
//   intentionally lightweight: no chart library dependency, just inline
//   SVG sparklines.
interface AnalyticsResponse {
  totals: {
    all_time_views: number
    all_time_invite_clicks: number
    last7d: { views: number; invite_clicks: number; external_clicks: number }
    last30d: { views: number; invite_clicks: number; external_clicks: number }
  }
  daily: { date: string; views: number; invite_clicks: number; external_clicks: number }[]
  top_referrers: { hostname: string; count: number }[]
}

function ListingAnalyticsCard({ guildId }: { guildId: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  const { data, error } = useDashboard<AnalyticsResponse>(
    guildId ? `/api/dashboard/servers/${guildId}/listing/analytics` : null,
  )

  return (
    <SectionCard
      title={t("ListingAnalyticsCard.performance")}
      description={t("ListingAnalyticsCard.visitsInviteClicksAndWhere")}
      icon={<BadgeCheck size={16} />}
    >
      <div className="space-y-5 pt-4">
        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {t("ListingAnalyticsCard.couldnTLoadAnalyticsRight")}
          </div>
        )}
        {!data && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-lg bg-muted/40 animate-pulse" />
            ))}
          </div>
        )}
        {data && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatTile label={t("ListingAnalyticsCard.viewsAllTime")} value={data.totals.all_time_views} />
              <StatTile label={t("ListingAnalyticsCard.inviteClicksAllTime")} value={data.totals.all_time_invite_clicks} />
              <StatTile label={t("ListingAnalyticsCard.views7d")} value={data.totals.last7d.views} />
              <StatTile label={t("ListingAnalyticsCard.inviteClicks7d")} value={data.totals.last7d.invite_clicks} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Trans t={t} i18nKey="ListingAnalyticsCard.last14DaysViewsInvite" components={{ c0: <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide" />, c1: <span className="text-[11px] text-muted-foreground" /> }} />
              </div>
              <Sparkline series={data.daily} />
            </div>

            <div>
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                {t("ListingAnalyticsCard.topReferrers30d")}
              </div>
              {data.top_referrers.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {t("ListingAnalyticsCard.noTrackedReferrersYetShare")}
                </p>
              ) : (
                <ul className="divide-y divide-border rounded-lg border border-border bg-card/40">
                  {data.top_referrers.map((row) => (
                    <li
                      key={row.hostname}
                      className="px-3 py-2 flex items-center justify-between text-xs"
                    >
                      <span className="text-foreground truncate">{row.hostname}</span>
                      <span className="text-muted-foreground tabular-nums">{row.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </SectionCard>
  )
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card/40 px-3 py-2.5">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-lg font-bold text-foreground tabular-nums">
        {value.toLocaleString()}
      </div>
    </div>
  )
}

function Sparkline({
  series,
}: {
  series: { date: string; views: number; invite_clicks: number; external_clicks: number }[]
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  // We render three overlaid sparklines (views in primary, invite
  // clicks in green, external clicks in muted) so admins can compare
  // trend lines side-by-side without us shipping a chart library.
  const W = 480
  const H = 80
  const PAD = 6
  const innerW = W - PAD * 2
  const innerH = H - PAD * 2
  const max = Math.max(
    1,
    ...series.flatMap((p) => [p.views, p.invite_clicks, p.external_clicks]),
  )
  const xStep = innerW / Math.max(1, series.length - 1)

  function pathFor(key: "views" | "invite_clicks" | "external_clicks"): string {
    return series
      .map((p, i) => {
        const x = PAD + i * xStep
        const y = PAD + innerH - (p[key] / max) * innerH
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(" ")
  }

  return (
    <div className="rounded-lg border border-border bg-card/40 p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-20">
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="currentColor" strokeOpacity="0.1" />
        <path d={pathFor("views")} stroke="hsl(217 91% 60%)" strokeWidth="2" fill="none" />
        <path d={pathFor("invite_clicks")} stroke="hsl(142 71% 45%)" strokeWidth="2" fill="none" />
        <path d={pathFor("external_clicks")} stroke="hsl(220 9% 46%)" strokeWidth="2" fill="none" />
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
        <LegendDot color="hsl(217 91% 60%)" label={t("Sparkline.pageViews")} />
        <LegendDot color="hsl(142 71% 45%)" label={t("Sparkline.inviteClicks")} />
        <LegendDot color="hsl(220 9% 46%)" label={t("Sparkline.websiteClicks")} />
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Phase 3 -- gem-promotion card. Lets the admin spend
//   LISTING_PROMOTION_GEM_COST gems for LISTING_PROMOTION_HOURS of
//   featured placement at the top of /servers. We refresh the
//   listing data after a successful promote so the UI reflects the
//   new promoted_until window without a hard reload.
function PromotionCard({
  guildId,
  promotedUntil,
  onPromoted,
}: {
  guildId: string
  promotedUntil: string | null
  onPromoted: () => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-listing")
  const [busy, setBusy] = useState(false)
  const isPromoted = promotedUntil && new Date(promotedUntil) > new Date()

  const handlePromote = useCallback(async () => {
    if (busy) return
    const ok = window.confirm(
      t("PromotionCard.spendGemsToFeatureYour", { PROMO_COST, PROMO_HOURS }),
    )
    if (!ok) return
    setBusy(true)
    try {
      const res = await dashboardMutate("POST", `/api/dashboard/servers/${guildId}/listing/promote`)
      toast.success(t("PromotionCard.boostedNowFeaturedUntil", { value: new Date(res.promoted_until).toLocaleString() }))
      onPromoted()
    } catch (err: any) {
      toast.error(err?.message || t("PromotionCard.couldnTPromoteYourListing"))
    } finally {
      setBusy(false)
    }
  }, [busy, guildId, onPromoted])

  return (
    <SectionCard
      title={t("PromotionCard.boostYourListing")}
      description={t("PromotionCard.topOfServersForHours", { PROMO_HOURS })}
      icon={<Sparkles size={16} />}
    >
      <div className="space-y-4 pt-4">
        {isPromoted ? (
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 text-xs text-amber-200">
            <Sparkles size={12} className="inline -mt-0.5 me-1" />
            <Trans t={t} i18nKey="PromotionCard.currentlyFeaturedUntilYouCan" components={{ c0: <strong className="font-semibold" /> }} values={{ value: new Date(promotedUntil!).toLocaleString() }} />
          </div>
        ) : (
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t("PromotionCard.featuredListingsSitInThe")}
          </p>
        )}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs text-muted-foreground">{t("PromotionCard.cost")}</div>
            <div className="text-base font-bold text-foreground">
              {t("PromotionCard.gems", { PROMO_COST: PROMO_COST.toLocaleString() })}
            </div>
            <div className="text-[11px] text-muted-foreground/70">
              {t("PromotionCard.forHoursOfFeaturedPlacement", { PROMO_HOURS })}
            </div>
          </div>
          <button
            type="button"
            onClick={handlePromote}
            disabled={busy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 text-amber-950 text-sm font-bold hover:bg-amber-400 transition-colors disabled:opacity-50"
          >
            <Sparkles size={14} />
            {busy ? t("PromotionCard.boosting") : isPromoted ? t("PromotionCard.extendBoost") : t("PromotionCard.boostNow")}
          </button>
        </div>
      </div>
    </SectionCard>
  )
}

const PROMO_COST = LISTING_PROMOTION_GEM_COST
const PROMO_HOURS = LISTING_PROMOTION_HOURS
// --- END AI-MODIFIED ---

export default ListingEditorPage

export const getServerSideProps: GetServerSideProps = async ({ locale }) => {
  // Feature gate -- see constants/FeatureFlags.ts. The editor is hidden
  // along with the public profile so admins can't edit a not-yet-shipped
  // feature. Re-enable by flipping SERVERS_DIRECTORY_ENABLED to true.
  // We require() so the import doesn't pull the runtime flag into the
  // client bundle when this getServerSideProps is removed in dev hot
  // reloads (small thing, but keeps the bundle clean).
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { SERVERS_DIRECTORY_ENABLED } = require("@/constants/FeatureFlags")
  if (!SERVERS_DIRECTORY_ENABLED) {
    return { notFound: true }
  }
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "en", ["common", "server-listing", "server", "dashboard"])),
    },
  }
}
