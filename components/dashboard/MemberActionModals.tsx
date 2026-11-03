// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-14
// Purpose: Action modals for member management with LionBot-specific
//          terminology and impact statements to avoid Discord confusion
// ============================================================
// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Premium polish -- give every member-action modal the same baseline
// dialog a11y as ConfirmModal:
//   - role="dialog" + aria-modal="true" + aria-labelledby
//   - Esc closes, Tab cycles focus inside the modal (focus trap)
//   - body scroll lock while open (prevents page scroll behind backdrop)
//   - entrance fade + scale animation (motion-safe; reduced-motion users get
//     an instant appearance)
//   - close X gets aria-label, focus-visible ring, type="button"
//   - backdrop gets aria-hidden so screen readers don't announce it
import { useEffect, useId, useRef, useState } from "react"
import {
  AlertTriangle, FileText, Ban, Coins, X, Check, XCircle, Users, RotateCcw,
} from "lucide-react"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---
// --- END AI-MODIFIED ---

interface ModalBaseProps {
  open: boolean
  onClose: () => void
  loading: boolean
}

// --- AI-MODIFIED (2026-04-25) ---
// Purpose: Premium polish -- ModalShell now matches ConfirmModal's a11y
// implementation (see top-of-file comment for the full list of additions).
function ModalShell({
  open, onClose, children, title, icon, variant,
}: ModalBaseProps & { children: React.ReactNode; title: string; icon: React.ReactNode; variant: "danger" | "warning" | "info" }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    function handleTab(e: KeyboardEvent) {
      if (e.key !== "Tab" || !dialogRef.current) return
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", handleEsc)
    document.addEventListener("keydown", handleTab)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleEsc)
      document.removeEventListener("keydown", handleTab)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null
  const colors = {
    danger: { bg: "bg-red-500/10", border: "border-red-500/30", icon: "text-red-400" },
    warning: { bg: "bg-amber-500/10", border: "border-amber-500/30", icon: "text-amber-400" },
    info: { bg: "bg-indigo-500/10", border: "border-indigo-500/30", icon: "text-indigo-400" },
  }[variant]

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm motion-safe:animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative w-full max-w-md ${colors.bg} border ${colors.border} rounded-xl shadow-2xl motion-safe:animate-scale-in`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("ModalShell.closeDialog")}
          className="absolute top-3 end-3 inline-flex items-center justify-center h-8 w-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X size={16} />
        </button>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${colors.bg} ${colors.icon}`} aria-hidden="true">{icon}</div>
            <h3 id={titleId} className="text-base font-semibold text-foreground">{title}</h3>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
// --- END AI-MODIFIED ---

function ImpactList({ items }: { items: Array<{ text: string; positive: boolean }> }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  return (
    <div className="space-y-1.5 mb-4 p-3 bg-muted/30 rounded-lg">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">{t("ImpactList.whatHappens")}</p>
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2 text-sm">
          {item.positive ? (
            <Check size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />
          ) : (
            <XCircle size={14} className="text-red-400/50 flex-shrink-0 mt-0.5" />
          )}
          <span className={item.positive ? "text-foreground/80" : "text-muted-foreground/60"}>{item.text}</span>
        </div>
      ))}
    </div>
  )
}

// ============================================================
// WARN MODAL
// ============================================================
interface WarnModalProps extends ModalBaseProps {
  memberName: string
  onConfirm: (reason: string) => void
}

export function WarnModal({ open, onClose, loading, memberName, onConfirm }: WarnModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [reason, setReason] = useState("")
  const handleSubmit = () => { if (reason.trim()) { onConfirm(reason.trim()); setReason("") } }

  return (
    <ModalShell open={open} onClose={onClose} loading={loading} title={t("WarnModal.addBotWarning", { memberName })} icon={<AlertTriangle size={20} />} variant="warning">
      <p className="text-sm text-muted-foreground mb-3">{t("WarnModal.aBotWarningWillBe")}</p>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder={t("WarnModal.reasonForWarning")}
        rows={3}
        className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none mb-4"
      />
      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("WarnModal.cancel")}</button>
        <button onClick={handleSubmit} disabled={loading || !reason.trim()} className="px-4 py-2 text-sm font-medium text-foreground bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors disabled:opacity-50">
          {loading ? t("WarnModal.adding") : t("WarnModal.addWarning")}
        </button>
      </div>
    </ModalShell>
  )
}

// ============================================================
// NOTE MODAL
// ============================================================
interface NoteModalProps extends ModalBaseProps {
  memberName: string
  onConfirm: (content: string) => void
}

export function NoteModal({ open, onClose, loading, memberName, onConfirm }: NoteModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [content, setContent] = useState("")
  const handleSubmit = () => { if (content.trim()) { onConfirm(content.trim()); setContent("") } }

  return (
    <ModalShell open={open} onClose={onClose} loading={loading} title={t("NoteModal.addAdminNote", { memberName })} icon={<FileText size={20} />} variant="info">
      <p className="text-sm text-muted-foreground mb-3"><Trans t={t} i18nKey="NoteModal.aPrivateAdminNoteWill" components={{ c0: <strong className="text-foreground" /> }} /></p>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t("NoteModal.noteContent")}
        rows={3}
        className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none mb-4"
      />
      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("NoteModal.cancel")}</button>
        <button onClick={handleSubmit} disabled={loading || !content.trim()} className="px-4 py-2 text-sm font-medium text-foreground bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50">
          {loading ? t("NoteModal.adding") : t("NoteModal.addNote")}
        </button>
      </div>
    </ModalShell>
  )
}

// ============================================================
// RESTRICT MODAL
// ============================================================
interface RestrictModalProps extends ModalBaseProps {
  memberName: string
  priorRestrictions: number
  nextEscalationDuration: string
  onConfirm: (durationHours: number, reason: string) => void
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: preset labels ("1h", "7d") come from server.json (RestrictModal.presetHours /
// presetDays) so the unit letters can be translated. Was: { label: "1h", hours: 1 } ...
const durationPresets = [
  { hours: 1, amount: 1, unit: "hours" },
  { hours: 6, amount: 6, unit: "hours" },
  { hours: 24, amount: 24, unit: "hours" },
  { hours: 168, amount: 7, unit: "days" },
  { hours: 720, amount: 30, unit: "days" },
] as const
// --- END AI-MODIFIED ---

export function RestrictModal({ open, onClose, loading, memberName, priorRestrictions, nextEscalationDuration, onConfirm }: RestrictModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [hours, setHours] = useState<number>(24)
  const [customHours, setCustomHours] = useState("")
  const [useCustom, setUseCustom] = useState(false)
  const [reason, setReason] = useState("")

  const effectiveHours = useCustom ? parseFloat(customHours) || 0 : hours

  const handleSubmit = () => {
    if (reason.trim() && effectiveHours > 0) {
      onConfirm(effectiveHours, reason.trim())
      setReason("")
      setHours(24)
      setCustomHours("")
      setUseCustom(false)
    }
  }

  return (
    <ModalShell open={open} onClose={onClose} loading={loading} title={t("RestrictModal.voiceRestriction", { memberName })} icon={<Ban size={20} />} variant="danger">
      {priorRestrictions > 0 && (
        <div className="flex items-start gap-2 p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-300 mb-3">
          <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
          <span><Trans t={t} i18nKey="RestrictModal.priorRestrictionAutoEscalationWould" components={{ c0: <strong /> }} count={priorRestrictions /* AI-MODIFIED (2026-11-03): plural forms */} values={{ nextEscalationDuration }} /></span>
        </div>
      )}

      <p className="text-xs text-muted-foreground/60 uppercase tracking-wider font-medium mb-2">{t("RestrictModal.duration")}</p>
      <div className="flex flex-wrap gap-2 mb-2">
        {durationPresets.map((p) => (
          <button
            key={p.hours}
            onClick={() => { setHours(p.hours); setUseCustom(false) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              !useCustom && hours === p.hours
                ? "bg-red-500/20 border-red-500/40 text-red-300"
                : "bg-muted border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {p.unit === "days"
              ? t("RestrictModal.presetDays", { count: p.amount })
              : t("RestrictModal.presetHours", { count: p.amount }) /* AI-MODIFIED (2026-11-03) */}
          </button>
        ))}
        <button
          onClick={() => setUseCustom(true)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            useCustom ? "bg-red-500/20 border-red-500/40 text-red-300" : "bg-muted border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("RestrictModal.custom")}
        </button>
      </div>
      {useCustom && (
        <input
          type="number"
          value={customHours}
          onChange={(e) => setCustomHours(e.target.value)}
          placeholder={t("RestrictModal.hours")}
          min="0.5"
          step="0.5"
          className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500/50 mb-3"
        />
      )}

      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder={t("RestrictModal.reasonForRestriction")}
        rows={2}
        className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none mb-3"
      />

      <ImpactList items={[
        { text: t("RestrictModal.impact.cannotEarnCoins"), positive: true },
        { text: t("RestrictModal.impact.cannotGainXp"), positive: true },
        { text: t("RestrictModal.impact.recordAdded"), positive: true },
        { text: t("RestrictModal.impact.notRemoved"), positive: false },
        { text: t("RestrictModal.impact.textStillAllowed"), positive: false },
      ]} />

      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("RestrictModal.cancel")}</button>
        <button onClick={handleSubmit} disabled={loading || !reason.trim() || effectiveHours <= 0} className="px-4 py-2 text-sm font-medium text-foreground bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50">
          {loading ? t("RestrictModal.applying") : t("RestrictModal.applyRestriction")}
        </button>
      </div>
    </ModalShell>
  )
}

// ============================================================
// COIN ADJUST MODAL
// ============================================================
interface CoinAdjustModalProps extends ModalBaseProps {
  memberName: string
  currentBalance: number
  onConfirm: (action: "add" | "set" | "reset", amount?: number) => void
}

export function CoinAdjustModal({ open, onClose, loading, memberName, currentBalance, onConfirm }: CoinAdjustModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [action, setAction] = useState<"add" | "set" | "reset">("add")
  const [amount, setAmount] = useState("")

  const numAmount = parseFloat(amount) || 0
  const newBalance = action === "reset" ? 0 : action === "set" ? numAmount : currentBalance + numAmount

  const handleSubmit = () => {
    onConfirm(action, action === "reset" ? undefined : numAmount)
    setAmount("")
    setAction("add")
  }

  return (
    <ModalShell open={open} onClose={onClose} loading={loading} title={t("CoinAdjustModal.adjustCoins", { memberName })} icon={<Coins size={20} />} variant="warning">
      <div className="flex gap-2 mb-4">
        {(["add", "set", "reset"] as const).map((a) => (
          <button
            key={a}
            onClick={() => setAction(a)}
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-colors capitalize ${
              action === a ? "bg-amber-500/20 border-amber-500/40 text-amber-300" : "bg-muted border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {a === "reset" ? t("CoinAdjustModal.resetTo0") : a}
          </button>
        ))}
      </div>

      {action !== "reset" && (
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={action === "add" ? t("CoinAdjustModal.amountToAddUseNegative") : t("CoinAdjustModal.newBalance")}
          className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 mb-3"
        />
      )}

      <p className="text-[10px] text-muted-foreground/60 mb-2">{t("CoinAdjustModal.thisChangeWillBeLogged")}</p>
      <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg mb-4 text-sm">
        <Trans t={t} i18nKey="CoinAdjustModal.balanceChange" components={{ c0: <span className="text-muted-foreground" /> }} />
        <span>
          <span className="text-foreground font-mono">{currentBalance.toLocaleString()}</span>
          <span className="text-muted-foreground mx-2">→</span>
          <span className="text-warning font-mono font-bold">{Math.max(0, newBalance).toLocaleString()}</span>
        </span>
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("CoinAdjustModal.cancel")}</button>
        <button
          onClick={handleSubmit}
          disabled={loading || (action !== "reset" && numAmount === 0)}
          className="px-4 py-2 text-sm font-medium text-foreground bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors disabled:opacity-50"
        >
          {loading ? t("CoinAdjustModal.adjusting") : t("CoinAdjustModal.adjustCoins2")}
        </button>
      </div>
    </ModalShell>
  )
}

// ============================================================
// BULK ACTION MODAL
// ============================================================
interface BulkActionModalProps extends ModalBaseProps {
  selectedCount: number
  operation: "coins" | "warn"
  onConfirm: (data: { amount?: number; reason?: string }) => void
}

export function BulkActionModal({ open, onClose, loading, selectedCount, operation, onConfirm }: BulkActionModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")

  const handleSubmit = () => {
    onConfirm({
      amount: operation === "coins" ? parseFloat(amount) || 0 : undefined,
      reason: reason.trim() || undefined,
    })
    setAmount("")
    setReason("")
  }

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      loading={loading}
      title={operation === "coins" ? t("BulkActionModal.bulkCoinAdjustment") : t("BulkActionModal.bulkWarning")}
      icon={operation === "coins" ? <Coins size={20} /> : <AlertTriangle size={20} />}
      variant={operation === "coins" ? "warning" : "danger"}
    >
      <div className="flex items-center gap-2 p-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-300 mb-4">
        <Users size={14} className="flex-shrink-0" />
        <span><Trans t={t} i18nKey="BulkActionModal.thisWillAffectMember" components={{ c0: <strong /> }} count={selectedCount /* AI-MODIFIED (2026-11-03): plural forms */} /></span>
      </div>

      {operation === "coins" && (
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={t("BulkActionModal.amountToAddUseNegative")}
          className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50 mb-3"
        />
      )}

      {operation === "warn" && (
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t("BulkActionModal.reasonForWarningRequired")}
          rows={3}
          className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none mb-3"
        />
      )}

      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("BulkActionModal.cancel")}</button>
        <button
          onClick={handleSubmit}
          disabled={loading || (operation === "coins" && !amount) || (operation === "warn" && !reason.trim())}
          className={`px-4 py-2 text-sm font-medium text-foreground rounded-lg transition-colors disabled:opacity-50 ${
            operation === "coins" ? "bg-amber-600 hover:bg-amber-700" : "bg-red-600 hover:bg-red-700"
          }`}
        >
          {loading ? t("BulkActionModal.processing") : t("BulkActionModal.applyToMembers", { selectedCount })}
        </button>
      </div>
    </ModalShell>
  )
}

// ============================================================
// RESOLVE MODAL
// ============================================================
interface ResolveModalProps extends ModalBaseProps {
  ticketCount: number
  onConfirm: (reason: string) => void
}

export function ResolveModal({ open, onClose, loading, ticketCount, onConfirm }: ResolveModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const [reason, setReason] = useState("")
  const handleSubmit = () => { onConfirm(reason.trim() || "Resolved via dashboard"); setReason("") }

  return (
    <ModalShell open={open} onClose={onClose} loading={loading} title={t("ResolveModal.resolveRecord", { count: ticketCount /* AI-MODIFIED (2026-11-03): plural forms */ })} icon={<Check size={20} />} variant="info">
      <p className="text-sm text-muted-foreground mb-3">{t("ResolveModal.markTheSelectedRecordAs", { count: ticketCount /* AI-MODIFIED (2026-11-03): plural forms */ })}</p>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder={t("ResolveModal.resolutionReasonOptional")}
        rows={2}
        className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none mb-4"
      />
      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("ResolveModal.cancel")}</button>
        <button onClick={handleSubmit} disabled={loading} className="px-4 py-2 text-sm font-medium text-foreground bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors disabled:opacity-50">
          {loading ? t("ResolveModal.resolving") : t("ResolveModal.resolve")}
        </button>
      </div>
    </ModalShell>
  )
}

// ============================================================
// REFUND MODAL
// ============================================================
interface RefundModalProps extends ModalBaseProps {
  transactionAmount: number
  onConfirm: () => void
}

export function RefundModal({ open, onClose, loading, transactionAmount, onConfirm }: RefundModalProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  return (
    <ModalShell open={open} onClose={onClose} loading={loading} title={t("RefundModal.refundTransaction")} icon={<RotateCcw size={20} />} variant="warning">
      <p className="text-sm text-muted-foreground mb-3">
        <Trans t={t} i18nKey="RefundModal.thisWillReverseTheTransaction" components={{ c0: <strong className="text-foreground" /> }} values={{ transactionAmount }} />
      </p>
      <div className="flex justify-end gap-3">
        <button onClick={onClose} disabled={loading} className="px-4 py-2 text-sm text-muted-foreground bg-muted hover:bg-accent rounded-lg transition-colors">{t("RefundModal.cancel")}</button>
        <button onClick={onConfirm} disabled={loading} className="px-4 py-2 text-sm font-medium text-foreground bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors disabled:opacity-50">
          {loading ? t("RefundModal.refunding") : t("RefundModal.confirmRefund")}
        </button>
      </div>
    </ModalShell>
  )
}
