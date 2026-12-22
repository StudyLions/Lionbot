// ============================================================
// AI-GENERATED FILE
// Created: 2026-05-15
// Purpose: /dashboard/gifts -- the gifts hub. Two tabs:
//            Sent     -- gifts the user has sent (LionHeart + server),
//                        including pending claim links the sender can
//                        re-copy to forward to the intended recipient
//            Received -- claimed LionHeart gifts + server gifts on any
//                        guild the user is in
//
//          Visual treatment matches the gift surfaces principles: ONE
//          thin gold accent per surface, single Gift icon mark, no
//          marketing gradients, simple text tabs (no segmented control).
//          Each row is a compact rounded-xl card with p-4. Pending-claim
//          rows get a thin amber left-border accent.
//
//          Server-gift cancellation is handled by the sender via Stripe
//          Portal -- we link there rather than building a duplicate
//          billing UI.
// ============================================================
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/router"
import Head from "next/head"
import Link from "next/link"
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
import { Gift, Copy, Check, Loader2, ExternalLink } from "lucide-react"

import Layout from "@/components/Layout/Layout"
import DashboardNav from "@/components/dashboard/DashboardNav"
import { DashboardShell, PageHeader, toast } from "@/components/dashboard/ui"

interface SentGift {
  kind: "server" | "lionheart"
  status: string
  giftId: number | null
  recipientLabel: string
  recipientIconUrl: string | null
  tier: string | null
  monthlyAmount: number | null
  monthlyCurrency: "eur" | "usd" | null
  currentPeriodEnd: string | null
  isAnonymous: boolean
  giftMessage: string | null
  claimUrl: string | null
  guildId: string | null
}

interface ReceivedGift {
  kind: "server" | "lionheart"
  status: string
  senderDisplayName: string | null
  isAnonymous: boolean
  giftMessage: string | null
  tier: string | null
  currentPeriodEnd: string | null
  guildName: string | null
  guildId: string | null
}

const TIER_LABEL: Record<string, string> = {
  LIONHEART: "LionHeart",
  LIONHEART_PLUS: "LionHeart+",
  LIONHEART_PLUS_PLUS: "LionHeart++",
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Active",
  CANCELLING: "Cancelling at period end",
  PAST_DUE: "Payment past due",
  CANCELLED: "Cancelled",
  PENDING_CLAIM: "Pending claim",
  EXPIRED: "Expired",
  INACTIVE: "Inactive",
}

function formatDate(iso: string | null): string {
  if (!iso) return ""
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  } catch {
    return ""
  }
}

export default function GiftsPage() {
  const router = useRouter()
  const [tab, setTab] = useState<"sent" | "received">("sent")
  const [sent, setSent] = useState<SentGift[] | null>(null)
  const [received, setReceived] = useState<ReceivedGift[] | null>(null)
  const [showRibbon, setShowRibbon] = useState(false)
  const [waiting, setWaiting] = useState(false) // AI-MODIFIED (2026-12-22): for the link of a new gift

  // --- AI-MODIFIED (2026-12-22) ---
  // Purpose: the same loading as before, as a function that can run again
  //          (see the success state below)
  const loadGifts = useCallback(async (): Promise<SentGift[]> => {
    const data = await fetch("/api/dashboard/gifts")
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
    setSent((old) => data?.sent ?? old ?? [])
    setReceived((old) => data?.received ?? old ?? [])
    return data?.sent ?? []
  }, [])

  useEffect(() => {
    loadGifts()
  }, [loadGifts])
  // --- END AI-MODIFIED ---

  // Post-checkout success state: ribbon reveal + toast.
  useEffect(() => {
    if (!router.isReady) return
    if (router.query.gift !== "sent") return
    const kind = router.query.kind
    setShowRibbon(true)
    // --- AI-REPLACED (2026-12-22) ---
    // Reason: this page shows the link once the payment is in.
    // What the new code does better: it comes from the list. Most cards take a few seconds, some banks a
    //         few minutes, so the page looks every 3 seconds for half a
    //         minute, then every 10 seconds up to 10 minutes (the email has
    //         the link too).
    // --- Original code: this file at commit b9288b5 ---
    toast.success("Your gift is on its way")
    const giftId = Number(router.query.id)
    let left = false
    const lookForLink = async (tries: number) => {
      const gift = (await loadGifts()).find(
        (g) => g.kind === "lionheart" && g.claimUrl && (!giftId || g.giftId === giftId)
      )
      if (left) return
      const justPaid = tries < 10
      if (gift?.claimUrl) {
        toast.success("Your gift is ready to share")
        // Later on, the clipboard may hold something else already.
        if (justPaid) navigator.clipboard?.writeText(gift.claimUrl).catch(() => {})
      } else if (tries < 67) {
        setTimeout(() => { if (!left) lookForLink(tries + 1) }, justPaid ? 3000 : 10000)
        return
      }
      setWaiting(false)
    }
    if (kind === "lionheart") {
      setWaiting(true)
      lookForLink(0)
    }
    // --- END AI-REPLACED ---
    // Strip the success params from the URL so refresh doesn't replay
    const url = new URL(window.location.href)
    url.searchParams.delete("gift")
    url.searchParams.delete("kind")
    url.searchParams.delete("token")
    // --- AI-MODIFIED (2026-12-22) ---
    url.searchParams.delete("id")
    window.history.replaceState({}, "", url.pathname + url.search)
    return () => { left = true }
  }, [router.isReady, router.query.gift, router.query.kind, router.query.id, loadGifts])
  // --- END AI-MODIFIED ---

  return (
    <Layout
      SEO={{
        title: "Gifts - LionBot Dashboard",
        description: "Premium subscriptions you've sent and received.",
      }}
    >
      <Head>
        <title>Gifts | LionBot</title>
      </Head>
      <DashboardShell nav={<DashboardNav />}>
        <style>{`
          @media (prefers-reduced-motion: no-preference) {
            @keyframes ribbon-reveal {
              0%   { opacity: 0; transform: scaleX(0); }
              100% { opacity: 1; transform: scaleX(1); }
            }
          }
          .ribbon-reveal { animation: ribbon-reveal 600ms cubic-bezier(0.22, 1, 0.36, 1) both; transform-origin: left; }
        `}</style>

        {showRibbon && (
          <div
            aria-hidden
            className="ribbon-reveal h-[2px] mb-3 rounded-full"
            style={{
              background:
                "linear-gradient(90deg, rgba(245,158,11,0.0), rgba(245,158,11,0.7) 50%, rgba(245,158,11,0.0))",
            }}
          />
        )}

        <PageHeader
          title="Gifts"
          description="Premium subscriptions you've sent and received."
        />

        <div className="flex items-center gap-6 mb-6 border-b border-border">
          <TabButton active={tab === "sent"} onClick={() => setTab("sent")}>
            Sent
          </TabButton>
          <TabButton active={tab === "received"} onClick={() => setTab("received")}>
            Received
          </TabButton>
        </div>

        {tab === "sent" && (
          <SentList items={sent} waiting={waiting} />
        )}
        {tab === "received" && (
          <ReceivedList items={received} />
        )}
      </DashboardShell>
    </Layout>
  )
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative pb-2 -mb-px text-sm font-medium transition-colors ${
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
      {active && (
        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-500/70" aria-hidden />
      )}
    </button>
  )
}

function SentList({ items, waiting }: { items: SentGift[] | null; waiting: boolean }) {
  if (items === null) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-12">
        <Loader2 size={14} className="animate-spin" />
        Loading your gifts…
      </div>
    )
  }
  // --- AI-MODIFIED (2026-12-22) ---
  if (items.length === 0 && waiting) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-12">
        <Loader2 size={14} className="animate-spin shrink-0" />
        Your gift is on its way. The link shows up here and in your email as soon as the payment is in.
      </div>
    )
  }
  // --- END AI-MODIFIED ---
  if (items.length === 0) {
    return <EmptyState ctaLabel="Gift to a server" ctaHref="/donate#server-premium">
      You haven't gifted anyone yet.
    </EmptyState>
  }
  return (
    <ul className="space-y-3">
      {items.map((g, i) => (
        <SentRow key={`${g.kind}-${g.giftId}-${i}`} g={g} />
      ))}
    </ul>
  )
}

function ReceivedList({ items }: { items: ReceivedGift[] | null }) {
  if (items === null) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-12">
        <Loader2 size={14} className="animate-spin" />
        Loading…
      </div>
    )
  }
  if (items.length === 0) {
    return <EmptyState ctaLabel="Send a gift" ctaHref="/donate#server-premium">
      No gifts here yet. When someone gifts premium to you or one of your servers, it'll appear here.
    </EmptyState>
  }
  return (
    <ul className="space-y-3">
      {items.map((g, i) => (
        <ReceivedRow key={`${g.kind}-${g.guildId ?? "lh"}-${i}`} g={g} />
      ))}
    </ul>
  )
}

function EmptyState({
  children,
  ctaLabel,
  ctaHref,
}: {
  children: React.ReactNode
  ctaLabel: string
  ctaHref: string
}) {
  return (
    <div className="text-center py-16">
      <div className="mx-auto w-14 h-14 mb-5 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
        <Gift size={22} className="text-amber-400" aria-hidden />
      </div>
      <p className="text-sm text-muted-foreground mb-5 max-w-md mx-auto">{children}</p>
      {/* Next.js 12 Link requires <a> child with className, not className on Link */}
      <Link href={ctaHref}>
        <a className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors">
          <Gift size={14} />
          {ctaLabel}
        </a>
      </Link>
    </div>
  )
}

function SentRow({ g }: { g: SentGift }) {
  const [copied, setCopied] = useState(false)
  const isPending = g.status === "PENDING_CLAIM"
  const isCancelled = g.status === "CANCELLED" || g.status === "EXPIRED"
  const statusLabel = STATUS_LABEL[g.status] ?? g.status

  async function copyClaimUrl() {
    if (!g.claimUrl) return
    try {
      await navigator.clipboard.writeText(g.claimUrl)
      setCopied(true)
      toast.success("Claim link copied")
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error("Couldn't copy")
    }
  }

  return (
    <li
      className={`rounded-xl border bg-card p-4 ${
        isPending ? "border-l-2 border-l-amber-500/60 border-border" : "border-border"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
          <Gift size={16} className="text-amber-400" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <p className="text-sm">
              <span className="text-muted-foreground">
                {g.kind === "server" ? "Server Premium" : TIER_LABEL[g.tier ?? ""] ?? g.tier}{" "}
                ·{" "}
              </span>
              <span className={`font-medium ${isCancelled ? "text-muted-foreground line-through" : "text-foreground"}`}>
                {g.recipientLabel}
              </span>
            </p>
            <span
              className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${
                g.status === "ACTIVE"
                  ? "bg-emerald-500/10 text-emerald-400"
                  : isPending
                    ? "bg-amber-500/10 text-amber-400"
                    : isCancelled
                      ? "bg-muted text-muted-foreground"
                      : "bg-muted text-foreground/80"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          {g.giftMessage && (
            <p className="mt-1.5 text-xs italic text-muted-foreground border-l-2 border-amber-500/30 pl-2">
              "{g.giftMessage}"
            </p>
          )}

          {g.currentPeriodEnd && !isCancelled && (
            <p className="mt-1.5 text-[11.5px] text-muted-foreground">
              {isPending ? "Link expires" : "Next renewal"} on {formatDate(g.currentPeriodEnd)}
              {g.isAnonymous ? " · Sent anonymously" : ""}
            </p>
          )}

          {isPending && g.claimUrl && (
            <div className="mt-3 flex items-stretch gap-2">
              <code className="flex-1 min-w-0 truncate font-mono text-[12px] bg-muted/40 rounded-md px-3 py-2 text-foreground/80">
                {g.claimUrl}
              </code>
              <button
                type="button"
                onClick={copyClaimUrl}
                className="inline-flex items-center gap-1.5 rounded-md bg-muted hover:bg-muted/70 px-3 text-xs font-medium transition-colors"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}

          {!isCancelled && !isPending && (
            <div className="mt-3">
              <Link href="/donate#server-premium">
                <a className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Manage billing <ExternalLink size={11} />
                </a>
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

function ReceivedRow({ g }: { g: ReceivedGift }) {
  const senderLabel = g.isAnonymous
    ? "An anonymous gifter"
    : g.senderDisplayName ?? "A friend"
  const statusLabel = STATUS_LABEL[g.status] ?? g.status
  const isCancelled = g.status === "CANCELLED" || g.status === "EXPIRED"

  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
          <Gift size={16} className="text-amber-400" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <p className="text-sm">
              <span className="font-medium text-foreground">{senderLabel}</span>{" "}
              <span className="text-muted-foreground">
                gifted{" "}
                {g.kind === "server"
                  ? `Server Premium to ${g.guildName ?? "a server"}`
                  : `${TIER_LABEL[g.tier ?? ""] ?? g.tier} to you`}
              </span>
            </p>
            <span
              className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${
                g.status === "ACTIVE"
                  ? "bg-emerald-500/10 text-emerald-400"
                  : isCancelled
                    ? "bg-muted text-muted-foreground"
                    : "bg-muted text-foreground/80"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          {g.giftMessage && (
            <p className="mt-1.5 text-xs italic text-muted-foreground border-l-2 border-amber-500/30 pl-2">
              "{g.giftMessage}"
            </p>
          )}

          {g.currentPeriodEnd && !isCancelled && (
            <p className="mt-1.5 text-[11.5px] text-muted-foreground">
              Next renewal {formatDate(g.currentPeriodEnd)}
            </p>
          )}

          {g.kind === "server" && g.guildId && (
            <div className="mt-3">
              <Link href={`/dashboard/servers/${g.guildId}`}>
                <a className="inline-flex items-center gap-1 text-[12px] font-medium text-muted-foreground hover:text-foreground transition-colors">
                  Open server dashboard <ExternalLink size={11} />
                </a>
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common"])),
  },
})
