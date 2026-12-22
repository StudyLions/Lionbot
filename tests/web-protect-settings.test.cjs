// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: Tests for ready ranks, saved roles, monthly posts and the channels in
//          the settings. The real routes and parts of the real pages run with a
//          database in memory and a pretend Discord (tests/helpers/fake-site.cjs).
// Run: node --test tests/web-protect-settings.test.cjs
//      WEB_ROOT = the copy of the site to test (default: this one).
// ============================================================
"use strict"
const assert = require("node:assert/strict")
const test = require("node:test")
const { read, loadModule, pageFunctions } = require("./helpers/fake-site.cjs")
const {
  SERVER, OTHER_SERVER, CHANNEL, CHANNEL_2, OLD_CHANNEL, OTHER_CHANNEL, OTHER_ROLE, openSite,
} = require("./helpers/test-server.cjs")

const PAGES = "pages/dashboard/servers/[id]"

/** The functions of hooks/useDashboard.ts. `requests` is the fetch behind dashboardMutate, `forms` gets what useDashboard asks for. */
const dashboard = (requests, forms = []) =>
  loadModule("hooks/useDashboard.ts", {
    fetch: requests,
    fakes: {
      swr: { __esModule: true, mutate() {}, default: (key, _, options) => (forms.push({ key, ...options }), {}) },
      "next-auth/react": { signIn: async () => {} },
    },
  })

/** A fetch for the pages that ends in the real routes. */
const browser = (site, routes) => async (url, { method, body } = {}) => {
  const { pathname, searchParams } = new URL(url, "https://site.example")
  const route = Object.keys(routes).find((end) => pathname === `/api/dashboard/servers/${SERVER}/${end}`)
  assert.ok(route, `unexpected request to ${url}`)
  const query = { ...Object.fromEntries(searchParams), id: SERVER }
  const answer = await site.call(routes[route], { method, query, body: body && JSON.parse(body) })
  return new Response(JSON.stringify(answer.body), { status: answer.status })
}

// ================================================================ ready ranks

const RANKS = "pages/api/dashboard/servers/[id]/ranks.ts"
const RANKS_PAGE = "pages/dashboard/servers/[id]/ranks.tsx"
const TABLE = { XP: "xp_ranks", VOICE: "voice_ranks", MESSAGE: "msg_ranks" }

/** An admin opens the ranks page, picks a ready list and presses the button. */
async function useReadyRanks(site, tab, { tiers, roles }) {
  const messages = []
  const currentRanks = byRole(site.rows(TABLE[tab])).map((r) => ({ rankId: r.rankid, roleId: String(r.roleid) }))
  const page = pageFunctions(RANKS_PAGE, "RanksPage", ["applyPreset"], {
    React: { createElement: () => null },
    id: SERVER,
    guildId: SERVER,
    currentTab: tab,
    currentRanks,
    presetConfirm: { name: "Test", tiers },
    roleMap: Object.fromEntries(roles.map(([id, name]) => [id, { name, managed: false }])),
    toast: { success: (text) => messages.push(text), error: (text) => messages.push(text) },
    fetch: browser(site, { ranks: RANKS }),
    saveError: loadModule("hooks/useDashboard.ts").saveError,
  })
  await page.applyPreset()
  return messages
}

const oldRanks = () => [
  { rankid: 11, guildid: BigInt(SERVER), roleid: 501n, required: 7200, reward: 10, message: "Welcome to the pride" },
  { rankid: 12, guildid: BigInt(SERVER), roleid: 502n, required: 36000, reward: 20, message: null },
]
const foreignRank = { rankid: 90, guildid: BigInt(OTHER_SERVER), roleid: 590n, required: 60, reward: 1, message: null }
const byRole = (rows) =>
  rows.filter((r) => r.guildid === BigInt(SERVER)).sort((a, b) => (a.roleid > b.roleid ? 1 : -1))
const TIERS = [
  { name: "Cub", required: 10, reward: 100 },
  { name: "Lion", required: 50, reward: 200 },
]

test("ready ranks: a role is missing = the ranks stay as they are", async () => {
  const site = openSite({ voice_ranks: [...oldRanks(), foreignRank] })
  const messages = await useReadyRanks(site, "VOICE", { tiers: TIERS, roles: [["503", "Cub"]] })
  assert.deepEqual(site.rows("voice_ranks"), [...oldRanks(), foreignRank])
  assert.match(messages.join(" "), /Lion/)
})

test("ready ranks: hours are saved as seconds, the old ranks go, other servers keep theirs", async () => {
  const site = openSite({ voice_ranks: [...oldRanks(), foreignRank] })
  await useReadyRanks(site, "VOICE", { tiers: TIERS, roles: [["503", "Cub"], ["504", "lion"]] })
  assert.deepEqual(
    byRole(site.rows("voice_ranks")).map((r) => [r.roleid, r.required, r.reward]),
    [[503n, 3600, 100], [504n, 5 * 3600, 200]] // the page counts a tenth of the list in voice hours
  )
  assert.deepEqual(site.rows("voice_ranks").find((r) => r.rankid === 90), foreignRank)
})

test("ready ranks: a role that has a rank already keeps it, with its message", async () => {
  const site = openSite({ xp_ranks: oldRanks() })
  await useReadyRanks(site, "XP", { tiers: TIERS, roles: [["501", "Cub"], ["504", "Lion"]] })
  const [cub, lion] = byRole(site.rows("xp_ranks"))
  assert.deepEqual([cub.rankid, cub.required, cub.reward, cub.message], [11, 10, 100, "Welcome to the pride"])
  assert.deepEqual([lion.roleid, lion.required], [504n, 50])
  assert.equal(site.rows("xp_ranks").length, 2)
})

test("ready ranks: two roles with one name = the one that has a rank already, in every order", async () => {
  for (const roles of [[["501", "Cub"], ["505", "Cub"], ["504", "Lion"]], [["505", "Cub"], ["501", "Cub"], ["504", "Lion"]]]) {
    const site = openSite({ xp_ranks: oldRanks() })
    site.discord.roles = ["501", "504", "505"]
    await useReadyRanks(site, "XP", { tiers: TIERS, roles })
    assert.deepEqual(byRole(site.rows("xp_ranks")).map((r) => [r.roleid, r.message]), [[501n, "Welcome to the pride"], [504n, null]])
  }
})

test("ranks: a role of another server gets no rank here", async () => {
  const rank = { roleId: "503", required: 10, reward: 1 }
  for (const [body, status] of [
    [{ ...rank }, 201],
    [{ ...rank, roleId: OTHER_ROLE }, 400],
    [{ ranks: [rank, { ...rank, roleId: OTHER_ROLE }] }, 400],
  ]) {
    const site = openSite()
    const answer = await site.call(RANKS, { method: "POST", query: { id: SERVER }, body: { rankType: "XP", ...body } })
    assert.equal(answer.status, status)
    assert.equal(site.rows("xp_ranks").length, status === 201 ? 1 : 0)
    if (status === 400) assert.equal(answer.body.error, "That role isn't in this server. Pick one from the list.")
  }
  // A role that is gone in Discord does not stop a ready list that keeps its rank.
  const site = openSite({ xp_ranks: oldRanks() })
  site.discord.roles = ["503"]
  const ranks = [rank, { ...rank, roleId: "501" }]
  assert.equal((await site.call(RANKS, { method: "POST", query: { id: SERVER }, body: { rankType: "XP", ranks } })).status, 200)
})

test("ready ranks: when saving fails, the old ranks are still there and the page says so", async () => {
  const site = openSite({ xp_ranks: oldRanks() })
  site.db.fail = { table: "xp_ranks", action: /^create/ }
  const messages = await useReadyRanks(site, "XP", { tiers: TIERS, roles: [["503", "Cub"], ["504", "Lion"]] })
  assert.deepEqual(site.rows("xp_ranks"), oldRanks())
  assert.match(messages.join(" "), /stay as they were/)

  // A role that is gone in Discord: the page says that.
  const gone = openSite({ xp_ranks: oldRanks() })
  gone.discord.roles = ["503"]
  const lines = await useReadyRanks(gone, "XP", { tiers: TIERS, roles: [["503", "Cub"], ["504", "Lion"]] })
  assert.deepEqual(gone.rows("xp_ranks"), oldRanks())
  assert.match(lines.join(" "), /That role isn't in this server/)
})

test("ready ranks: every list the page offers is saved, on every tab", async () => {
  const { PRESETS } = pageFunctions(RANKS_PAGE, "RanksPage", ["PRESETS"], {})
  assert.ok(PRESETS.length >= 3)
  for (const { tiers } of PRESETS) {
    for (const tab of Object.keys(TABLE)) {
      const site = openSite({ [TABLE[tab]]: oldRanks() })
      const roles = tiers.map((tier, index) => [String(600 + index), tier.name])
      await useReadyRanks(site, tab, { tiers, roles })
      const saved = byRole(site.rows(TABLE[tab]))
      assert.equal(saved.length, tiers.length)
      if (tab === "VOICE") assert.ok(saved.every((r) => r.required >= 3600 || r.required === 0))
    }
  }
})

test("ready ranks: the route refuses a list that cannot be right", async () => {
  const rank = { roleId: "503", required: 10, reward: 1 }
  for (const ranks of [[], [{ ...rank, required: -1 }], [{ ...rank, required: "1; 2" }], [rank, rank], [{ ...rank, roleId: "x" }], [null]]) {
    const site = openSite({ xp_ranks: oldRanks() })
    const answer = await site.call(RANKS, { method: "POST", query: { id: SERVER }, body: { rankType: "XP", ranks } })
    assert.equal(answer.status, 400, JSON.stringify(ranks))
    assert.deepEqual(site.rows("xp_ranks"), oldRanks())
  }
})

// ================================================================ saved roles

const CONFIG = "pages/api/dashboard/servers/[id]/config.ts"
const saveConfig = (site, body, method = "PATCH") =>
  site.call(CONFIG, { method, query: { id: SERVER }, body })

for (const method of ["PATCH", "PUT"]) {
  test(`saved roles: off and on again, they are still there (${method})`, async () => {
    const roles = [{ guildid: BigInt(SERVER), userid: 1n, roleid: 501n }]
    const site = openSite({ guild_config: [{ guildid: BigInt(SERVER), persist_roles: true }], past_member_roles: roles })
    assert.equal((await saveConfig(site, { persist_roles: false }, method)).status, 200)
    assert.equal(site.rows("guild_config")[0].persist_roles, false)
    assert.deepEqual(site.rows("past_member_roles"), roles)
    assert.equal((await saveConfig(site, { persist_roles: true }, method)).status, 200)
    assert.deepEqual(site.rows("past_member_roles"), roles)
  })
}

// ================================================================ monthly posts

const AUTOPOST = "pages/api/dashboard/servers/[id]/leaderboard-autopost.ts"
const savePost = (site, method, body) => site.call(AUTOPOST, { method, query: { id: SERVER }, body })
const post = (change = {}) => ({
  configid: 1,
  guildid: BigInt(SERVER),
  frequency: "monthly",
  post_day: 5,
  post_channel: BigInt(CHANNEL),
  mod_log_channel: null,
  ...change,
})

test("monthly post: a new one always has a day from 1 to 31, without a day it is the 28th", async () => {
  for (const [day, saved] of [[undefined, 28], [null, 28], [0, 28], [-3, 28], ["x", 28], [1, 1], [15, 15], ["7", 7], [31, 31], [40, 31]]) {
    const site = openSite()
    const body = { frequency: "monthly", post_channel: CHANNEL, post_day: day }
    assert.equal((await savePost(site, "POST", body)).status, 201)
    assert.equal(site.rows("leaderboard_autopost_config")[0].post_day, saved, `day ${day}`)
  }
})

test("monthly post: also after an edit", async () => {
  for (const [name, before, body, saved] of [
    ["weekly on Monday becomes monthly", { frequency: "weekly", post_day: 0 }, { frequency: "monthly" }, 28],
    ["the page sends day 0", {}, { post_day: 0 }, 28],
    ["saved with day 0 before, something else changes", { post_day: 0 }, { config_name: "New name" }, 28],
    ["the last day of the month", {}, { post_day: 31 }, 31],
    ["a normal day", {}, { post_day: 12 }, 12],
  ]) {
    const site = openSite({ leaderboard_autopost_config: [post(before)] })
    assert.equal((await savePost(site, "PATCH", { configid: 1, ...body })).status, 200)
    assert.equal(site.rows("leaderboard_autopost_config")[0].post_day, saved, name)
  }
})

test("monthly post: what works today stays as it is", async () => {
  for (const [name, before, body, saved] of [
    ["the last day of the month, something else changes", { post_day: 31 }, { post_day: 31, config_name: "New name" }, 31],
    ["a weekly post on the first day of the week", { frequency: "weekly", post_day: 0 }, { config_name: "New name" }, 0],
    ["a weekly post moves to day 0", { frequency: "weekly", post_day: 3 }, { post_day: 0 }, 0],
  ]) {
    const site = openSite({ leaderboard_autopost_config: [post(before)] })
    assert.equal((await savePost(site, "PATCH", { configid: 1, ...body })).status, 200)
    assert.equal(site.rows("leaderboard_autopost_config")[0].post_day, saved, name)
  }
  const site = openSite()
  await savePost(site, "POST", { frequency: "weekly", post_channel: CHANNEL })
  assert.equal(site.rows("leaderboard_autopost_config")[0].post_day, 0)
})

// ================================================================ channels in the settings

const guild = (change = {}) => ({ guildid: BigInt(SERVER), ...change })
const S = "pages/api/dashboard/servers/[id]"

/** Every setting that takes a channel: how the page sends it, and where it is saved. */
const CHANNEL_SETTINGS = [
  ...["event_log_channel", "mod_log_channel", "alert_channel", "greeting_channel", "rank_channel", "pomodoro_channel", "renting_category"].flatMap(
    (field) =>
      [["PATCH", {}], ["PATCH", { leaveOut: "1" }], ["PUT", {}]].map(([method, query]) => ({
        name: `${field} (${method}${query.leaveOut ? ", from a file" : ""})`,
        route: `${S}/config.ts`,
        method,
        query,
        leavesOut: method === "PUT" || query.leaveOut ? field : null,
        tables: (id) => ({ guild_config: [guild({ [field]: id })] }),
        body: (id) => ({ [field]: id, locale: "en" }),
        saved: (site) => site.rows("guild_config")[0][field],
      }))
  ),
  ...[["accountability_lobby", "lobby_channel"], ["accountability_category", "room_channel"]].map(([field, column]) => ({
    name: `${field} (settings)`,
    route: `${S}/config.ts`,
    method: "PATCH",
    tables: (id) => ({ guild_config: [guild()], schedule_guild_config: [guild({ [column]: id })] }),
    body: (id) => ({ [field]: id }),
    saved: (site) => site.rows("schedule_guild_config")[0][column],
  })),
  ...["lobby_channel", "room_channel"].map((field) => ({
    name: `${field} (schedule)`,
    route: `${S}/schedule.ts`,
    method: "PATCH",
    tables: (id) => ({ guild_config: [guild()], schedule_guild_config: [guild({ [field]: id })] }),
    body: (id) => ({ [field]: id, reward: 5 }),
    saved: (site) => site.rows("schedule_guild_config")[0][field],
  })),
  ...["post_channel", "mod_log_channel"].map((field) => ({
    name: `${field} of a leaderboard post`,
    route: `${S}/leaderboard-autopost.ts`,
    method: "PATCH",
    tables: (id) => ({ leaderboard_autopost_config: [post({ [field]: id })] }),
    body: (id) => ({ configid: 1, [field]: id, config_name: "New name" }),
    saved: (site) => site.rows("leaderboard_autopost_config")[0][field],
  })),
  {
    name: "messages of a timer",
    route: `${S}/pomodoro.ts`,
    method: "PATCH",
    tables: (id) => ({ timers: [{ channelid: BigInt(CHANNEL), guildid: BigInt(SERVER), focus_length: 1500, break_length: 300, notification_channelid: id }] }),
    body: (id) => ({ timerId: CHANNEL, notification_channelid: id, focus_length: 30 }),
    saved: (site) => site.rows("timers")[0].notification_channelid,
  },
  {
    name: "LionGotchi drops",
    route: `${S}/liongotchi-config.ts`,
    method: "PATCH",
    tables: (id) => ({ guild_config: [guild({ lg_drop_channel: id })] }),
    body: (id) => ({ lg_drop_channel: id, lg_enabled: true }),
    saved: (site) => site.rows("guild_config")[0].lg_drop_channel,
  },
  {
    name: "a sounds bot",
    route: `${S}/ambient-sounds.ts`,
    method: "PATCH",
    tables: (id) => ({ ambient_sounds_config: [{ guildid: BigInt(SERVER), bot_number: 1, channelid: id }] }),
    body: (id) => ({ bot_number: 1, channelid: id, volume: 50 }),
    saved: (site) => site.rows("ambient_sounds_config")[0].channelid,
  },
]

for (const setting of CHANNEL_SETTINGS) {
  test(`channels: ${setting.name}`, async () => {
    const save = (site, id) =>
      site.call(setting.route, { method: setting.method, query: { id: SERVER, ...setting.query }, body: setting.body(id) })
    const start = (id) => openSite(setting.tables(id && BigInt(id)))

    // A channel of this server is saved.
    let site = start(OLD_CHANNEL)
    assert.equal((await save(site, CHANNEL_2)).status, 200)
    assert.equal(setting.saved(site), BigInt(CHANNEL_2))

    // A channel of another server is not, and nothing else is saved either.
    // (Settings from a file: the rest is saved, and the answer names what was left out.)
    site = start(OLD_CHANNEL)
    const refused = await save(site, OTHER_CHANNEL)
    assert.equal(setting.saved(site), BigInt(OLD_CHANNEL))
    if (setting.leavesOut) {
      assert.equal(refused.status, 200)
      assert.deepEqual(refused.body.skipped, [setting.leavesOut])
      assert.equal(site.rows("guild_config")[0].locale, "en")
    } else {
      assert.equal(refused.status, 400)
      assert.equal(refused.body.error, "That channel isn't in this server. Pick one from the list.")
      assert.deepEqual(site.db.writes, [])
    }

    // Discord does not answer: one plain line, nothing saved.
    site = start(OLD_CHANNEL)
    site.discord.status = 500
    const later = await save(site, CHANNEL_2)
    assert.equal(later.status, 503)
    assert.match(later.body.error, /Try again in a minute/)
    assert.deepEqual(site.db.writes, [])

    // Leo is not in the server any more: waiting does not help, so the line says what does.
    for (const status of [403, 404]) {
      site = start(OLD_CHANNEL)
      site.discord.status = status
      const gone = await save(site, CHANNEL_2)
      assert.equal(gone.status, 400)
      assert.equal(gone.body.error, "Leo can't see this server's channels. Check that Leo is still in the server.")
      assert.deepEqual(site.db.writes, [])
    }

    // An old channel that is gone in Discord never stops other changes, and it can be taken out.
    site = start(OLD_CHANNEL)
    assert.equal((await save(site, OLD_CHANNEL)).status, 200)
    if (!setting.name.startsWith("post_channel")) assert.equal((await save(site, null)).status, 200)
    assert.equal(site.discord.asked, 0)
  })
}

test("channels: a new timer and a new leaderboard post", async () => {
  for (const [route, table, own, foreign] of [
    ["pomodoro.ts", "timers", { channelid: CHANNEL, notification_channelid: CHANNEL_2 }, [{ channelid: OTHER_CHANNEL }, { notification_channelid: OTHER_CHANNEL }]],
    ["leaderboard-autopost.ts", "leaderboard_autopost_config", { post_channel: CHANNEL, mod_log_channel: CHANNEL_2 }, [{ post_channel: OTHER_CHANNEL }, { mod_log_channel: OTHER_CHANNEL }]],
  ]) {
    const create = async (change = {}) => {
      const site = openSite({ guild_config: [guild()] })
      const body = { focus_length: 25, break_length: 5, ...own, ...change }
      const answer = await site.call(`${S}/${route}`, { method: "POST", query: { id: SERVER }, body })
      return { status: answer.status, saved: site.rows(table).length }
    }
    assert.deepEqual(await create(), { status: 201, saved: 1 })
    for (const change of foreign) assert.deepEqual(await create(change), { status: 400, saved: 0 })
  }
})

test("channels: the rooms of the schedule are one list, saved as a whole or not at all", async () => {
  const room = (id) => ({ guildid: BigInt(SERVER), channelid: BigInt(id) })
  const start = () =>
    openSite({ guild_config: [guild()], schedule_guild_config: [guild()], schedule_channels: [room(OLD_CHANNEL), room(CHANNEL)] })
  const save = (site, ids) =>
    site.call(`${S}/schedule.ts`, { method: "PATCH", query: { id: SERVER }, body: { schedule_channels: ids.map((channelid) => ({ channelid })) } })

  let site = start()
  assert.equal((await save(site, [OLD_CHANNEL, CHANNEL_2])).status, 200)
  assert.deepEqual(site.rows("schedule_channels"), [room(OLD_CHANNEL), room(CHANNEL_2)])
  assert.equal((await save(site, [])).status, 200)
  assert.deepEqual(site.rows("schedule_channels"), [])

  for (const ids of [[CHANNEL_2, OTHER_CHANNEL], [CHANNEL_2, "not a number"]]) {
    site = start()
    assert.equal((await save(site, ids)).status, 400)
    assert.deepEqual(site.rows("schedule_channels"), [room(OLD_CHANNEL), room(CHANNEL)])
  }
  site = start()
  site.db.fail = { table: "schedule_channels", action: /^create/ }
  assert.equal((await save(site, [CHANNEL_2])).status, 500)
  assert.deepEqual(site.rows("schedule_channels"), [room(OLD_CHANNEL), room(CHANNEL)])
})

test("channels: a list takes the channels of this server and leaves the others out", async () => {
  const row = (server, channel) => ({ guildid: BigInt(server), channelid: BigInt(channel) })
  // The row of a channel belongs to the server of the channel.
  const site = openSite({ untracked_text_channels: [row(OTHER_SERVER, CHANNEL)] })
  const send = async (body, method = "PATCH", route = "config-lists") => {
    const { status, body: answer } = await site.call(`${S}/${route}.ts`, { method, query: { id: SERVER }, body })
    return [status, answer.skipped]
  }
  const add = (ids) => send({ list: "untrackedTextChannels", action: "add", ids })
  assert.deepEqual(await add([CHANNEL, OTHER_CHANNEL, CHANNEL_2]), [200, [OTHER_CHANNEL]])
  assert.deepEqual(site.rows("untracked_text_channels"), [row(SERVER, CHANNEL), row(SERVER, CHANNEL_2)])
  assert.deepEqual(await add([OTHER_CHANNEL]), [200, [OTHER_CHANNEL]])
  assert.equal(site.rows("untracked_text_channels").length, 2)

  const file = (ids) => send({ untrackedTextChannels: ids }, "PUT", "config")
  assert.deepEqual(await file([CHANNEL_2, OTHER_CHANNEL]), [200, ["untrackedTextChannels"]])
  assert.deepEqual(site.rows("untracked_text_channels"), [row(SERVER, CHANNEL_2)])
  // Nothing of the new list is in this server: the old list stays. An empty list empties it.
  assert.deepEqual(await file([OTHER_CHANNEL]), [200, ["untrackedTextChannels"]])
  assert.deepEqual(site.rows("untracked_text_channels"), [row(SERVER, CHANNEL_2)])
  assert.equal((await file([]))[0], 200)
  assert.deepEqual(site.rows("untracked_text_channels"), [])
})

test("channels: Discord asks to wait a moment = one more try", async () => {
  const answers = [new Response("", { status: 429, headers: { "retry-after": "0.01" } }), new Response(`[{"id":"${CHANNEL}"}]`)]
  const { requireOwnChannels } = loadModule("utils/guildChannels.ts", { fetch: async () => answers.shift() })
  await requireOwnChannels(BigInt(SERVER), [BigInt(CHANNEL)])
  assert.equal(answers.length, 0)
})

test("roles: Leo is not in the server any more = the line says so", async () => {
  for (const status of [403, 404]) {
    const { requireOwnRoles } = loadModule("utils/guildChannels.ts", { fetch: async () => new Response("", { status }) })
    await assert.rejects(requireOwnRoles(BigInt(SERVER), [503n]), {
      status: 400,
      message: "Leo can't see this server's roles. Check that Leo is still in the server.",
    })
  }
})

test("roles and channels: an empty list from Discord is no answer", async () => {
  const { requireOwnRoles, requireOwnChannels } = loadModule("utils/guildChannels.ts", { fetch: async () => new Response("[]") })
  for (const check of [requireOwnRoles, requireOwnChannels]) {
    await assert.rejects(check(BigInt(SERVER), [503n]), { status: 503, message: /Try again in a minute/ })
  }
})

test("channels: Discord says nothing for 8 seconds = the plain line, and nothing is saved", async (t) => {
  const limits = []
  t.mock.method(AbortSignal, "timeout", (ms) => {
    const end = new AbortController()
    limits.push(ms)
    setTimeout(() => end.abort(new DOMException("too late", "TimeoutError")), 5)
    return end.signal
  })
  const site = openSite({ guild_config: [{ guildid: BigInt(SERVER), event_log_channel: null }] })
  site.discord.silent = true
  const answer = await site.call(`${S}/config.ts`, {
    method: "PATCH",
    query: { id: SERVER },
    body: { event_log_channel: CHANNEL },
  })
  assert.deepEqual(limits, [8000])
  assert.equal(answer.status, 503)
  assert.match(answer.body.error, /Try again in a minute/)
  assert.deepEqual(site.db.writes, [])
})

// ================================================================ settings from a file, and what the save buttons say

/** The admin presses Save on the settings page. `config` and `lists` are in the form, the rest is what was loaded. */
async function pressSave(site, { config, lists, original, originalLists }) {
  const form = { config, lists, original, originalLists }
  const messages = []
  const changed = (a, b) => Object.keys(a).filter((key) => JSON.stringify(a[key]) !== JSON.stringify(b[key]))
  const requests = browser(site, { config: `${S}/config.ts`, "config-lists": `${S}/config-lists.ts` })
  const { handleSave } = pageFunctions(`${PAGES}/settings.tsx`, "ServerSettings", ["handleSave"], {
    ...dashboard(requests),
    ...form,
    id: SERVER,
    hasChanges: true,
    configHasChanges: changed(config, original).length > 0,
    listsHaveChanges: changed(lists, originalLists).length > 0,
    changeDiff: changed(config, original).map((key) => ({ key })),
    setConfig: (value) => (form.config = value),
    setLists: (value) => (form.lists = value),
    setOriginal: (value) => (form.original = value),
    setOriginalLists: (value) => (form.originalLists = value),
    toast: { success: (text) => messages.push(text), error: (text) => messages.push(text) },
  })
  await handleSave()
  return { form, messages }
}

test("settings from a file of another server: everything but its channels is saved, and the page names them", async () => {
  const site = openSite({ guild_config: [guild({ locale: "en", greeting_channel: BigInt(CHANNEL), event_log_channel: null })] })
  const original = { locale: "en", greeting_channel: CHANNEL, event_log_channel: null, rank_channel: null }
  const originalLists = { untrackedTextChannels: [], autoroles: [] }
  const { form, messages } = await pressSave(site, {
    original,
    originalLists,
    config: { locale: "it", greeting_channel: OTHER_CHANNEL, event_log_channel: OTHER_CHANNEL, rank_channel: CHANNEL_2 },
    lists: { untrackedTextChannels: [CHANNEL_2, OTHER_CHANNEL], autoroles: ["501"] },
  })
  const saved = { locale: "it", greeting_channel: CHANNEL, event_log_channel: null, rank_channel: CHANNEL_2 }
  const savedLists = { untrackedTextChannels: [CHANNEL_2], autoroles: ["501"] }
  const row = site.rows("guild_config")[0]
  assert.deepEqual(
    [row.locale, row.greeting_channel, row.event_log_channel, row.rank_channel],
    ["it", BigInt(CHANNEL), null, BigInt(CHANNEL_2)]
  )
  assert.deepEqual(site.rows("untracked_text_channels").map((r) => r.channelid), [BigInt(CHANNEL_2)])
  assert.deepEqual(site.rows("autoroles").map((r) => r.roleid), [501n])
  assert.deepEqual(form, { config: saved, original: saved, lists: savedLists, originalLists: savedLists })
  assert.deepEqual(messages, [
    "Left out, because the channel isn't in this server: Event Log Channel, Greeting Channel, Untracked Text Channels. Everything else is saved.",
  ])
})

test("settings from a file of another server: a list with nothing of this server in it stays as it was", async () => {
  const mine = { guildid: BigInt(SERVER), channelid: BigInt(CHANNEL) }
  const site = openSite({ guild_config: [guild({ locale: "en" })], untracked_text_channels: [mine] })
  const press = (ids) =>
    pressSave(site, {
      original: { locale: "en" },
      config: { locale: "en" },
      originalLists: { untrackedTextChannels: [CHANNEL] },
      lists: { untrackedTextChannels: ids },
    })
  const { form, messages } = await press([OTHER_CHANNEL])
  assert.deepEqual(site.rows("untracked_text_channels"), [mine])
  assert.deepEqual(form.lists, { untrackedTextChannels: [CHANNEL] })
  assert.deepEqual(messages, [
    "Left out, because the channel isn't in this server: Untracked Text Channels. Everything else is saved.",
  ])
  // With one that is here, the file counts: this one in, the old one out.
  assert.deepEqual((await press([CHANNEL_2, OTHER_CHANNEL])).form.lists, { untrackedTextChannels: [CHANNEL_2] })
  assert.deepEqual(site.rows("untracked_text_channels").map((r) => r.channelid), [BigInt(CHANNEL_2)])
})

test("settings: a normal save says what it always said, a problem says what it is and keeps the form", async () => {
  const site = openSite({ guild_config: [guild({ locale: "en", rank_channel: null })] })
  const original = { locale: "en", rank_channel: null }
  const state = { original, originalLists: {}, lists: {}, config: { locale: "it", rank_channel: CHANNEL } }
  site.discord.status = 500
  const failed = await pressSave(site, state)
  assert.deepEqual(failed.messages, ["Discord isn't answering right now. Try again in a minute."])
  assert.deepEqual([failed.form.config, failed.form.original], [state.config, original])
  assert.equal(site.rows("guild_config")[0].locale, "en")

  site.discord.status = 200
  const worked = await pressSave(site, state)
  assert.match(worked.messages.join(), /^Saved 2 settings/)
  assert.deepEqual(worked.form.original, state.config)
  assert.equal(site.rows("guild_config")[0].rank_channel, BigInt(CHANNEL))
})

/** The save buttons that take a channel: the page, its component, the function, what the page holds, what is pressed. */
const SAVE_BUTTONS = [
  ["settings.tsx", "ServerSettings", "handleSave", { hasChanges: true, configHasChanges: true, config: { rank_channel: "1" }, original: { rank_channel: null }, lists: {} }],
  ["setup.tsx", "SetupWizardInner", "saveConfigFields", { config: { rank_channel: "1" } }, ["rank_channel"]],
  ["setup.tsx", "SetupWizardInner", "saveLgFields", { lgConfig: {} }],
  ["pomodoro.tsx", "PomodoroPage", "handleSetPomodoroChannel", { pomodoroChannel: "old" }, "new"],
  ["pomodoro.tsx", "PomodoroPage", "handleSave", { editingTimers: { t: { notification_channelid: "1" } } }, { timerid: "t" }],
  ["ranks.tsx", "RanksPage", "patchConfig", {}, "rank_channel", "1"],
  ["schedule.tsx", "SchedulePage", "handleSave", { configChanged: true, config: { lobby_channel: "1" }, origConfig: { lobby_channel: null } }],
  ["liongotchi.tsx", "LionGotchiSettings", "handleSave", { hasChanges: true, displayNameError: null, config: { lg_drop_channel: "1" }, original: { lg_drop_channel: null } }],
]

for (const [page, component, name, state, ...pressed] of SAVE_BUTTONS) {
  test(`save button: ${page} ${name} shows the line of the route`, async () => {
    const press = async (answer) => {
      const messages = []
      const set = []
      const requests = async () => (answer instanceof Error ? Promise.reject(answer) : answer.clone())
      const functions = pageFunctions(`${PAGES}/${page}`, component, [name], {
        ...dashboard(requests),
        ...state,
        id: SERVER,
        fetch: requests,
        useCallback: (work) => work,
        setPomodoroChannel: (value) => set.push(value),
        toast: { success: (text) => assert.fail(`says it worked: ${text}`), error: (text) => messages.push(text) },
      })
      await functions[name](...pressed)
      if (name === "handleSetPomodoroChannel") assert.deepEqual(set, ["new", "old"])
      return messages
    }
    const line = "Discord isn't answering right now. Try again in a minute."
    assert.deepEqual(await press(new Response(JSON.stringify({ error: line }), { status: 503 })), [line])
    // No words for people in the answer, or no answer: the text the page always had.
    for (const answer of [
      new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 }),
      new Response("<html>", { status: 502 }),
      new TypeError("Failed to fetch"),
    ]) {
      const [text, ...more] = await press(answer)
      assert.match(text, /^(Failed to|Error updating)/)
      assert.deepEqual(more, [])
    }
  })
}

test("forms are not loaded again behind the admin's back", () => {
  const forms = []
  const hooks = dashboard(undefined, forms)
  hooks.useDashboard("/form", hooks.KEEP_EDITS)
  hooks.useDashboard("/list")
  assert.deepEqual(forms.map((f) => [f.revalidateOnFocus, f.revalidateOnReconnect]), [[false, false], [true, undefined]])
  for (const [page, ...routes] of [
    ["settings", "config", "config-lists"],
    ["setup", "config", "liongotchi-config"],
    ["schedule", "schedule"],
    ["liongotchi", "liongotchi-config"],
  ]) {
    for (const route of routes) {
      const loads = new RegExp("`/api/dashboard/servers/\\$\\{id\\}/" + route + "` : null(.*)", "g")
      const found = [...read(`${PAGES}/${page}.tsx`).matchAll(loads)].map(([, rest]) => rest)
      assert.ok(found.length === 1 && found[0].startsWith(", KEEP_EDITS"), `${page}: ${route}`)
    }
  }
})
