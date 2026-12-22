// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: A channel in the settings of a server is a channel of that server,
//          and a role of a rank is one of its roles. The routes ask here right
//          before they save.
// ============================================================
import { ValidationError } from "@/utils/apiHandler"

type DiscordId = bigint | null | undefined

/** The ids of all channels or roles of a server. Asked fresh, so one made a moment ago counts. */
async function idsOf(guildId: bigint, kind: "channels" | "roles"): Promise<Set<string>> {
  const ask = () =>
    fetch(`https://discord.com/api/v10/guilds/${guildId}/${kind}`, {
      headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` },
      signal: AbortSignal.timeout(8000), // Discord can be silent too
    })
  try {
    let answer = await ask()
    if (answer.status === 429) {
      const seconds = Math.min(Number(answer.headers.get("retry-after")) || 2, 5)
      await new Promise((resume) => setTimeout(resume, seconds * 1000))
      answer = await ask()
    }
    // Leo is not in this server (any more). Trying again later does not change that.
    if (answer.status === 403 || answer.status === 404) {
      throw new ValidationError(`Leo can't see this server's ${kind}. Check that Leo is still in the server.`)
    }
    if (!answer.ok) throw new Error(`Discord answered ${answer.status}`)
    const found: Array<{ id: string }> = await answer.json()
    if (found.length === 0) throw new Error("Discord sent an empty list")
    return new Set(found.map(({ id }) => id))
  } catch (err) {
    if (err instanceof ValidationError) throw err
    console.error(`Could not load the ${kind} of server ${guildId}:`, err)
    throw new ValidationError("Discord isn't answering right now. Try again in a minute.", 503)
  }
}

/**
 * The new channels in `wanted` that are not channels of this server. `saved`
 * is what the settings hold already: a channel that stays is not checked, so an
 * old, deleted channel never blocks saving something else.
 */
export async function foreignChannels(
  guildId: bigint,
  wanted: DiscordId[],
  saved: DiscordId[] = []
): Promise<bigint[]> {
  const added = wanted.filter((id): id is bigint => id != null && !saved.includes(id))
  if (added.length === 0) return []
  const own = await idsOf(guildId, "channels")
  return added.filter((id) => !own.has(String(id)))
}

/** Stops the request with one plain line when a new channel is not one of this server. */
export async function requireOwnChannels(
  guildId: bigint,
  wanted: DiscordId[],
  saved: DiscordId[] = []
): Promise<void> {
  if ((await foreignChannels(guildId, wanted, saved)).length > 0) {
    throw new ValidationError("That channel isn't in this server. Pick one from the list.")
  }
}

/** The same for the roles of new ranks. */
export async function requireOwnRoles(guildId: bigint, roles: bigint[]): Promise<void> {
  if (roles.length === 0) return
  const own = await idsOf(guildId, "roles")
  if (!roles.every((id) => own.has(String(id)))) {
    throw new ValidationError("That role isn't in this server. Pick one from the list.")
  }
}
