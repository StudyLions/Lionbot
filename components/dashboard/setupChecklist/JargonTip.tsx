// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Inline "?" tooltip that explains a Discord term in plain English.
//          Used inside drawers wherever the copy bank flagged a term as
//          jargon. Hover on desktop, tap on mobile. ESC to close.
//
//          Definitions live in this file so they can be audited as a single
//          source of truth (mirror of docs/setup-copy.md "JargonTip dictionary").
// ============================================================
import { HelpCircle } from "lucide-react"
import { useState, useRef, useEffect, useId } from "react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export type JargonTerm =
  | "channel"
  | "category"
  | "role"
  | "permission"
  | "dm"
  | "embed"
  | "webhook"
  | "xp"
  | "lioncoin"
  | "pomodoro"
  | "rank"
  | "untracked_channel"
  | "autorole"
  | "voice_category"
  | "lobby"
  | "mention"

// --- AI-MODIFIED (2026-11-03) --- title/body are translation keys (server-overview.json "JargonTip.terms"), translated where rendered
const DEFINITIONS: Record<JargonTerm, { title: string; body: string }> = {
  channel: { title: "JargonTip.terms.channel.title", body: "JargonTip.terms.channel.body" },
  category: { title: "JargonTip.terms.category.title", body: "JargonTip.terms.category.body" },
  role: { title: "JargonTip.terms.role.title", body: "JargonTip.terms.role.body" },
  permission: { title: "JargonTip.terms.permission.title", body: "JargonTip.terms.permission.body" },
  dm: { title: "JargonTip.terms.dm.title", body: "JargonTip.terms.dm.body" },
  embed: { title: "JargonTip.terms.embed.title", body: "JargonTip.terms.embed.body" },
  webhook: { title: "JargonTip.terms.webhook.title", body: "JargonTip.terms.webhook.body" },
  xp: { title: "JargonTip.terms.xp.title", body: "JargonTip.terms.xp.body" },
  lioncoin: { title: "JargonTip.terms.lioncoin.title", body: "JargonTip.terms.lioncoin.body" },
  pomodoro: { title: "JargonTip.terms.pomodoro.title", body: "JargonTip.terms.pomodoro.body" },
  rank: { title: "JargonTip.terms.rank.title", body: "JargonTip.terms.rank.body" },
  untracked_channel: { title: "JargonTip.terms.untrackedChannel.title", body: "JargonTip.terms.untrackedChannel.body" },
  autorole: { title: "JargonTip.terms.autorole.title", body: "JargonTip.terms.autorole.body" },
  voice_category: { title: "JargonTip.terms.voiceCategory.title", body: "JargonTip.terms.voiceCategory.body" },
  lobby: { title: "JargonTip.terms.lobby.title", body: "JargonTip.terms.lobby.body" },
  mention: { title: "JargonTip.terms.mention.title", body: "JargonTip.terms.mention.body" },
}
// --- END AI-MODIFIED ---

interface Props {
  term: JargonTerm
  size?: number
  className?: string
}

export default function JargonTip({ term, size = 14, className = "" }: Props) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t, i18n } = useTranslation("server-overview")
  const [hoverOpen, setHoverOpen] = useState(false)
  const [clickOpen, setClickOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const tipId = useId()
  const open = hoverOpen || clickOpen

  useEffect(() => {
    if (!open) return
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setClickOpen(false)
        setHoverOpen(false)
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setClickOpen(false)
        setHoverOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEsc)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEsc)
    }
  }, [open])

  const def = DEFINITIONS[term]
  if (!def) return null

  return (
    <div ref={ref} className={`relative inline-flex ${className}`}>
      <button
        type="button"
        onClick={() => setClickOpen((v) => !v)}
        onMouseEnter={() => setHoverOpen(true)}
        onMouseLeave={() => setHoverOpen(false)}
        onFocus={() => setHoverOpen(true)}
        onBlur={() => setHoverOpen(false)}
        // 24px tap area satisfies "small inline" while keeping the icon visually 14px.
        className="inline-flex items-center justify-center w-6 h-6 -m-1 rounded-full text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t("JargonTip.whatSA", { title: t(def.title).toLocaleLowerCase(i18n.language) })}
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
      >
        <HelpCircle size={size} />
      </button>
      {open && (
        <div
          id={tipId}
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 max-w-[calc(100vw-2rem)] px-3 py-2 text-xs text-foreground/90 bg-card border border-border rounded-lg shadow-xl motion-safe:animate-fade-in"
        >
          <div className="font-semibold text-sm mb-0.5">{t(def.title)}</div>
          <div className="text-foreground/80 leading-relaxed">{t(def.body)}</div>
          <div
            aria-hidden="true"
            className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-border"
          />
        </div>
      )}
    </div>
  )
}
