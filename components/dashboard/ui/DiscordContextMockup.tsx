
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server-text-branding.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-01
// Purpose: Discord context mockup component showing WHERE a
//          customizable string appears in the bot's Discord UI.
//          6 variants: embed, message, button, select, modal, card.
// ============================================================

interface DiscordContextMockupProps {
  contextType: "embed" | "message" | "button" | "select" | "modal" | "card"
  contextRegion: string
  text: string
}

const DIM = "text-[#72767d]/50"
const HIGHLIGHT_RING = "ring-1 ring-cyan-400/40 bg-cyan-500/[0.08] rounded"
const HIGHLIGHT_TEXT = "text-[#dcddde] text-[11px]"
const DIM_TEXT = "text-[#72767d]/40 text-[11px]"
const EDITING_LABEL = "text-cyan-400 text-[9px] mt-0.5"

function BotHeader() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  return (
    <div className="flex items-center gap-1.5 mb-1.5">
      <div className="w-5 h-5 rounded-full bg-[#DDB21D] flex items-center justify-center flex-shrink-0">
        <svg viewBox="0 0 24 24" className="w-3 h-3" fill="white">
          <circle cx="12" cy="10" r="6" />
          <ellipse cx="12" cy="20" rx="5" ry="4" />
        </svg>
      </div>
      <Trans t={t} i18nKey="BotHeader.lionbotBot" components={{ c0: <span className="text-[10px] font-semibold text-[#DDB21D]" />, c1: <span className="text-[7px] bg-[#5865F2] text-white px-0.5 py-px rounded font-semibold uppercase leading-none" /> }} />
    </div>
  )
}

function HighlightBox({ text, label }: { text: string; label?: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  return (
    <div>
      <div className={`${HIGHLIGHT_RING} px-1.5 py-1`}>
        <p className={`${HIGHLIGHT_TEXT} whitespace-pre-wrap break-words line-clamp-3`}>{text || "..."}</p>
      </div>
      <p className={EDITING_LABEL}>{label || t("HighlightBox.youreEditingThis")}</p>
    </div>
  )
}

function DimText({ children }: { children: string }) {
  return <p className={`${DIM_TEXT} truncate`}>{children}</p>
}

function EmbedMockup({ contextRegion, text }: { contextRegion: string; text: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  const isTitle = contextRegion === "title"
  const isDesc = contextRegion === "desc"
  const isFooter = contextRegion === "footer"
  const isAuthor = contextRegion === "author"
  const isFieldName = contextRegion === "field_name"
  const isFieldValue = contextRegion === "field_value"

  return (
    <div className="bg-[#2f3136] rounded p-2">
      <BotHeader />
      <div className="flex gap-1">
        <div className="w-0.5 flex-shrink-0 rounded-full bg-primary" />
        <div className="flex-1 min-w-0 space-y-1 ps-1.5">
          {isAuthor ? <HighlightBox text={text} /> : <DimText>LionBot</DimText>}
          {isTitle ? (
            <HighlightBox text={text} />
          ) : (
            <p className={`${DIM_TEXT} font-semibold`}>{t("EmbedMockup.embedTitle")}</p>
          )}
          {isDesc ? (
            <HighlightBox text={text} />
          ) : (
            <DimText>{t("EmbedMockup.embedDescriptionText")}</DimText>
          )}
          <div className="flex gap-3 pt-0.5">
            <div className="flex-1 min-w-0">
              {isFieldName ? (
                <HighlightBox text={text} />
              ) : (
                <p className={`${DIM_TEXT} font-medium`}>{t("EmbedMockup.field")}</p>
              )}
              {isFieldValue ? (
                <HighlightBox text={text} />
              ) : (
                <DimText>{t("EmbedMockup.value")}</DimText>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`${DIM_TEXT} font-medium`}>{t("EmbedMockup.field")}</p>
              <DimText>{t("EmbedMockup.value")}</DimText>
            </div>
          </div>
          {isFooter ? (
            <HighlightBox text={text} />
          ) : (
            <p className={`${DIM_TEXT} text-[9px]`}>{t("EmbedMockup.footerText")}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function MessageMockup({ text }: { text: string }) {
  return (
    <div className="bg-[#2f3136] rounded p-2">
      <BotHeader />
      <HighlightBox text={text} />
    </div>
  )
}

function ButtonMockup({ text }: { text: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  return (
    <div className="bg-[#2f3136] rounded p-2">
      <BotHeader />
      <DimText>{t("ButtonMockup.chooseAnActionBelow")}</DimText>
      <div className="flex gap-1 mt-1.5">
        <button className="px-2 py-0.5 rounded bg-[#4f545c]/50 text-[#72767d]/40 text-[10px]">
          {t("ButtonMockup.action")}
        </button>
        <div className={`${HIGHLIGHT_RING} px-2 py-0.5`}>
          <span className={`${HIGHLIGHT_TEXT} font-medium`}>{text || t("ButtonMockup.button")}</span>
        </div>
        <button className="px-2 py-0.5 rounded bg-[#4f545c]/50 text-[#72767d]/40 text-[10px]">
          {t("ButtonMockup.other")}
        </button>
      </div>
      <p className={EDITING_LABEL}>{t("ButtonMockup.youreEditingThis")}</p>
    </div>
  )
}

function SelectMockup({ contextRegion, text }: { contextRegion: string; text: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  const isPlaceholder = contextRegion === "placeholder"

  return (
    <div className="bg-[#2f3136] rounded p-2">
      <BotHeader />
      <DimText>{t("SelectMockup.selectAnOption")}</DimText>
      <div className="mt-1.5 rounded border border-[#4f545c]/60 overflow-hidden">
        <div className={`px-2 py-1 flex items-center justify-between ${isPlaceholder ? HIGHLIGHT_RING : "bg-[#2f3136]"}`}>
          <span className={isPlaceholder ? HIGHLIGHT_TEXT : DIM_TEXT}>
            {isPlaceholder ? text || t("SelectMockup.placeholder") : t("SelectMockup.selectAnOption2")}
          </span>
          <svg className={`w-3 h-3 ${DIM}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {!isPlaceholder && (
          <div className="border-t border-[#4f545c]/40">
            <div className={`px-2 py-0.5 ${DIM_TEXT}`}>{t("SelectMockup.optionA")}</div>
            <div className={`px-2 py-0.5 ${HIGHLIGHT_RING}`}>
              <span className={HIGHLIGHT_TEXT}>{text || t("SelectMockup.option")}</span>
            </div>
            <div className={`px-2 py-0.5 ${DIM_TEXT}`}>{t("SelectMockup.optionC")}</div>
          </div>
        )}
      </div>
      <p className={EDITING_LABEL}>{t("SelectMockup.youreEditingThis")}</p>
    </div>
  )
}

function ModalMockup({ contextRegion, text }: { contextRegion: string; text: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  const isTitle = contextRegion === "title"

  return (
    <div className="bg-[#36393f]/80 rounded p-3 flex items-center justify-center">
      <div className="bg-[#2f3136] rounded-lg border border-[#40444b] w-full max-w-[220px] overflow-hidden">
        <div className={`px-3 py-2 border-b border-[#40444b] ${isTitle ? HIGHLIGHT_RING : ""}`}>
          <p className={isTitle ? `${HIGHLIGHT_TEXT} font-semibold` : `${DIM_TEXT} font-semibold`}>
            {isTitle ? text || t("ModalMockup.modalTitle") : t("ModalMockup.modalTitle")}
          </p>
          {isTitle && <p className={EDITING_LABEL}>{t("ModalMockup.youreEditingThis")}</p>}
        </div>
        <div className="px-3 py-2 space-y-1.5">
          <div className={!isTitle ? HIGHLIGHT_RING + " px-1 py-0.5" : ""}>
            <p className={!isTitle ? `${HIGHLIGHT_TEXT} text-[10px]` : `${DIM_TEXT} text-[10px]`}>
              {!isTitle ? text || t("ModalMockup.fieldLabel") : t("ModalMockup.fieldLabel")}
            </p>
            {!isTitle && <p className={EDITING_LABEL}>{t("ModalMockup.youreEditingThis")}</p>}
          </div>
          <div className="rounded border border-[#40444b] px-1.5 py-1">
            <p className={`${DIM_TEXT} text-[9px]`}>{t("ModalMockup.typeHere")}</p>
          </div>
        </div>
        <div className="px-3 py-2 border-t border-[#40444b] flex justify-end gap-1">
          <button className={`px-2 py-0.5 rounded text-[9px] ${DIM_TEXT}`}>{t("ModalMockup.cancel")}</button>
          <button className="px-2 py-0.5 rounded bg-[#5865F2]/40 text-[10px] text-[#72767d]">{t("ModalMockup.submit")}</button>
        </div>
      </div>
    </div>
  )
}

function CardMockup({ contextRegion, text }: { contextRegion: string; text: string }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server-text-branding")
  const isHeader = contextRegion === "header"
  const isFooter = contextRegion === "footer"

  return (
    <div className="bg-[#2f3136] rounded p-2">
      <div className="rounded-lg border border-[#40444b] overflow-hidden bg-[#36393f]">
        <div className={`px-3 py-1.5 border-b border-[#40444b]/60 ${isHeader ? HIGHLIGHT_RING : ""}`}>
          <p className={`${isHeader ? HIGHLIGHT_TEXT : DIM_TEXT} font-bold text-[10px] uppercase tracking-wider`}>
            {isHeader ? text || t("CardMockup.header") : t("CardMockup.cardTitle")}
          </p>
          {isHeader && <p className={EDITING_LABEL}>{t("CardMockup.youreEditingThis")}</p>}
        </div>
        <div className="px-3 py-2">
          <div className="grid grid-cols-2 gap-2">
            <div className={!isHeader && !isFooter ? HIGHLIGHT_RING + " px-1 py-0.5" : ""}>
              <p className={`${DIM_TEXT} text-[9px] uppercase`}>{t("CardMockup.stat")}</p>
              <p className={!isHeader && !isFooter ? HIGHLIGHT_TEXT : DIM_TEXT}>
                {!isHeader && !isFooter ? text || t("CardMockup.value") : t("CardMockup.n42h")}
              </p>
              {!isHeader && !isFooter && <p className={EDITING_LABEL}>{t("CardMockup.youreEditingThis")}</p>}
            </div>
            <div>
              <p className={`${DIM_TEXT} text-[9px] uppercase`}>{t("CardMockup.rank")}</p>
              <p className={DIM_TEXT}>#3</p>
            </div>
          </div>
        </div>
        <div className={`px-3 py-1 border-t border-[#40444b]/60 ${isFooter ? HIGHLIGHT_RING : ""}`}>
          <p className={`${isFooter ? HIGHLIGHT_TEXT : DIM_TEXT} text-[9px]`}>
            {isFooter ? text || t("CardMockup.footer") : t("CardMockup.generatedByLionbot")}
          </p>
          {isFooter && <p className={EDITING_LABEL}>{t("CardMockup.youreEditingThis")}</p>}
        </div>
      </div>
      <p className="text-fuchsia-400/60 text-[8px] mt-1 italic">{t("CardMockup.rendersInCardImage")}</p>
    </div>
  )
}

export default function DiscordContextMockup({
  contextType,
  contextRegion,
  text,
}: DiscordContextMockupProps) {
  switch (contextType) {
    case "embed":
      return <EmbedMockup contextRegion={contextRegion} text={text} />
    case "message":
      return <MessageMockup text={text} />
    case "button":
      return <ButtonMockup text={text} />
    case "select":
      return <SelectMockup contextRegion={contextRegion} text={text} />
    case "modal":
      return <ModalMockup contextRegion={contextRegion} text={text} />
    case "card":
      return <CardMockup contextRegion={contextRegion} text={text} />
    default:
      return <MessageMockup text={text} />
  }
}
