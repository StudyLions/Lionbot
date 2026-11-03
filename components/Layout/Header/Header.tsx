// --- AI-MODIFIED (2026-03-14) ---
// Purpose: Header redesign - branded logo with "by Ari Horesh", Radix DropdownMenu for user account,
// CTA button hierarchy (Invite Bot primary, Donate accent), sectioned mobile Sheet,
// mobile hamburger hidden on dashboard pages to prevent conflict with DashboardNav
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  Menu,
  ExternalLink,
  Diamond,
  LogIn,
  LogOut,
  LayoutDashboard,
  User,
  Globe,
  Home,
  Palette,
  BookOpen,
  Bot,
  // --- AI-MODIFIED (2026-03-15) ---
  // Purpose: icon for Support nav link
  HelpCircle,
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-03-24) ---
  // Purpose: GraduationCap icon for "How to Use" nav link
  GraduationCap,
  // --- END AI-MODIFIED ---
  Sparkles,
  ChevronDown,
  // --- AI-MODIFIED (2026-06-02) --- icon for the new "Anki Addon" nav link
  Download,
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-04-30) ---
  // Purpose: Compass icon for new "Servers" directory link
  Compass,
  // --- END AI-MODIFIED ---
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// --- AI-REPLACED (2026-09-10) ---
// Purpose: Use the existing shared announcement slot for Leo's server fundraiser.
// Original Gift Premium banner preserved for rollback:
// import Banner from "@/components/Layout/Header/Banner";
import Banner from "@/components/Layout/Header/FundraiserBanner";
// --- END AI-REPLACED ---
// --- AI-MODIFIED (2026-05-01) ---
// Purpose: Feature-flag the not-yet-shipped "Servers" directory link.
import { SERVERS_DIRECTORY_ENABLED } from "@/constants/FeatureFlags";
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-11-03) ---
// Purpose: every visible string through t() (public/locales/en/common.json)
// and the language picker in the header bar.
import { useTranslation } from "next-i18next";
import LanguagePicker from "@/components/i18n/LanguagePicker";
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-15) ---
// Purpose: added Support link to Discord server
const SUPPORT_URL = "https://discord.gg/the-study-lions-780195610154237993";

// --- AI-MODIFIED (2026-03-24) ---
// Purpose: Added Guides link, "How to Use" tutorials link, reordered nav
// --- Original code (commented out for rollback) ---
// const NAV_LINKS = [
//   { label: "Home", href: "/", icon: Home, matchExact: true },
//   { label: "Features", href: "/features", icon: Sparkles },
//   { label: "Skins", href: "/skins", icon: Palette },
//   { label: "Tutorials", href: "/tutorials", icon: BookOpen },
//   { label: "Support", href: SUPPORT_URL, icon: HelpCircle, external: true },
// ];
// --- End original code ---
// --- AI-MODIFIED (2026-04-05) ---
// Purpose: Restructured nav — "Guides" dropdown (How to Use + Articles), removed Skins, added Updates
// --- AI-MODIFIED (2026-11-03) --- labels are translation keys (common.json), see t() below
type NavLink = {
  labelKey: string;
  href: string;
  icon: React.ElementType;
  matchExact?: boolean;
  external?: boolean;
  // --- AI-MODIFIED (2026-06-02) --- small NEW / BETA pills on a nav item
  badges?: ("NEW" | "BETA")[];
  // --- END AI-MODIFIED ---
  children?: { labelKey: string; href: string; icon: React.ElementType; external?: boolean }[];
};
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-06-02) ---
// Tiny pill rendered next to a nav label to flag experimental features.
function NavBadge({ kind }: { kind: "NEW" | "BETA" }) {
  // --- AI-MODIFIED (2026-11-03) --- translated badge text
  const { t } = useTranslation("common");
  // --- END AI-MODIFIED ---
  return (
    <span
      className={cn(
        "ml-1 inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide",
        kind === "NEW"
          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
          : "bg-amber-500/15 text-amber-400 border-amber-500/30"
      )}
    >
      {kind === "NEW" ? t("nav.badgeNew") : t("nav.badgeBeta")}
    </span>
  );
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Top-level "Features" link replaced by "Servers" (premium directory).
//   Features moved into the Guides dropdown so existing /features content
//   remains discoverable without taking up scarce header real estate.
// --- Original code (commented out for rollback) ---
// const NAV_LINKS: NavLink[] = [
//   { label: "Home", href: "/", icon: Home, matchExact: true },
//   { label: "Features", href: "/features", icon: Sparkles },
//   {
//     label: "Guides",
//     href: "/guides",
//     icon: BookOpen,
//     children: [
//       { label: "How to Use", href: "/tutorials", icon: GraduationCap },
//       { label: "Articles", href: "/guides", icon: BookOpen },
//     ],
//   },
//   { label: "Updates", href: "/timeline", icon: Sparkles },
//   { label: "Support", href: SUPPORT_URL, icon: HelpCircle, external: true },
// ];
// --- End original code ---
// --- AI-MODIFIED (2026-05-01) ---
// Purpose: Build NAV_LINKS dynamically so the "Servers" link can be hidden
// behind SERVERS_DIRECTORY_ENABLED while we finish the editor studio.
// Re-enabling the feature is a one-line flip in constants/FeatureFlags.ts.
// --- AI-MODIFIED (2026-11-03) --- label -> labelKey (English text now in public/locales/en/common.json)
const NAV_LINKS: NavLink[] = [
  { labelKey: "nav.home", href: "/", icon: Home, matchExact: true },
  ...(SERVERS_DIRECTORY_ENABLED
    ? [{ labelKey: "nav.servers", href: "/servers", icon: Compass }]
    : []),
  {
    labelKey: "nav.guides",
    href: "/guides",
    icon: BookOpen,
    children: [
      { labelKey: "nav.howToUse", href: "/tutorials", icon: GraduationCap },
      { labelKey: "nav.articles", href: "/guides", icon: BookOpen },
      { labelKey: "nav.features", href: "/features", icon: Sparkles },
    ],
  },
  { labelKey: "nav.updates", href: "/timeline", icon: Sparkles },
  // --- AI-MODIFIED (2026-06-06) ---
  // Anki addon entry HIDDEN from the main nav pre-launch (Ari): the backend is
  // deployed but we don't want users discovering/downloading the addon yet.
  // Restore this line (and the user-menu item below) to re-surface it.
  // { label: "Anki Addon", href: "/anki/download", icon: Download, badges: ["NEW", "BETA"] },
  // --- END AI-MODIFIED ---
  { labelKey: "nav.support", href: SUPPORT_URL, icon: HelpCircle, external: true },
];
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-20) ---
// Purpose: Updated invite URL to include applications.commands scope for slash commands
// --- Original code (commented out for rollback) ---
// const INVITE_URL =
//   "https://discordapp.com/api/oauth2/authorize?client_id=889078613817831495&permissions=8&scope=bot";
// --- End original code ---
const INVITE_URL =
  "https://discord.com/oauth2/authorize?client_id=889078613817831495&permissions=1376674495606&scope=bot+applications.commands";
// --- END AI-MODIFIED ---

export default function Header() {
  // --- AI-MODIFIED (2026-11-03) --- every visible string goes through t()
  const { t } = useTranslation("common");
  // --- END AI-MODIFIED ---
  const { data: session } = useSession();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  // --- AI-MODIFIED (2026-04-03) ---
  // Purpose: Include /pet pages so Header's mobile hamburger is hidden (each section has its own nav trigger)
  const isDashboard = router.pathname.startsWith("/dashboard") || router.pathname.startsWith("/pet");
  // --- END AI-MODIFIED ---

  function isActive(href: string, exact?: boolean) {
    return exact ? router.pathname === href : router.pathname.startsWith(href);
  }

  return (
    <div className="sticky top-0 z-50 flex flex-col">
      <header className="w-full border-b border-border bg-background/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-14 px-4 lg:h-16 lg:px-6">
          {/* Brand */}
          <Link href="/">
            <a className="flex items-center gap-2.5 group">
              <img
                src="/images/lionbot-avatar.png"
                alt="LionBot"
                className="w-9 h-9 rounded-full ring-2 ring-border group-hover:ring-primary/40 transition-all shadow-sm"
              />
              <div className="flex flex-col">
                <span className="text-lg font-bold text-foreground leading-tight tracking-wide">
                  LionBot
                </span>
                <span className="text-[10px] text-muted-foreground leading-tight font-medium">
                  {t("brand.byline")}
                </span>
              </div>
            </a>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {/* --- AI-MODIFIED (2026-04-05) --- */}
            {/* Purpose: Support dropdown nav items (Guides -> How to Use / Articles) */}
            {NAV_LINKS.map((link) =>
              link.children ? (
                <DropdownMenu key={link.labelKey}>
                  <DropdownMenuTrigger asChild>
                    <button
                      className={cn(
                        "px-3 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1 outline-none",
                        // --- AI-MODIFIED (2026-04-30) ---
                        // Purpose: include /features in the Guides dropdown
                        // active-state since Features is now nested there.
                        isActive("/guides") || isActive("/tutorials") || isActive("/features")
                          ? "text-foreground bg-accent"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                        // --- END AI-MODIFIED ---
                      )}
                    >
                      {t(link.labelKey)}
                      <ChevronDown className="h-3 w-3 opacity-60" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-44">
                    {link.children.map((child) => {
                      const ChildIcon = child.icon;
                      return (
                        <DropdownMenuItem
                          key={child.href}
                          onSelect={() => router.push(child.href)}
                          className="cursor-pointer gap-2.5"
                        >
                          <ChildIcon className="h-4 w-4 text-muted-foreground" />
                          {t(child.labelKey)}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-md text-sm font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-accent/50 inline-flex items-center gap-1"
                >
                  {t(link.labelKey)}
                  <ExternalLink className="h-3 w-3 opacity-50" />
                </a>
              ) : (
                <Link key={link.href} href={link.href}>
                  <a
                    className={cn(
                      "px-3 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center",
                      isActive(link.href, link.matchExact)
                        ? "text-foreground bg-accent"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                    )}
                  >
                    {t(link.labelKey)}
                    {/* --- AI-MODIFIED (2026-06-02) --- */}
                    {link.badges?.map((b) => <NavBadge key={b} kind={b} />)}
                    {/* --- END AI-MODIFIED --- */}
                  </a>
                </Link>
              )
            )}
            {/* --- END AI-MODIFIED --- */}

            {/* Donate — golden accent */}
            <Link href="/donate">
              <a
                className={cn(
                  "px-3 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1.5",
                  isActive("/donate", true)
                    ? "text-amber-400 bg-amber-500/15"
                    : "text-amber-400/80 hover:text-amber-400 hover:bg-amber-500/10"
                )}
              >
                <Diamond className="h-3.5 w-3.5" />
                {t("nav.premium")}
              </a>
            </Link>

            <div className="w-px h-5 bg-border mx-1" aria-hidden="true" />

            {/* Invite Bot — primary CTA */}
            <a
              href={INVITE_URL}
              target="_blank"
              rel="noreferrer"
              className="ml-0.5 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors inline-flex items-center gap-2 shadow-sm shadow-primary/20"
            >
              <Bot className="h-4 w-4" />
              {t("nav.inviteBot")}
            </a>

            {session && (
              <Link href="/dashboard">
                <a
                  className={cn(
                    "px-3 py-2 rounded-md text-sm font-medium transition-colors inline-flex items-center gap-1.5",
                    isDashboard
                      ? "text-foreground bg-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {t("nav.dashboard")}
                </a>
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {/* --- AI-MODIFIED (2026-11-03) --- */}
            {/* Purpose: language picker, always visible in the header bar (all screen sizes) */}
            <LanguagePicker variant="compact" align="end" />
            {/* --- END AI-MODIFIED --- */}
            {/* Desktop auth — Radix DropdownMenu */}
            <div className="hidden lg:block">
              {session ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    {/* --- AI-MODIFIED (2026-03-24) --- */}
                    {/* Purpose: Added aria-label for screen reader accessibility */}
                    <button aria-label={t("nav.userMenu")} className="flex items-center gap-2 rounded-full hover:ring-2 hover:ring-primary/30 transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
                    {/* --- END AI-MODIFIED --- */}
                      {session.user?.image ? (
                        <img
                          src={session.user.image}
                          alt={t("nav.avatarAlt")}
                          className="h-8 w-8 rounded-full"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
                          <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex items-center gap-3 py-1">
                        {session.user?.image && (
                          <img
                            src={session.user.image}
                            alt=""
                            className="h-9 w-9 rounded-full"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {session.user?.name || t("nav.userFallback")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("nav.signedIn")}
                          </p>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => router.push("/dashboard")}
                      className="cursor-pointer gap-3"
                    >
                      <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                      {t("nav.dashboard")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => router.push("/dashboard/profile")}
                      className="cursor-pointer gap-3"
                    >
                      <User className="h-4 w-4 text-muted-foreground" />
                      {t("nav.profile")}
                    </DropdownMenuItem>
                    {/* --- AI-MODIFIED (2026-06-06) --- */}
                    {/* Anki addon entry HIDDEN from the user menu pre-launch (Ari). */}
                    {/* Flip `false` back to true (and restore the nav link above) to re-surface it. */}
                    {false && (
                      <DropdownMenuItem
                        onSelect={() => router.push("/anki/download")}
                        className="cursor-pointer gap-3"
                      >
                        <Download className="h-4 w-4 text-muted-foreground" />
                        <span className="flex items-center">
                          {t("nav.ankiAddon")}
                          <NavBadge kind="NEW" />
                          <NavBadge kind="BETA" />
                        </span>
                      </DropdownMenuItem>
                    )}
                    {/* --- END AI-MODIFIED --- */}
                    {/* --- AI-REPLACED (2026-11-03) ---
                        Reason: this was a disabled "Language EN" placeholder.
                        What the new code does better: the real language picker
                        now sits in the header bar, visible on every screen size.
                        --- Original code (commented out for rollback) ---
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="justify-between text-muted-foreground"
                      disabled
                    >
                      <span className="flex items-center gap-3">
                        <Globe className="h-4 w-4" />
                        Language
                      </span>
                      <span className="text-xs">EN</span>
                    </DropdownMenuItem>
                        --- End original code --- */}
                    {/* --- END AI-REPLACED --- */}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onSelect={() => signOut()}
                      className="cursor-pointer gap-3 text-destructive focus:text-destructive"
                    >
                      <LogOut className="h-4 w-4" />
                      {t("nav.logOut")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <button
                  onClick={() => signIn("discord")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium border border-border text-foreground hover:bg-accent transition-colors"
                >
                  <LogIn className="h-4 w-4" />
                  {t("nav.signIn")}
                </button>
              )}
            </div>

            {/* Mobile hamburger — hidden on dashboard pages to avoid overlap with DashboardNav */}
            {!isDashboard && (
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <button
                    className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    aria-label={t("nav.openMenu")}
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72 p-0">
                  <SheetHeader className="p-6 pb-2">
                    <SheetTitle className="flex items-center gap-2">
                      <img
                        src="/images/lionbot-avatar.png"
                        alt="LionBot"
                        className="w-7 h-7 rounded-full"
                      />
                      <span>LionBot</span>
                    </SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col px-4 pb-6">
                    <p className="px-3 mb-1 mt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                      {t("nav.navigate")}
                    </p>
                    {/* --- AI-MODIFIED (2026-04-05) --- */}
                    {/* Purpose: Handle dropdown nav items in mobile menu (render children inline) */}
                    {NAV_LINKS.map((link) => {
                      const Icon = link.icon;
                      if (link.children) {
                        return (
                          <React.Fragment key={link.labelKey}>
                            <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                              {t(link.labelKey)}
                            </p>
                            {link.children.map((child) => {
                              const ChildIcon = child.icon;
                              return (
                                <Link key={child.href} href={child.href}>
                                  <a
                                    className={cn(
                                      "flex items-center gap-3 px-3 py-3 pl-5 rounded-md text-sm font-medium transition-colors",
                                      isActive(child.href)
                                        ? "text-foreground bg-accent"
                                        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                                    )}
                                    onClick={() => setMobileOpen(false)}
                                  >
                                    <ChildIcon className="h-4 w-4 opacity-70" />
                                    {t(child.labelKey)}
                                  </a>
                                </Link>
                              );
                            })}
                          </React.Fragment>
                        );
                      }
                      return link.external ? (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                          onClick={() => setMobileOpen(false)}
                        >
                          <Icon className="h-4 w-4 opacity-70" />
                          {t(link.labelKey)}
                          <ExternalLink className="h-3 w-3 opacity-50 ml-auto" />
                        </a>
                      ) : (
                        <Link key={link.href} href={link.href}>
                          <a
                            className={cn(
                              "flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors",
                              isActive(link.href, link.matchExact)
                                ? "text-foreground bg-accent"
                                : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                            )}
                            onClick={() => setMobileOpen(false)}
                          >
                            <Icon className="h-4 w-4 opacity-70" />
                            {t(link.labelKey)}
                            {/* --- AI-MODIFIED (2026-06-02) --- */}
                            {link.badges?.map((b) => <NavBadge key={b} kind={b} />)}
                            {/* --- END AI-MODIFIED --- */}
                          </a>
                        </Link>
                      );
                    })}
                    {/* --- END AI-MODIFIED --- */}
                    <Link href="/donate">
                      <a
                        className={cn(
                          "flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors",
                          isActive("/donate", true)
                            ? "text-amber-400 bg-amber-500/15"
                            : "text-amber-400/80 hover:text-amber-400 hover:bg-amber-500/10"
                        )}
                        onClick={() => setMobileOpen(false)}
                      >
                        <Diamond className="h-4 w-4" />
                        {t("nav.premium")}
                      </a>
                    </Link>

                    <div className="my-3 border-t border-border" />

                    <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                      {t("nav.quickActions")}
                    </p>
                    <a
                      href={INVITE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Bot className="h-4 w-4" />
                      {t("nav.inviteBot")}
                      <ExternalLink className="h-3 w-3 opacity-50 ml-auto" />
                    </a>

                    {session && (
                      <Link href="/dashboard">
                        <a
                          className="flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
                          onClick={() => setMobileOpen(false)}
                        >
                          <LayoutDashboard className="h-4 w-4" />
                          {t("nav.dashboard")}
                        </a>
                      </Link>
                    )}

                    <div className="my-3 border-t border-border" />

                    {session ? (
                      <>
                        <div className="flex items-center gap-3 px-3 py-2 mb-1">
                          {session.user?.image && (
                            <img
                              src={session.user.image}
                              alt=""
                              className="h-8 w-8 rounded-full"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {session.user?.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t("nav.signedIn")}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setMobileOpen(false);
                            signOut();
                          }}
                          className="flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors w-full"
                        >
                          <LogOut className="h-4 w-4" />
                          {t("nav.signOut")}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => {
                          setMobileOpen(false);
                          signIn("discord");
                        }}
                        className="flex items-center justify-center gap-2 mx-1 mt-2 px-4 py-3 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        <LogIn className="h-4 w-4" />
                        {t("nav.signInDiscord")}
                      </button>
                    )}
                  </nav>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </header>
      <Banner />
    </div>
  );
}
// --- END AI-MODIFIED ---
