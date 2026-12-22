// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: Tests for calendar links, the family bank and farm, personal cards
//          and the ready letter. The real routes run with a database in memory
//          (tests/helpers/fake-site.cjs).
// Run: node --test tests/web-protect-others.test.cjs
//      WEB_ROOT = the copy of the site to test (default: this one).
// ============================================================
"use strict"
const assert = require("node:assert/strict")
const crypto = require("node:crypto")
const test = require("node:test")
const { tick, loadModule, call } = require("./helpers/fake-site.cjs")
const {
  STRANGER, FRIEND, FRIEND_2, openSite,
} = require("./helpers/test-server.cjs")

// ================================================================ calendar links

const FEED = "pages/api/dashboard/scheduled-sessions/ical.ts"
const LINK = "pages/api/dashboard/scheduled-sessions/token.ts"
const signature = (secret, user) => crypto.createHmac("sha256", secret).update(user).digest("hex")

/** Runs `work` while only these secrets are set. */
async function withSecrets(secrets, work) {
  const before = {}
  for (const name of ["ICAL_SECRET", "SECRET"]) {
    before[name] = process.env[name]
    delete process.env[name]
    if (secrets[name]) process.env[name] = secrets[name]
  }
  try {
    return await work()
  } finally {
    for (const [name, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  }
}
const feed = (token, userId = FRIEND) => openSite().call(FEED, { query: { token, userId } })
async function newLink() {
  const site = openSite()
  site.user = FRIEND
  const answer = await site.call(LINK)
  const text = answer.body?.url ?? JSON.stringify(answer.body)
  return { status: answer.status, token: /token=([0-9a-f]{64})/.exec(text)?.[1] }
}

test("calendar: links are signed with a secret from the environment, without one there is no feed", async () => {
  await withSecrets({}, async () => {
    const link = await newLink()
    assert.equal(link.status, 503)
    assert.equal(link.token, undefined)
    assert.equal((await feed("0".repeat(64))).status, 503)
  })
})

test("calendar: the links people have keep working, also when a secret of its own is added", async () => {
  const link = await withSecrets({ SECRET: "login" }, newLink)
  assert.equal(link.token, signature("login", FRIEND))
  for (const secrets of [{ SECRET: "login" }, { SECRET: "login", ICAL_SECRET: "calendar" }]) {
    const answer = await withSecrets(secrets, () => feed(link.token))
    assert.equal(answer.status, 200)
    assert.match(answer.body, /BEGIN:VCALENDAR/)
  }
  const later = await withSecrets({ SECRET: "login", ICAL_SECRET: "calendar" }, newLink)
  assert.equal(later.token, signature("calendar", FRIEND))
})

test("calendar: a wrong link stays closed", async () => {
  await withSecrets({ SECRET: "login", ICAL_SECRET: "calendar" }, async () => {
    assert.equal((await feed(signature("guess", FRIEND))).status, 401)
    assert.equal((await feed(signature("login", FRIEND), FRIEND_2)).status, 401)
    assert.equal((await feed("short")).status, 401)
    assert.equal((await feed("é".repeat(64))).status, 401)
  })
})

// ================================================================ the family bank

const BANK = "pages/api/pet/family/bank/gold.ts"
function openBank({ treasury = 100n, limit = 100, gold = 50n, members = [FRIEND, FRIEND_2] } = {}) {
  const site = openSite({
    lg_families: [{ family_id: 1, gold: treasury, daily_gold_withdraw_cap: limit, role_permissions: null }],
    lg_family_members: members.map((user) => ({ family_id: 1, userid: BigInt(user), role: "LEADER", left_at: null })),
    user_config: [FRIEND, FRIEND_2].map((user) => ({ userid: BigInt(user), gold })),
  })
  site.user = FRIEND
  const move = (user, action, amount) => {
    site.user = user
    return site.call(BANK, { method: "POST", body: { action, amount } })
  }
  const total = () => site.rows("lg_families")[0].gold + site.rows("user_config").reduce((sum, u) => sum + u.gold, 0n)
  return { site, move, total, family: () => site.rows("lg_families")[0].gold }
}

test("family bank: put in and take out", async () => {
  const { move, total, family } = openBank()
  assert.deepEqual((await move(FRIEND, "deposit", 30)).body, { success: true, action: "deposited", amount: 30 })
  assert.equal(family(), 130n)
  assert.deepEqual((await move(FRIEND_2, "withdraw", 60)).body, { success: true, action: "withdrawn", amount: 60 })
  assert.equal(family(), 70n)
  assert.equal(total(), 200n)
})

test("family bank: the treasury, the limit of the day and the own gold count for every request", async () => {
  for (const [name, bank, action, amount, worked] of [
    ["the treasury holds 100", { treasury: 100n, limit: 1000 }, "withdraw", 80, 1],
    ["the limit is 100 a day", { treasury: 1000n, limit: 100 }, "withdraw", 60, 1],
    ["the member has 50", { gold: 50n }, "deposit", 40, 1],
  ]) {
    const { move, total, family } = openBank(bank)
    const before = total()
    const answers = await Promise.all([1, 2, 3].map(() => move(FRIEND, action, amount)))
    assert.equal(answers.filter((a) => a.status === 200).length, worked, name)
    assert.ok(answers.filter((a) => a.status !== 200).every((a) => a.status === 400 && a.body.error), name)
    assert.ok(family() >= 0n, name)
    assert.equal(total(), before, name)
  }
})

for (const [name, close] of [
  ["disband", (site) => site.call("pages/api/pet/family/disband.ts", { method: "POST" })],
  ["leave", (site) => site.call("pages/api/pet/family/leave.ts", { method: "POST" })],
  ["leave (Anki)", (site) => site.load("lib/pet/familyService.ts").leaveFamily(BigInt(FRIEND))],
]) {
  test(`family bank: one rule on every side (${name})`, async () => {
    for (const [action, amount] of [["withdraw", 100], ["deposit", 50]]) {
      for (let ticks = 0; ticks <= 10; ticks++) {
        const { site, move } = openBank({ members: [FRIEND] })
        const closing = async () => {
          for (let n = 0; n < ticks; n++) await tick()
          await close(site)
        }
        await Promise.all([move(FRIEND, action, amount), closing()])
        assert.deepEqual(site.rows("lg_families"), [])
        assert.equal(site.rows("user_config")[0].gold, 150n, `${action}, ${ticks} ticks`)
      }
    }
  })
}

test("family bank: plain answers when it cannot work", async () => {
  const { site, move } = openBank()
  for (const [action, amount, text] of [
    ["withdraw", 5000, /./],
    ["deposit", 51, /Not enough gold/],
    ["deposit", 0, /positive/],
    ["lend", 5, /deposit/],
  ]) {
    const answer = await move(FRIEND, action, amount)
    assert.equal(answer.status, 400)
    assert.match(answer.body.error, text)
  }
  assert.equal((await move(STRANGER, "withdraw", 5)).status, 403)
  site.rows("lg_family_members").forEach((member) => (member.role = "MEMBER"))
  assert.equal((await move(FRIEND, "withdraw", 5)).status, 403)
})

// ================================================================ the family farm

const FARM = "pages/api/pet/family/farm.ts"
const CARROT = 3 // costs 10 and brings 40, a rare one 80
const PUMPKIN = 4 // costs 50
const soil = (n, change = {}) => ({
  family_id: 1, farm_index: 0, plot_id: n, seed_id: null, planted_at: null, planted_by: null, last_watered: null,
  growth_stage: 0, growth_points: 0, gold_invested: 0, dead: false, rarity: "COMMON", ...change,
})
const crop = (n, change = {}) => soil(n, {
  seed_id: CARROT, planted_at: new Date(), planted_by: BigInt(FRIEND_2), last_watered: new Date(),
  growth_stage: 5, growth_points: 100, gold_invested: 10, rarity: "RARE", ...change,
})
const three = (kind) => [kind(1), kind(2), kind(3)]

function openFarm(t, plots, treasury = 100n) {
  // Always the same luck: a new crop is a legendary one, a harvest finds no item. Counted.
  const luck = t.mock.method(Math, "random", () => 0.99)
  const seed = { water_interval_hours: 6, grow_time_hours: 24, growth_points_needed: 100 }
  const site = openSite({
    lg_families: [{ family_id: 1, gold: treasury, role_permissions: null }],
    lg_family_members: [{ family_id: 1, userid: BigInt(FRIEND), role: "LEADER", left_at: null }],
    lg_farm_seeds: [
      { ...seed, seed_id: CARROT, name: "Carrot", plant_cost: 10, harvest_gold: 40 },
      { ...seed, seed_id: PUMPKIN, name: "Pumpkin", plant_cost: 50, harvest_gold: 200 },
    ],
    lg_family_farm_plots: plots,
  })
  site.user = FRIEND
  const farm = {
    site,
    luck: () => luck.mock.callCount(),
    gold: () => site.rows("lg_families")[0].gold,
    book: () => site.rows("lg_family_gold_log").map((entry) => entry.amount),
    plot: (n, page = 0) => site.rows("lg_family_farm_plots").find((p) => p.plot_id === n && p.farm_index === page),
    planted: () => site.rows("lg_family_farm_plots").filter((p) => p.seed_id !== null).length,
    press: (action, change = {}) =>
      site.call(FARM, { method: "POST", body: { farmIndex: 0, action, ...(typeof change === "number" ? { plotId: change } : change) } }),
    /** Changes the farm during the next request. */
    meanwhile(work) {
      const { $transaction } = site.db.prisma
      site.db.prisma.$transaction = async (steps) => {
        site.db.prisma.$transaction = $transaction
        await work()
        return $transaction(steps)
      }
    },
  }
  return farm
}
const refused = (answer, line) => {
  assert.equal(answer.status, 400)
  assert.match(answer.body.error, line)
}

test("family farm: plant, water, harvest and remove", async (t) => {
  const { press, gold, book, plot, planted } = openFarm(t, [...three(soil), crop(4, { dead: true })])

  const { body } = await press("plant", { plotId: 1, seedId: CARROT })
  assert.deepEqual(body, { success: true, action: "planted", seedName: "Carrot", rarity: "LEGENDARY", cost: 10 })
  assert.deepEqual([gold(), plot(1).seed_id, plot(1).planted_by, plot(1).gold_invested], [90n, CARROT, BigInt(FRIEND), 10])
  refused(await press("plant", { plotId: 1, seedId: CARROT }), /not empty/)
  refused(await press("harvest", 1), /Not ready/)
  assert.equal((await press("water", 1)).status, 200)

  plot(1).growth_points = 85
  assert.deepEqual((await press("harvest", 1)).body, {
    success: true, action: "harvested", goldEarned: 200, seedName: "Carrot", rarity: "LEGENDARY", multiplier: 5, drops: null,
  })
  assert.deepEqual([gold(), plot(1)], [290n, soil(1)])
  refused(await press("harvest", 1), /Nothing to harvest/)
  refused(await press("remove", 1), /empty/)
  refused(await press("harvest", 4), /dead/)

  const all = await press("plantAll", { seedId: PUMPKIN })
  assert.deepEqual(all.body, {
    success: true, action: "plantedAll", count: 3, totalCost: 150, seedName: "Pumpkin", rarityCounts: { LEGENDARY: 3 },
  })
  refused(await press("plantAll", { seedId: PUMPKIN }), /No empty plots/)
  assert.deepEqual((await press("harvestAll")).body, { success: true, count: 0, totalGold: 0 })
  assert.deepEqual((await press("remove", 2)).body, { success: true, action: "uprooted", refund: 25 })
  plot(1).growth_points = plot(3).growth_points = 100
  assert.deepEqual((await press("harvestAll")).body, { success: true, count: 2, totalGold: 2000, drops: null })
  assert.deepEqual([gold(), planted()], [2165n, 1])
  assert.deepEqual(book(), [-10, 200, -150, 25, 2000])
})

for (const [name, presses, plots, earned, finds] of [
  ["harvest, two members", [["harvest", 1], ["harvest", 1]], [crop(1)], 80, 1],
  ["harvest everything, two members", [["harvestAll"], ["harvestAll"]], three(crop), 240, 3],
  ["harvest everything and one plot", [["harvestAll"], ["harvest", 2]], three(crop), 240, 3],
  ["harvest one plot and everything", [["harvest", 2], ["harvestAll"]], three(crop), 240, 3],
  ["remove, two members", [["remove", 1], ["uproot", 1]], [crop(1)], 5, 0],
  ["harvest and remove", [["harvest", 1], ["remove", 1]], [crop(1)], 80, 1],
  ["remove and harvest", [["remove", 1], ["harvest", 1]], [crop(1)], 5, 0],
]) {
  test(`family farm: the treasury counts every crop as one crop (${name})`, async (t) => {
    const { press, gold, book, planted, luck } = openFarm(t, plots)
    const answers = await Promise.all(presses.map(([action, change]) => press(action, change)))
    assert.equal(gold(), 100n + BigInt(earned))
    assert.equal(book().reduce((sum, amount) => sum + amount, 0), earned)
    assert.equal(planted(), 0)
    assert.equal(luck(), finds)
    for (const { status, body } of answers) assert.ok(status === 200 || (status === 400 && body.error), String(status))
    assert.equal(answers.reduce((sum, { body }) => sum + (body.goldEarned ?? body.totalGold ?? body.refund ?? 0), 0), earned)
  })
}

for (const [name, treasury, presses, plots, left, planted] of [
  ["one plot, two members", 100n, [["plant", 1], ["plant", 1]], three(soil), 90n, 1],
  ["two plots, gold for one", 15n, [["plant", 1], ["plant", 2]], three(soil), 5n, 1],
  ["all plots, two members", 100n, [["plantAll"], ["plantAll"]], three(soil), 70n, 3],
  ["all plots and one of them", 100n, [["plantAll"], ["plant", 2]], three(soil), 70n, 3],
  ["one plot and all of them", 100n, [["plant", 2], ["plantAll"]], three(soil), 70n, 3],
  ["two farm pages, gold for one", 35n, [["plantAll"], ["plantAll", { farmIndex: 1 }]],
    [...three(soil), ...three(soil).map((p) => ({ ...p, farm_index: 1 }))], 5n, 3],
]) {
  test(`family farm: the treasury pays for every seed that is planted (${name})`, async (t) => {
    const farm = openFarm(t, plots, treasury)
    const answers = await Promise.all(
      presses.map(([action, change]) =>
        farm.press(action, { seedId: CARROT, ...(typeof change === "number" ? { plotId: change } : change) }))
    )
    assert.equal(farm.gold(), left)
    assert.equal(farm.planted(), planted)
    assert.equal(farm.book().reduce((sum, amount) => sum - amount, 0), Number(treasury - left))
    for (const { status, body } of answers) assert.ok(status === 200 || (status === 400 && body.error), String(status))
  })
}

test("family farm: what counts is the plot at the moment of writing", async (t) => {
  let farm = openFarm(t, [crop(1)])
  farm.meanwhile(() => (farm.plot(1).growth_points += 7.5))
  assert.equal((await farm.press("harvest", 1)).body.goldEarned, 80) // it went on growing, that is fine

  for (const [action, line] of [["harvest", /Nothing to harvest/], ["remove", /empty/]]) {
    for (const now of [{ growth_points: 0 }, { seed_id: PUMPKIN, gold_invested: 50 }, { dead: true }, { rarity: "COMMON" }]) {
      farm = openFarm(t, [crop(1)])
      farm.meanwhile(() => Object.assign(farm.plot(1), now))
      refused(await farm.press(action, 1), line)
      assert.deepEqual([farm.gold(), farm.book(), farm.planted()], [100n, [], 1])
    }
  }

  farm = openFarm(t, three(crop))
  farm.meanwhile(() => (farm.plot(2).growth_points = 0))
  const all = await farm.press("harvestAll")
  assert.deepEqual([all.body.count, all.body.totalGold], [2, 160])
  assert.deepEqual([farm.gold(), farm.book(), farm.planted()], [260n, [160], 1])
  assert.match(farm.site.rows("lg_family_gold_log")[0].description, /Bulk harvest 2 crops \+160G/)

  farm = openFarm(t, three(soil), 30n)
  farm.meanwhile(() => (farm.plot(2).seed_id = PUMPKIN))
  const two = await farm.press("plantAll", { seedId: CARROT })
  assert.deepEqual([two.body.count, two.body.totalCost, two.body.rarityCounts], [2, 20, { LEGENDARY: 2 }])
  assert.deepEqual([farm.gold(), farm.book(), farm.plot(2).seed_id], [10n, [-20], PUMPKIN])

  for (const [action, change] of [["plant", { plotId: 1 }], ["plantAll", {}]]) {
    farm = openFarm(t, three(soil), 30n)
    farm.meanwhile(() => (farm.site.rows("lg_families")[0].gold = 5n))
    refused(await farm.press(action, { seedId: CARROT, ...change }), /Not enough gold/)
    assert.deepEqual([farm.gold(), farm.book(), farm.planted()], [5n, [], 0])
  }
})

test("family farm: every press waits up to 10 seconds for its turn", async (t) => {
  const { site, press } = openFarm(t, [...three(soil), crop(4), crop(5), crop(6)])
  const { $transaction } = site.db.prisma
  const waits = []
  site.db.prisma.$transaction = (steps, options) => {
    waits.push(options?.maxWait)
    return $transaction(steps)
  }
  for (const [action, change] of [
    ["plant", { plotId: 1, seedId: CARROT }],
    ["plantAll", { seedId: CARROT }],
    ["harvest", 4],
    ["uproot", 5],
    ["harvestAll"],
  ]) {
    assert.equal((await press(action, change)).status, 200, action)
  }
  assert.deepEqual(waits, Array(5).fill(10000))
})

test("family farm: a crop with an empty field can be removed", async (t) => {
  const { press, gold, plot } = openFarm(t, [crop(1, { growth_points: null, dead: null, rarity: null })])
  assert.equal((await press("remove", 1)).status, 200)
  assert.deepEqual([gold(), plot(1).seed_id], [105n, null])
})

// ================================================================ small things

test("a personal card is kept by the own browser only", async () => {
  const site = openSite()
  site.user = FRIEND
  const { default: card } = site.load("pages/api/dashboard/card-image.ts")
  for (const round of ["drawn", "from the store"]) {
    const answer = await call(card, { query: { type: "profile" } })
    assert.equal(answer.status, 200)
    assert.equal(answer.headers["cache-control"], "private, max-age=300", round)
  }
})

test("the ready letter does not say that Leo may go offline", async () => {
  const { DEFAULT_FUNDRAISER_CONTENT } = loadModule("utils/email/campaigns/content.ts")
  const text = JSON.stringify(DEFAULT_FUNDRAISER_CONTENT.body)
  assert.ok(DEFAULT_FUNDRAISER_CONTENT.body.length > 0)
  assert.doesNotMatch(text, /offline|2026/i)
})

test("the debug page does not tell who gave an anonymous gift", async () => {
  const plan = (id, user, anonymous) => ({ id, userid: BigInt(user), plan: "MONTHLY", status: "ACTIVE", gift_is_anonymous: anonymous })
  const plans = [plan(1, FRIEND, true), plan(2, FRIEND_2, false), plan(3, STRANGER, true)]
  // The page counts and lists many tables. All of them are empty here, except the plans of the server.
  const table = (name) => ({ get: (_, action) => async () =>
    action === "count" ? 0 : /^find(Unique|First)$/.test(action) ? null : name === "server_premium_subscriptions" ? plans : [] })
  const prisma = new Proxy({}, { get: (_, name) => (name[0] === "$" ? async () => [] : new Proxy({}, table(name))) })
  const route = loadModule("pages/api/dashboard/servers/[id]/debug-info.ts", {
    fetch: async () => new Response("[]"),
    fakes: {
      "@/utils/prisma": { prisma },
      "@/utils/adminAuth": { requireModerator: async () => ({ discordId: STRANGER }) },
    },
  })
  const answer = await call(route.default, { query: { id: "200000000000000001" } })
  assert.equal(answer.status, 200)
  assert.deepEqual(answer.body.premium.subscriptions.map((s) => s.userid), ["(anonymous gift)", FRIEND_2, STRANGER])
})
