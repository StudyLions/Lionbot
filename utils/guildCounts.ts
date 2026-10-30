// ============================================================
// AI-GENERATED FILE
// Created: 2026-10-30
// Purpose: One place for "how many servers is Leo in".
//          guild_config.left_at was never written by the bot before
//          2026-10-30, so `count(left_at IS NULL)` counted every server
//          Leo was ever in (87,411 vs 74,556 real on 2026-10-30).
//          The real number comes from the bot itself: the analytics
//          server stores an all-shard snapshot (len(bot.guilds) summed
//          over all 32 shards) every 15 minutes in analytics.snapshots.
//          We use that while it is fresh, then the per-shard counts in
//          shard_data, and only then the left_at count (correct once the
//          bot fix + backfill have run).
// ============================================================
import { prisma } from "@/utils/prisma"

/** A snapshot older than this is treated as missing. */
const SNAPSHOT_MAX_AGE_MS = 6 * 60 * 60 * 1000

/**
 * The left_at count is trusted when it is not clearly above the bot's own
 * count. Before the backfill it is ~17% too high; after it, it is at or a
 * little below the live count (servers that never got a config row).
 */
const LEFT_AT_TOLERANCE = 1.02

export interface GuildCounts {
  /** Best number of servers Leo is in right now. */
  servers: number
  /** Where `servers` came from. */
  source: "snapshot" | "shards" | "guild_config"
  /** guild_config rows whose left_at is empty (raw, may be stale). */
  configActive: number
  /** All guild_config rows (every server that ever got a config row). */
  configTotal: number
  /** False while left_at has not been backfilled (configActive is inflated). */
  leftAtReliable: boolean
  /**
   * Servers still present among the configTotal rows. Equals configActive once
   * left_at is reliable; before that it is capped by the live count.
   */
  configStillActive: number
}

async function latestSnapshotGuildCount(): Promise<number | null> {
  try {
    const rows = await prisma.$queryRaw<{ guild_count: number; created_at: Date }[]>`
      SELECT guild_count, created_at
      FROM analytics.snapshots
      ORDER BY snapshotid DESC
      LIMIT 1
    `
    const row = rows[0]
    if (!row) return null
    const count = Number(row.guild_count)
    const age = Date.now() - new Date(row.created_at).getTime()
    if (!Number.isFinite(count) || count <= 0 || age > SNAPSHOT_MAX_AGE_MS) return null
    return count
  } catch (e) {
    // analytics schema missing, no USAGE grant, or unreachable: fall back to shard_data.
    // Review round: log it, so a silent fallback in production shows up in the Vercel logs.
    console.warn("guildCounts: analytics.snapshots unavailable, falling back:", e)
    return null
  }
}

/**
 * Second source: shard_data.guild_count, which every shard rewrites with
 * len(bot.guilds) on ready, on join and on leave. Uses the newest
 * (appname, shard_count) group and only when every shard of it has a row,
 * so leftovers from an older shard layout are never summed in.
 */
async function shardDataGuildCount(): Promise<number | null> {
  try {
    const rows = await prisma.$queryRaw<{ shard_count: number; shards: number; guilds: number | null }[]>`
      SELECT shard_count, COUNT(*)::int AS shards, SUM(guild_count)::int AS guilds
      FROM shard_data
      GROUP BY appname, shard_count
      ORDER BY MAX(last_login) DESC NULLS LAST
      LIMIT 1
    `
    const row = rows[0]
    if (!row) return null
    const guilds = Number(row.guilds)
    if (Number(row.shards) !== Number(row.shard_count) || !Number.isFinite(guilds) || guilds <= 0) return null
    return guilds
  } catch (e) {
    console.warn("guildCounts: shard_data unavailable, falling back:", e)
    return null
  }
}

export async function getGuildCounts(): Promise<GuildCounts> {
  const [snapshotCount, shardCount, configActive, configTotal] = await Promise.all([
    latestSnapshotGuildCount(),
    shardDataGuildCount(),
    prisma.guild_config.count({ where: { left_at: null } }),
    prisma.guild_config.count(),
  ])

  const liveCount = snapshotCount ?? shardCount
  const liveSource = snapshotCount !== null ? "snapshot" : "shards"

  if (liveCount === null) {
    // Review round: with no live count we cannot tell whether left_at has been backfilled,
    // so it is reported as NOT reliable (before the backfill it is ~17% too high and the
    // retention figure would be a fake ~100%). Callers hide retention in this case.
    console.warn("guildCounts: no fresh snapshot and incomplete shard_data; using the left_at count")
    return {
      servers: configActive,
      source: "guild_config",
      configActive,
      configTotal,
      leftAtReliable: false,
      configStillActive: configActive,
    }
  }

  const leftAtReliable = configActive <= liveCount * LEFT_AT_TOLERANCE
  return {
    servers: liveCount,
    source: liveSource,
    configActive,
    configTotal,
    leftAtReliable,
    configStillActive: leftAtReliable
      ? configActive
      : Math.min(liveCount, configTotal),
  }
}
