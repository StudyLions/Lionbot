// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-22
// Purpose: Static search registry for dashboard command palette
//          and sidebar search. Maps all pages, settings sections,
//          and feature-specific settings to routes and keywords.
// ============================================================

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: every visible word through t(). The entries below store translation
// keys in public/locales/en/server.json ("search.items.<id>.title|description",
// "search.pages.*") instead of English text. getSearchItems() turns them into
// text with the caller's t (useTranslation("server"); only server pages render
// the palette and the sidebar search, and they all load "server"). The English
// title and description are added to the keywords, so a search in English keeps
// working in every language, next to the translated title.
import type { TFunction } from "i18next"
// --- END AI-MODIFIED ---

export type SearchCategory = "page" | "setting" | "feature"

export interface SearchItem {
  id: string
  title: string
  description: string
  category: SearchCategory
  /** The parent page name shown as breadcrumb (e.g. "Settings") */
  page: string
  /** Relative route from /dashboard/servers/[id] */
  route: string
  /** Section anchor to scroll to (settings page deep-link) */
  section?: string
  keywords: string[]
  /** Lucide icon name for display */
  iconName: string
  premium?: boolean
  /** "admin" = admin only, "mod" = mod+admin, undefined = everyone */
  requiredLevel?: "admin" | "mod"
}

// AI-MODIFIED (2026-11-03): same shape as SearchItem, but title, description and
// page hold translation keys (see getSearchItems).
type SearchItemDef = SearchItem

const PAGE_ITEMS: SearchItemDef[] = [
  {
    id: "page-dashboard",
    title: "search.items.page-dashboard.title",
    description: "search.items.page-dashboard.description",
    category: "page",
    page: "search.pages.overview",
    route: "",
    keywords: ["overview", "home", "dashboard", "stats", "summary"],
    iconName: "BarChart3",
  },
  {
    id: "page-members",
    title: "search.items.page-members.title",
    description: "search.items.page-members.description",
    category: "page",
    page: "search.pages.management",
    route: "/members",
    keywords: ["members", "users", "people", "list"],
    iconName: "Users",
    requiredLevel: "mod",
  },
  {
    id: "page-moderation",
    title: "search.items.page-moderation.title",
    description: "search.items.page-moderation.description",
    category: "page",
    page: "search.pages.management",
    route: "/moderation",
    keywords: ["moderation", "ban", "warn", "restrict", "punish"],
    iconName: "Shield",
    requiredLevel: "mod",
  },
  {
    id: "page-economy",
    title: "search.items.page-economy.title",
    description: "search.items.page-economy.description",
    category: "page",
    page: "search.pages.management",
    route: "/economy",
    keywords: ["economy", "coins", "transactions", "balance", "money"],
    iconName: "Coins",
    requiredLevel: "mod",
  },
  {
    id: "page-rooms",
    title: "search.items.page-rooms.title",
    description: "search.items.page-rooms.description",
    category: "page",
    page: "search.pages.management",
    route: "/rooms",
    keywords: ["rooms", "private", "voice", "channels", "rent"],
    iconName: "DoorOpen",
    requiredLevel: "mod",
  },
  {
    id: "page-settings",
    title: "search.items.page-settings.title",
    description: "search.items.page-settings.description",
    category: "page",
    page: "search.pages.configuration",
    route: "/settings",
    keywords: ["settings", "config", "configure", "options", "preferences"],
    iconName: "Settings",
    requiredLevel: "admin",
  },
  {
    id: "page-ranks",
    title: "search.items.page-ranks.title",
    description: "search.items.page-ranks.description",
    category: "page",
    page: "search.pages.configuration",
    route: "/ranks",
    keywords: ["ranks", "levels", "xp", "progression", "leaderboard"],
    iconName: "Trophy",
    requiredLevel: "admin",
  },
  {
    id: "page-shop",
    title: "search.items.page-shop.title",
    // --- AI-MODIFIED (2026-03-23) ---
    // Purpose: Shop is now accessible to all members, not just admins
    description: "search.items.page-shop.description",
    category: "page",
    page: "search.pages.overview",
    route: "/shop",
    keywords: ["shop", "store", "items", "buy", "purchase", "price", "colour", "room", "rental"],
    iconName: "ShoppingBag",
    // --- END AI-MODIFIED ---
  },
  // --- AI-MODIFIED (2026-03-23) ---
  // Purpose: Leaderboard config page in search registry
  {
    id: "page-leaderboard-config",
    title: "search.items.page-leaderboard-config.title",
    description: "search.items.page-leaderboard-config.description",
    category: "page",
    page: "search.pages.configuration",
    route: "/leaderboard",
    keywords: ["leaderboard", "season", "unranked", "filter", "role", "ranking"],
    iconName: "BarChart3",
    requiredLevel: "admin",
  },
  // --- END AI-MODIFIED ---
  {
    id: "page-rolemenus",
    title: "search.items.page-rolemenus.title",
    description: "search.items.page-rolemenus.description",
    category: "page",
    page: "search.pages.configuration",
    route: "/rolemenus",
    keywords: ["role", "menu", "reaction", "self-assign", "selector"],
    iconName: "ListChecks",
    requiredLevel: "admin",
  },
  {
    id: "page-liongotchi",
    title: "search.items.page-liongotchi.title",
    description: "search.items.page-liongotchi.description",
    category: "page",
    page: "search.pages.configuration",
    route: "/liongotchi",
    keywords: ["pet", "liongotchi", "virtual", "gotchi", "drops"],
    iconName: "PawPrint",
    requiredLevel: "admin",
  },
  {
    id: "page-schedule",
    title: "search.items.page-schedule.title",
    description: "search.items.page-schedule.description",
    category: "page",
    page: "search.pages.features",
    route: "/schedule",
    keywords: ["schedule", "session", "accountability", "booking", "group"],
    iconName: "Calendar",
    requiredLevel: "admin",
  },
  {
    id: "page-pomodoro",
    title: "search.items.page-pomodoro.title",
    description: "search.items.page-pomodoro.description",
    category: "page",
    page: "search.pages.features",
    route: "/pomodoro",
    keywords: ["pomodoro", "timer", "focus", "break", "tomato"],
    iconName: "Timer",
    requiredLevel: "admin",
  },
  {
    id: "page-videochannels",
    title: "search.items.page-videochannels.title",
    description: "search.items.page-videochannels.description",
    category: "page",
    page: "search.pages.features",
    route: "/videochannels",
    keywords: ["video", "camera", "channels", "enforcement", "webcam", "blacklist", "study ban"],
    iconName: "Video",
    requiredLevel: "admin",
  },
  // --- AI-MODIFIED (2026-04-20) ---
  // Purpose: Add Screen Channels page to dashboard search registry.
  {
    id: "page-screenchannels",
    title: "search.items.page-screenchannels.title",
    description: "search.items.page-screenchannels.description",
    category: "page",
    page: "search.pages.features",
    route: "/screenchannels",
    keywords: ["screen", "share", "channels", "enforcement", "study space", "blacklist", "screenban"],
    iconName: "MonitorPlay",
    requiredLevel: "admin",
  },
  // --- END AI-MODIFIED ---
  // --- AI-REPLACED (2026-04-29) ---
  // Reason: Setup Wizard rebranded to "Setup Checklist" living on the overview.
  //         The old /setup wizard route still exists as the deprecated guided tour
  //         (kept in the registry below for power users) but the primary search hit
  //         points at the new checklist via ?setup=open.
  // --- Original code (commented out for rollback) ---
  // {
  //   id: "page-setup",
  //   title: "Setup Wizard",
  //   description: "Guided server setup walkthrough",
  //   category: "page",
  //   page: "Features",
  //   route: "/setup",
  //   keywords: ["setup", "wizard", "onboarding", "getting started", "configure"],
  //   iconName: "Wand2",
  //   requiredLevel: "admin",
  // },
  // --- End original code ---
  {
    id: "page-setup-checklist",
    title: "search.items.page-setup-checklist.title",
    description: "search.items.page-setup-checklist.description",
    category: "page",
    page: "search.pages.overview",
    route: "?setup=open",
    keywords: ["setup", "checklist", "onboarding", "getting started", "configure", "wizard", "tasks"],
    iconName: "CheckSquare",
    requiredLevel: "admin",
  },
  // --- AI-MODIFIED (2026-05-10) ---
  // Purpose: Removed misleading "Guided tour (legacy wizard)" entry — the
  // /setup route redirects to the overview page and the entry was a dead link.
  // --- END AI-MODIFIED ---
  // --- END AI-REPLACED ---
  {
    id: "page-branding",
    // --- AI-MODIFIED (2026-04-01) ---
    // Purpose: Rename "Branding" to "Visual Branding" for text branding feature
    title: "search.items.page-branding.title",
    // --- END AI-MODIFIED ---
    description: "search.items.page-branding.description",
    category: "page",
    page: "search.pages.premium",
    route: "/branding",
    keywords: ["branding", "colors", "theme", "skin", "customize", "design"],
    iconName: "Paintbrush",
    requiredLevel: "admin",
    premium: true,
  },
  // --- AI-MODIFIED (2026-04-01) ---
  // Purpose: Text Branding search entry
  {
    id: "page-text-branding",
    title: "search.items.page-text-branding.title",
    description: "search.items.page-text-branding.description",
    category: "page",
    page: "search.pages.premium",
    route: "/text-branding",
    keywords: ["text", "branding", "customize", "message", "string", "override", "language", "wording"],
    iconName: "Type",
    requiredLevel: "admin",
    premium: true,
  },
  // --- END AI-MODIFIED ---
  {
    id: "page-leaderboard-autopost",
    title: "search.items.page-leaderboard-autopost.title",
    description: "search.items.page-leaderboard-autopost.description",
    category: "page",
    page: "search.pages.premium",
    route: "/leaderboard-autopost",
    keywords: ["leaderboard", "auto", "post", "schedule", "recurring"],
    iconName: "Trophy",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "page-ambient-sounds",
    title: "search.items.page-ambient-sounds.title",
    description: "search.items.page-ambient-sounds.description",
    category: "page",
    page: "search.pages.premium",
    route: "/ambient-sounds",
    keywords: ["ambient", "sounds", "music", "rain", "noise", "audio", "white noise", "background"],
    iconName: "Volume2",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "page-sticky-messages",
    title: "search.items.page-sticky-messages.title",
    description: "search.items.page-sticky-messages.description",
    category: "page",
    page: "search.pages.premium",
    route: "/sticky-messages",
    keywords: ["sticky", "pin", "message", "repost", "persistent"],
    iconName: "Pin",
    requiredLevel: "admin",
    premium: true,
  },
  // --- AI-MODIFIED (2026-04-06) ---
  // Purpose: Anti AFK System search entry
  {
    id: "page-anti-afk",
    title: "search.items.page-anti-afk.title",
    description: "search.items.page-anti-afk.description",
    category: "page",
    page: "search.pages.premium",
    route: "/anti-afk",
    keywords: ["anti", "afk", "activity", "check", "kick", "idle", "voice", "inactive"],
    iconName: "ShieldAlert",
    requiredLevel: "admin",
    premium: true,
  },
  // --- END AI-MODIFIED ---
]

const SETTINGS_SECTION_ITEMS: SearchItemDef[] = [
  {
    id: "setting-study-rewards",
    title: "search.items.setting-study-rewards.title",
    description: "search.items.setting-study-rewards.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "study-rewards",
    keywords: ["study", "reward", "hourly", "voice", "camera", "bonus", "cap", "coins per hour"],
    iconName: "BookOpen",
    requiredLevel: "admin",
  },
  {
    id: "setting-economy",
    title: "search.items.setting-economy.title",
    description: "search.items.setting-economy.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "economy",
    keywords: ["economy", "coins", "transfer", "xp", "starting", "funds", "balance"],
    iconName: "Coins",
    requiredLevel: "admin",
  },
  {
    id: "setting-tasks",
    title: "search.items.setting-tasks.title",
    description: "search.items.setting-tasks.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "tasks",
    keywords: ["task", "todo", "reward", "limit", "max tasks", "checklist"],
    iconName: "CheckSquare",
    requiredLevel: "admin",
  },
  {
    id: "setting-rooms",
    title: "search.items.setting-rooms.title",
    description: "search.items.setting-rooms.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "rooms",
    keywords: ["room", "rent", "private", "visible", "cooldown", "auto-extend", "deposit", "capacity"],
    iconName: "Lock",
    requiredLevel: "admin",
  },
  {
    id: "setting-schedule",
    title: "search.items.setting-schedule.title",
    description: "search.items.setting-schedule.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "schedule",
    keywords: ["schedule", "session", "booking", "accountability", "attendance", "group bonus"],
    iconName: "Users",
    requiredLevel: "admin",
  },
  {
    id: "setting-ranks",
    title: "search.items.setting-ranks.title",
    description: "search.items.setting-ranks.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "ranks",
    keywords: ["rank", "level", "xp", "leaderboard", "dm", "rank-up", "progression"],
    iconName: "Trophy",
    requiredLevel: "admin",
  },
  {
    id: "setting-moderation",
    title: "search.items.setting-moderation.title",
    description: "search.items.setting-moderation.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "moderation",
    keywords: ["video", "ban", "moderate", "roles", "grace", "persist", "study ban"],
    iconName: "Shield",
    requiredLevel: "admin",
  },
  {
    id: "setting-general",
    title: "search.items.setting-general.title",
    description: "search.items.setting-general.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "general",
    keywords: ["timezone", "language", "locale", "region", "time zone"],
    iconName: "Globe",
    requiredLevel: "admin",
  },
  {
    id: "setting-welcome",
    title: "search.items.setting-welcome.title",
    description: "search.items.setting-welcome.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "welcome",
    keywords: ["welcome", "greeting", "returning", "message", "join", "hello"],
    iconName: "MessageSquare",
    requiredLevel: "admin",
  },
  {
    id: "setting-workouts",
    title: "search.items.setting-workouts.title",
    description: "search.items.setting-workouts.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "workouts",
    keywords: ["workout", "exercise", "fitness", "gym", "minimum length"],
    iconName: "Dumbbell",
    requiredLevel: "admin",
  },
  {
    id: "setting-channels",
    title: "search.items.setting-channels.title",
    description: "search.items.setting-channels.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "channels",
    keywords: ["channel", "log", "event", "alert", "greeting", "notification"],
    iconName: "Hash",
    requiredLevel: "admin",
  },
  {
    id: "setting-roles",
    title: "search.items.setting-roles.title",
    description: "search.items.setting-roles.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "roles",
    keywords: ["role", "admin", "moderator", "permission", "staff"],
    iconName: "UserCog",
    requiredLevel: "admin",
  },
  {
    id: "setting-tracking",
    title: "search.items.setting-tracking.title",
    description: "search.items.setting-tracking.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "tracking",
    keywords: ["untracked", "tracking", "exclude", "ignore", "voice channels", "text channels"],
    iconName: "EyeOff",
    requiredLevel: "admin",
  },
  {
    id: "setting-autoroles",
    title: "search.items.setting-autoroles.title",
    description: "search.items.setting-autoroles.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "autoroles",
    keywords: ["autorole", "auto", "join", "new member", "bot", "automatic"],
    iconName: "Bot",
    requiredLevel: "admin",
  },
  // --- AI-MODIFIED (2026-03-23) ---
  // Purpose: Moved leaderboard settings from Settings to dedicated Leaderboard page
  {
    id: "setting-statistics",
    title: "search.items.setting-statistics.title",
    description: "search.items.setting-statistics.description",
    category: "setting",
    page: "search.pages.leaderboard",
    route: "/leaderboard",
    keywords: ["season", "stats", "leaderboard", "unranked", "filter", "role", "ranking"],
    iconName: "BarChart3",
    requiredLevel: "admin",
  },
  {
    id: "setting-role-filter",
    title: "search.items.setting-role-filter.title",
    description: "search.items.setting-role-filter.description",
    category: "setting",
    page: "search.pages.leaderboard",
    route: "/leaderboard",
    keywords: ["filter", "role", "leaderboard", "dropdown"],
    iconName: "Filter",
    requiredLevel: "admin",
  },
  // --- END AI-MODIFIED ---
  {
    id: "setting-danger",
    title: "search.items.setting-danger.title",
    description: "search.items.setting-danger.description",
    category: "setting",
    page: "search.pages.settings",
    route: "/settings",
    section: "danger",
    keywords: ["reset", "danger", "delete", "clear", "wipe"],
    iconName: "AlertTriangle",
    requiredLevel: "admin",
  },
]

const FEATURE_ITEMS: SearchItemDef[] = [
  {
    id: "feature-pomodoro-timers",
    title: "search.items.feature-pomodoro-timers.title",
    description: "search.items.feature-pomodoro-timers.description",
    category: "feature",
    page: "search.pages.pomodoro",
    route: "/pomodoro",
    keywords: ["timer", "pomodoro", "focus", "break", "duration", "channel", "voice"],
    iconName: "Timer",
    requiredLevel: "admin",
  },
  {
    id: "feature-pomodoro-focus-role",
    title: "search.items.feature-pomodoro-focus-role.title",
    description: "search.items.feature-pomodoro-focus-role.description",
    category: "feature",
    page: "search.pages.pomodoro",
    route: "/pomodoro",
    keywords: ["focus", "role", "pomodoro", "studying", "active"],
    iconName: "Timer",
    requiredLevel: "admin",
  },
  {
    id: "feature-pomodoro-summaries",
    title: "search.items.feature-pomodoro-summaries.title",
    description: "search.items.feature-pomodoro-summaries.description",
    category: "feature",
    page: "search.pages.pomodoro",
    route: "/pomodoro",
    keywords: ["summary", "session", "pomodoro", "notification", "recap"],
    iconName: "Timer",
    requiredLevel: "admin",
  },
  {
    id: "feature-schedule-channels",
    title: "search.items.feature-schedule-channels.title",
    description: "search.items.feature-schedule-channels.description",
    category: "feature",
    page: "search.pages.schedule",
    route: "/schedule",
    keywords: ["schedule", "lobby", "session", "voice", "channel", "room"],
    iconName: "Calendar",
    requiredLevel: "admin",
  },
  {
    id: "feature-schedule-attendance",
    title: "search.items.feature-schedule-attendance.title",
    description: "search.items.feature-schedule-attendance.description",
    category: "feature",
    page: "search.pages.schedule",
    route: "/schedule",
    keywords: ["attendance", "blacklist", "miss", "absent", "minimum", "schedule"],
    iconName: "Calendar",
    requiredLevel: "admin",
  },
  {
    id: "feature-video-enforcement",
    title: "search.items.feature-video-enforcement.title",
    description: "search.items.feature-video-enforcement.description",
    category: "feature",
    page: "search.pages.videoChannels",
    route: "/videochannels",
    keywords: ["video", "enforcement", "grace", "study-ban", "camera", "duration", "ladder"],
    iconName: "Video",
    requiredLevel: "admin",
  },
  {
    id: "feature-video-exempt",
    title: "search.items.feature-video-exempt.title",
    description: "search.items.feature-video-exempt.description",
    category: "feature",
    page: "search.pages.videoChannels",
    route: "/videochannels",
    keywords: ["exempt", "video", "role", "skip", "bypass"],
    iconName: "Video",
    requiredLevel: "admin",
  },
  // --- AI-MODIFIED (2026-04-20) ---
  // Purpose: Add Screen Channels feature search items so admins can
  // jump to the auto-blacklist toggle directly from search.
  {
    id: "feature-screen-enforcement",
    title: "search.items.feature-screen-enforcement.title",
    description: "search.items.feature-screen-enforcement.description",
    category: "feature",
    page: "search.pages.screenChannels",
    route: "/screenchannels",
    keywords: ["screen", "share", "enforcement", "grace", "blacklist", "screenban", "duration", "ladder"],
    iconName: "MonitorPlay",
    requiredLevel: "admin",
  },
  {
    id: "feature-screen-exempt",
    title: "search.items.feature-screen-exempt.title",
    description: "search.items.feature-screen-exempt.description",
    category: "feature",
    page: "search.pages.screenChannels",
    route: "/screenchannels",
    keywords: ["exempt", "screen", "share", "role", "skip", "bypass"],
    iconName: "MonitorPlay",
    requiredLevel: "admin",
  },
  {
    id: "feature-disable-blacklisting",
    title: "search.items.feature-disable-blacklisting.title",
    description: "search.items.feature-disable-blacklisting.description",
    category: "feature",
    page: "search.pages.videoChannels",
    route: "/videochannels",
    keywords: ["disable", "blacklist", "remove", "turn off", "study ban", "screen ban", "stop", "off"],
    iconName: "ShieldOff",
    requiredLevel: "admin",
  },
  {
    id: "feature-clear-blacklists",
    title: "search.items.feature-clear-blacklists.title",
    description: "search.items.feature-clear-blacklists.description",
    category: "feature",
    page: "search.pages.videoChannels",
    route: "/videochannels",
    keywords: ["clear", "all", "blacklist", "pardon", "unblacklist", "wipe", "reset", "lift"],
    iconName: "ShieldOff",
    requiredLevel: "admin",
  },
  // --- END AI-MODIFIED ---
  {
    id: "feature-branding-cards",
    title: "search.items.feature-branding-cards.title",
    description: "search.items.feature-branding-cards.description",
    category: "feature",
    // --- AI-MODIFIED (2026-04-01) ---
    // Purpose: Rename "Branding" to "Visual Branding" for text branding feature
    page: "search.pages.visualBranding",
    // --- END AI-MODIFIED ---
    route: "/branding",
    keywords: ["card", "color", "customize", "profile", "stats", "leaderboard", "theme", "skin"],
    iconName: "Paintbrush",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "feature-autopost-schedule",
    title: "search.items.feature-autopost-schedule.title",
    description: "search.items.feature-autopost-schedule.description",
    category: "feature",
    page: "search.pages.leaderboardAutoPost",
    route: "/leaderboard-autopost",
    keywords: ["schedule", "recurring", "cron", "interval", "auto-post", "leaderboard"],
    iconName: "Trophy",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "feature-autopost-rewards",
    title: "search.items.feature-autopost-rewards.title",
    description: "search.items.feature-autopost-rewards.description",
    category: "feature",
    page: "search.pages.leaderboardAutoPost",
    route: "/leaderboard-autopost",
    keywords: ["reward", "coins", "prize", "top", "leaderboard", "auto-post"],
    iconName: "Trophy",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "feature-ambient-bots",
    title: "search.items.feature-ambient-bots.title",
    description: "search.items.feature-ambient-bots.description",
    category: "feature",
    page: "search.pages.ambientSounds",
    route: "/ambient-sounds",
    keywords: ["ambient", "sound", "bot", "slot", "rain", "noise", "volume", "campfire"],
    iconName: "Volume2",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "feature-sticky-editor",
    title: "search.items.feature-sticky-editor.title",
    description: "search.items.feature-sticky-editor.description",
    category: "feature",
    page: "search.pages.stickyMessages",
    route: "/sticky-messages",
    keywords: ["sticky", "embed", "channel", "content", "repost", "interval", "color"],
    iconName: "Pin",
    requiredLevel: "admin",
    premium: true,
  },
  {
    id: "feature-liongotchi-drops",
    title: "search.items.feature-liongotchi-drops.title",
    description: "search.items.feature-liongotchi-drops.description",
    category: "feature",
    page: "search.pages.petSettings",
    route: "/liongotchi",
    keywords: ["pet", "drop", "notification", "channel", "auto-delete", "liongotchi"],
    iconName: "PawPrint",
    requiredLevel: "admin",
  },
  {
    id: "feature-liongotchi-access",
    title: "search.items.feature-liongotchi-access.title",
    description: "search.items.feature-liongotchi-access.description",
    category: "feature",
    page: "search.pages.petSettings",
    route: "/liongotchi",
    keywords: ["pet", "activity", "role", "teaser", "access", "liongotchi"],
    iconName: "PawPrint",
    requiredLevel: "admin",
  },
]

const ALL_ITEMS: SearchItemDef[] = [
  ...PAGE_ITEMS,
  ...SETTINGS_SECTION_ITEMS,
  ...FEATURE_ITEMS,
]

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: t resolves the keys (was: getSearchItems(isAdmin, isMod) returning the
// English entries as they were). Callers memoize the result on [isAdmin, isMod, t].
function localizeItem(def: SearchItemDef, t: TFunction): SearchItem {
  const title = t(def.title)
  const description = t(def.description)
  const englishTitle = t(def.title, { lng: "en" })
  const englishDescription = t(def.description, { lng: "en" })
  const english = title === englishTitle && description === englishDescription
    ? []
    : [englishTitle.toLowerCase(), englishDescription.toLowerCase()]
  return { ...def, title, description, page: t(def.page), keywords: [...def.keywords, ...english] }
}

export function getSearchItems(isAdmin: boolean, isMod: boolean, t: TFunction): SearchItem[] {
  return ALL_ITEMS.filter((item) => {
    if (item.requiredLevel === "admin" && !isAdmin) return false
    if (item.requiredLevel === "mod" && !isMod && !isAdmin) return false
    return true
  }).map((item) => localizeItem(item, t))
}
// --- END AI-MODIFIED ---
