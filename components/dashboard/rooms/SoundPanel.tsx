// ============================================================
// AI-GENERATED FILE
// Created: 2026-04-03
// Purpose: Sound bot rental panel for private room detail view.
//          Supports renting, extending, and cancelling ambient
//          sound bots with visual time-remaining indicators.
// ============================================================
import { useState, useCallback } from "react"
import { cn } from "@/lib/utils"
import { Volume2, Music, StopCircle, Coins } from "lucide-react"
import { useDashboard, dashboardMutate } from "@/hooks/useDashboard"
import { toast } from "@/components/dashboard/ui"
import { SOUND_OPTIONS } from "./types"
import type { SoundRentalData } from "./types"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-rooms.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

export default function SoundPanel({
  channelId,
  onMutate,
}: {
  channelId: string
  onMutate: () => void
}) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-rooms")
  const {
    data,
    isLoading,
    mutate: mutateSoundRental,
  } = useDashboard<SoundRentalData>(`/api/dashboard/rooms/${channelId}/sound-rental`, {
    refreshInterval: 30000,
  })
  const [renting, setRenting] = useState(false)
  const [selectedSound, setSelectedSound] = useState("rain")
  const [hours, setHours] = useState(1)
  const [loading, setLoading] = useState(false)

  const handleRent = useCallback(async () => {
    setLoading(true)
    try {
      const result = await dashboardMutate(
        "POST",
        `/api/dashboard/rooms/${channelId}/sound-rental`,
        { sound_type: selectedSound, hours }
      )
      toast.success(
        t("SoundPanel.soundBotRentedBot", { number: result.bot_number, cost: result.total_cost }) // AI-MODIFIED (2026-11-03)
      )
      setRenting(false)
      mutateSoundRental()
      onMutate()
    } catch (err: any) {
      toast.error(err.message || t("SoundPanel.failedToRentSoundBot"))
    } finally {
      setLoading(false)
    }
  }, [channelId, selectedSound, hours, mutateSoundRental, onMutate])

  const handleExtend = useCallback(
    async (extendHours: number) => {
      setLoading(true)
      try {
        const result = await dashboardMutate(
          "PATCH",
          `/api/dashboard/rooms/${channelId}/sound-rental`,
          { hours: extendHours }
        )
        toast.success(
          t("SoundPanel.extendedNewExpiry", { time: new Date(result.new_expires_at).toLocaleTimeString(), cost: result.extend_cost }) // AI-MODIFIED (2026-11-03)
        )
        mutateSoundRental()
        onMutate()
      } catch (err: any) {
        toast.error(err.message || t("SoundPanel.failedToExtendRental"))
      } finally {
        setLoading(false)
      }
    },
    [channelId, mutateSoundRental, onMutate]
  )

  const handleCancel = useCallback(async () => {
    setLoading(true)
    try {
      await dashboardMutate("DELETE", `/api/dashboard/rooms/${channelId}/sound-rental`, {})
      toast.success(t("SoundPanel.soundBotRentalCancelled"))
      mutateSoundRental()
      onMutate()
    } catch (err: any) {
      toast.error(err.message || t("SoundPanel.failedToCancelRental"))
    } finally {
      setLoading(false)
    }
  }, [channelId, mutateSoundRental, onMutate])

  if (isLoading) {
    return (
      <div className="space-y-2 animate-pulse">
        <div className="h-4 bg-muted rounded w-1/3" />
        <div className="h-8 bg-muted rounded w-full" />
      </div>
    )
  }

  if (!data || !data.rentalEnabled) return null

  const rental = data.rental
  const soundLabel = (st: string) =>
    {
      // AI-MODIFIED (2026-11-03): option labels are translation keys
      const option = SOUND_OPTIONS.find((s) => s.value === st)
      return option ? t(option.label) : st
    }

  if (rental) {
    const remaining = Math.max(0, new Date(rental.expires_at).getTime() - Date.now())
    const hoursLeft = Math.floor(remaining / 3600_000)
    const minsLeft = Math.floor((remaining % 3600_000) / 60_000)
    const pct = Math.min(100, (remaining / (24 * 3600_000)) * 100)
    const barColor =
      hoursLeft >= 2 ? "bg-emerald-500" : hoursLeft >= 1 ? "bg-amber-500" : "bg-red-500"
    const textColor =
      hoursLeft >= 2 ? "text-emerald-400" : hoursLeft >= 1 ? "text-amber-400" : "text-red-400"

    return (
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Volume2 size={14} className="text-indigo-400" />{" "}<Trans t={t} i18nKey="SoundPanel.soundBotActive" components={{ c0: <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20" /> }} />
        </h4>

        <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/15 space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Music size={14} className="text-indigo-300" />
              <Trans t={t} i18nKey="SoundPanel.bot" components={{ c0: <span className="text-foreground font-medium" />, c1: <span className="text-xs text-muted-foreground" /> }} values={{ value: soundLabel(rental.sound_type), bot_number: rental.bot_number }} />
            </div>
            <Trans t={t} i18nKey="SoundPanel.coinsSpent" components={{ c0: <span className="text-xs text-muted-foreground" /> }} values={{ total_cost: rental.total_cost }} />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <Trans t={t} i18nKey="SoundPanel.expires" components={{ c0: <span className={textColor} />, c1: <span className="text-muted-foreground" /> }} values={{ value: hoursLeft > 0 ? t("SoundPanel.hoursMinutesRemaining", { hours: hoursLeft, minutes: minsLeft }) : t("SoundPanel.minutesRemaining", { minutes: minsLeft }) /* AI-MODIFIED (2026-11-03) */, value2: new Date(rental.expires_at).toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                }) }} />
            </div>
            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className={cn("h-full rounded-full transition-all duration-500", barColor)}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            {[1, 2, 4].map((h) => (
              <button
                key={h}
                disabled={loading}
                onClick={() => handleExtend(h)}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/20 transition-colors disabled:opacity-50"
              >
                <Trans t={t} i18nKey="SoundPanel.h" components={{ c0: <span className="ms-1 text-muted-foreground" /> }} values={{ h, value: data.hourlyRate * h }} />
              </button>
            ))}
            <button
              disabled={loading}
              onClick={handleCancel}
              className="ms-auto px-2.5 py-1 text-xs font-medium rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              <StopCircle size={10} />{" "}{t("SoundPanel.cancel")}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (renting) {
    const totalCost = data.hourlyRate * hours
    const selectedOption = SOUND_OPTIONS.find((s) => s.value === selectedSound)

    return (
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Volume2 size={14} className="text-indigo-400" />{" "}{t("SoundPanel.rentSoundBot")}
        </h4>
        <div className="space-y-3 p-3 rounded-lg bg-card/50 border border-border/50">
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">{t("SoundPanel.sound")}</label>
            <select
              value={selectedSound}
              onChange={(e) => setSelectedSound(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-muted border border-border text-foreground focus:border-indigo-500/50 focus:outline-none"
            >
              {SOUND_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {t(s.label) /* AI-MODIFIED (2026-11-03) */}
                </option>
              ))}
            </select>
            {selectedOption && (
              <p className="text-[11px] text-muted-foreground mt-1">{t(selectedOption.description) /* AI-MODIFIED (2026-11-03) */}</p>
            )}
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">{t("SoundPanel.duration")}</label>
            <div className="flex gap-2">
              {[1, 2, 4, 8].map((h) => (
                <button
                  key={h}
                  onClick={() => setHours(h)}
                  className={cn(
                    "flex-1 px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors",
                    hours === h
                      ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/30"
                      : "bg-muted text-muted-foreground border-border hover:bg-accent"
                  )}
                >
                  {t("SoundPanel.h2", { h })}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
            <Trans t={t} i18nKey="SoundPanel.hrH" components={{ c0: <span className="text-muted-foreground" /> }} values={{ hourlyRate: data.hourlyRate, hours }} />
            <span className="text-amber-300 font-medium flex items-center gap-1">
              <Coins size={12} /> {t("SoundPanel.lioncoins", { totalCost })}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRent}
              disabled={loading}
              className="flex-1 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors"
            >
              {t("SoundPanel.rentSoundBot")}
            </button>
            <button
              onClick={() => setRenting(false)}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-muted text-foreground hover:bg-accent transition-colors"
            >
              {t("SoundPanel.cancel")}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
        <Volume2 size={14} className="text-indigo-400" />{" "}{t("SoundPanel.soundBot")}
      </h4>
      <button
        onClick={() => setRenting(true)}
        className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/20 transition-colors"
      >
        <Music size={12} />{" "}{t("SoundPanel.rentASoundBot")}
      </button>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        {t("SoundPanel.addAmbientSoundsOrLofi", { hourlyRate: data.hourlyRate })}
      </p>
    </div>
  )
}
