// ============================================================
// AI-GENERATED FILE
// Created: 2026-11-03
// Purpose: Per-language page setup, mounted once in _app:
//          1. Loads the extra font a script needs (Japanese, Chinese, Korean,
//             Thai, Hindi, Greek, Vietnamese) only on pages in that language,
//             so English pages stay as light as before.
//          2. Keeps <html lang> and <html dir> right after a client-side
//             language switch (the server sets them on the first load).
// ============================================================
import Head from "next/head"
import { useEffect } from "react"
import { useRouter } from "next/router"
import { getLocaleInfo } from "@/lib/i18n/locales"

export default function LocaleHead() {
  const { locale } = useRouter()
  const info = getLocaleInfo(locale)

  useEffect(() => {
    const html = document.documentElement
    if (html.lang !== info.code) html.lang = info.code
    if (html.dir !== info.dir) html.dir = info.dir
  }, [info.code, info.dir])

  if (!info.font) return null
  return (
    <Head>
      <link key="locale-font" rel="stylesheet" href={info.font.href} />
    </Head>
  )
}
