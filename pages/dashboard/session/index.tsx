// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-16
// Purpose: Live Session page - shows active voice/pomodoro session state,
//          room members' tasks, user's editable task list, and focus mode entry
// ============================================================
// --- AI-MODIFIED (2026-03-24) ---
// Purpose: Migrated hardcoded gray-* Tailwind colors to semantic design tokens
// --- END AI-MODIFIED ---
import Layout from "@/components/Layout/Layout"
import AdminGuard from "@/components/dashboard/AdminGuard"
import DashboardNav from "@/components/dashboard/DashboardNav"
import CountdownRing from "@/components/dashboard/CountdownRing"
import { toast, DashboardShell, PageHeader } from "@/components/dashboard/ui"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboard } from "@/hooks/useDashboard"
import { useStageNotifications } from "@/hooks/useStageNotifications"
import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useState, useCallback, useRef, useEffect, useMemo } from "react"
import { cn } from "@/lib/utils"
import Link from "next/link"
// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Add icons for inline room controls + owner panel
import {
  Radio, Clock, Users, CheckSquare, Plus, Check, Circle,
  Maximize2, ArrowLeft, Video, MonitorPlay, Trash2, X, Pencil,
  Bell, BellOff, Trophy, Timer, Coins, DoorOpen,
  Crown, UserMinus, ChevronDown, ChevronUp, ExternalLink, PencilLine, Settings,
  Play, Square,
  // --- AI-MODIFIED (2026-06-10) --- icon for the daily-cap notice (tickets #0098/#0112)
  Hourglass,
  // --- END AI-MODIFIED ---
} from "lucide-react"
// --- END AI-MODIFIED ---
import { GetServerSideProps } from "next"
import { serverSideTranslations } from "next-i18next/serverSideTranslations"
// --- AI-MODIFIED (2026-11-03) --- visible text via t(); English in public/locales/en/dashboard-session.json
import { Trans, useTranslation } from "next-i18next"
import type { TFunction } from "i18next" // AI-MODIFIED (2026-11-03): t is passed to formatCapHours
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Add privateRoom type to LiveSessionData for inline room controls
interface LiveSessionData {
  active: boolean
  // --- AI-MODIFIED (2026-06-10) ---
  // Purpose: daily-cap notice data when no session is active (tickets #0098/#0112)
  dailyCapReached?: Array<{
    guildId: string
    guildName: string | null
    capSeconds: number
    trackedSeconds: number
    resumesAt: string
  }>
  // --- END AI-MODIFIED ---
  session?: {
    channelId: string
    guildId: string
    guildName: string
    startTime: string
    currentMinutes: number
    isCamera: boolean
    isStream: boolean
    activity: string | null
  }
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Extended pomodoro type with room timer ownership flags and stopped state
  pomodoro?: {
    stage: "focus" | "break" | "stopped"
    focusLength: number
    breakLength: number
    stageStartedAt: string | null
    stageEndsAt: string | null
    remainingSeconds: number
    stageDurationSeconds: number
    channelName: string
    cycleNumber: number
    lastStarted: string | null
    isRoomTimer?: boolean
    timerOwnerMatch?: boolean
  } | null
  roomTimerFlags?: {
    isRoomChannel: boolean
    isRoomOwner: boolean
    hasTimer: boolean
  }
  // --- END AI-MODIFIED ---
  privateRoom?: {
    channelId: string
    name: string | null
    coinBalance: number
    rentPrice: number
    daysRemaining: number
    isOwner: boolean
    ownerId: string
    nextTick: string | null
    createdAt: string | null
    memberCount: number
  } | null
  roomMembers?: Array<{
    userId: string
    displayName: string
    avatarUrl: string | null
    activity: string | null
    startTime: string | null
    isCamera: boolean
    isStream: boolean
    tasks: Array<{ id: number; content: string; completed: boolean }>
  }>
  myTasks?: Array<{
    id: number
    content: string
    completed: boolean
    completedAt: string | null
    createdAt: string | null
    updatedAt: string | null
    parentId: number | null
    rewarded: boolean | null
  }>
}
// --- END AI-MODIFIED ---

// --- AI-MODIFIED (2026-03-22) ---
// Purpose: Room detail type for owner control panel
interface RoomDetailData {
  channelId: string; name: string | null; coinBalance: number; rentPrice: number
  daysRemaining: number; memberCap: number; ownerId: string
  createdAt: string | null; nextTick: string | null
  members: Array<{
    userId: string; displayName: string; avatarUrl: string | null
    isOwner: boolean; totalStudySeconds: number; contribution: number; coinBalance: number
  }>
}
// --- END AI-MODIFIED ---

function formatDuration(startTime: string): string {
  const elapsed = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)
  const h = Math.floor(elapsed / 3600)
  const m = Math.floor((elapsed % 3600) / 60)
  const s = elapsed % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`
  return `${m}m ${String(s).padStart(2, "0")}s`
}

// --- AI-MODIFIED (2026-03-16) ---
// Purpose: format member study duration from startTime
function formatMemberDuration(startTime: string): string {
  const elapsed = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)
  const h = Math.floor(elapsed / 3600)
  const m = Math.floor((elapsed % 3600) / 60)
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}
// --- END AI-MODIFIED ---

export default function SessionPage() {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t: tr } = useTranslation("dashboard-session")
  const { data: session } = useSession()
  const router = useRouter()
  const { data, isLoading, mutate } = useDashboard<LiveSessionData>(
    session ? "/api/dashboard/live-session" : null,
    { refreshInterval: 10000 }
  )

  const [newTask, setNewTask] = useState("")
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState("")
  const [elapsed, setElapsed] = useState("")
  const [editingActivity, setEditingActivity] = useState(false)
  const [activityInput, setActivityInput] = useState("")
  const [pomRemaining, setPomRemaining] = useState(0)
  const addInputRef = useRef<HTMLInputElement>(null)
  const editInputRef = useRef<HTMLInputElement>(null)
  const activityInputRef = useRef<HTMLInputElement>(null)

  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: State and handler for inline room deposit from session page
  const [showRoomDeposit, setShowRoomDeposit] = useState(false)
  const [depositAmount, setDepositAmount] = useState("")
  const [depositing, setDepositing] = useState(false)

  const handleQuickDeposit = useCallback(async (days: number) => {
    if (!data?.privateRoom) return
    setDepositing(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${data.privateRoom.channelId}/deposit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || tr("SessionPage.depositFailed") /* AI-MODIFIED (2026-11-03) */)
      toast.success(tr("SessionPage.depositedCoinsDaysRemaining", { deposited: result.deposited, days: result.newDaysRemaining })) // AI-MODIFIED (2026-11-03)
      mutate()
      setShowRoomDeposit(false)
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setDepositing(false)
    }
  }, [data?.privateRoom, mutate])

  const handleCustomDeposit = useCallback(async () => {
    if (!data?.privateRoom || !depositAmount) return
    const amt = Number(depositAmount)
    if (amt <= 0 || !Number.isFinite(amt)) return
    setDepositing(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${data.privateRoom.channelId}/deposit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.floor(amt) }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || tr("SessionPage.depositFailed") /* AI-MODIFIED (2026-11-03) */)
      toast.success(tr("SessionPage.depositedCoinsDaysRemaining", { deposited: result.deposited, days: result.newDaysRemaining })) // AI-MODIFIED (2026-11-03)
      mutate()
      setShowRoomDeposit(false)
      setDepositAmount("")
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setDepositing(false)
    }
  }, [data?.privateRoom, depositAmount, mutate])
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Owner panel state -- fetch room detail when in own room
  const isRoomOwner = data?.privateRoom?.isOwner ?? false
  const roomChannelId = data?.privateRoom?.channelId
  const { data: roomDetail, mutate: mutateRoom } = useDashboard<RoomDetailData>(
    isRoomOwner && roomChannelId ? `/api/dashboard/rooms/${roomChannelId}` : null
  )
  const [showOwnerPanel, setShowOwnerPanel] = useState(true)
  const [editingRoomName, setEditingRoomName] = useState(false)
  const [roomNameInput, setRoomNameInput] = useState("")
  const [savingRoomName, setSavingRoomName] = useState(false)

  const handleRoomRename = useCallback(async () => {
    if (!roomChannelId || !roomNameInput.trim()) return
    setSavingRoomName(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${roomChannelId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: roomNameInput.trim() }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || tr("SessionPage.renameFailed") /* AI-MODIFIED (2026-11-03) */)
      toast.success(tr("SessionPage.roomRenamedBotWillSync"))
      setEditingRoomName(false)
      mutateRoom(); mutate()
    } catch (err: any) { toast.error(err.message) }
    finally { setSavingRoomName(false) }
  }, [roomChannelId, roomNameInput, mutateRoom, mutate])
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Timer controls state and handlers for room owner panel
  const canManageTimer = data?.roomTimerFlags?.isRoomOwner ?? data?.pomodoro?.timerOwnerMatch ?? false
  const hasRoomTimer = data?.roomTimerFlags?.hasTimer ?? !!data?.pomodoro
  const [timerCreating, setTimerCreating] = useState(false)
  const [timerEditing, setTimerEditing] = useState(false)
  const [timerFocus, setTimerFocus] = useState(25)
  const [timerBreak, setTimerBreak] = useState(5)
  const [timerAutoRestart, setTimerAutoRestart] = useState(false)
  const [timerLoading, setTimerLoading] = useState(false)

  const handleTimerCreate = useCallback(async () => {
    if (!roomChannelId) return
    setTimerLoading(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${roomChannelId}/timer`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusMinutes: timerFocus, breakMinutes: timerBreak, autoRestart: timerAutoRestart }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || tr("SessionPage.failedToCreateTimer") /* AI-MODIFIED (2026-11-03) */)
      toast.success(tr("SessionPage.timerCreated"))
      setTimerCreating(false)
      mutate()
    } catch (err: any) { toast.error(err.message) }
    finally { setTimerLoading(false) }
  }, [roomChannelId, timerFocus, timerBreak, timerAutoRestart, mutate])

  const handleTimerEdit = useCallback(async () => {
    if (!roomChannelId) return
    setTimerLoading(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${roomChannelId}/timer`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ focusMinutes: timerFocus, breakMinutes: timerBreak, autoRestart: timerAutoRestart }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || tr("SessionPage.failedToUpdateTimer") /* AI-MODIFIED (2026-11-03) */)
      toast.success(tr("SessionPage.timerUpdated"))
      setTimerEditing(false)
      mutate()
    } catch (err: any) { toast.error(err.message) }
    finally { setTimerLoading(false) }
  }, [roomChannelId, timerFocus, timerBreak, timerAutoRestart, mutate])

  const handleTimerStartStop = useCallback(async (action: "start" | "stop") => {
    if (!roomChannelId) return
    setTimerLoading(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${roomChannelId}/timer`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || (action === "start" ? tr("SessionPage.failedToStartTimer") : tr("SessionPage.failedToStopTimer")) /* AI-MODIFIED (2026-11-03) */)
      toast.success(action === "start" ? tr("SessionPage.timerStarted") : tr("SessionPage.timerStopped"))
      mutate()
    } catch (err: any) { toast.error(err.message) }
    finally { setTimerLoading(false) }
  }, [roomChannelId, mutate])

  const handleTimerDelete = useCallback(async () => {
    if (!roomChannelId || !confirm(tr("SessionPage.deleteThisTimer"))) return
    setTimerLoading(true)
    try {
      const res = await fetch(`/api/dashboard/rooms/${roomChannelId}/timer`, { method: "DELETE" })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || tr("SessionPage.failedToDeleteTimer") /* AI-MODIFIED (2026-11-03) */)
      toast.success(tr("SessionPage.timerDeleted"))
      mutate()
    } catch (err: any) { toast.error(err.message) }
    finally { setTimerLoading(false) }
  }, [roomChannelId, mutate])
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-03-16) ---
  // Purpose: stage change notifications + session summary tracking
  // --- AI-MODIFIED (2026-03-22) ---
  // Purpose: Filter out "stopped" stage since notifications only apply to focus/break
  const pomodoroStageForNotifications = data?.pomodoro?.stage === "focus" || data?.pomodoro?.stage === "break" ? data.pomodoro.stage : null
  const notifications = useStageNotifications(pomodoroStageForNotifications)
  // --- END AI-MODIFIED ---

  // --- AI-MODIFIED (2026-03-16) ---
  // Purpose: cycle completion celebration glow on session page
  const prevCycleRef = useRef<number | null>(null)
  const [celebratingCycle, setCelebratingCycle] = useState(false)

  useEffect(() => {
    if (!data?.pomodoro) { prevCycleRef.current = null; return }
    if (prevCycleRef.current !== null && data.pomodoro.cycleNumber > prevCycleRef.current) {
      setCelebratingCycle(true)
      setTimeout(() => setCelebratingCycle(false), 1500)
    }
    prevCycleRef.current = data.pomodoro.cycleNumber
  }, [data?.pomodoro?.cycleNumber])
  // --- END AI-MODIFIED ---

  const lastActiveDataRef = useRef<LiveSessionData | null>(null)
  const [sessionSummary, setSessionSummary] = useState<{
    duration: string
    cycles: number | null
    tasksCompleted: number
  } | null>(null)

  useEffect(() => {
    if (data?.active) {
      lastActiveDataRef.current = data
      setSessionSummary(null)
    } else if (lastActiveDataRef.current?.active && data && !data.active) {
      const prev = lastActiveDataRef.current
      const startTime = prev.session?.startTime
      const duration = startTime ? formatDuration(startTime) : "0m"
      const cycles = prev.pomodoro?.cycleNumber ?? null
      const sessionStart = startTime ? new Date(startTime).getTime() : 0
      const tasksCompleted = (prev.myTasks ?? []).filter(
        (t) => t.completed && t.completedAt && new Date(t.completedAt).getTime() >= sessionStart
      ).length
      setSessionSummary({ duration, cycles, tasksCompleted })
      lastActiveDataRef.current = null
    }
  }, [data?.active])
  // --- END AI-MODIFIED ---

  useEffect(() => {
    if (!data?.session?.startTime) return
    const update = () => setElapsed(formatDuration(data.session!.startTime))
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [data?.session?.startTime])

  // --- AI-MODIFIED (2026-03-16) ---
  // Purpose: track pomodoro remaining seconds client-side for tab title
  useEffect(() => {
    if (!data?.pomodoro) { setPomRemaining(0); return }
    setPomRemaining(data.pomodoro.remainingSeconds)
  }, [data?.pomodoro])

  useEffect(() => {
    if (pomRemaining > 0) {
      const interval = setInterval(() => setPomRemaining((r) => Math.max(0, r - 1)), 1000)
      return () => clearInterval(interval)
    }
  }, [pomRemaining > 0])

  useEffect(() => {
    if (!data?.active) return
    if (data.pomodoro && pomRemaining >= 0) {
      const mins = Math.floor(pomRemaining / 60)
      const secs = pomRemaining % 60
      const stage = data.pomodoro.stage === "focus" ? tr("SessionPage.focus") : tr("SessionPage.break") // AI-MODIFIED (2026-11-03)
      document.title = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")} ${stage} - LionBot`
    } else if (elapsed) {
      document.title = `${elapsed} - ${tr("SessionPage.liveSessionLionbot")}` // AI-MODIFIED (2026-11-03)
    }
    return () => { document.title = tr("SessionPage.liveSessionLionbot") } // AI-MODIFIED (2026-11-03)
  }, [data?.active, data?.pomodoro?.stage, pomRemaining, elapsed, tr]) // AI-MODIFIED (2026-11-03): + tr (document.title text)
  // --- END AI-MODIFIED ---

  const setActivity = useCallback(async (tag: string | null) => {
    try {
      const res = await fetch("/api/dashboard/live-session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity: tag }),
      })
      if (res.ok) {
        mutate()
        setEditingActivity(false)
        if (tag) toast.success(tr("SessionPage.activitySet"))
        else toast.success(tr("SessionPage.activityCleared"))
      } else {
        const d = await res.json().catch(() => ({}))
        toast.error(d.error || tr("SessionPage.failedToSetActivity"))
      }
    } catch {
      toast.error(tr("SessionPage.failedToSetActivity"))
    }
  }, [mutate])

  const addTask = useCallback(async () => {
    if (!newTask.trim() || adding) return
    setAdding(true)
    try {
      const res = await fetch("/api/dashboard/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newTask.trim() }),
      })
      if (res.ok) {
        setNewTask("")
        mutate()
        toast.success(tr("SessionPage.taskAdded"))
      } else {
        const d = await res.json().catch(() => ({}))
        toast.error(d.error || tr("SessionPage.failedToAddTask"))
      }
    } catch {
      toast.error(tr("SessionPage.failedToAddTask"))
    }
    setAdding(false)
  }, [newTask, adding, mutate])

  const toggleTask = useCallback(async (taskId: number, completed: boolean) => {
    try {
      const res = await fetch("/api/dashboard/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId, completed }),
      })
      if (res.ok) mutate()
      else toast.error(tr("SessionPage.failedToUpdateTask"))
    } catch {
      toast.error(tr("SessionPage.failedToUpdateTask"))
    }
  }, [mutate])

  const saveEdit = useCallback(async () => {
    if (editingId === null || !editContent.trim()) return
    try {
      const res = await fetch("/api/dashboard/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId: editingId, content: editContent.trim() }),
      })
      if (res.ok) {
        mutate()
        toast.success(tr("SessionPage.taskUpdated"))
      } else {
        toast.error(tr("SessionPage.failedToUpdateTask"))
      }
    } catch {
      toast.error(tr("SessionPage.failedToUpdateTask"))
    }
    setEditingId(null)
    setEditContent("")
  }, [editingId, editContent, mutate])

  const deleteTask = useCallback(async (taskId: number) => {
    try {
      const res = await fetch("/api/dashboard/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      })
      if (res.ok) {
        mutate()
        toast.success(tr("SessionPage.taskDeleted"))
      } else {
        toast.error(tr("SessionPage.failedToDeleteTask"))
      }
    } catch {
      toast.error(tr("SessionPage.failedToDeleteTask"))
    }
  }, [mutate])

  const startEdit = (task: { id: number; content: string }) => {
    setEditingId(task.id)
    setEditContent(task.content)
    setTimeout(() => editInputRef.current?.focus(), 50)
  }

  const myTasks = data?.myTasks ?? []
  const activeTasks = useMemo(() => myTasks.filter((t) => !t.completed && !t.parentId), [myTasks])
  const completedTasks = useMemo(() => myTasks.filter((t) => t.completed && !t.parentId), [myTasks])
  const roomMembers = data?.roomMembers ?? []
  const membersWithTasks = useMemo(
    () => roomMembers.filter((m) => m.tasks.length > 0),
    [roomMembers]
  )

  return (
    <Layout SEO={{ title: tr("SessionPage.liveSessionLionbot"), description: tr("SessionPage.yourActiveStudySession") }}>
      <AdminGuard>
        {/* --- AI-REPLACED (2026-03-24) --- */}
        {/* Reason: Migrated to DashboardShell layout wrapper */}
        {/* Original: <div className="min-h-screen ..."><div className="max-w-6xl ..."><DashboardNav /><div className="flex-1 min-w-0 space-y-6"> */}
        <DashboardShell nav={<DashboardNav />}>
              {/* --- AI-MODIFIED (2026-03-16) --- */}
              {/* Purpose: session summary overlay when session ends */}
              {isLoading ? (
                <SessionSkeleton />
              ) : !data?.active && sessionSummary ? (
                <div className="flex flex-col items-center justify-center py-16 gap-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center">
                    <Trophy size={28} className="text-emerald-400" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-semibold text-foreground">{tr("SessionPage.sessionComplete")}</h2>
                    <p className="text-sm text-muted-foreground">{tr("SessionPage.greatWorkHereSYour")}</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-md w-full">
                    <div className="rounded-xl border border-border bg-card p-4 text-center">
                      <p className="text-2xl font-bold text-foreground tabular-nums">{sessionSummary.duration}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{tr("SessionPage.duration")}</p>
                    </div>
                    {sessionSummary.cycles !== null && (
                      <div className="rounded-xl border border-border bg-card p-4 text-center">
                        <p className="text-2xl font-bold text-foreground tabular-nums">{sessionSummary.cycles}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{tr("SessionPage.cycles")}</p>
                      </div>
                    )}
                    <div className="rounded-xl border border-border bg-card p-4 text-center">
                      <p className="text-2xl font-bold text-foreground tabular-nums">{sessionSummary.tasksCompleted}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{tr("SessionPage.tasksDone")}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => { setSessionSummary(null); router.push("/dashboard") }}
                    className="mt-2 text-sm text-primary hover:text-primary/80 flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft className="rtl:-scale-x-100" size={14} />{" "}{tr("SessionPage.backToOverview")}
                  </button>
                </div>
              ) : !data?.active ? (
                /* --- AI-MODIFIED (2026-06-10) --- pass daily-cap info (tickets #0098/#0112) --- */
                <NoSession capInfo={data?.dailyCapReached} />
                /* --- END AI-MODIFIED --- */
              ) : (
              /* --- END AI-MODIFIED --- */
                <>
                  {/* --- AI-REPLACED (2026-03-24) --- */}
                  {/* Reason: Migrated to shared PageHeader component for consistency */}
                  {/* What the new code does better: Consistent page header styling with breadcrumbs */}
                  {/* --- Original code (commented out for rollback) --- */}
                  {/* <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                        </span>
                        <h1 className="text-2xl font-bold text-foreground">Live Session</h1>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap text-sm text-muted-foreground">
                        <span>{data.session!.guildName}</span>
                        ... room, pomodoro, elapsed, camera/stream badges ...
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      ... room balance, deposit, overview link ...
                    </div>
                  </div> */}
                  {/* --- End original code --- */}
                  <PageHeader
                    title={tr("SessionPage.liveSession")}
                    breadcrumbs={[
                      // --- AI-MODIFIED (2026-11-03) --- breadcrumb labels via t()
                      { label: tr("dashboard:sidebar.sections.dashboard"), href: "/dashboard" },
                      { label: tr("SessionPage.liveSession") },
                      // --- END AI-MODIFIED ---
                    ]}
                    actions={
                      <div className="flex items-center gap-3">
                        {data.privateRoom && (
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border",
                              data.privateRoom.daysRemaining > 7
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                : data.privateRoom.daysRemaining > 3
                                  ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                  : "bg-red-500/10 text-red-400 border-red-500/20"
                            )}>
                              <Coins size={12} /> {data.privateRoom.coinBalance.toLocaleString()}
                              <span className="text-[10px] opacity-70 ms-0.5">
                                ({data.privateRoom.daysRemaining}d)
                              </span>
                            </span>
                            <button
                              onClick={() => setShowRoomDeposit(!showRoomDeposit)}
                              className="px-2 py-1 rounded-lg text-xs font-medium bg-amber-600/80 text-white hover:bg-amber-500 transition-colors"
                            >
                              {tr("SessionPage.deposit") /* AI-MODIFIED (2026-11-03) */}
                            </button>
                          </div>
                        )}
                        <Link href="/dashboard">
                          <a className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
                            onClick={() => sessionStorage.setItem("dismissed-session-redirect", "true")}>
                            <ArrowLeft className="rtl:-scale-x-100" size={14} /> {tr("SessionPage.overview") /* AI-MODIFIED (2026-11-03) */}
                          </a>
                        </Link>
                      </div>
                    }
                  />
                  <div className="flex items-center gap-3 flex-wrap text-sm text-muted-foreground -mt-4">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </span>
                    <span>{data.session!.guildName}</span>
                    {data.privateRoom && (
                      <>
                        <span className="text-border">|</span>
                        <span className="flex items-center gap-1 text-blue-400">
                          <DoorOpen size={12} /> {data.privateRoom.name || tr("SessionPage.privateRoom")}
                        </span>
                      </>
                    )}
                    {data.pomodoro && (
                      <>
                        <span className="text-border">|</span>
                        <span>{data.pomodoro.channelName}</span>
                      </>
                    )}
                    <span className="text-border">|</span>
                    <span className="font-mono tabular-nums">{elapsed}</span>
                    {data.session!.isCamera && (
                      <span className="flex items-center gap-1 text-blue-400 text-xs">
                        <Video size={12} />{" "}{tr("SessionPage.camera")}
                      </span>
                    )}
                    {data.session!.isStream && (
                      <span className="flex items-center gap-1 text-purple-400 text-xs">
                        <MonitorPlay size={12} />{" "}{tr("SessionPage.stream")}
                      </span>
                    )}
                  </div>
                  {/* --- END AI-REPLACED --- */}
                  {/* Room Deposit Panel (inline) */}
                  {data.privateRoom && showRoomDeposit && (
                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-amber-300 flex items-center gap-1.5">
                          <Coins size={14} />{" "}{tr("SessionPage.quickDeposit")}
                        </span>
                        <button onClick={() => setShowRoomDeposit(false)} className="text-muted-foreground hover:text-foreground">
                          <X size={14} />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[7, 14, 30].map((d) => (
                          <button
                            key={d}
                            disabled={depositing}
                            onClick={() => handleQuickDeposit(d)}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/20 transition-colors disabled:opacity-50"
                          >
                            <Trans t={tr} i18nKey="SessionPage.days" components={{ c0: <span className="ms-1 text-muted-foreground" /> }} values={{ d, value: d * data.privateRoom!.rentPrice }} />
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="number" min="1" placeholder={tr("SessionPage.customAmount")}
                          value={depositAmount}
                          onChange={(e) => setDepositAmount(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleCustomDeposit()}
                          className="flex-1 px-3 py-1.5 text-sm rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:border-amber-500/50 focus:outline-none"
                        />
                        <button
                          disabled={depositing || !depositAmount || Number(depositAmount) <= 0}
                          onClick={handleCustomDeposit}
                          className="px-4 py-1.5 text-sm font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-500 disabled:opacity-50 transition-colors"
                        >
                          {tr("SessionPage.deposit")}
                        </button>
                      </div>
                    </div>
                  )}
                  {/* Room expiry warning */}
                  {data.privateRoom && data.privateRoom.daysRemaining <= 3 && (
                    <div className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg text-xs",
                      data.privateRoom.daysRemaining <= 1
                        ? "bg-red-500/10 text-red-400 border border-red-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    )}>
                      <Clock size={12} />
                      {data.privateRoom.daysRemaining <= 0
                        ? tr("SessionPage.yourRoomWillExpireOn")
                        : tr("SessionPage.yourRoomExpiresInDays", { count: data.privateRoom.daysRemaining }) // AI-MODIFIED (2026-11-03)
                      }
                    </div>
                  )}
                  {/* --- END AI-MODIFIED --- */}

                  {/* --- AI-MODIFIED (2026-03-22) --- */}
                  {/* Purpose: Room owner control panel with rename, members, info */}
                  {isRoomOwner && data.privateRoom && (
                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 overflow-hidden">
                      <button onClick={() => setShowOwnerPanel(!showOwnerPanel)}
                        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-blue-500/10 transition-colors">
                        <span className="flex items-center gap-2 text-sm font-medium text-blue-300">
                          <Settings size={14} />{" "}{tr("SessionPage.roomControls")}
                        </span>
                        {showOwnerPanel ? <ChevronUp size={14} className="text-blue-400" /> : <ChevronDown size={14} className="text-blue-400" />}
                      </button>
                      {showOwnerPanel && (
                        <div className="px-4 pb-4 space-y-4 border-t border-blue-500/10">
                          {/* Room Name (editable) */}
                          <div className="pt-3 space-y-2">
                            <label className="text-[10px] uppercase tracking-wider text-blue-400/60 font-semibold">{tr("SessionPage.roomName")}</label>
                            {editingRoomName ? (
                              <div className="flex gap-2">
                                <input type="text" value={roomNameInput} onChange={(e) => setRoomNameInput(e.target.value)}
                                  onKeyDown={(e) => e.key === "Enter" && handleRoomRename()}
                                  maxLength={100} autoFocus
                                  className="flex-1 px-3 py-1.5 text-sm rounded-lg bg-muted border border-blue-500/30 text-foreground focus:border-blue-500/50 focus:outline-none" />
                                <button disabled={savingRoomName || !roomNameInput.trim()} onClick={handleRoomRename}
                                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white disabled:opacity-50">{tr("SessionPage.save")}</button>
                                <button onClick={() => setEditingRoomName(false)} className="text-muted-foreground hover:text-foreground"><X size={14} /></button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-foreground font-medium">{data.privateRoom.name || tr("SessionPage.privateRoom")}</span>
                                <button onClick={() => { setRoomNameInput(data.privateRoom!.name || ""); setEditingRoomName(true) }}
                                  className="text-blue-400/60 hover:text-blue-400"><PencilLine size={12} /></button>
                              </div>
                            )}
                          </div>

                          {/* Room Info Badges */}
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-1 rounded-md text-[10px] bg-muted text-muted-foreground border border-border">
                              <Coins size={9} className="inline me-1" />{tr("SessionPage.dayRent", { rentPrice: data.privateRoom.rentPrice })}
                            </span>
                            <span className="px-2 py-1 rounded-md text-[10px] bg-muted text-muted-foreground border border-border">
                              <Users size={9} className="inline me-1" />{tr("SessionPage.members", { memberCount: data.privateRoom.memberCount, value: roomDetail ? `/${roomDetail.memberCap}` : "" })}
                            </span>
                            {data.privateRoom.createdAt && (
                              <span className="px-2 py-1 rounded-md text-[10px] bg-muted text-muted-foreground border border-border">
                                <Clock size={9} className="inline me-1" />{tr("SessionPage.createdDAgo", { Math: Math.floor((Date.now() - new Date(data.privateRoom.createdAt).getTime()) / 86400000) })}
                              </span>
                            )}
                          </div>

                          {/* Member List */}
                          {roomDetail && (
                            <div className="space-y-1.5">
                              <label className="text-[10px] uppercase tracking-wider text-blue-400/60 font-semibold">{tr("SessionPage.members2", { length: roomDetail.members.length })}</label>
                              <div className="space-y-1 max-h-40 overflow-y-auto">
                                {roomDetail.members.slice(0, 10).map((m) => (
                                  <div key={m.userId} className="flex items-center gap-2 py-1 px-1.5 rounded hover:bg-blue-500/5">
                                    {m.avatarUrl ? <img src={m.avatarUrl} alt="" className="w-5 h-5 rounded-full" /> : <div className="w-5 h-5 rounded-full bg-muted" />}
                                    <span className="text-xs text-foreground flex-1 truncate">{m.displayName}</span>
                                    {m.isOwner && <Crown size={9} className="text-amber-400" />}
                                    <Trans t={tr} i18nKey="SessionPage.h" components={{ c0: <span className="text-[10px] text-muted-foreground tabular-nums" /> }} values={{ Math: Math.floor(m.totalStudySeconds / 3600) }} />
                                    {!m.isOwner && m.contribution > 0 && (
                                      <span className="text-[10px] text-amber-400/60 tabular-nums">{m.contribution}<Coins size={7} className="inline ms-0.5" /></span>
                                    )}
                                  </div>
                                ))}
                                {roomDetail.members.length > 10 && (
                                  <p className="text-[10px] text-muted-foreground text-center">{tr("SessionPage.more", { value: roomDetail.members.length - 10 })}</p>
                                )}
                              </div>
                            </div>
                          )}

                          {/* --- AI-MODIFIED (2026-03-22) --- */}
                          {/* Purpose: Timer controls for room owners in session panel */}
                          {canManageTimer && (
                            <div className="space-y-2">
                              <label className="text-[10px] uppercase tracking-wider text-blue-400/60 font-semibold flex items-center gap-1">
                                <Timer size={9} />{" "}{tr("SessionPage.roomTimer")}
                              </label>
                              {!hasRoomTimer && !timerCreating ? (
                                <button onClick={() => setTimerCreating(true)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 border border-purple-500/20 transition-colors">
                                  <Plus size={10} />{" "}{tr("SessionPage.addTimer")}
                                </button>
                              ) : timerCreating ? (
                                <div className="space-y-2">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="text-[10px] text-muted-foreground block mb-0.5">{tr("SessionPage.focus")}</label>
                                      <input type="number" min={1} max={1440} value={timerFocus} onChange={(e) => setTimerFocus(Number(e.target.value))}
                                        className="w-full px-2 py-1 text-xs rounded bg-muted border border-border text-foreground focus:border-purple-500/50 focus:outline-none" />
                                    </div>
                                    <div>
                                      <label className="text-[10px] text-muted-foreground block mb-0.5">{tr("SessionPage.break")}</label>
                                      <input type="number" min={1} max={1440} value={timerBreak} onChange={(e) => setTimerBreak(Number(e.target.value))}
                                        className="w-full px-2 py-1 text-xs rounded bg-muted border border-border text-foreground focus:border-purple-500/50 focus:outline-none" />
                                    </div>
                                  </div>
                                  <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground cursor-pointer">
                                    <input type="checkbox" checked={timerAutoRestart} onChange={(e) => setTimerAutoRestart(e.target.checked)}
                                      className="rounded border-border bg-muted text-purple-500" />
                                    {tr("SessionPage.autoRestart")}
                                  </label>
                                  <div className="flex gap-2">
                                    <button onClick={handleTimerCreate} disabled={timerLoading}
                                      className="px-3 py-1 text-xs rounded bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-50">{tr("SessionPage.create")}</button>
                                    <button onClick={() => setTimerCreating(false)}
                                      className="px-3 py-1 text-xs rounded bg-muted text-foreground hover:bg-accent">{tr("SessionPage.cancel")}</button>
                                  </div>
                                </div>
                              ) : data.pomodoro ? (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                      <Trans t={tr} i18nKey="SessionPage.mM" components={{ c0: <span />, c1: <span className={cn("px-1 py-0.5 rounded text-[9px] font-semibold",
                                        data.pomodoro.stage === "stopped"
                                          ? "bg-muted text-muted-foreground"
                                          : "bg-emerald-500/15 text-emerald-400"
                                      )} /> }} values={{ Math: Math.floor(data.pomodoro.focusLength / 60), Math2: Math.floor(data.pomodoro.breakLength / 60), value: data.pomodoro.stage === "stopped" ? tr("SessionPage.stopped") : tr("SessionPage.running") }} />
                                    </div>
                                    <div className="flex gap-1">
                                      {data.pomodoro.stage === "stopped" ? (
                                        <button onClick={() => handleTimerStartStop("start")} disabled={timerLoading}
                                          className="p-1 rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-50" title={tr("SessionPage.start")}>
                                          <Play size={10} />
                                        </button>
                                      ) : (
                                        <button onClick={() => handleTimerStartStop("stop")} disabled={timerLoading}
                                          className="p-1 rounded bg-red-500/15 text-red-400 hover:bg-red-500/25 disabled:opacity-50" title={tr("SessionPage.stop")}>
                                          <Square size={10} />
                                        </button>
                                      )}
                                      <button onClick={() => {
                                        setTimerFocus(Math.floor(data.pomodoro!.focusLength / 60))
                                        setTimerBreak(Math.floor(data.pomodoro!.breakLength / 60))
                                        setTimerEditing(!timerEditing)
                                      }} className="p-1 rounded bg-muted text-foreground hover:bg-accent" title={tr("SessionPage.edit")}>
                                        <Pencil size={10} />
                                      </button>
                                      <button onClick={handleTimerDelete} disabled={timerLoading}
                                        className="p-1 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-50" title={tr("SessionPage.delete")}>
                                        <Trash2 size={10} />
                                      </button>
                                    </div>
                                  </div>
                                  {timerEditing && (
                                    <div className="space-y-2 pt-1">
                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="text-[10px] text-muted-foreground block mb-0.5">{tr("SessionPage.focus")}</label>
                                          <input type="number" min={1} max={1440} value={timerFocus} onChange={(e) => setTimerFocus(Number(e.target.value))}
                                            className="w-full px-2 py-1 text-xs rounded bg-muted border border-border text-foreground focus:border-purple-500/50 focus:outline-none" />
                                        </div>
                                        <div>
                                          <label className="text-[10px] text-muted-foreground block mb-0.5">{tr("SessionPage.break")}</label>
                                          <input type="number" min={1} max={1440} value={timerBreak} onChange={(e) => setTimerBreak(Number(e.target.value))}
                                            className="w-full px-2 py-1 text-xs rounded bg-muted border border-border text-foreground focus:border-purple-500/50 focus:outline-none" />
                                        </div>
                                      </div>
                                      <label className="flex items-center gap-1.5 text-[10px] text-muted-foreground cursor-pointer">
                                        <input type="checkbox" checked={timerAutoRestart} onChange={(e) => setTimerAutoRestart(e.target.checked)}
                                          className="rounded border-border bg-muted text-purple-500" />
                                        {tr("SessionPage.autoRestart")}
                                      </label>
                                      <div className="flex gap-2">
                                        <button onClick={handleTimerEdit} disabled={timerLoading}
                                          className="px-3 py-1 text-xs rounded bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-50">{tr("SessionPage.save")}</button>
                                        <button onClick={() => setTimerEditing(false)}
                                          className="px-3 py-1 text-xs rounded bg-muted text-foreground hover:bg-accent">{tr("SessionPage.cancel")}</button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ) : null}
                            </div>
                          )}
                          {/* --- END AI-MODIFIED --- */}

                          {/* Quick Links */}
                          <div className="flex gap-3 pt-1">
                            <Link href="/dashboard/rooms">
                              <a className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1">
                                <ExternalLink size={9} />{" "}{tr("SessionPage.manageAllRooms")}
                              </a>
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {/* --- END AI-MODIFIED --- */}

                  {/* Activity Tag */}
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
                    <Pencil size={14} className="text-muted-foreground flex-shrink-0" />
                    {editingActivity ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          ref={activityInputRef}
                          type="text"
                          placeholder={tr("SessionPage.whatAreYouWorkingOn")}
                          value={activityInput}
                          onChange={(e) => setActivityInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") setActivity(activityInput.trim() || null)
                            if (e.key === "Escape") setEditingActivity(false)
                          }}
                          maxLength={10}
                          className="flex-1 bg-transparent text-sm text-foreground border-b border-primary/40 outline-none py-0.5"
                          autoFocus
                        />
                        <span className="text-[10px] text-muted-foreground tabular-nums">{activityInput.length}/10</span>
                        <button
                          onClick={() => setActivity(activityInput.trim() || null)}
                          className="text-xs text-primary hover:text-primary/80 font-medium"
                        >{tr("SessionPage.save")}</button>
                        <button
                          onClick={() => setEditingActivity(false)}
                          className="text-muted-foreground hover:text-foreground p-0.5"
                        ><X size={12} /></button>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center justify-between">
                        {data.session!.activity ? (
                          <span className="text-sm text-foreground">{data.session!.activity}</span>
                        ) : (
                          <span className="text-sm text-muted-foreground/60 italic">
                            {tr("SessionPage.whatAreYouWorkingOn")}
                          </span>
                        )}
                        <button
                          onClick={() => {
                            setActivityInput(data.session!.activity || "")
                            setEditingActivity(true)
                          }}
                          className="text-xs text-muted-foreground hover:text-primary transition-colors"
                        >
                          {data.session!.activity ? tr("SessionPage.edit") : tr("SessionPage.setActivity")}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Pomodoro Timer */}
                  {data.pomodoro && data.pomodoro.stage !== "stopped" && (
                    <div className={cn(
                      "relative rounded-2xl border p-6 flex flex-col items-center gap-4 transition-all duration-700",
                      data.pomodoro.stage === "focus"
                        ? "border-amber-500/30 bg-gradient-to-b from-amber-500/5 to-transparent"
                        : "border-cyan-500/30 bg-gradient-to-b from-cyan-500/5 to-transparent",
                      celebratingCycle && "ring-2 ring-amber-400/50 shadow-lg shadow-amber-400/20"
                    )}>
                      <CountdownRing
                        totalSeconds={data.pomodoro.stageDurationSeconds}
                        remainingSeconds={data.pomodoro.remainingSeconds}
                        stage={data.pomodoro.stage}
                        size={typeof window !== 'undefined' && window.innerWidth < 640 ? 130 : 180}
                      />
                      <div className="text-center space-y-1">
                        <p className={cn(
                          "text-xs font-bold uppercase tracking-[0.2em]",
                          data.pomodoro.stage === "focus" ? "text-amber-400" : "text-cyan-400"
                        )}>
                          {data.pomodoro.stage === "focus" ? tr("SessionPage.focusTime") : tr("SessionPage.breakTime")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tr("SessionPage.mFocusMBreak", { Math: Math.floor(data.pomodoro.focusLength / 60), Math2: Math.floor(data.pomodoro.breakLength / 60) })}
                        </p>
                      </div>

                      {/* --- AI-MODIFIED (2026-03-16) --- */}
                      {/* Purpose: cycle counter dots + notification toggle */}
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: Math.min(data.pomodoro.cycleNumber, 8) }).map((_, i) => (
                          <div
                            key={i}
                            className={cn(
                              "w-2 h-2 rounded-full transition-all",
                              i < data.pomodoro!.cycleNumber - 1
                                ? data.pomodoro!.stage === "focus" ? "bg-amber-400" : "bg-cyan-400"
                                : data.pomodoro!.stage === "focus"
                                  ? "bg-amber-400 animate-pulse"
                                  : "bg-cyan-400 animate-pulse"
                            )}
                          />
                        ))}
                        <Trans t={tr} i18nKey="SessionPage.cycle" components={{ c0: <span className="text-[10px] text-muted-foreground ms-1 tabular-nums" /> }} values={{ cycleNumber: data.pomodoro.cycleNumber }} />
                      </div>

                      <div className="flex items-center gap-3">
                        <Link href="/dashboard/session/focus">
                          <a className={cn(
                            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                            data.pomodoro.stage === "focus"
                              ? "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25"
                              : "bg-cyan-500/15 text-cyan-400 hover:bg-cyan-500/25"
                          )}>
                            <Maximize2 size={14} />{" "}{tr("SessionPage.focusMode")}
                          </a>
                        </Link>
                        <button
                          onClick={notifications.toggle}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors",
                            notifications.enabled
                              ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                              : "bg-muted/50 text-muted-foreground hover:bg-muted"
                          )}
                          title={notifications.enabled ? tr("SessionPage.disableAlerts") : tr("SessionPage.enableStageChangeAlerts")}
                        >
                          {notifications.enabled ? <Bell size={13} /> : <BellOff size={13} />}
                          {notifications.enabled ? tr("SessionPage.alertsOn") : tr("SessionPage.alerts")}
                        </button>
                      </div>
                      {/* --- END AI-MODIFIED --- */}
                    </div>
                  )}

                  {/* Room Members */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Users size={16} className="text-muted-foreground" />
                      <h2 className="text-base font-semibold text-foreground">
                        <Trans t={tr} i18nKey="SessionPage.inThisRoom" components={{ c0: <span className="ms-2 text-xs text-muted-foreground font-normal" /> }} values={{ value: roomMembers.length + 1, value2: roomMembers.length === 0 ? tr("SessionPage.person") : tr("SessionPage.people") }} />
                      </h2>
                    </div>

                    {roomMembers.length === 0 ? (
                      <div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
                        {tr("SessionPage.youReTheOnlyOne")}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* --- AI-MODIFIED (2026-03-16) --- */}
                        {/* Purpose: show study duration + camera/stream badges per member */}
                        {roomMembers.map((member) => (
                          <div key={member.userId} className="rounded-xl border border-border bg-card p-4 space-y-3">
                            <div className="flex items-center gap-3">
                              {member.avatarUrl ? (
                                <img src={member.avatarUrl} alt="" className="w-8 h-8 rounded-full" />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                                  <Users size={14} className="text-muted-foreground" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium text-foreground truncate">{member.displayName}</p>
                                  {member.isCamera && (
                                    <Video size={11} className="text-blue-400 flex-shrink-0" />
                                  )}
                                  {member.isStream && (
                                    <MonitorPlay size={11} className="text-purple-400 flex-shrink-0" />
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {member.activity ? (
                                    <p className="text-[10px] text-primary/80 truncate">{member.activity}</p>
                                  ) : member.tasks.length > 0 ? (
                                    <p className="text-[10px] text-muted-foreground">
                                      {tr("SessionPage.activeTask", { length: member.tasks.length, value: member.tasks.length !== 1 ? tr("SessionPage.s") : "" })}
                                    </p>
                                  ) : null}
                                  {member.startTime && (
                                    <span className="text-[10px] text-muted-foreground/60 tabular-nums flex-shrink-0">
                                      {formatMemberDuration(member.startTime)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            {/* --- END AI-MODIFIED --- */}
                            {member.tasks.length > 0 && (
                              <div className="space-y-1.5 ps-1">
                                {member.tasks.slice(0, 5).map((task) => (
                                  <div key={task.id} className="flex items-start gap-2 text-sm">
                                    <Circle size={12} className="text-muted-foreground mt-0.5 flex-shrink-0" />
                                    <span className="text-muted-foreground leading-tight">{task.content}</span>
                                  </div>
                                ))}
                                {member.tasks.length > 5 && (
                                  <p className="text-[10px] text-muted-foreground/60 ps-5">
                                    {tr("SessionPage.more", { value: member.tasks.length - 5 })}
                                  </p>
                                )}
                              </div>
                            )}
                            {member.tasks.length === 0 && (
                              <p className="text-xs text-muted-foreground/60 italic">{tr("SessionPage.noTasksSet")}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* My Tasks */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckSquare size={16} className="text-muted-foreground" />
                        <h2 className="text-base font-semibold text-foreground">
                          {tr("SessionPage.myTasks")}
                          {activeTasks.length > 0 && (
                            <span className="ms-2 text-xs text-muted-foreground font-normal">
                              {tr("SessionPage.active", { length: activeTasks.length })}
                            </span>
                          )}
                        </h2>
                      </div>
                      <Link href="/dashboard/tasks">
                        <Trans t={tr} i18nKey="SessionPage.fullTaskList" components={{ c0: <a className="text-xs text-primary hover:text-primary/80 transition-colors" /> }} />
                      </Link>
                    </div>

                    {/* Add Task */}
                    <div className="flex gap-2">
                      <input
                        ref={addInputRef}
                        type="text"
                        placeholder={tr("SessionPage.addATask")}
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
                        maxLength={100}
                        className="flex-1 bg-card border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition-shadow"
                      />
                      <button
                        onClick={addTask}
                        disabled={adding || !newTask.trim()}
                        className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors flex items-center gap-1.5"
                      >
                        <Plus size={14} />{" "}{tr("SessionPage.add")}
                      </button>
                    </div>

                    {/* Active Tasks */}
                    <div className="rounded-xl border border-border bg-card divide-y divide-border">
                      {activeTasks.length === 0 && completedTasks.length === 0 ? (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                          {tr("SessionPage.noTasksYetAddOne")}
                        </div>
                      ) : (
                        <>
                          {activeTasks.map((task) => (
                            <TaskRow
                              key={task.id}
                              task={task}
                              editingId={editingId}
                              editContent={editContent}
                              editInputRef={editInputRef}
                              onToggle={() => toggleTask(task.id, true)}
                              onStartEdit={() => startEdit(task)}
                              onSetEditContent={setEditContent}
                              onSaveEdit={saveEdit}
                              onCancelEdit={() => { setEditingId(null); setEditContent("") }}
                              onDelete={() => deleteTask(task.id)}
                            />
                          ))}
                          {completedTasks.length > 0 && (
                            <div className="px-4 py-2 bg-muted/20">
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-semibold">
                                {tr("SessionPage.completed", { length: completedTasks.length })}
                              </p>
                            </div>
                          )}
                          {completedTasks.slice(0, 5).map((task) => (
                            <TaskRow
                              key={task.id}
                              task={task}
                              editingId={editingId}
                              editContent={editContent}
                              editInputRef={editInputRef}
                              onToggle={() => toggleTask(task.id, false)}
                              onStartEdit={() => startEdit(task)}
                              onSetEditContent={setEditContent}
                              onSaveEdit={saveEdit}
                              onCancelEdit={() => { setEditingId(null); setEditContent("") }}
                              onDelete={() => deleteTask(task.id)}
                            />
                          ))}
                          {completedTasks.length > 5 && (
                            <div className="px-4 py-2 text-xs text-muted-foreground text-center">
                              {tr("SessionPage.moreCompleted", { value: completedTasks.length - 5 })}{" "}
                              <Link href="/dashboard/tasks">
                                <Trans t={tr} i18nKey="SessionPage.viewAll" components={{ c0: <a className="text-primary hover:underline" /> }} />
                              </Link>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Progress */}
                    {myTasks.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <Trans t={tr} i18nKey="SessionPage.progressDone" components={{ c0: <span />, c1: <span /> }} values={{ length: myTasks.filter((t) => t.completed).length, length2: myTasks.length }} />
                        </div>
                        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{
                              width: `${(myTasks.filter((t) => t.completed).length / myTasks.length) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
        </DashboardShell>
        {/* --- END AI-REPLACED --- */}
      </AdminGuard>
    </Layout>
  )
}

function TaskRow({
  task,
  editingId,
  editContent,
  editInputRef,
  onToggle,
  onStartEdit,
  onSetEditContent,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: {
  task: { id: number; content: string; completed: boolean }
  editingId: number | null
  editContent: string
  editInputRef: React.RefObject<HTMLInputElement>
  onToggle: () => void
  onStartEdit: () => void
  onSetEditContent: (v: string) => void
  onSaveEdit: () => void
  onCancelEdit: () => void
  onDelete: () => void
}) {
  const isEditing = editingId === task.id
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 group hover:bg-muted/20 transition-colors">
      <button
        onClick={onToggle}
        className={cn(
          "flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
          task.completed
            ? "bg-emerald-500 border-emerald-500 text-white"
            : "border-border hover:border-primary"
        )}
      >
        {task.completed && <Check size={10} strokeWidth={3} />}
      </button>
      {isEditing ? (
        <input
          ref={editInputRef}
          type="text"
          value={editContent}
          onChange={(e) => onSetEditContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSaveEdit()
            if (e.key === "Escape") onCancelEdit()
          }}
          onBlur={onSaveEdit}
          maxLength={100}
          className="flex-1 bg-transparent text-sm text-foreground border-b border-primary/40 outline-none py-0.5"
        />
      ) : (
        <span
          onClick={onStartEdit}
          className={cn(
            "flex-1 text-sm cursor-text",
            task.completed ? "line-through text-muted-foreground/60" : "text-foreground"
          )}
        >
          {task.content}
        </span>
      )}
      <button
        onClick={onDelete}
        className="flex-shrink-0 lg:opacity-0 lg:group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all p-1"
      >
        <Trash2 size={13} />
      </button>
    </div>
  )
}

// --- AI-MODIFIED (2026-06-10) ---
// Purpose: Tickets #0098/#0112 — when the member has reached a server's daily
//   voice cap, this page used to say only "No Active Session", which read as a
//   bug while sitting in a voice channel. Show which server's daily limit was
//   reached and when tracking resumes (rendered in the viewer's local time).
interface CapInfo {
  guildId: string
  guildName: string | null
  capSeconds: number
  trackedSeconds: number
  resumesAt: string
}

// --- AI-MODIFIED (2026-11-03) ---
// Purpose: formatCapHours takes the component's t so "8 hours" comes from dashboard-session.json ("NoSession.capHours")
// --- Original code (commented out for rollback) ---
// function formatCapHours(seconds: number): string {
//   const hours = seconds / 3600
//   const rounded = Math.round(hours * 10) / 10
//   return `${rounded % 1 === 0 ? rounded.toFixed(0) : rounded} hour${rounded === 1 ? "" : "s"}`
// }
// --- End original code ---
function formatCapHours(seconds: number, t: TFunction): string {
  const hours = seconds / 3600
  const rounded = Math.round(hours * 10) / 10
  return t("NoSession.capHours", { count: rounded, value: rounded % 1 === 0 ? rounded.toFixed(0) : rounded })
}
// --- END AI-MODIFIED ---

function NoSession({ capInfo }: { capInfo?: CapInfo[] }) {
  // AI-MODIFIED (2026-11-03): visible text via t() (scripts/i18n-extract-jsx.cjs)
  const { t } = useTranslation("dashboard-session")
  const capped = capInfo && capInfo.length > 0 ? capInfo : null
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center">
        <Radio size={28} className="text-muted-foreground" />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">{t("NoSession.noActiveSession")}</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          {t("NoSession.joinAVoiceChannelIn")}
        </p>
      </div>
      {capped && (
        <div className="max-w-md w-full space-y-2">
          {capped.map((c) => (
            <div
              key={c.guildId}
              className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-start"
            >
              <Hourglass size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-200/90">
                <Trans t={t} i18nKey="NoSession.youHaveReachedSDaily" components={{ c0: <strong />, c1: <strong /> }} values={{ value: c.guildName || t("NoSession.aServer"), value2: formatCapHours(c.capSeconds, t), value3: new Date(c.resumesAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), value4: new Date(c.resumesAt).toLocaleDateString([], { month: "short", day: "numeric" }) }} />
              </p>
            </div>
          ))}
        </div>
      )}
      <Link href="/dashboard">
        <a className="mt-2 text-sm text-primary hover:text-primary/80 flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="rtl:-scale-x-100" size={14} />{" "}{t("NoSession.backToOverview")}
        </a>
      </Link>
    </div>
  )
}
// --- END AI-MODIFIED ---

function SessionSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-64 rounded-2xl" />
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-48 rounded-xl" />
    </div>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale ?? "en", ["common", "dashboard", "dashboard-session"])),
  },
})
