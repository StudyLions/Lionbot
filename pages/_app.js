// --- AI-MODIFIED (2026-03-23) ---
// Purpose: Added DefaultSeo, i18n wrapping, ToastProvider, SoundProvider, site-wide JSON-LD
import { SessionProvider } from "next-auth/react";
import { DefaultSeo, OrganizationJsonLd, SoftwareAppJsonLd } from "next-seo";
import { appWithTranslation } from "next-i18next";
import Script from "next/script";
// --- AI-MODIFIED (2026-09-10): Protect signed email routes from analytics. ---
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { advanceEmailAnalyticsGuard } from "@/utils/email/analyticsPrivacy";
// --- END AI-MODIFIED ---
import { ToastProvider } from "@/components/dashboard/ui/Toast";
// --- AI-MODIFIED (2026-04-30) ---
// Purpose: Mount the sonner Toaster globally so toast.success/error/message
// calls across all pages that import { toast } from "sonner" actually render.
// Up to today, only react-hot-toast was mounted (via ToastProvider above), so
// every sonner toast in the app (12 files, mostly under /pet) was a silent
// no-op. The customize-store Save button looked completely dead because of
// this -- the PUT was succeeding, the data was persisting, but no feedback
// was reaching the user. Offset of 5rem clears the customize page's sticky
// save bar with breathing room on small screens.
import { Toaster as SonnerToaster } from "sonner";
// --- END AI-MODIFIED ---
import { SoundProvider } from "@/lib/SoundContext";
import MiniSessionTimer from "@/components/dashboard/MiniSessionTimer";
// --- AI-MODIFIED (2026-04-06) ---
// Purpose: "Get to know you" survey widget for collecting user demographics
import SurveyWidget from "@/components/dashboard/SurveyWidget";
// --- END AI-MODIFIED ---
import defaultSEO from "next-seo.config";
// --- AI-MODIFIED (2026-04-03) ---
// Purpose: Multi-theme support via next-themes
import { ThemeProvider } from "next-themes";
// --- END AI-MODIFIED ---
// --- AI-MODIFIED (2026-11-03) ---
// Purpose: every language Leo speaks. LocaleHead loads per-language fonts and
//          keeps <html lang/dir> right; DirectionProvider makes Radix menus,
//          tabs, sliders and scroll areas follow right-to-left; LeoLanguageSync
//          uses a signed-in member's Leo language when they never picked one.
import { DirectionProvider } from "@radix-ui/react-direction";
import LocaleHead from "@/components/i18n/LocaleHead";
import LeoLanguageSync from "@/components/i18n/LeoLanguageSync";
import { getLocaleDir } from "@/lib/i18n/locales";
// --- END AI-MODIFIED ---

import "public/styles/styles.scss";
// --- END AI-MODIFIED ---

// Use of the <SessionProvider> is now mandatory to allow components that call
// `useSession()` anywhere in your application to access the `session` object.
function App({ Component, pageProps }) {
  // --- AI-MODIFIED (2026-09-10) ---
  // Purpose: Disable an already-loaded tracker before Next changes the URL,
  // and omit analytics completely for direct visits to signed email links.
  const router = useRouter();
  const analyticsGuard = useRef({ blocked: false });
  const browser = typeof window === "undefined" ? undefined : window;
  advanceEmailAnalyticsGuard(analyticsGuard.current, router.pathname, browser);
  const blockedOnThisRender = advanceEmailAnalyticsGuard(analyticsGuard.current, router.asPath, browser);
  const [analyticsBlocked, setAnalyticsBlocked] = useState(blockedOnThisRender);
  useEffect(() => {
    const beforeRouteChange = (url) => {
      if (advanceEmailAnalyticsGuard(analyticsGuard.current, url, window)) setAnalyticsBlocked(true);
    };
    router.events.on("routeChangeStart", beforeRouteChange);
    router.events.on("hashChangeStart", beforeRouteChange);
    return () => {
      router.events.off("routeChangeStart", beforeRouteChange);
      router.events.off("hashChangeStart", beforeRouteChange);
    };
  }, [router.events]);
  // --- END AI-MODIFIED ---
  // --- AI-MODIFIED (2026-11-03) ---
  // Purpose: MiniSessionTimer and SurveyWidget read their text from common.json.
  // A page without serverSideTranslations (anki, gift claim, unsubscribe, embed,
  // email preview) has no i18n instance, so they would show raw keys there.
  const hasPageTranslations = !!pageProps?._nextI18Next;
  // --- END AI-MODIFIED ---
  return (
    <SessionProvider
      // Provider options are not required but can be useful in situations where
      // you have a short session maxAge time. Shown here with default values.
      // --- AI-MODIFIED (2026-03-21) ---
      // Purpose: Enable periodic session refresh so the JWT callback runs and
      //          refreshes expired Discord access tokens. Without this, the
      //          Discord token in the JWT cookie silently expires and API calls
      //          fail, causing false "Access Denied" on dashboard pages.
      // --- Original values (for rollback) ---
      // staleTime: 0, refetchInterval: 0,
      // --- End original values ---
      options={{
        staleTime: 60,
        refetchInterval: 4 * 60,
        refetchOnWindowFocus: true,
      }}
      // --- END AI-MODIFIED ---
      session={pageProps.session}
    >
      {/* --- AI-REPLACED (2026-09-10) ---
          Reason: Unconditional analytics would disclose permanent unsubscribe
          tokens in page_location. Keep the original block for rollback:
          <Script strategy={"lazyOnload"} src={"https://www.googletagmanager.com/gtag/js?id=G-5YBLTF11VW"} />
          <Script id="gtag-script" strategy={"lazyOnload"}>
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-5YBLTF11VW');
            `}
          </Script>
      */}
      {!analyticsBlocked && !blockedOnThisRender && <>
        <Script strategy={"lazyOnload"} src={"https://www.googletagmanager.com/gtag/js?id=G-5YBLTF11VW"} />
        <Script id="gtag-script" strategy={"lazyOnload"}>
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-5YBLTF11VW');
          `}
        </Script>
      </>}
      {/* --- END AI-REPLACED --- */}
      {/* --- AI-MODIFIED (2026-03-23) --- */}
      {/* Purpose: Site-wide default SEO tags + JSON-LD structured data */}
      <DefaultSeo {...defaultSEO} />
      <OrganizationJsonLd
        type="Organization"
        name="LionBot"
        url="https://lionbot.org"
        logo="https://lionbot.org/apple-touch-icon.png"
        sameAs={[
          "https://discord.gg/studylions",
          "https://github.com/StudyLions/StudyLion",
          "https://top.gg/bot/889078613817831495",
        ]}
      />
      <SoftwareAppJsonLd
        name="LionBot"
        operatingSystem="Discord"
        applicationCategory="ProductivityApplication"
        price="0"
        priceCurrency="USD"
      />
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-04-03) --- */}
      {/* Purpose: Multi-theme support wrapping all pages */}
      <ThemeProvider
        attribute="data-theme"
        defaultTheme="pink"
        themes={["midnight", "light", "ocean", "forest", "pink", "sunset"]}
        disableTransitionOnChange={false}
      >
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-11-03) --- */}
      {/* Purpose: per-language fonts, html lang/dir, RTL for Radix, Leo language */}
      <LocaleHead />
      <LeoLanguageSync />
      <DirectionProvider dir={getLocaleDir(router.locale)}>
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-03-20) --- */}
      {/* Purpose: Global 8-bit UI sound system wrapping all pages */}
      <SoundProvider>
        <Component {...pageProps} />
        {/* --- AI-MODIFIED (2026-03-16) --- */}
        {/* Purpose: Persistent mini-timer on all dashboard pages when user has active session */}
        {/* --- AI-MODIFIED (2026-11-03) --- only on pages that load translations; original: <MiniSessionTimer /> */}
        {hasPageTranslations && <MiniSessionTimer />}
        {/* --- END AI-MODIFIED --- */}
        {/* --- END AI-MODIFIED --- */}
        {/* --- AI-MODIFIED (2026-04-06) --- */}
        {/* Purpose: Survey widget to collect user demographics for product/ad insights */}
        {/* --- AI-MODIFIED (2026-11-03) --- only on pages that load translations; original: <SurveyWidget /> */}
        {hasPageTranslations && <SurveyWidget />}
        {/* --- END AI-MODIFIED --- */}
        {/* --- END AI-MODIFIED --- */}
        <ToastProvider />
        {/* --- AI-MODIFIED (2026-04-30) --- */}
        {/* Purpose: Mount the sonner Toaster (see import comment above). */}
        <SonnerToaster
          position="bottom-right"
          theme="dark"
          offset="5rem"
          toastOptions={{
            style: {
              fontFamily: "'Press Start 2P', system-ui, monospace",
              fontSize: "11px",
            },
          }}
        />
        {/* --- END AI-MODIFIED --- */}
      </SoundProvider>
      {/* --- END AI-MODIFIED --- */}
      {/* --- AI-MODIFIED (2026-11-03) --- closes DirectionProvider */}
      </DirectionProvider>
      {/* --- END AI-MODIFIED --- */}
      </ThemeProvider>
    </SessionProvider>
  );
}

// --- AI-MODIFIED (2026-03-14) ---
// Purpose: Wrap app with i18n translation support
export default appWithTranslation(App);
// --- END AI-MODIFIED ---
