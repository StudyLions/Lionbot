// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Language picker. Lists every language the website speaks, each in
//          its own name, remembers the choice (NEXT_LOCALE cookie) and
//          switches the page without a full reload.
// ============================================================
import { useMemo } from "react"
import { useRouter } from "next/router"
import { useTranslation } from "next-i18next"
import { ChevronDown, Globe } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LOCALES, getLocaleInfo } from "@/lib/i18n/locales"
import type { LocaleInfo } from "@/lib/i18n/locales"
import { useSwitchLocale } from "@/lib/i18n/client"

// The menu shows every language's name in its own script (日本語, ไทย, हिन्दी...)
// on every page. English pages don't load those fonts, so on first open we
// fetch a tiny font file holding only the letters of these names (a few KB).
// Most systems have the scripts anyway; this covers the ones that don't.
const NAMES_FONT_LINK_ID = "lionbot-language-names-font"

function loadLanguageNamesFont() {
  if (typeof document === "undefined" || document.getElementById(NAMES_FONT_LINK_ID)) return
  const withFont = LOCALES.filter((l) => l.font)
  const families = Array.from(new Set(withFont.map((l) => l.font!.family)))
  const text = Array.from(new Set(withFont.map((l) => l.name).join("").replace(/\s/g, ""))).join("")
  const link = document.createElement("link")
  link.id = NAMES_FONT_LINK_ID
  link.rel = "stylesheet"
  link.href =
    "https://fonts.googleapis.com/css2?" +
    families.map((f) => `family=${f.replace(/ /g, "+")}`).join("&") +
    `&text=${encodeURIComponent(text)}&display=swap`
  document.head.appendChild(link)
}

function nameFontStyle(info: LocaleInfo) {
  if (!info.font) return undefined
  const script = `"${info.font.family}"`
  return {
    fontFamily: info.font.first
      ? `${script}, Rubik, ui-sans-serif, system-ui, sans-serif`
      : `Rubik, ${script}, ui-sans-serif, system-ui, sans-serif`,
  }
}

// Sorted by each language's own name: Latin scripts first, then Greek,
// Cyrillic, Hebrew, Devanagari, Thai, Hangul and Han (Unicode order).
const SORTED_LOCALES = [...LOCALES].sort((a, b) => a.name.localeCompare(b.name, "en"))

interface LanguagePickerProps {
  /** "compact": globe + short code (header). "full": globe + language name (footer). */
  variant?: "compact" | "full"
  align?: "start" | "center" | "end"
  className?: string
}

export default function LanguagePicker({ variant = "compact", align = "end", className }: LanguagePickerProps) {
  const { t } = useTranslation("common")
  const router = useRouter()
  const switchLocale = useSwitchLocale()
  const current = getLocaleInfo(router.locale)
  const label = t("language.label")

  const shortCode = useMemo(() => current.code.toUpperCase(), [current.code])

  return (
    <DropdownMenu onOpenChange={(open) => open && loadLanguageNamesFont()}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${current.name}`}
          title={label}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md text-sm font-medium transition-colors outline-none",
            "text-muted-foreground hover:text-foreground hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring",
            variant === "compact" ? "h-9 px-2" : "h-10 px-3 border border-border",
            className
          )}
        >
          <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
          {variant === "compact" ? (
            <span className="hidden sm:inline text-xs tracking-wide" aria-hidden="true">
              {shortCode}
            </span>
          ) : (
            <>
              <span lang={current.code} dir={current.dir} style={nameFontStyle(current)}>
                {current.name}
              </span>
              <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-56 p-0">
        <DropdownMenuLabel className="px-3 pt-2.5 pb-1.5 text-xs font-semibold text-muted-foreground">
          {t("language.choose")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <div className="max-h-[min(70vh,26rem)] overflow-y-auto p-1">
          <DropdownMenuRadioGroup value={current.code} onValueChange={switchLocale}>
            {SORTED_LOCALES.map((l) => (
              <DropdownMenuRadioItem key={l.code} value={l.code} className="cursor-pointer py-2">
                <span lang={l.code} dir={l.dir} style={nameFontStyle(l)} className="leading-normal">
                  {l.name}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
