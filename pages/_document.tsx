// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-14
// Purpose: Custom document with lang attribute, RTL support, and preconnect hints
// ============================================================
// --- AI-MODIFIED (2026-03-16) ---
// Purpose: add PWA manifest, theme-color, and apple-touch-icon meta tags
// --- END AI-MODIFIED ---
import { Html, Head, Main, NextScript, DocumentProps } from "next/document";
// --- AI-MODIFIED (2026-11-03) ---
// Purpose: the header promised RTL support but never set dir. Next.js already
//          writes lang={locale} on <html>; this adds dir="rtl" for Hebrew (and
//          any future right-to-left language) on the server-rendered page.
//          components/i18n/LocaleHead.tsx keeps both in sync after a
//          client-side language switch.
import { getLocaleDir } from "@/lib/i18n/locales";
// --- END AI-MODIFIED ---

// --- AI-REPLACED (2026-11-03) ---
// Reason: needed the page's locale to set dir.
// --- Original code (commented out for rollback) ---
// export default function Document() {
//   return (
//     <Html suppressHydrationWarning>
// --- End original code ---
// The new lines are the two below (props + dir); the rest is unchanged.
// --- END AI-REPLACED ---
export default function Document(props: DocumentProps) {
  return (
    <Html suppressHydrationWarning dir={getLocaleDir(props.locale)}>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#111827" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/images/lionbot-avatar.png" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
