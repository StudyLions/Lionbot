// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-29
// Purpose: Collapsible "Power user" footer for the Setup Checklist.
//          Surfaces the high-impact settings the legacy wizard never touched
//          but most admins didn't know existed (untracked channels alone is
//          worth a 10x rewards-fairness improvement on most servers).
//
//          Each row is a one-sentence explanation + a link to the dedicated
//          settings page. Renders below the 8 main task list inside the widget.
// ============================================================
import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import {
  EyeOff,
  UserPlus,
  Video,
  ListTodo,
  ShoppingBag,
  Award,
  Brush,
  Moon,
  Pin,
} from "lucide-react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-overview.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface PowerLink {
  href: string
  title: string
  blurb: string
  icon: LucideIcon
}

// --- AI-MODIFIED (2026-11-03) --- title/blurb are translation keys (server-overview.json "PowerUserSection.links"), translated where rendered
const buildLinks = (guildId: string): PowerLink[] => [
  {
    href: `/dashboard/servers/${guildId}/settings#untracked`,
    title: "PowerUserSection.links.untrackedChannels.title",
    blurb: "PowerUserSection.links.untrackedChannels.blurb",
    icon: EyeOff,
  },
  {
    href: `/dashboard/servers/${guildId}/settings#autoroles`,
    title: "PowerUserSection.links.autoroles.title",
    blurb: "PowerUserSection.links.autoroles.blurb",
    icon: UserPlus,
  },
  {
    href: `/dashboard/servers/${guildId}/videochannels`,
    title: "PowerUserSection.links.videoChannels.title",
    blurb: "PowerUserSection.links.videoChannels.blurb",
    icon: Video,
  },
  {
    href: `/dashboard/servers/${guildId}/role-menus`,
    title: "PowerUserSection.links.roleMenus.title",
    blurb: "PowerUserSection.links.roleMenus.blurb",
    icon: ListTodo,
  },
  {
    href: `/dashboard/servers/${guildId}/shop`,
    title: "PowerUserSection.links.shop.title",
    blurb: "PowerUserSection.links.shop.blurb",
    icon: ShoppingBag,
  },
  {
    href: `/dashboard/servers/${guildId}/ranks`,
    title: "PowerUserSection.links.ranks.title",
    blurb: "PowerUserSection.links.ranks.blurb",
    icon: Award,
  },
  {
    href: `/dashboard/servers/${guildId}/branding`,
    title: "PowerUserSection.links.branding.title",
    blurb: "PowerUserSection.links.branding.blurb",
    icon: Brush,
  },
  {
    href: `/dashboard/servers/${guildId}/anti-afk`,
    title: "PowerUserSection.links.antiAfk.title",
    blurb: "PowerUserSection.links.antiAfk.blurb",
    icon: Moon,
  },
  {
    href: `/dashboard/servers/${guildId}/sticky-messages`,
    title: "PowerUserSection.links.stickyMessages.title",
    blurb: "PowerUserSection.links.stickyMessages.blurb",
    icon: Pin,
  },
]
// --- END AI-MODIFIED ---

interface Props {
  guildId: string
}

export default function PowerUserSection({ guildId }: Props) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-overview")
  const [open, setOpen] = useState(false)
  const links = buildLinks(guildId)

  return (
    <div className="border-t border-border/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-6 py-3 min-h-[44px] text-start hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-expanded={open}
      >
        <div>
          <div className="text-sm font-medium text-foreground/90">{t("PowerUserSection.powerUserSettings")}</div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("PowerUserSection.lessCommonKnobsMostServers")}
          </p>
        </div>
        {open ? (
          <ChevronDown size={16} className="text-muted-foreground shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight size={16} className="text-muted-foreground shrink-0 rtl:-scale-x-100" aria-hidden="true" />
        )}
      </button>
      {open && (
        <ul role="list" className="grid gap-1 px-3 sm:px-4 pb-4">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <link.icon size={16} className="text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground/90 leading-tight">
                    {t(link.title)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{t(link.blurb)}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
