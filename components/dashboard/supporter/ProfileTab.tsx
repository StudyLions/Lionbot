// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-25
// Purpose: Profile tab for the LionHeart Studio. Bio text +
//          seasonal toggle (with a calendar tooltip showing the
//          date windows from supporter_effects.py) + embed accent
//          with a live Discord-style embed preview + timer
//          personalization (theme accent + 3 stage labels).
// ============================================================
import { useState } from "react";
import { Type, Snowflake, Calendar, Mail, Timer, Palette as PaletteIcon, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { isValidHexColor } from "@/constants/CardEffectPresets";
import type { CardPreferences, TimerPreferences } from "./types";
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-supporter.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface ProfileTabProps {
  prefs: CardPreferences;
  onPrefsChange: (patch: Partial<CardPreferences>) => void;
  timerPrefs: TimerPreferences;
  onTimerChange: (patch: Partial<TimerPreferences>) => void;
  defaultEmbedColor: string;
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: label/range are translation keys (dashboard-supporter.json, "ProfileTab.seasonal.*");
// they are translated where shown (calendar list and the "Currently active" line).
const SEASONAL_WINDOWS = [
  { label: "ProfileTab.seasonal.snowflakes", glyph: "\u2744", range: "ProfileTab.seasonal.snowflakesRange", style: "snowflakes" },
  { label: "ProfileTab.seasonal.hearts", glyph: "\u2665", range: "ProfileTab.seasonal.heartsRange", style: "hearts" },
  { label: "ProfileTab.seasonal.stars", glyph: "\u2728", range: "ProfileTab.seasonal.starsRange", style: "stars" },
  { label: "ProfileTab.seasonal.diamonds", glyph: "\u25C6", range: "ProfileTab.seasonal.diamondsRange", style: "diamonds" },
];

// Returns the active window; `label` is a translation key (translate before showing).
function isSeasonalActive(now = new Date()): { label: string; glyph: string; style: string } | null {
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();

  if ((m === 12 && d >= 1) || (m === 1) || (m === 2 && d <= 28)) {
    if (m === 2 && d <= 14) return { label: "ProfileTab.seasonal.hearts", glyph: "\u2665", style: "hearts" };
    return { label: "ProfileTab.seasonal.snowflakes", glyph: "\u2744", style: "snowflakes" };
  }
  if ((m === 3) || (m === 4 && d <= 30)) return { label: "ProfileTab.seasonal.stars", glyph: "\u2728", style: "stars" };
  if (m === 10) return { label: "ProfileTab.seasonal.diamonds", glyph: "\u25C6", style: "diamonds" };
  return null;
}
// --- END AI-MODIFIED ---

function MockEmbed({ color, bio }: { color: string; bio: string | null }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-supporter")
  return (
    <div
      className="relative rounded-md overflow-hidden"
      style={{ background: "#2B2D31" }}
    >
      <div
        className="absolute start-0 top-0 bottom-0 w-1"
        style={{ background: color, boxShadow: `0 0 12px ${color}88` }}
      />
      <div className="ps-3.5 pe-3 py-2.5">
        <div className="text-[12px] font-semibold text-white">{t("MockEmbed.dailyStudySummary")}</div>
        <div className="text-[11px] text-[#DBDEE1] mt-0.5 leading-snug">
          <Trans t={t} i18nKey="MockEmbed.youStudied2h14mAcross" components={{ c0: <span className="font-bold text-white" /> }} />
          {bio && (
            <>
              <br />
              <Trans t={t} i18nKey="MockEmbed.text" components={{ c0: <span className="italic text-[#A8ABB0]" /> }} values={{ bio }} />
            </>
          )}
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <Trans t={t} i18nKey="MockEmbed.streak14Days" components={{ c0: <span className="text-[10px] text-[#949BA4]" />, c1: <span className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white"
            style={{ background: color }} /> }} />
        </div>
      </div>
    </div>
  );
}

export default function ProfileTab({
  prefs,
  onPrefsChange,
  timerPrefs,
  onTimerChange,
  defaultEmbedColor,
}: ProfileTabProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-supporter")
  const [showCalendar, setShowCalendar] = useState(false);
  const embedColor = prefs.embed_color || defaultEmbedColor;
  const active = isSeasonalActive();

  const onEmbedHex = (v: string) => {
    const hex = v.startsWith("#") ? v.toUpperCase() : `#${v.toUpperCase()}`;
    if (isValidHexColor(hex)) onPrefsChange({ embed_color: hex });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border/60 bg-card/30 p-4 sm:p-5 space-y-3">
        <div className="flex items-start gap-2">
          <Type size={14} className="text-primary mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-foreground">{t("ProfileTab.bioStatusText")}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("ProfileTab.aShortMessageThatShows")}
            </p>
          </div>
        </div>
        <input
          type="text"
          value={prefs.bio_text || ""}
          onChange={(e) => onPrefsChange({ bio_text: e.target.value.slice(0, 50) || null })}
          placeholder={t("ProfileTab.eGGrindingForFinals")}
          maxLength={50}
          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-muted-foreground">
            {t("ProfileTab.n50Characters", { length: (prefs.bio_text || "").length })}
          </p>
          {prefs.bio_text && (
            <button
              onClick={() => onPrefsChange({ bio_text: null })}
              className="text-[10px] text-muted-foreground hover:text-foreground underline"
            >
              {t("ProfileTab.clear")}
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/30 p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <Snowflake size={14} className="text-primary mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-foreground">{t("ProfileTab.seasonalEffects")}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("ProfileTab.autoSwitchYourParticleStyle")}
              </p>
            </div>
          </div>

          <button
            onClick={() => onPrefsChange({ seasonal_effects: !prefs.seasonal_effects })}
            className={cn(
              "h-6 w-11 rounded-full p-0.5 transition-colors flex-shrink-0",
              prefs.seasonal_effects ? "bg-primary" : "bg-muted"
            )}
            role="switch"
            aria-checked={prefs.seasonal_effects}
          >
            <div
              className={cn(
                "h-5 w-5 rounded-full bg-white transition-transform",
                prefs.seasonal_effects ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0" /* AI-MODIFIED (2026-11-03): rtl knob moves the other way */
              )}
            />
          </button>
        </div>

        <button
          onClick={() => setShowCalendar((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <Calendar size={12} />
          {t("ProfileTab.seasonalCalendar", { value: showCalendar ? t("ProfileTab.hide") : t("ProfileTab.show") })}
        </button>

        {showCalendar && (
          <div className="mt-1 pt-3 border-t border-border/50 space-y-1.5">
            {SEASONAL_WINDOWS.map((w) => {
              const isActive = active?.style === w.style;
              return (
                <div
                  key={w.style}
                  className={cn(
                    "flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px]",
                    isActive
                      ? "bg-primary/15 text-foreground border border-primary/30"
                      : "text-muted-foreground"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-base leading-none">{w.glyph}</span>
                    <span className="font-medium">{t(w.label)}</span>
                  </span>
                  <span className="font-mono">{t(w.range)}</span>
                </div>
              );
            })}
            {active && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 mt-1 text-[10px] text-primary">
                <Info size={10} />
                <Trans t={t} i18nKey="ProfileTab.currentlyActive" components={{ c0: <span className="font-semibold" /> }} values={{ label: t(active.label) }} />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/30 p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <Mail size={14} className="text-primary mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-foreground">{t("ProfileTab.embedAccent")}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t("ProfileTab.colorOfBotEmbedsReminders")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={embedColor}
              onChange={(e) => onEmbedHex(e.target.value)}
              className="h-8 w-10 rounded-md border border-border/40 bg-transparent cursor-pointer"
            />
            <input
              type="text"
              value={embedColor}
              onChange={(e) => onEmbedHex(e.target.value)}
              maxLength={7}
              className="h-8 px-2 rounded-md bg-muted/40 border border-border/40 text-xs font-mono uppercase text-foreground focus:outline-none focus:ring-1 focus:ring-primary w-[88px]"
            />
            {prefs.embed_color && (
              <button
                onClick={() => onPrefsChange({ embed_color: null })}
                className="text-[10px] text-muted-foreground hover:text-foreground underline whitespace-nowrap"
              >
                {t("ProfileTab.default")}
              </button>
            )}
          </div>
        </div>
        <MockEmbed color={embedColor} bio={prefs.bio_text} />
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/30 p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-2">
          <Timer size={14} className="text-primary mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-foreground">{t("ProfileTab.pomodoroTimer")}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t("ProfileTab.tweakYourTimerSAccent")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-3">
            <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
              {t("ProfileTab.accentColor")}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={timerPrefs.custom_accent_color || "#5B8DEF"}
                onChange={(e) => onTimerChange({ custom_accent_color: e.target.value.toUpperCase() })}
                className="h-8 w-10 rounded-md border border-border/40 bg-transparent cursor-pointer"
              />
              <span className="text-xs text-muted-foreground">
                {timerPrefs.custom_accent_color || t("ProfileTab.usingThemeDefault")}
              </span>
              {timerPrefs.custom_accent_color && (
                <button
                  onClick={() => onTimerChange({ custom_accent_color: null })}
                  className="text-[10px] text-muted-foreground hover:text-foreground underline ms-auto"
                >
                  {t("ProfileTab.reset")}
                </button>
              )}
            </div>
          </div>

          {(
            [
              // --- AI-MODIFIED (2026-11-03) --- placeholder/label text through t()
              { key: "focus_label" as const, placeholder: t("ProfileTab.focusPlaceholder"), labelText: t("ProfileTab.focusStage") },
              { key: "break_label" as const, placeholder: t("ProfileTab.breakPlaceholder"), labelText: t("ProfileTab.breakStage") },
              { key: "session_label" as const, placeholder: t("ProfileTab.sessionPlaceholder"), labelText: t("ProfileTab.sessionLabel") },
              // --- END AI-MODIFIED ---
            ]
          ).map(({ key, placeholder, labelText }) => (
            <div key={key}>
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1.5">
                {labelText}
              </label>
              <input
                type="text"
                value={timerPrefs[key] || ""}
                onChange={(e) => onTimerChange({ [key]: e.target.value.slice(0, 20) || null } as Partial<TimerPreferences>)}
                placeholder={placeholder}
                maxLength={20}
                className="w-full bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <PaletteIcon size={10} />
          {t("ProfileTab.savesAutomaticallyAMomentAfter")}
        </div>
      </div>
    </div>
  );
}
