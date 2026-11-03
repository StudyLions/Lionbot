// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: The signed-in member's language with Leo (set with /my language,
//          stored in user_config.locale) and the website language it maps to.
//          Read by components/i18n/LeoLanguageSync.tsx so a member who never
//          picked a website language sees the site in Leo's language.
//          Read only; the website never changes the member's Leo language.
// ============================================================
import { prisma } from "@/utils/prisma"
import { requireAuth } from "@/utils/adminAuth"
import { apiHandler } from "@/utils/apiHandler"
import { botLocaleToWeb } from "@/lib/i18n/locales"

export default apiHandler({
  async GET(req, res) {
    const auth = await requireAuth(req, res)
    if (!auth) return

    const userConfig = await prisma.user_config.findUnique({
      where: { userid: auth.userId },
      select: { locale: true },
    })
    const botLocale = userConfig?.locale ?? null

    // apiHandler already marks GET responses private / no-store.
    res.status(200).json({ botLocale, webLocale: botLocaleToWeb(botLocale) })
  },
})
