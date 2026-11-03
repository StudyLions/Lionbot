// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-13
// Purpose: Standardized setting row with label, description, tooltip, and input
// ============================================================
import Tooltip from "./Tooltip"
import { ReactNode } from "react"
import { RotateCcw } from "lucide-react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard.json
import { useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

interface SettingRowProps {
  label: string
  description?: string
  tooltip?: string
  children: ReactNode
  htmlFor?: string
  defaultBadge?: string
  // --- AI-MODIFIED (2026-03-14) ---
  // Purpose: add modified indicator, reset button, and impact context text
  isModified?: boolean
  onReset?: () => void
  impactText?: string
  // --- END AI-MODIFIED ---
}

export default function SettingRow({
  label,
  description,
  tooltip,
  children,
  htmlFor,
  defaultBadge,
  isModified,
  onReset,
  impactText,
}: SettingRowProps) {
  // AI-MODIFIED (2026-11-03): visible text via t()
  const { t } = useTranslation("dashboard")
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Label guaranteed readable, children capped at 55% so textareas can't squeeze labels to zero
  return (
    <div className={`group flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6 py-4 border-b border-border/50 last:border-b-0 transition-colors ${isModified ? "bg-amber-500/[0.03]" : ""}`}>
      <div className="flex-1 min-w-0 sm:min-w-[160px]">
        <div className="flex items-center gap-2 flex-wrap">
          {isModified && (
            <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" title={t("SettingRow.modifiedFromDefault")} />
          )}
          <label htmlFor={htmlFor} className="text-sm font-medium text-foreground/90 cursor-pointer">
            {label}
          </label>
          {tooltip && <Tooltip content={tooltip} />}
          {defaultBadge && (
            <span className="text-[10px] px-1.5 py-0.5 bg-muted text-muted-foreground rounded font-mono">
              {t("SettingRow.default", { value: defaultBadge })}
            </span>
          )}
          {isModified && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="lg:opacity-0 lg:group-hover:opacity-100 transition-opacity text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 flex items-center gap-1"
              title={t("SettingRow.resetToDefault")}
            >
              <RotateCcw size={10} />
              {t("SettingRow.reset")}
            </button>
          )}
        </div>
        {description && (
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed max-w-sm">{description}</p>
        )}
        {impactText && (
          <p className="mt-0.5 text-[11px] text-primary/60 leading-relaxed max-w-sm">{impactText}</p>
        )}
      </div>
      <div className="w-full sm:w-auto sm:max-w-[55%]">{children}</div>
    </div>
  )
  // --- END AI-MODIFIED ---
}
