// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-21
// Purpose: Server-level permission guard - blocks page rendering
//          for users who lack the required permission level
//          (member, moderator, or admin) for the current server
// ============================================================
import { useRouter } from "next/router"
import { useSession } from "next-auth/react"
import { ReactNode } from "react"
import { useDashboard } from "@/hooks/useDashboard"
// --- AI-MODIFIED (2026-03-21) ---
// Purpose: Added RefreshCw icon for retry state when Discord API errors occur
import { ShieldAlert, ArrowLeft, RefreshCw } from "lucide-react"
// --- END AI-MODIFIED ---
import Link from "next/link"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/server.json
import { Trans, useTranslation } from "next-i18next"
// --- END AI-MODIFIED ---

type PermissionLevel = "member" | "moderator" | "admin"

interface ServerGuardProps {
  children: ReactNode
  requiredLevel: PermissionLevel
}

interface PermissionsData {
  isMember: boolean
  isModerator: boolean
  isAdmin: boolean
}

function hasPermission(perms: PermissionsData, level: PermissionLevel): boolean {
  switch (level) {
    case "admin":
      return perms.isAdmin
    case "moderator":
      return perms.isModerator || perms.isAdmin
    case "member":
      return perms.isMember || perms.isModerator || perms.isAdmin
  }
}

function levelLabel(level: PermissionLevel): string {
  switch (level) {
    case "admin":
      return "Administrator"
    case "moderator":
      return "Moderator"
    case "member":
      return "Member"
  }
}

export default function ServerGuard({ children, requiredLevel }: ServerGuardProps) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("server")
  const router = useRouter()
  const { data: session } = useSession()
  const { id } = router.query

  // --- AI-REPLACED (2026-03-21) ---
  // Reason: Old code didn't track SWR errors, so Discord API failures
  //         (which now throw instead of returning []) showed "Access Denied".
  // What the new code does better: Tracks the error state from SWR. When there's
  //         an error but cached data exists, uses the cached data. When there's an
  //         error and no cached data, shows a retry state instead of "Access Denied".
  // --- Original code (commented out for rollback) ---
  // const { data: perms, isLoading } = useDashboard<PermissionsData>(
  //   id && session ? `/api/dashboard/servers/${id}/permissions` : null
  // )
  // --- End original code ---
  const { data: perms, error, isLoading, mutate } = useDashboard<PermissionsData>(
    id && session ? `/api/dashboard/servers/${id}/permissions` : null,
    { errorRetryInterval: 3000, errorRetryCount: 10 }
  )

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="space-y-4 w-64">
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
        </div>
      </div>
    )
  }

  if (error && !perms) {
    const isAuthError = (error as any)?.status === 401
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-yellow-500/10 flex items-center justify-center">
            <RefreshCw size={28} className="text-yellow-400 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            {isAuthError ? t("ServerGuard.sessionExpired") : t("ServerGuard.connectionIssue")}
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {isAuthError
              ? t("ServerGuard.yourDiscordSessionHasExpired")
              : t("ServerGuard.havingTroubleVerifyingYourPermissions")}
          </p>
          <button
            onClick={() => isAuthError ? router.push("/") : mutate()}
            className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mt-2"
          >
            <RefreshCw size={14} />
            {isAuthError ? t("ServerGuard.signInAgain") : t("ServerGuard.retryNow")}
          </button>
        </div>
      </div>
    )
  }

  if (!perms) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="space-y-4 w-64">
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
          <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
        </div>
      </div>
    )
  }
  // --- END AI-REPLACED ---

  if (!hasPermission(perms, requiredLevel)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center">
            <ShieldAlert size={28} className="text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-foreground">{t("ServerGuard.accessDenied")}</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            <Trans t={t} i18nKey="ServerGuard.youNeedPermissionsInThis" components={{ c0: <strong className="text-foreground" /> }} values={{ value: levelLabel(requiredLevel) }} />
          </p>
          <Link href="/dashboard/servers">
            <span className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors mt-2">
              <ArrowLeft className="rtl:-scale-x-100" size={14} />
              {t("ServerGuard.backToYourServers")}
            </span>
          </Link>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
