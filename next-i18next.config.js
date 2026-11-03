// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-14
// Purpose: i18n configuration for next-i18next
// ============================================================
// --- AI-MODIFIED (2026-11-03) ---
// Purpose: The website speaks every language Leo speaks (30 + English).
//   - locales: every web code. The list and the bot-code mapping live in
//     lib/i18n/locales.js. This file keeps its own literal copy on purpose:
//     next-i18next loads it at runtime by a dynamic path, so it must not
//     require other project files (they might not be bundled into the
//     serverless functions). tests/i18n-locales.test.cjs keeps the two in sync.
//   - localeDetection: false. middleware.js picks the language for every page
//     (saved choice, then browser language), not only for "/".
//   - returnEmptyString: false, so an empty value in a locale file (what the
//     translation pipeline writes for "not translated yet") shows English.
//   - ns: every file in public/locales/en must be listed, or the server never
//     loads it (the test checks this too).
// --- Original code (commented out for rollback) ---
// /** @type {import('next-i18next').UserConfig} */
// module.exports = {
//   i18n: {
//     defaultLocale: "en",
//     locales: ["en", "pt-BR", "he", "tr", "es", "fr"],
//     localeDetection: true,
//   },
//   fallbackLng: "en",
//   ns: ["common", "homepage", "donate", "skins", "legal", "errors", "study", "dashboard", "server"],
//   defaultNS: "common",
//   localePath: typeof window === "undefined" ? require("path").resolve("./public/locales") : "/locales",
//   reloadOnPrerender: process.env.NODE_ENV === "development",
// };
// --- End original code ---
/** @type {import('next-i18next').UserConfig} */
module.exports = {
  i18n: {
    defaultLocale: "en",
    locales: [
      "en", "bg", "cs", "da", "de", "el", "es", "fi", "fr", "he", "hi", "hr", "hu", "id", "it", "ja",
      "ko", "lt", "nb", "nl", "pl", "pt-BR", "ro", "ru", "sv", "th", "tr", "uk", "vi", "zh-CN", "zh-TW",
    ],
    localeDetection: false,
  },
  fallbackLng: "en",
  returnEmptyString: false,
  returnNull: false,
  ns: [
    "common", "homepage", "donate", "skins", "legal", "errors",
    "study", "dashboard", "server", "dashboard-anki", "dashboard-boards", "dashboard-boards-board",
    "dashboard-gems", "dashboard-gifts", "dashboard-goals", "dashboard-history", "dashboard-inventory", "dashboard-leaderboard",
    "dashboard-overview", "dashboard-privacy", "dashboard-profile", "dashboard-reminders", "dashboard-rooms", "dashboard-scheduled-sessions",
    "dashboard-servers", "dashboard-session", "dashboard-session-focus", "dashboard-settings", "dashboard-subscriptions", "dashboard-supporter",
    "dashboard-tasks", "dashboard-voice-editor", "server-ambient-sounds", "server-anti-afk", "server-branding", "server-debug-info",
    "server-economy", "server-leaderboard", "server-leaderboard-autopost", "server-liongotchi", "server-listing", "server-members",
    "server-moderation", "server-overview", "server-pomodoro", "server-pomodoro-analytics", "server-ranks", "server-rolemenus",
    "server-rooms", "server-schedule", "server-screenchannels", "server-settings", "server-shop",
    "server-sticky-messages", "server-text-branding", "server-videochannels", "server-voice-time-editor",
  ],
  defaultNS: "common",
  localePath: typeof window === "undefined" ? require("path").resolve("./public/locales") : "/locales",
  reloadOnPrerender: process.env.NODE_ENV === "development",
};
// --- END AI-MODIFIED ---
