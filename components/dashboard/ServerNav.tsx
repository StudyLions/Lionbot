// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Server navigation sidebar with grouped links and permission awareness
// ============================================================
import Link from "next/link"
import { useRouter } from "next/router"
import { useState, useEffect, useMemo } from "react" // AI-MODIFIED (2026-11-03): useMemo for the translated search items
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"
// --- AI-MODIFIED (2026-03-20) ---
// Purpose: add Sparkles icon for supporter perk highlight + Volume2/VolumeX for sound toggle
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: add Pin icon for sticky messages nav link
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: add DoorOpen icon for Private Rooms nav link + Search/X for sidebar search
// --- AI-MODIFIED (2026-03-25) ---
// Purpose: add Bug and MessageSquareWarning icons for Advanced section
// --- AI-MODIFIED (2026-04-20) ---
// Purpose: add MonitorPlay icon for new Screen Channels nav link
// --- AI-MODIFIED (2026-04-29) ---
// Purpose: add CheckSquare icon for the renamed "Setup Checklist" nav entry
import {
  BarChart3, Users, Shield, Coins, Settings, Trophy,
  ShoppingBag, ListChecks, Calendar, Timer, Video,
  Wand2, ArrowLeft, Menu, Server, Paintbrush, Sparkles,
  Volume2, VolumeX, PawPrint, Crown, Pin, DoorOpen,
  Search, X, Clock, Bug, MessageSquareWarning, Type,
  ShieldAlert, MonitorPlay, CheckSquare,
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Globe icon for "Feature Your Server" listing nav link
  Globe,
  // --- END AI-MODIFIED ---
} from "lucide-react"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
import { useUISound } from "@/lib/SoundContext"
// --- AI-MODIFIED (2026-04-03) ---
// Purpose: Theme selector in sidebar
import ThemeSelector from "@/components/dashboard/ThemeSelector"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: global search command palette and sidebar search
import CommandPalette from "@/components/dashboard/search/CommandPalette"
import { getSearchItems } from "@/components/dashboard/search/searchRegistry"
import { useSearch, flatResults, hasResults } from "@/components/dashboard/search/useSearch"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-05-01) ---
// Purpose: Feature-flag the not-yet-shipped "Feature Your Server" sidebar link.
import { SERVERS_DIRECTORY_ENABLED } from "@/constants/FeatureFlags"
// --- END AI-MODIFIED ---

interface ServerNavProps {
  serverId: string
  serverName: string
  isAdmin?: boolean
  isMod?: boolean
}

// --- AI-MODIFIED (2026-03-14) ---
// Purpose: add supporterPerk flag for cosmetic feature highlighting
interface NavLink {
  href: string
  label: string
  icon: React.ReactNode
  supporterPerk?: boolean
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-22) ---
// Purpose: add premium flag so entire sections can have distinct amber/gold styling
interface NavSection {
  title: string
  links: NavLink[]
  premium?: boolean
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-11-03) --- titles and labels are translation keys (server.json "sidebar"), translated where rendered
function buildSections(isAdmin: boolean, isMod: boolean): NavSection[] {
  // --- AI-MODIFIED (2026-03-23) ---
  // Purpose: Add Shop link visible to all members in the Overview section
  const sections: NavSection[] = [
    { title: "sidebar.sections.overview", links: [
      { href: "", label: "sidebar.dashboard", icon: <BarChart3 size={16} /> },
      { href: "/shop", label: "sidebar.shop", icon: <ShoppingBag size={16} /> },
    ]},
  ]
  // --- END AI-MODIFIED ---

  if (isMod || isAdmin) {
    sections.push({
      title: "sidebar.sections.management",
      links: [
        { href: "/members", label: "sidebar.members", icon: <Users size={16} /> },
        { href: "/moderation", label: "sidebar.moderation", icon: <Shield size={16} /> },
        { href: "/economy", label: "sidebar.economy", icon: <Coins size={16} /> },
        // --- AI-MODIFIED (2026-03-22) ---
        // Purpose: Private Rooms admin panel in Management section
        { href: "/rooms", label: "sidebar.privateRooms", icon: <DoorOpen size={16} /> },
        // --- END AI-MODIFIED ---
      ],
    })
  }

  if (isAdmin) {
    sections.push({
      title: "sidebar.sections.configuration",
      links: [
        { href: "/settings", label: "sidebar.settings", icon: <Settings size={16} /> },
        { href: "/ranks", label: "sidebar.ranks", icon: <Trophy size={16} /> },
        // --- AI-MODIFIED (2026-03-23) ---
        // Purpose: Leaderboard configuration page in Configuration section
        { href: "/leaderboard", label: "sidebar.leaderboard", icon: <BarChart3 size={16} /> },
        // --- END AI-MODIFIED ---
        // --- AI-MODIFIED (2026-03-23) ---
        // Purpose: Shop link moved to Overview section (visible to all members), removed from admin-only Configuration
        // --- Original code (commented out for rollback) ---
        // { href: "/shop", label: "sidebar.shop", icon: <ShoppingBag size={16} /> },
        // --- End original code ---
        // --- END AI-MODIFIED ---
        { href: "/rolemenus", label: "sidebar.roleMenus", icon: <ListChecks size={16} /> },
        { href: "/liongotchi", label: "sidebar.petSettings", icon: <PawPrint size={16} /> },
      ],
    })
    sections.push({
      title: "sidebar.sections.features",
      links: [
        { href: "/schedule", label: "sidebar.schedule", icon: <Calendar size={16} /> },
        { href: "/pomodoro", label: "sidebar.pomodoro", icon: <Timer size={16} /> },
        { href: "/videochannels", label: "sidebar.videoChannels", icon: <Video size={16} /> },
        // --- AI-MODIFIED (2026-04-20) ---
        // Purpose: New dashboard page for screen-share channel config
        // (mirrors Video Channels). Built for support ticket #0037 so
        // admins can disable auto-blacklisting without slash commands.
        { href: "/screenchannels", label: "sidebar.screenChannels", icon: <MonitorPlay size={16} /> },
        // --- END AI-MODIFIED ---
        // --- AI-REPLACED (2026-04-29) ---
        // Reason: Old wizard moved to deprecated "Guided tour" mode. Primary
        //         setup flow is now the Setup Checklist widget on the overview.
        //         Deep-linking with ?setup=open auto-expands the checklist UI.
        // --- Original code (commented out for rollback) ---
        // { href: "/setup", label: "sidebar.setupWizard", icon: <Wand2 size={16} /> },
        // --- End original code ---
        { href: "?setup=open", label: "sidebar.setupChecklist", icon: <CheckSquare size={16} /> },
        // --- END AI-REPLACED ---
      ],
    })
    // --- AI-MODIFIED (2026-03-22) ---
    // Purpose: Dedicated premium section with amber styling for paid features
    sections.push({
      title: "sidebar.sections.premiumFeatures",
      premium: true,
      links: [
        // --- AI-MODIFIED (2026-04-01) ---
        // Purpose: Rename "Branding" to "Visual Branding" and add Text Branding nav link
        { href: "/branding", label: "sidebar.visualBranding", icon: <Paintbrush size={16} />, supporterPerk: true },
        { href: "/text-branding", label: "sidebar.textBranding", icon: <Type size={16} />, supporterPerk: true },
        // --- END AI-MODIFIED ---
        { href: "/leaderboard-autopost", label: "sidebar.leaderboard", icon: <Trophy size={16} />, supporterPerk: true },
        { href: "/ambient-sounds", label: "sidebar.ambientSounds", icon: <Volume2 size={16} />, supporterPerk: true },
        // --- AI-MODIFIED (2026-03-22) ---
        // Purpose: Sticky messages premium feature nav link
        { href: "/sticky-messages", label: "sidebar.stickyMessages", icon: <Pin size={16} />, supporterPerk: true },
        // --- END AI-MODIFIED ---
        // --- AI-MODIFIED (2026-03-23) ---
        // Purpose: Voice Time Editor premium feature nav link
        { href: "/voice-time-editor", label: "sidebar.voiceTimeEditor", icon: <Clock size={16} />, supporterPerk: true },
        // --- END AI-MODIFIED ---
        // --- AI-MODIFIED (2026-04-06) ---
        // Purpose: Anti AFK System premium feature nav link
        { href: "/anti-afk", label: "sidebar.antiAfkSystem", icon: <ShieldAlert size={16} />, supporterPerk: true },
        // --- END AI-MODIFIED ---
        // --- AI-MODIFIED (2026-05-01) ---
        // Purpose: "Feature Your Server" premium feature nav link -- sets up the
        // public profile page at /servers/[slug]. Hidden behind the
        // SERVERS_DIRECTORY_ENABLED flag while the editor studio is paused.
        ...(SERVERS_DIRECTORY_ENABLED
          ? [{ href: "/listing", label: "sidebar.featureYourServer", icon: <Globe size={16} />, supporterPerk: true }]
          : []),
        // --- END AI-MODIFIED ---
      ],
    })
    // --- END AI-MODIFIED ---
    // --- AI-REPLACED (2026-03-22) ---
    // Reason: Pet Settings moved into Configuration section above
    // What the new code does better: reduces sidebar clutter by grouping under Configuration
    // --- Original code (commented out for rollback) ---
    // sections.push({
    //   title: "sidebar.sections.liongotchi",
    //   links: [
    //     { href: "/liongotchi", label: "sidebar.petSettings", icon: <PawPrint size={16} /> },
    //   ],
    // })
    // --- End original code ---
    // --- END AI-REPLACED ---
    // --- AI-MODIFIED (2026-03-25) ---
    // Purpose: Advanced section with Debug Info page and Report a Bug external link
    sections.push({
      title: "sidebar.sections.advanced",
      links: [
        { href: "/debug-info", label: "sidebar.debugInfo", icon: <Bug size={16} /> },
        { href: "https://discord.gg/the-study-lions-780195610154237993", label: "sidebar.reportABug", icon: <MessageSquareWarning size={16} /> },
      ],
    })
    // --- END AI-MODIFIED ---
  }

  return sections
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Added isAdmin/isMod props, sidebar search input, inline search results, and premium badge
import { useDashboard } from "@/hooks/useDashboard"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface SubStatusData {
  hasSubscription: boolean
  isPremium: boolean
  premiumUntil: string | null
  subscription: {
    plan: string
    status: string
  } | null
}

function NavContent({ serverId, serverName, sections, isAdmin, isMod, onNavigate, onOpenPalette }: {
  serverId: string
  serverName: string
  sections: NavSection[]
  isAdmin: boolean
  isMod: boolean
  onNavigate?: () => void
  onOpenPalette?: () => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const router = useRouter()
  const basePath = `/dashboard/servers/${serverId}`
  // --- AI-MODIFIED (2026-03-20) ---
  const { soundEnabled, setSoundEnabled, playSound } = useUISound()
  // --- END AI-MODIFIED ---
  const [sidebarQuery, setSidebarQuery] = useState("")
  const { data: subData } = useDashboard<SubStatusData>(
    serverId ? `/api/dashboard/servers/${serverId}/subscription` : null,
    { revalidateOnFocus: false }
  )

  // AI-MODIFIED (2026-11-03): items come back translated (title, description, page)
  const searchItems = useMemo(() => getSearchItems(isAdmin, isMod, t), [isAdmin, isMod, t])
  const grouped = useSearch(sidebarQuery, searchItems)
  const flat = flatResults(grouped)
  const isSearching = sidebarQuery.trim().length > 0

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4">
        <Link href="/dashboard/servers" onClick={onNavigate}>
          <span className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 mb-3">
            <ArrowLeft className="rtl:-scale-x-100" size={12} />
            {t("NavContent.allServers")}
          </span>
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
            <Server size={14} className="text-primary" />
          </div>
          <p className="text-sm font-semibold text-foreground truncate">{serverName}</p>
        </div>
        {/* --- AI-MODIFIED (2026-03-22) --- */}
        {/* Purpose: Show premium badge when active, or "Get Premium" hint when not */}
        {subData?.isPremium ? (
          <div className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20">
            <Crown size={11} className="text-amber-400" />
            <Trans t={t} i18nKey="NavContent.premium" components={{ c0: <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wide" /> }} />
            {subData.subscription?.status === "CANCELLING" && (
              <span className="text-[9px] text-amber-400/60 ms-auto">{t("NavContent.ends", { value: subData.premiumUntil ? new Date(subData.premiumUntil).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "" })}</span>
            )}
          </div>
        ) : subData && !subData.isPremium ? (
          // --- AI-MODIFIED (2026-04-25) ---
          // Purpose: Premium polish -- focus-visible ring on Get Premium link
          <Link href={`/dashboard/servers/${serverId}/settings`}>
            <a className="mt-2 flex items-center gap-1.5 px-2 py-1 rounded-md bg-card border border-border hover:border-amber-500/30 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background">
              <Crown size={11} className="text-muted-foreground" />
              <Trans t={t} i18nKey="NavContent.getPremium" components={{ c0: <span className="text-[10px] font-medium text-muted-foreground hover:text-amber-400 transition-colors" /> }} />
            </a>
          </Link>
          // --- END AI-MODIFIED ---
        ) : null}
        {/* --- END AI-MODIFIED --- */}
      </div>
      <div className="px-3 pb-1">
        {/* --- AI-MODIFIED (2026-04-25) --- */}
        {/* Purpose: Premium polish -- bigger search input (py-2 instead of 1.5) for
            comfortable touch targets, focus-color icon, focus-visible rings on
            both the input and the inline buttons, aria-label on Ctrl+K shortcut */}
        <div className="relative group">
          <Search size={13} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/50 transition-colors group-focus-within:text-primary" />
          <input
            type="text"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder={t("NavContent.findSettings")}
            aria-label={t("NavContent.findSettingsInThisServer")}
            className="w-full bg-accent/30 border border-border/40 text-foreground text-xs rounded-md ps-8 pe-16 py-2 placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring focus:bg-accent/50 transition-[box-shadow,background-color]"
          />
          {isSearching ? (
            <button
              type="button"
              onClick={() => setSidebarQuery("")}
              aria-label={t("NavContent.clearSearch")}
              className="absolute end-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-5 w-5 rounded text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={12} />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label={t("NavContent.openCommandPaletteCtrlK")}
              className="absolute end-1.5 top-1/2 -translate-y-1/2 text-[9px] font-mono text-muted-foreground/35 bg-accent/50 border border-border/30 rounded px-1 py-0.5 hover:text-muted-foreground/60 hover:bg-accent/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title={t("NavContent.openCommandPalette")}
            >
              {t("NavContent.ctrlK")}
            </button>
          )}
        </div>
        {/* --- END AI-MODIFIED --- */}
      </div>
      <Separator />
      <ScrollArea className="flex-1 px-3 py-3">
        {isSearching ? (
          hasResults(grouped) ? (
            <div className="space-y-1">
              {flat.map((item) => {
                const fullPath = basePath + item.route + (item.section ? `?section=${item.section}` : "")
                return (
                  <Link key={item.id} href={fullPath} onClick={onNavigate}>
                    <span className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                      <span className="flex-shrink-0 opacity-60">
                        <Search size={13} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-medium truncate">{item.title}</span>
                        <span className="block text-[10px] text-muted-foreground/50 truncate">{item.page}{item.section ? ` \u203A ${item.title}` : ""}</span>
                      </span>
                      {item.premium && <Sparkles size={10} className="text-amber-400/50 flex-shrink-0" />}
                    </span>
                  </Link>
                )
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground/40 text-center py-6">
              {t("NavContent.noResultsFor", { sidebarQuery })}
            </p>
          )
        ) : (
        sections.map((section) => (
          <div key={section.title} className="mb-4">
            {/* --- AI-MODIFIED (2026-03-22) --- */}
            {/* Purpose: Amber/gold styling for premium section headers */}
            <p className={cn(
              "px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider",
              section.premium
                ? "text-amber-400/70 flex items-center gap-1.5"
                : "text-muted-foreground/60"
            )}>
              {section.premium && <Crown size={10} className="text-amber-400/50" />}
              {t(section.title)}
            </p>
            {/* --- END AI-MODIFIED --- */}
            <div className="space-y-0.5">
              {section.links.map((link) => {
                // --- AI-MODIFIED (2026-03-25) ---
                // Purpose: Support external links (e.g. Report a Bug) that open in new tab
                const isExternal = link.href.startsWith("http")
                const fullPath = isExternal ? link.href : basePath + link.href
                const isActive = isExternal ? false : link.href === ""
                  ? router.asPath === fullPath || router.asPath === fullPath + "/"
                  : router.asPath.startsWith(fullPath)
                // --- AI-MODIFIED (2026-04-25) ---
                // Purpose: Premium polish -- focus-visible ring + inset accent bar on active items
                const linkClassName = cn(
                  "relative flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                  isActive
                    ? link.supporterPerk
                      ? "bg-amber-500/15 text-amber-400 font-medium"
                      : "bg-primary/15 text-primary font-medium"
                    : link.supporterPerk
                      ? "text-amber-400/70 hover:text-amber-400 hover:bg-amber-500/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                )
                // --- END AI-MODIFIED ---
                if (isExternal) {
                  return (
                    <a key={link.href} href={fullPath} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                      <span className="flex-shrink-0 opacity-70">{link.icon}</span>
                      <span className="flex-1">{t(link.label)}</span>
                    </a>
                  )
                }
                // --- END AI-MODIFIED ---
                // --- AI-MODIFIED (2026-03-14) ---
                // Purpose: supporter perk visual highlight for cosmetic features
                return (
                  <Link key={link.href} href={fullPath} onClick={onNavigate}>
                    <span
                      className={linkClassName}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span className="flex-shrink-0 opacity-70">{link.icon}</span>
                      <span className="flex-1">{t(link.label)}</span>
                      {link.supporterPerk && (
                        <Sparkles size={12} className="text-amber-400/60 flex-shrink-0" />
                      )}
                    </span>
                  </Link>
                )
                // --- END AI-MODIFIED ---
              })}
            </div>
          </div>
        ))
        )}
      </ScrollArea>
      {/* --- AI-MODIFIED (2026-04-03) --- */}
      {/* Purpose: Theme selector and sound toggle at bottom of server nav */}
      {/* --- AI-MODIFIED (2026-04-25) --- */}
      {/* Purpose: Premium polish -- aria-label + role=switch on sound toggle for screen readers,
          focus-visible ring, type=button to avoid form submit edge cases */}
      <div className="px-3 py-3 border-t border-border/40 space-y-0.5">
        <ThemeSelector />
        <button
          type="button"
          role="switch"
          aria-checked={soundEnabled}
          aria-label={soundEnabled ? t("NavContent.muteUiSounds") : t("NavContent.enableUiSounds")}
          onClick={() => {
            const next = !soundEnabled
            setSoundEnabled(next)
            if (next) playSound('toggleOn')
          }}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
            soundEnabled
              ? "text-muted-foreground hover:text-foreground hover:bg-accent"
              : "text-muted-foreground/50 hover:text-muted-foreground hover:bg-accent"
          )}
          title={soundEnabled ? t("NavContent.muteUiSounds") : t("NavContent.enableUiSounds")}
        >
          <span className="flex-shrink-0 opacity-70">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </span>
          <span>{soundEnabled ? t("NavContent.soundsOn") : t("NavContent.soundsOff")}</span>
        </button>
      </div>
      {/* --- END AI-MODIFIED --- */}
      {/* --- END AI-MODIFIED --- */}
    </div>
  )
}

// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Added command palette state, Ctrl+K listener, and pass isAdmin/isMod to NavContent
export default function ServerNav({ serverId, serverName, isAdmin = false, isMod = false }: ServerNavProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [open, setOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const sections = buildSections(isAdmin, isMod)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden lg:flex flex-col w-56 flex-shrink-0 sticky top-6 self-start border-e border-border/40 h-[calc(100vh-3rem)]" aria-label={t("ServerNav.serverNavigation")}>
        <NavContent serverId={serverId} serverName={serverName} sections={sections} isAdmin={isAdmin} isMod={isMod} onOpenPalette={() => setPaletteOpen(true)} />
      </nav>

      {/* --- AI-MODIFIED (2026-03-24) --- */}
      {/* Purpose: Standardize mobile trigger to top-16 left-4 z-50 (consistent with DashboardNav/PetNav) */}
      {/* Mobile trigger */}
      <div className="fixed top-16 start-4 z-50 lg:hidden">
      {/* --- END AI-MODIFIED --- */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="bg-card shadow-lg">
              <Menu size={18} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>{t("ServerNav.serverNavigation2")}</SheetTitle>
            </SheetHeader>
            <NavContent
              serverId={serverId}
              serverName={serverName}
              sections={sections}
              isAdmin={isAdmin}
              isMod={isMod}
              onNavigate={() => setOpen(false)}
              onOpenPalette={() => { setOpen(false); setPaletteOpen(true) }}
            />
          </SheetContent>
        </Sheet>
      </div>

      <CommandPalette
        serverId={serverId}
        isAdmin={isAdmin}
        isMod={isMod}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
      />
    </>
  )
}
// --- END AI-MODIFIED ---
