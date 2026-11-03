// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-03
// Purpose: Deposit coins panel for private room detail view.
//          Shows wallet balance, preset deposit buttons, custom
//          amount input, and post-deposit preview.
// ============================================================
import { useState, useCallback, useMemo } from "react"
import { Coins, Wallet, ArrowRight } from "lucide-react"
import { dashboardMutate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-rooms.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function DepositPanel({
  channelId,
  rentPrice,
  walletBalance,
  coinBalance,
  onDeposit,
}: {
  channelId: string
  rentPrice: number
  walletBalance: number
  coinBalance: number
  onDeposit: () => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-rooms")
  const [customAmount, setCustomAmount] = useState("")
  const [loading, setLoading] = useState(false)

  // AI-MODIFIED (2026-11-03): preset labels via t()
  const presets = [
    { days: 7, label: t("DepositPanel.plusDays", { count: 7 }) },
    { days: 14, label: t("DepositPanel.plusDays", { count: 14 }) },
    { days: 30, label: t("DepositPanel.plusDays", { count: 30 }) },
  ]

  const doDeposit = useCallback(
    async (payload: { days?: number; amount?: number }) => {
      setLoading(true)
      try {
        const result = await dashboardMutate(
          "POST",
          `/api/dashboard/rooms/${channelId}/deposit`,
          payload
        )
        toast.success(
          t("DepositPanel.depositedCoinsBalanceDays", { deposited: result.deposited.toLocaleString(), balance: result.newCoinBalance.toLocaleString(), days: result.newDaysRemaining }) // AI-MODIFIED (2026-11-03)
        )
        setCustomAmount("")
        onDeposit()
      } catch (err: any) {
        toast.error(err.message || t("DepositPanel.depositFailed"))
      } finally {
        setLoading(false)
      }
    },
    [channelId, onDeposit]
  )

  const customNum = Number(customAmount) || 0
  const previewDays = useMemo(() => {
    if (customNum <= 0 || rentPrice <= 0) return null
    return Math.floor((coinBalance + customNum) / rentPrice)
  }, [customNum, coinBalance, rentPrice])

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
        <Coins size={14} className="text-amber-400" />{" "}{t("DepositPanel.depositCoins")}
      </h4>

      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/15 text-xs">
        <Wallet size={14} className="text-amber-400 flex-shrink-0" />
        <Trans t={t} i18nKey="DepositPanel.yourWalletCoins" components={{ c0: <span className="text-muted-foreground" />, c1: <span className="text-amber-300 font-semibold" /> }} values={{ walletBalance: walletBalance.toLocaleString() }} />
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const cost = p.days * rentPrice
          const canAfford = walletBalance >= cost
          return (
            <button
              key={p.days}
              disabled={loading || !canAfford}
              onClick={() => doDeposit({ days: p.days })}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title={!canAfford ? t("DepositPanel.needCoins", { cost: cost.toLocaleString() }) : undefined /* AI-MODIFIED (2026-11-03) */}
            >
              {p.label}
              <span className="ms-1 text-muted-foreground">= {cost.toLocaleString()}</span>
            </button>
          )
        })}
      </div>

      <div className="flex gap-2">
        <input
          type="number"
          min="1"
          placeholder={t("DepositPanel.customAmount")}
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
          className="flex-1 px-3 py-2 text-sm rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:border-amber-500/50 focus:outline-none"
        />
        <button
          disabled={loading || customNum <= 0 || customNum > walletBalance}
          onClick={() => doDeposit({ amount: customNum })}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {t("DepositPanel.deposit")}
        </button>
      </div>

      {previewDays !== null && customNum > 0 && customNum <= walletBalance && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowRight size={12} className="text-amber-400 rtl:-scale-x-100" />
          {t("DepositPanel.afterDepositDaysOfRent", { previewDays })}
        </div>
      )}

      {customNum > walletBalance && customNum > 0 && (
        <p className="text-xs text-red-400">
          {t("DepositPanel.notEnoughCoinsNeedHave", { customNum: customNum.toLocaleString(), walletBalance: walletBalance.toLocaleString() })}
        </p>
      )}
    </div>
  )
}
