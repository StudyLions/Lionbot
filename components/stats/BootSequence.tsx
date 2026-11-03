// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-19
// Purpose: Terminal boot sequence animation on page load
// ============================================================
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"

// --- AI-REPLACED (2026-11-03) ---
// Reason: re-shard 32 -> 48; the shard line named a fixed 32.
// What the new code does better: the shard line uses the live count from /api/stats/nerds when it
//         has arrived before the line appears, and reads "LOADING SHARDS" otherwise.
// --- Original code (commented out for rollback) ---
// const BOOT_LINES = [
//   { text: "> CONNECTING TO STUDYLION MAINFRAME...", delay: 0 },
//   { text: "> AUTHENTICATING.............. OK", delay: 300 },
//   { text: "> LOADING 32 SHARDS........... OK", delay: 600 },
//   { text: "> QUERYING 500,000,000 ROWS... OK", delay: 900 },
//   { text: "> ACCESS GRANTED_", delay: 1200 },
// ]
// --- End original code ---
const SHARD_LINE_INDEX = 2
const bootLines = (shardCount?: number) => [
  { text: "> CONNECTING TO STUDYLION MAINFRAME...", delay: 0 },
  { text: "> AUTHENTICATING.............. OK", delay: 300 },
  {
    text: `${`> LOADING ${shardCount ? `${shardCount} ` : ""}SHARDS`.padEnd(30, ".")} OK`,
    delay: 600,
  },
  { text: "> QUERYING 500,000,000 ROWS... OK", delay: 900 },
  { text: "> ACCESS GRANTED_", delay: 1200 },
]
const BOOT_LINES = bootLines()
// --- END AI-REPLACED ---

export default function BootSequence({
  onComplete,
  // --- AI-MODIFIED (2026-11-03) --- re-shard: optional live shard count
  shardCount,
}: {
  onComplete: () => void
  shardCount?: number
  // --- END AI-MODIFIED ---
}) {
  const [visibleLines, setVisibleLines] = useState(0)
  const [done, setDone] = useState(false)
  // --- AI-MODIFIED (2026-11-03) ---
  // Purpose: re-shard; take the count only until the shard line is shown, so it never changes on screen.
  const [shownShardCount, setShownShardCount] = useState<number | undefined>(undefined)
  useEffect(() => {
    if (visibleLines <= SHARD_LINE_INDEX && shardCount && shardCount > 0) setShownShardCount(shardCount)
  }, [shardCount, visibleLines])
  const lines = shownShardCount ? bootLines(shownShardCount) : BOOT_LINES
  // --- END AI-MODIFIED ---

  useEffect(() => {
    const timers: NodeJS.Timeout[] = []

    BOOT_LINES.forEach((line, i) => {
      timers.push(
        setTimeout(() => setVisibleLines(i + 1), line.delay)
      )
    })

    timers.push(
      setTimeout(() => {
        setDone(true)
        setTimeout(onComplete, 400)
      }, 1600)
    )

    return () => timers.forEach(clearTimeout)
  }, [onComplete])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
        >
          <div className="font-mono text-sm sm:text-base space-y-1 px-4">
            {/* --- AI-MODIFIED (2026-11-03) --- re-shard (was: BOOT_LINES.slice) */}
            {lines.slice(0, visibleLines).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`${
                  line.text.includes("ACCESS GRANTED")
                    ? "text-green-400"
                    : "text-green-500/80"
                }`}
                style={
                  line.text.includes("ACCESS GRANTED")
                    ? { textShadow: "0 0 20px rgba(0,255,65,0.6)" }
                    : {}
                }
              >
                {line.text}
              </motion.div>
            ))}
            <span className="inline-block w-2 h-4 bg-green-400 animate-pulse" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
