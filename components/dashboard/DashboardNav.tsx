// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Main dashboard sidebar navigation with sections, user avatar, mobile sheet
// ============================================================
import Link from "next/link"
import { useRouter } from "next/router"
import { useSession } from "next-auth/react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useDashboard } from "@/hooks/useDashboard"
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Added DoorOpen icon for Rooms nav item; Coins for room balance badge
// --- AI-MODIFIED (2026-03-31) ---
// Purpose: Added KanbanSquare icon for Boards nav item
// --- AI-MODIFIED (2026-04-04) ---
// Purpose: Added CalendarCheck icon for Scheduled Sessions nav item
// --- AI-MODIFIED (2026-04-23) ---
// Purpose: Add Settings icon for the new dedicated settings page
import {
  BarChart3, Server, CheckSquare, History, Target, Bell,
  Gem, User, Menu, Trophy, ChevronRight, BookOpen, Radio, Crown, PawPrint,
  Volume2, VolumeX, DoorOpen, Coins, Clock, KanbanSquare, CalendarCheck, Shield,
  Settings, Gift, Laptop,
} from "lucide-react"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
import { useUISound } from "@/lib/SoundContext"
// --- AI-MODIFIED (2026-04-03) ---
// Purpose: Theme selector in sidebar
import ThemeSelector from "@/components/dashboard/ThemeSelector"
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-11-03) ---
// Purpose: every visible string through t() (public/locales/en/dashboard.json,
// "sidebar"). Section titles and item labels below are translation keys.
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
}

interface NavSection {
  title: string
  items: NavItem[]
}

// --- AI-MODIFIED (2026-03-14) ---
// Purpose: removed Servers from sections -- it now has its own prominent slot
// --- AI-MODIFIED (2026-11-03) --- title/label values are translation keys (dashboard.json)
const sections: NavSection[] = [
  {
    title: "sidebar.sections.dashboard",
    items: [
      { href: "/dashboard", label: "sidebar.overview", icon: <BarChart3 size={16} /> },
    ],
  },
// --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Add Rooms nav item to Activity section
  {
    title: "sidebar.sections.activity",
    items: [
      { href: "/dashboard/tasks", label: "sidebar.tasks", icon: <CheckSquare size={16} /> },
      // --- AI-MODIFIED (2026-03-31) ---
      // Purpose: Shared kanban boards nav item
      { href: "/dashboard/boards", label: "sidebar.boards", icon: <KanbanSquare size={16} /> },
      // --- END AI-MODIFIED ---
      { href: "/dashboard/history", label: "sidebar.history", icon: <History size={16} /> },
      { href: "/dashboard/goals", label: "sidebar.goals", icon: <Target size={16} /> },
      { href: "/dashboard/reminders", label: "sidebar.reminders", icon: <Bell size={16} /> },
      { href: "/dashboard/rooms", label: "sidebar.rooms", icon: <DoorOpen size={16} /> },
      // --- AI-MODIFIED (2026-03-23) ---
      // Purpose: Voice Time Editor member page link
      { href: "/dashboard/voice-editor", label: "sidebar.voiceEditor", icon: <Clock size={16} /> },
      // --- END AI-MODIFIED ---
      // --- AI-MODIFIED (2026-04-04) ---
      // Purpose: Scheduled Sessions member page link
      { href: "/dashboard/scheduled-sessions", label: "sidebar.schedule", icon: <CalendarCheck size={16} /> },
      // --- END AI-MODIFIED ---
    ],
  },
  // --- END AI-MODIFIED ---
  {
    title: "sidebar.sections.collection",
    items: [
      { href: "/dashboard/gems", label: "sidebar.gems", icon: <Gem size={16} /> },
      { href: "/dashboard/leaderboard", label: "sidebar.leaderboard", icon: <Trophy size={16} /> },
    ],
  },
  {
    title: "sidebar.sections.account",
    items: [
      { href: "/dashboard/profile", label: "sidebar.profile", icon: <User size={16} /> },
      // --- AI-MODIFIED (2026-03-23) ---
      // Purpose: Subscriptions management page link
      { href: "/dashboard/subscriptions", label: "sidebar.subscriptions", icon: <Crown size={16} /> },
      // --- END AI-MODIFIED ---
      // --- AI-MODIFIED (2026-05-15) ---
      // Purpose: Gifts hub -- premium subscriptions you've sent + received.
      { href: "/dashboard/gifts", label: "sidebar.gifts", icon: <Gift size={16} /> },
      // --- END AI-MODIFIED ---
      // --- AI-MODIFIED (2026-05-21) ---
      // Purpose: Manage paired "LionGotchi for Anki" addon devices.
      { href: "/dashboard/anki", label: "sidebar.ankiDevices", icon: <Laptop size={16} /> },
      // --- END AI-MODIFIED ---
      // --- AI-MODIFIED (2026-04-23) ---
      // Purpose: Dedicated settings page (sound, theme, future prefs)
      { href: "/dashboard/settings", label: "sidebar.settings", icon: <Settings size={16} /> },
      // --- END AI-MODIFIED ---
      // --- AI-MODIFIED (2026-04-07) ---
      // Purpose: GDPR privacy dashboard link
      { href: "/dashboard/privacy", label: "sidebar.privacy", icon: <Shield size={16} /> },
      // --- END AI-MODIFIED ---
    ],
  },
  // --- AI-MODIFIED (2026-03-14) ---
  // Purpose: Add Tutorials link to dashboard sidebar
  {
    title: "sidebar.sections.help",
    items: [
      { href: "/tutorials", label: "sidebar.tutorials", icon: <BookOpen size={16} /> },
    ],
  },
  // --- END AI-MODIFIED ---
]
// --- END AI-MODIFIED ---

function NavItemLink({ item, isActive, onClick }: { item: NavItem; isActive: boolean; onClick?: () => void }) {
  // --- AI-MODIFIED (2026-11-03) --- item.label is a translation key
  const { t } = useTranslation("dashboard")
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-04-25) ---
  // Purpose: Premium polish -- focus-visible ring on nav link, smoother active
  // transition, subtle left-edge accent bar on the active item for stronger
  // visual hierarchy without changing layout
  return (
    <Link href={item.href} onClick={onClick}>
      <span
        className={cn(
          "relative flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          isActive
            ? "bg-primary/15 text-primary font-medium"
            : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )}
        aria-current={isActive ? "page" : undefined}
      >
        {isActive && (
          <span aria-hidden="true" className="absolute start-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-e bg-primary" />
        )}
        <span className={cn("flex-shrink-0", isActive ? "opacity-100" : "opacity-70")}>{item.icon}</span>
        {t(item.label)}
      </span>
    </Link>
  )
  // --- END AI-MODIFIED ---
}

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  // --- AI-MODIFIED (2026-11-03) ---
  const { t } = useTranslation("dashboard")
  // --- END AI-MODIFIED ---
  const router = useRouter()
  const { data: session } = useSession()
  // --- AI-MODIFIED (2026-09-10) ---
  // Purpose: Discover the founder's campaign desk; server APIs enforce owner access.
  const isCampaignOwner = (session as any)?.discordId === "757652191656804413"
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-03-20) ---
  // Purpose: Sound toggle state from global context
  const { soundEnabled, setSoundEnabled, playSound } = useUISound()
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-03-13) ---
  // Purpose: add gem balance display in sidebar
  const { data: gemsData } = useDashboard<{ gemBalance: number }>(
    session ? "/api/dashboard/gems" : null
  )
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: live session + private room data for room-aware VIP card and expiry badge
  const { data: liveData } = useDashboard<{
    active: boolean
    session?: { startTime: string; guildName: string }
    pomodoro?: { stage: "focus" | "break"; remainingSeconds: number; stageDurationSeconds: number } | null
    privateRoom?: {
      channelId: string; name: string | null; coinBalance: number
      rentPrice: number; daysRemaining: number; isOwner: boolean
    } | null
  }>(
    session ? "/api/dashboard/live-session" : null,
    { refreshInterval: 30000 }
  )

  const { data: roomsData } = useDashboard<{ hasExpiringRooms: boolean; totalActiveRooms: number }>(
    session ? "/api/dashboard/rooms" : null,
    { refreshInterval: 60000 }
  )

  const hasLiveSession = liveData?.active === true
  const isInPrivateRoom = hasLiveSession && !!liveData?.privateRoom
  const isSessionActive = router.pathname.startsWith("/dashboard/session")
  const hasExpiringRooms = roomsData?.hasExpiringRooms === true
  // --- END AI-MODIFIED ---

  const [navElapsed, setNavElapsed] = useState("")
  const [navRemaining, setNavRemaining] = useState<number | null>(null)
  const [navStage, setNavStage] = useState<"focus" | "break" | null>(null)

  useEffect(() => {
    if (!liveData?.session?.startTime) { setNavElapsed(""); return }
    const update = () => {
      const secs = Math.floor((Date.now() - new Date(liveData.session!.startTime).getTime()) / 1000)
      const h = Math.floor(secs / 3600)
      const m = Math.floor((secs % 3600) / 60)
      setNavElapsed(h > 0 ? `${h}h ${m}m` : `${m}m`)
    }
    update()
    const interval = setInterval(update, 10000)
    return () => clearInterval(interval)
  }, [liveData?.session?.startTime])

  useEffect(() => {
    if (!liveData?.pomodoro) { setNavRemaining(null); setNavStage(null); return }
    setNavRemaining(liveData.pomodoro.remainingSeconds)
    setNavStage(liveData.pomodoro.stage)
  }, [liveData?.pomodoro])

  useEffect(() => {
    if (navRemaining !== null && navRemaining > 0) {
      const interval = setInterval(() => setNavRemaining((r) => r !== null ? Math.max(0, r - 1) : null), 1000)
      return () => clearInterval(interval)
    }
  }, [navRemaining !== null && navRemaining > 0])
  // --- END AI-MODIFIED ---

  return (
    <div className="flex flex-col h-full">
      {/* --- AI-MODIFIED (2026-09-10) --- */}
      {/* Purpose: Keep the owner-only email tool discoverable. */}
      {isCampaignOwner && <div className="px-3 pt-3"><NavItemLink item={{ href: "/dashboard/email-campaigns", label: "sidebar.communityLetters", icon: <Bell size={16} /> }} isActive={router.pathname === "/dashboard/email-campaigns"} onClick={onNavigate} /></div>}
      {/* --- END AI-MODIFIED --- */}
      {session?.user && (
        // --- AI-MODIFIED (2026-04-25) ---
        // Purpose: Premium polish -- meaningful avatar alt text (was empty),
        // subtle hover state on the user block for tactile feedback
        <div className="px-4 py-4 flex items-center gap-3">
          {session.user.image && (
            <img
              src={session.user.image}
              alt={session.user.name ? t("sidebar.avatarAlt", { name: session.user.name }) : t("sidebar.avatarAltNoName")}
              className="w-8 h-8 rounded-full ring-2 ring-border"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {session.user.name}
            </p>
            <p className="text-xs text-muted-foreground">{t("sidebar.dashboardCaption")}</p>
          </div>
        </div>
        // --- END AI-MODIFIED ---
      )}
      {/* --- AI-MODIFIED (2026-03-13) --- */}
      {/* Purpose: gem balance display linking to gems page */}
      {gemsData && (
        <Link href="/dashboard/gems">
          <a className="flex items-center gap-2 px-4 py-2 mx-3 mb-1 rounded-md bg-amber-500/10 text-amber-400 hover:bg-amber-500/15 transition-colors text-sm">
            <Gem size={14} />
            <span className="font-medium">{gemsData.gemBalance.toLocaleString()}</span>
            <span className="text-amber-400/60 text-xs">{t("sidebar.gemsUnit")}</span>
          </a>
        </Link>
      )}
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-03-22) --- */}
      {/* Purpose: Room-aware live session card -- shows room name and balance when in a private room */}
      {hasLiveSession && (
        <div className="px-3 pb-1">
          <Link href="/dashboard/session" onClick={onNavigate}>
            <span
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all cursor-pointer",
                isInPrivateRoom
                  ? isSessionActive
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/25"
                    : "bg-blue-600/15 text-blue-400 hover:bg-blue-600/25"
                  : isSessionActive
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-500/25"
                    : "bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600/25"
              )}
            >
              <span className="relative flex-shrink-0">
                {isInPrivateRoom ? <DoorOpen size={16} /> : <Radio size={16} />}
                {/* --- AI-MODIFIED (2026-04-25) --- */}
                {/* Purpose: motion-safe so reduced-motion users don't get the ping */}
                <span className="absolute -top-0.5 -end-0.5 flex h-2 w-2">
                  <span className={cn(
                    "absolute inline-flex h-full w-full rounded-full opacity-75 motion-safe:animate-ping",
                    isInPrivateRoom ? "bg-blue-400" : "bg-emerald-400"
                  )} />
                  <span className={cn(
                    "relative inline-flex h-2 w-2 rounded-full",
                    isInPrivateRoom ? "bg-blue-400" : "bg-emerald-400"
                  )} />
                </span>
                {/* --- END AI-MODIFIED --- */}
              </span>
              <div className="min-w-0 flex-1">
                <span className="block font-medium leading-tight">
                  {isInPrivateRoom
                    ? (liveData!.privateRoom!.name || t("sidebar.privateRoom"))
                    : t("sidebar.liveSession")
                  }
                </span>
                <span className={cn(
                  "block text-[10px] leading-tight font-normal tabular-nums",
                  isInPrivateRoom
                    ? isSessionActive ? "text-blue-200/70" : "text-blue-400/60"
                    : isSessionActive ? "text-emerald-200/70" : "text-emerald-400/60"
                )}>
                  {navElapsed && <>{navElapsed}</>}
                  {isInPrivateRoom && liveData!.privateRoom && (
                    <>
                      {navElapsed && " · "}
                      <Coins size={9} className="inline mb-px" />{" "}
                      {liveData!.privateRoom!.coinBalance.toLocaleString()}
                      <span className="opacity-60"> ({t("sidebar.daysShort", { count: liveData!.privateRoom!.daysRemaining })})</span>
                    </>
                  )}
                  {navStage && navRemaining !== null && (
                    <>
                      {(navElapsed || isInPrivateRoom) && " · "}
                      {navStage === "focus" ? t("sidebar.focus") : t("sidebar.break")}{" "}
                      {Math.floor(navRemaining / 60)}:{String(navRemaining % 60).padStart(2, "0")}
                    </>
                  )}
                </span>
              </div>
            </span>
          </Link>
        </div>
      )}
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-03-14) --- */}
      {/* Purpose: prominent Servers button styled as a real button with depth and hover feedback */}
      <div className="px-3 py-2">
        <Link href="/dashboard/servers" onClick={onNavigate}>
          <span
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all cursor-pointer",
              "shadow-sm hover:shadow-md",
              router.pathname.startsWith("/dashboard/servers")
                ? "bg-indigo-600 text-white shadow-indigo-500/25 hover:bg-indigo-500"
                : "bg-indigo-600/80 text-indigo-50 hover:bg-indigo-600 shadow-indigo-500/15"
            )}
            aria-current={router.pathname.startsWith("/dashboard/servers") ? "page" : undefined}
          >
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
              <Server size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block font-semibold leading-tight">{t("sidebar.myServers")}</span>
              <span className="block text-[10px] text-indigo-200/70 font-normal leading-tight">
                {t("sidebar.myServersCaption")}
              </span>
            </div>
            <ChevronRight size={16} className="flex-shrink-0 opacity-60 rtl:-scale-x-100" />
          </span>
        </Link>
      </div>
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-03-17) --- */}
      {/* Purpose: LionGotchi pet button so users can find the pet section from the dashboard */}
      <div className="px-3 pb-2">
        <Link href="/pet" onClick={onNavigate}>
          <span
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all cursor-pointer",
              "shadow-sm hover:shadow-md",
              router.pathname.startsWith("/pet")
                ? "bg-amber-500 text-white shadow-amber-500/25 hover:bg-amber-400"
                : "bg-amber-500/80 text-amber-50 hover:bg-amber-500 shadow-amber-500/15"
            )}
          >
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
              <PawPrint size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block font-semibold leading-tight">LionGotchi</span>
              <span className="block text-[10px] text-amber-200/70 font-normal leading-tight">
                {t("sidebar.petCaption")}
              </span>
            </div>
            <ChevronRight size={16} className="flex-shrink-0 opacity-60 rtl:-scale-x-100" />
          </span>
        </Link>
      </div>
      {/* --- END AI-MODIFIED --- */}
      <Separator />
      <ScrollArea className="flex-1 px-3 py-3">
        {/* --- AI-MODIFIED (2026-03-17) --- */}
        {/* Purpose: Highlighted LionHeart supporter link at top of nav for visibility */}
        <div className="mb-3">
          <Link href="/dashboard/supporter" onClick={onNavigate}>
            <span
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                "bg-gradient-to-r from-rose-500/10 via-pink-500/10 to-purple-500/10",
                "border border-rose-500/20",
                router.pathname.startsWith("/dashboard/supporter")
                  ? "text-rose-300 border-rose-400/40 from-rose-500/20 via-pink-500/20 to-purple-500/20"
                  : "text-rose-400/80 hover:text-rose-300 hover:border-rose-400/30 hover:from-rose-500/15 hover:via-pink-500/15 hover:to-purple-500/15"
              )}
              aria-current={router.pathname.startsWith("/dashboard/supporter") ? "page" : undefined}
            >
              <Crown size={16} className="flex-shrink-0" />
              <span className="font-medium">LionHeart</span>
              <span className="ms-auto text-[10px] opacity-60">{t("sidebar.supporter")}</span>
            </span>
          </Link>
        </div>
        {/* --- END AI-MODIFIED --- */}
        {/* --- AI-MODIFIED (2026-03-22) --- */}
        {/* Purpose: Add expiry warning badge to Rooms nav item */}
        {sections.map((section) => (
          <div key={section.title} className="mb-4">
            <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
              {t(section.title)}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = item.href === "/dashboard"
                  ? router.pathname === "/dashboard"
                  : router.pathname.startsWith(item.href)
                const showRoomBadge = item.href === "/dashboard/rooms" && hasExpiringRooms
                return (
                  <div key={item.href} className="relative">
                    <NavItemLink
                      item={item}
                      isActive={isActive}
                      onClick={onNavigate}
                    />
                    {showRoomBadge && (
                      // --- AI-MODIFIED (2026-04-25) ---
                      // Purpose: motion-safe ping for reduced-motion users
                      <span className="absolute end-3 top-1/2 -translate-y-1/2 flex h-2 w-2" aria-label={t("sidebar.roomsExpiring")}>
                        <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 motion-safe:animate-ping" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
                      </span>
                      // --- END AI-MODIFIED ---
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
        {/* --- END AI-MODIFIED --- */}
      </ScrollArea>
      {/* --- AI-MODIFIED (2026-04-03) --- */}
      {/* Purpose: Theme selector and sound toggle at bottom of nav */}
      <div className="px-3 py-3 border-t border-border/40 space-y-0.5">
        <ThemeSelector />
        {/* --- AI-MODIFIED (2026-04-25) --- */}
        {/* Purpose: aria-pressed + role=switch + focus-visible ring for proper a11y */}
        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled
            setSoundEnabled(next)
            if (next) playSound('toggleOn')
          }}
          role="switch"
          aria-checked={soundEnabled}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
            soundEnabled
              ? "text-muted-foreground hover:text-foreground hover:bg-accent"
              : "text-muted-foreground/50 hover:text-muted-foreground hover:bg-accent"
          )}
          aria-label={soundEnabled ? t("sidebar.muteSounds") : t("sidebar.enableSounds")}
          title={soundEnabled ? t("sidebar.muteSounds") : t("sidebar.enableSounds")}
        >
          <span className="flex-shrink-0 opacity-70">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </span>
          <span>{soundEnabled ? t("sidebar.soundsOn") : t("sidebar.soundsOff")}</span>
        </button>
        {/* --- END AI-MODIFIED --- */}
      </div>
      {/* --- END AI-MODIFIED --- */}
    </div>
  )
}

export default function DashboardNav() {
  // --- AI-MODIFIED (2026-11-03) ---
  const { t } = useTranslation("dashboard")
  // --- END AI-MODIFIED ---
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden lg:flex flex-col w-56 flex-shrink-0 sticky top-6 self-start border-e border-border/40 h-[calc(100vh-3rem)]" aria-label={t("sidebar.navLabel")}>
        <NavContent />
      </nav>

      {/* --- AI-MODIFIED (2026-03-24) --- */}
      {/* Purpose: Standardize mobile trigger position to z-50 */}
      {/* Mobile trigger — positioned below the sticky Header (h-14 = 56px) */}
      <div className="fixed top-16 start-4 z-50 lg:hidden">
      {/* --- END AI-MODIFIED --- */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="bg-card shadow-lg" aria-label={t("sidebar.openNav")}>
              <Menu size={18} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>{t("sidebar.navTitle")}</SheetTitle>
            </SheetHeader>
            <NavContent onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
