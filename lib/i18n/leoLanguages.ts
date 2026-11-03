// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Options for the dashboard selects that set Leo's language
//          (user_config.locale on the profile page, guild_config.locale on
//          the server settings page). Every language Leo speaks, labelled in
//          its own name, with Leo's code (en_GB, he_IL, pt_BR...) as the value.
//          Before this, those selects offered only English, Portuguese,
//          Hebrew and Turkish.
// ============================================================
import { LOCALES } from "@/lib/i18n/locales"

export const LEO_LANGUAGE_OPTIONS: { value: string; label: string }[] = [...LOCALES]
  .sort((a, b) => a.name.localeCompare(b.name, "en"))
  .map((l) => ({ value: l.bot, label: l.name }))
