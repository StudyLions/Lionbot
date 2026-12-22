// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: Tests for gifts, billing pages, payment messages and server slots.
//          The real routes run with a database in memory and a pretend Stripe
//          (tests/helpers/fake-site.cjs).
// Run: node --test tests/web-protect-payments.test.cjs
//      WEB_ROOT = the copy of the site to test (default: this one).
// ============================================================
"use strict"
const assert = require("node:assert/strict")
const test = require("node:test")
const ts = require("typescript")
const {
  SERVER, OTHER_SERVER, ADMIN, PAYER, PAYER_2, STRANGER, SENDER, FRIEND, FRIEND_2, inDays, PRICES, openSite,
} = require("./helpers/test-server.cjs")

const HOOK = "pages/api/webhook/stripe.ts"
const seconds = (date) => Math.round(date.getTime() / 1000)

/** Stripe sends the site a message. */
async function tell(site, type, object) {
  const answer = await site.call(HOOK, { method: "POST", body: { type, data: { object } } })
  assert.equal(answer.status, 200, type)
}
const bill = (id, subscription, change = {}) => ({
  id,
  subscription,
  customer: `cus_of_${PAYER}`,
  billing_reason: "subscription_create",
  amount_paid: 499,
  currency: "usd",
  ...change,
})

// ================================================================ gifts

const CHECKOUT = "pages/api/subscription/gift-lionheart-checkout.ts"
const CLAIM = "pages/api/subscription/gift-lionheart-claim.ts"
const GIFT_LIST = "pages/api/dashboard/gifts.ts"

/** SENDER presses "Gift" and lands on the payment page. Nothing is paid yet. */
async function startGift(tables, tier = "LIONHEART") {
  const site = openSite(tables)
  site.user = SENDER
  const answer = await site.call(CHECKOUT, { method: "POST", body: { tier, currency: "usd" } })
  assert.equal(answer.status, 200)
  return { site, answer, gift: () => site.rows("lionheart_gifts")[0] }
}

/** SENDER pays: Stripe starts the subscription of this checkout and tells the site. */
async function pay(site, { bill = {}, charge = {}, ...change } = {}) {
  const { params } = site.stripe.checkouts.at(-1)
  site.stripe.subscriptions.set("sub_gift", {
    id: "sub_gift",
    status: "active",
    metadata: params.subscription_data.metadata,
    current_period_end: Math.round(inDays(30).getTime() / 1000),
    items: { data: [{ price: { id: params.line_items[0].price } }] },
    latest_invoice: { id: "in_1", paid: true, charge: { refunded: false, disputed: false, ...charge }, ...bill },
    ...change,
  })
  const session = {
    id: "cs_1",
    mode: "subscription",
    metadata: params.metadata,
    subscription: "sub_gift",
    customer: params.customer,
    amount_total: 499,
    currency: "usd",
  }
  await tell(site, "checkout.session.completed", session)
}

const claim = (site, user, gift) => {
  site.user = user
  return site.call(CLAIM, { method: "POST", body: { token: gift.claim_token } })
}

function assertNothingGiven(site, gift) {
  assert.deepEqual(site.rows("user_subscriptions").filter((s) => s.userid !== BigInt(SENDER)), [])
  assert.deepEqual(site.rows("gem_transactions"), [])
  assert.deepEqual(site.rows("lionheart_server_premium"), [])
  assert.equal(gift.status, "PENDING_CLAIM")
  assert.equal(gift.recipient_userid ?? null, null)
}

test("gift: the payment comes first, then the claim", async () => {
  const { site, gift } = await startGift()
  const answer = await claim(site, FRIEND, gift())
  assert.equal(answer.status, 409)
  assert.equal(answer.body.code, "NOT_PAID")
  assert.match(answer.body.error, /isn't paid yet/)
  assertNothingGiven(site, gift())
})

for (const [name, payment] of [
  ["the first payment is not finished", { status: "incomplete", bill: { paid: false } }],
  ["the payment is late", { status: "past_due", bill: { paid: false } }],
  ["the subscription ended", { status: "canceled" }],
  ["the subscription runs, the last bill is open", { bill: { paid: false } }],
  ["the payment did not stay", { charge: { disputed: true } }],
  ["the subscription belongs to another gift", { metadata: { type: "LIONHEART_GIFT", giftId: "999" } }],
]) {
  test(`gift: it waits for its payment (${name})`, async () => {
    const { site, gift } = await startGift({}, "LIONHEART_PLUS_PLUS")
    await pay(site, payment)
    const answer = await claim(site, FRIEND, gift())
    assert.equal(answer.status, 409)
    assert.equal(answer.body.code, "NOT_PAID")
    assertNothingGiven(site, gift())
  })
}

test("gift: the giver changed the plan = its own line, and it works again once it is changed back", async () => {
  const { site, gift } = await startGift({}, "LIONHEART_PLUS")
  for (const other of [PRICES.STRIPE_PRICE_LIONHEART_USD, PRICES.STRIPE_PRICE_LIONHEART_PLUS_PLUS_USD]) {
    await pay(site, { items: { data: [{ price: { id: other } }] } })
    const answer = await claim(site, FRIEND, gift())
    assert.equal(answer.status, 409)
    assert.equal(answer.body.code, "PLAN_CHANGED")
    assert.match(answer.body.error, /change it back/)
    assertNothingGiven(site, gift())
  }
  await pay(site)
  assert.equal((await claim(site, FRIEND, gift())).status, 200)
})

test("gift: an anonymous gift does not tell who gave it, also not later", async () => {
  for (const [anonymous, notes] of [[true, 0], [false, 2]]) {
    const { site, gift } = await startGift({ user_config: [{ userid: BigInt(FRIEND), gems: 0 }] })
    gift().gift_is_anonymous = anonymous
    await pay(site)
    const claimed = await claim(site, FRIEND, gift())
    assert.equal(claimed.status, 200)
    await tell(site, "invoice.payment_succeeded", bill("in_2", "sub_gift", { billing_reason: "subscription_cycle" }))
    assert.equal(site.rows("gem_transactions").length, 2)
    assert.equal(site.rows("gem_transactions").filter((row) => row.note.includes(SENDER)).length, notes)
    assert.equal(JSON.stringify(claimed.body).includes(SENDER), !anonymous)
  }
})

test("gift: the nightly job leaves a claimed gift alone, whatever its status says", async () => {
  process.env.CRON_SECRET = "test"
  const gift = (id, change) => ({
    id,
    sender_userid: BigInt(SENDER),
    recipient_userid: null,
    tier: "LIONHEART",
    status: "PENDING_CLAIM",
    claim_token: `code_${id}`,
    claim_expires_at: inDays(-1),
    stripe_subscription_id: `sub_${id}`,
    ...change,
  })
  const site = openSite({
    lionheart_gifts: [gift(1, { recipient_userid: BigInt(FRIEND) }), gift(2), gift(3, { claim_expires_at: inDays(1) })],
  })
  const answer = await site.call("pages/api/cron/expire-gifts.ts", { headers: { authorization: "Bearer test" } })
  assert.equal(answer.body.expired, 1)
  assert.deepEqual(site.stripe.cancelled, ["sub_2"])
  assert.deepEqual(site.rows("lionheart_gifts").map((g) => g.status), ["PENDING_CLAIM", "EXPIRED", "PENDING_CLAIM"])
})

test("gift: Stripe not reachable = try again later, and then it works", async () => {
  const { site, gift } = await startGift()
  await pay(site)
  site.stripe.down = true
  const answer = await claim(site, FRIEND, gift())
  assert.equal(answer.status, 503)
  assert.equal(answer.body.code, "PAYMENT_UNCHECKED")
  assertNothingGiven(site, gift())
  site.stripe.down = false
  assert.equal((await claim(site, FRIEND, gift())).status, 200)
})

test("gift: once paid it is claimed, with all perks", async () => {
  const { site, gift } = await startGift({}, "LIONHEART_PLUS_PLUS")
  await pay(site)
  const answer = await claim(site, FRIEND, gift())
  assert.equal(answer.status, 200)
  assert.equal(answer.body.tier, "LIONHEART_PLUS_PLUS")

  for (const person of [FRIEND, FRIEND_2]) {
    const again = await claim(site, person, gift())
    assert.equal(again.status, 409)
  }
  const [own] = site.rows("user_subscriptions").filter((s) => s.userid === BigInt(FRIEND))
  assert.equal(own.status, "ACTIVE")
  assert.equal(own.tier, "LIONHEART_PLUS_PLUS")
  assert.equal(own.stripe_subscription_id, "sub_gift")
  const paidUntil = site.stripe.subscriptions.get("sub_gift").current_period_end * 1000
  assert.equal(own.current_period_end.getTime(), paidUntil)
  assert.equal(site.rows("user_config").find((u) => u.userid === BigInt(FRIEND)).gems, 3000)
  assert.equal(site.rows("gem_transactions").length, 1)
  assert.equal(site.rows("lionheart_server_premium").length, 1)
})

test("gift: when the perks cannot be saved, the gift is still there", async () => {
  const { site, gift } = await startGift()
  await pay(site)
  site.db.fail = { table: "gem_transactions", action: /create/ }
  assert.equal((await claim(site, FRIEND, gift())).status, 500)
  assertNothingGiven(site, gift())
  assert.equal((await claim(site, FRIEND, gift())).status, 200)
  assert.equal(site.rows("user_config").find((u) => u.userid === BigInt(FRIEND)).gems, 500)
})

test("gift: one gift, one friend", async () => {
  const { site, gift } = await startGift()
  await pay(site)
  const first = claim(site, FRIEND, gift())
  const second = claim(site, FRIEND_2, gift())
  const answers = (await Promise.all([first, second])).map((a) => a.status).sort()
  assert.deepEqual(answers, [200, 409])
  assert.equal(site.rows("gem_transactions").length, 1)
})

test("gift: a claimed gift stays claimed when a late payment message changes its status", async () => {
  const { site, gift } = await startGift()
  await pay(site)
  assert.equal((await claim(site, FRIEND, gift())).status, 200)
  gift().status = "PENDING_CLAIM"
  const answer = await claim(site, FRIEND_2, gift())
  assert.equal(answer.status, 409)
  assert.equal(answer.body.code, "ALREADY_CLAIMED")
  assert.equal(gift().recipient_userid, BigInt(FRIEND))
})

test("gift: the billing account stays with the sender", async () => {
  const { site, gift } = await startGift()
  await pay(site)
  await claim(site, FRIEND, gift())
  const own = site.rows("user_subscriptions").find((s) => s.userid === BigInt(FRIEND))
  assert.equal(own.stripe_customer_id, "")

  // Somebody who had LionHeart before keeps their own billing account.
  const before = { userid: BigInt(FRIEND), stripe_customer_id: "cus_friend", tier: "NONE", status: "CANCELLED" }
  const second = await startGift({ user_subscriptions: [before] })
  await pay(second.site)
  assert.equal((await claim(second.site, FRIEND, second.gift())).status, 200)
  assert.equal(second.site.rows("user_subscriptions")[0].stripe_customer_id, "cus_friend")
})

test("gift: the link is on the gifts page after the payment", async () => {
  const { site, answer, gift } = await startGift()
  const code = gift().claim_token
  assert.ok(!JSON.stringify(answer.body).includes(code), "the link comes after the payment")
  assert.ok(!site.stripe.checkouts[0].params.success_url.includes(code), "the link comes after the payment")

  site.user = SENDER
  assert.deepEqual((await site.call(GIFT_LIST)).body.sent, [])
  await pay(site)
  const [sent] = (await site.call(GIFT_LIST)).body.sent
  assert.equal(sent.giftId, gift().id)
  assert.ok(sent.claimUrl.endsWith(`/gift/claim/${code}`))
})

test("other checkouts: saved with the payment", async () => {
  const site = openSite({
    guild_config: [{ guildid: BigInt(SERVER), name: "Test" }],
    members: [{ guildid: BigInt(SERVER), userid: BigInt(ADMIN) }],
  })
  for (const [route, body] of [
    ["checkout", { tier: "LIONHEART", currency: "usd" }],
    ["server-checkout", { guildId: SERVER, plan: "MONTHLY", currency: "usd" }],
    ["gift-server-checkout", { guildId: SERVER, plan: "MONTHLY", currency: "usd" }],
  ]) {
    const answer = await site.call(`pages/api/subscription/${route}.ts`, { method: "POST", body })
    assert.equal(answer.status, 200, `${route}: ${JSON.stringify(answer.body)}`)
  }
  assert.equal(site.stripe.checkouts.length, 3)
  assert.deepEqual(site.db.writes, [])
})

// ================================================================ the billing page of a server

const PORTAL = "pages/api/subscription/server-portal.ts"
const premium = (id, user, status = "ACTIVE") => ({
  id,
  guildid: BigInt(SERVER),
  userid: BigInt(user),
  stripe_customer_id: `cus_of_${user}`,
  status,
})
const openBilling = (site, user, headers) => {
  site.user = user
  return site.call(PORTAL, { method: "POST", body: { guildId: SERVER }, headers })
}

test("billing page: opens for the person who pays, admin or not", async () => {
  for (const admins of [[ADMIN, PAYER], [ADMIN]]) {
    const site = openSite({ server_premium_subscriptions: [premium(1, PAYER)] }, { admins })
    const answer = await openBilling(site, PAYER)
    assert.equal(answer.status, 200)
    assert.equal(answer.body.url, `https://billing.example/cus_of_${PAYER}`)
  }
})

test("billing page: another admin reads who can open it, without a name", async () => {
  const site = openSite({ server_premium_subscriptions: [premium(1, PAYER)] })
  const answer = await openBilling(site, ADMIN)
  assert.equal(answer.status, 403)
  assert.equal(answer.body.code, "BILLING_NOT_PAYER")
  assert.match(answer.body.error, /person who pays/)
  assert.match(answer.body.error, /open Subscriptions in their dashboard and press Billing/)
  assert.ok(!JSON.stringify(answer.body).includes(PAYER))
  assert.deepEqual(site.stripe.portals, [])
})

test("billing page: the way back leads to a page the payer can open", async () => {
  const site = openSite({ server_premium_subscriptions: [premium(1, PAYER)] })
  const from = async (referer) => {
    assert.equal((await openBilling(site, PAYER, referer && { referer })).status, 200)
    return site.stripe.portals.at(-1).return_url
  }
  const settings = `https://site.example/dashboard/servers/${SERVER}/settings`
  assert.equal(await from("https://site.example/dashboard/subscriptions"), "https://site.example/dashboard/subscriptions?portal=returned")
  assert.equal(await from(settings), `${settings}?portal=returned`)
  assert.equal(await from(undefined), `${settings}?portal=returned`)
})

test("billing page of a member: a plan that was a gift says who manages it", async () => {
  const plan = (change) => ({ userid: BigInt(FRIEND), tier: "LIONHEART", status: "ACTIVE", stripe_customer_id: "", ...change })
  const open = async (rows) => {
    const site = openSite({ user_subscriptions: rows })
    site.user = FRIEND
    const { status, body } = await site.call("pages/api/subscription/portal.ts", { method: "POST" })
    return [status, body.code ?? body.url, body.error]
  }
  assert.deepEqual(await open([plan()]), [
    403, "GIFTED_SUBSCRIPTION", "This plan was a gift. The person who gave it manages the payment.",
  ])
  assert.deepEqual((await open([plan({ stripe_customer_id: "cus_friend" })])).slice(0, 2), [200, "https://billing.example/cus_friend"])
  assert.deepEqual((await open([plan({ tier: "NONE", status: "CANCELLED" })])).slice(0, 2), [404, "NO_CUSTOMER"])
  assert.deepEqual((await open([])).slice(0, 2), [404, "NO_CUSTOMER"])
})

test("plan of a server: only the payer reads the id of the payer", async () => {
  const site = openSite({ server_premium_subscriptions: [premium(1, PAYER)] }, { admins: [ADMIN, PAYER] })
  const read = async (user) => {
    site.user = user
    return (await site.call("pages/api/dashboard/servers/[id]/subscription.ts", { query: { id: SERVER } })).body.subscription
  }
  const other = await read(ADMIN)
  assert.deepEqual([other.payerId, other.isCurrentUser, other.status], [null, false, "ACTIVE"])
  const own = await read(PAYER)
  assert.deepEqual([own.payerId, own.isCurrentUser], [PAYER, true])
})

test("billing page: somebody who is no admin learns nothing", async () => {
  const site = openSite({ server_premium_subscriptions: [premium(1, PAYER)] })
  const answer = await openBilling(site, STRANGER)
  assert.equal(answer.status, 403)
  assert.equal(answer.body.error, "Not an admin of this server")
  assert.deepEqual(site.stripe.portals, [])
})

test("billing page: two people pay for one server, each opens their own", async () => {
  const site = openSite({
    server_premium_subscriptions: [premium(1, PAYER), premium(2, PAYER_2, "CANCELLING"), premium(3, ADMIN, "CANCELLED")],
  })
  assert.equal((await openBilling(site, PAYER)).body.url, `https://billing.example/cus_of_${PAYER}`)
  assert.equal((await openBilling(site, PAYER_2)).body.url, `https://billing.example/cus_of_${PAYER_2}`)
  assert.equal((await openBilling(site, ADMIN)).status, 403) // paid once, not any more
})

test("billing page: nobody pays", async () => {
  const site = openSite({ server_premium_subscriptions: [premium(1, PAYER, "CANCELLED")] })
  const answer = await openBilling(site, ADMIN)
  assert.equal(answer.status, 404)
  assert.equal(answer.body.code, "NO_SUBSCRIPTION")
})

// ================================================================ payment messages

const LIONHEART = PRICES.STRIPE_PRICE_LIONHEART_USD
const LIONHEART_PLUS = PRICES.STRIPE_PRICE_LIONHEART_PLUS_USD
const LIONHEART_PLUS_PLUS = PRICES.STRIPE_PRICE_LIONHEART_PLUS_PLUS_USD
const subscription = (id, price, change = {}) => ({
  id,
  customer: `cus_of_${PAYER}`,
  status: "active",
  cancel_at_period_end: false,
  metadata: {},
  current_period_start: seconds(inDays(-1)),
  current_period_end: seconds(inDays(29)),
  items: { data: [{ price: { id: price } }] },
  ...change,
})
const gems = (site, user = PAYER) => site.rows("user_config").find((u) => u.userid === BigInt(user))?.gems ?? 0

/** PAYER runs SERVER. With `plan` they have LionHeart++ too, and its slot is on the other server. */
function openShop({ plan = true } = {}) {
  const site = openSite(
    {
      guild_config: [{ guildid: BigInt(SERVER), name: "Test" }],
      members: [{ guildid: BigInt(SERVER), userid: BigInt(PAYER) }],
      user_config: [{ userid: BigInt(PAYER), gems: 0 }],
      premium_guilds: plan ? [{ guildid: BigInt(OTHER_SERVER), premium_until: inDays(20) }] : [],
      user_subscriptions: plan
        ? [{
            userid: BigInt(PAYER),
            tier: "LIONHEART_PLUS_PLUS",
            status: "ACTIVE",
            stripe_subscription_id: "sub_own",
            stripe_customer_id: `cus_of_${PAYER}`,
            current_period_end: inDays(20),
          }]
        : [],
      lionheart_server_premium: plan
        ? [{ userid: BigInt(PAYER), guildid: BigInt(OTHER_SERVER), last_transferred_at: null }]
        : [],
    },
    { admins: [PAYER] }
  )
  site.user = PAYER
  site.stripe.customers.set(`cus_of_${PAYER}`, { id: `cus_of_${PAYER}`, metadata: { discordId: PAYER } })
  return site
}
const ownPlan = (site) =>
  structuredClone([
    site.rows("user_subscriptions"),
    site.rows("lionheart_server_premium"),
    site.rows("premium_guilds").filter((g) => g.guildid === BigInt(OTHER_SERVER)),
  ])

/** PAYER buys Server Premium. Returns the three messages Stripe sends, which can arrive in any order. */
async function buyServerPremium(site) {
  const answer = await site.call("pages/api/subscription/server-checkout.ts", {
    method: "POST",
    body: { guildId: SERVER, plan: "MONTHLY", currency: "usd" },
  })
  assert.equal(answer.status, 200)
  const { params } = site.stripe.checkouts.at(-1)
  const customer = params.customer
  const plan = subscription("sub_server", params.line_items[0].price, {
    customer,
    metadata: params.subscription_data?.metadata ?? {},
  })
  site.stripe.subscriptions.set(plan.id, plan)
  const session = { id: "cs_2", mode: "subscription", metadata: params.metadata, subscription: plan.id, customer }
  return {
    created: () => tell(site, "customer.subscription.created", plan),
    checkout: () => tell(site, "checkout.session.completed", { ...session, amount_total: 999, currency: "usd" }),
    paid: () => tell(site, "invoice.payment_succeeded", bill("in_server", plan.id, { customer })),
    failed: () => tell(site, "invoice.payment_failed", bill("in_server", plan.id, { customer })),
    ended: () => tell(site, "customer.subscription.deleted", { ...plan, status: "canceled" }),
  }
}

for (const order of ["created checkout paid", "created paid checkout", "paid created checkout", "checkout created paid"]) {
  test(`messages: Server Premium leaves the buyer's own LionHeart alone (${order})`, async () => {
    const site = openShop()
    const before = ownPlan(site)
    const messages = await buyServerPremium(site)
    for (const name of order.split(" ")) await messages[name]()
    assert.deepEqual(ownPlan(site), before)
    assert.equal(gems(site), 0)
    const [plan] = site.rows("server_premium_subscriptions")
    assert.deepEqual([plan.guildid, plan.userid, plan.status], [BigInt(SERVER), BigInt(PAYER), "ACTIVE"])
    assert.ok(site.rows("premium_guilds").find((g) => g.guildid === BigInt(SERVER)).premium_until > inDays(28))
    await messages.ended()
    assert.equal(site.rows("server_premium_subscriptions")[0].status, "CANCELLED")
    assert.deepEqual(ownPlan(site), before)
  })
}

test("messages: somebody who bought Server Premium can still buy LionHeart", async () => {
  const buy = (site) =>
    site.call("pages/api/subscription/checkout.ts", { method: "POST", body: { tier: "LIONHEART", currency: "usd" } })

  const site = openShop({ plan: false })
  const messages = await buyServerPremium(site)
  await messages.created()
  await messages.checkout()
  assert.deepEqual(site.rows("user_subscriptions"), [])
  assert.equal((await buy(site)).status, 200)

  // Also with a row that has tier NONE. A LionHeart plan still stops a second one.
  const row = {
    userid: BigInt(PAYER),
    tier: "NONE",
    status: "ACTIVE",
    stripe_subscription_id: "sub_server",
    stripe_customer_id: `cus_of_${PAYER}`,
  }
  site.db.tables.user_subscriptions = [row]
  // A Server Premium plan without a type at Stripe, and a gift with one.
  site.stripe.subscriptions.get("sub_server").metadata = {}
  site.stripe.subscriptions.set("sub_gift", subscription("sub_gift", LIONHEART, { metadata: { type: "LIONHEART_GIFT" } }))
  site.stripe.subscriptions.set("sub_own", subscription("sub_own", LIONHEART, { status: "canceled" }))
  assert.equal((await buy(site)).status, 200)
  // ... but not when their own plan stood on that row before, and still runs.
  for (const status of ["active", "past_due"]) {
    site.stripe.subscriptions.set("sub_own", subscription("sub_own", LIONHEART, { status }))
    assert.equal((await buy(site)).status, 409, status)
  }
  site.stripe.subscriptions.delete("sub_own")
  site.db.tables.user_subscriptions = [{ ...row, tier: "LIONHEART" }]
  assert.equal((await buy(site)).status, 409)
  site.db.tables.user_subscriptions = [{ ...row, stripe_subscription_id: "sub_with_a_price_we_do_not_know" }]
  assert.equal((await buy(site)).status, 409)
})

test("messages: a bill that fails or is paid counts for the plan it belongs to", async () => {
  const site = openShop()
  const before = ownPlan(site)
  const messages = await buyServerPremium(site)
  await messages.failed()
  assert.deepEqual(ownPlan(site), before)

  // The first bill of a gift can be in before the gift knows its subscription.
  // Its gems come with the claim, so the giver gets none, with or without a plan.
  site.stripe.subscriptions.set("sub_gift", subscription("sub_gift", LIONHEART, { metadata: { type: "LIONHEART_GIFT" } }))
  await tell(site, "invoice.payment_succeeded", bill("in_gift", "sub_gift"))
  assert.equal(gems(site), 0)
  const giver = openShop({ plan: false })
  giver.stripe.subscriptions = site.stripe.subscriptions
  await tell(giver, "invoice.payment_succeeded", bill("in_gift", "sub_gift"))
  assert.equal(gems(giver), 0)

  site.stripe.subscriptions.set("sub_own", subscription("sub_own", LIONHEART_PLUS_PLUS))
  await tell(site, "invoice.payment_succeeded", bill("in_own", "sub_own", { billing_reason: "subscription_cycle" }))
  assert.equal(gems(site), 3000)
  await tell(site, "invoice.payment_failed", bill("in_own_2", "sub_own"))
  assert.equal(site.rows("user_subscriptions")[0].status, "PAST_DUE")
})

// A new plan: Stripe says "created" and "paid" at about the same time, in any order.
const PLANS = [
  ["LIONHEART", LIONHEART, 500],
  ["LIONHEART_PLUS", LIONHEART_PLUS, 1200],
  ["LIONHEART_PLUS_PLUS", LIONHEART_PLUS_PLUS, 3000],
]
/** PAYER buys a plan. `row` is what our table held until then. */
function buyPlan(price, row = null) {
  const site = openShop({ plan: false })
  if (row) site.db.tables.user_subscriptions = [{ userid: BigInt(PAYER), stripe_customer_id: `cus_of_${PAYER}`, current_period_end: inDays(3), ...row }]
  const plan = (change) => {
    const now = subscription("sub_new", price, change)
    site.stripe.subscriptions.set(now.id, now)
    return now
  }
  const lines = { data: [{ type: "subscription", proration: false, period: { start: seconds(inDays(-1)) } }] }
  plan()
  return {
    site,
    plan,
    created: () => tell(site, "customer.subscription.created", subscription("sub_new", price)),
    waiting: () => tell(site, "customer.subscription.created", subscription("sub_new", price, { status: "incomplete" })),
    updated: (change) => tell(site, "customer.subscription.updated", plan(change)),
    paid: () => tell(site, "invoice.payment_succeeded", bill("in_new", "sub_new", { lines })),
    renewed: () => tell(site, "invoice.payment_succeeded", bill("in_next", "sub_new", { billing_reason: "subscription_cycle" })),
  }
}

for (const [who, row] of [
  ["a first plan", null],
  ["an empty row", { tier: "NONE", status: "CANCELLED", stripe_subscription_id: "sub_old" }],
  ["an older plan that is over", { tier: "LIONHEART", status: "INACTIVE", stripe_subscription_id: "sub_old" }],
  ["an older, bigger plan with an open bill", { tier: "LIONHEART_PLUS_PLUS", status: "PAST_DUE", stripe_subscription_id: "sub_old" }],
  ["a gift that runs", { tier: "LIONHEART", status: "ACTIVE", stripe_subscription_id: "sub_gift_1" }],
]) {
  for (const order of ["created paid", "paid created", "created+paid", "waiting paid updated", "paid waiting updated"]) {
    test(`messages: the first month of a plan brings the gems of that plan (${who}, ${order})`, async () => {
      for (const [tier, price, amount] of PLANS) {
        const messages = buyPlan(price, row)
        const { site } = messages
        for (const step of order.split(" ")) await Promise.all(step.split("+").map((name) => messages[name]()))
        const plan = () => site.rows("user_subscriptions").map((s) => [s.tier, s.status, s.stripe_subscription_id])
        assert.equal(gems(site), amount, tier)
        assert.deepEqual(plan(), [[tier, "ACTIVE", "sub_new"]])

        // Stripe may send a message again.
        await messages.paid()
        await messages.updated()
        await messages.paid()
        assert.equal(gems(site), amount, tier)
        assert.deepEqual(plan(), [[tier, "ACTIVE", "sub_new"]])

        await messages.renewed()
        assert.equal(gems(site), 2 * amount, tier)
      }
    })
  }
}

test("messages: the first bill and an upgrade in the same month bring the gems of the highest plan", async () => {
  const bigger = { items: { data: [{ price: { id: LIONHEART_PLUS_PLUS } }] } }
  for (const order of ["created paid upgrade", "paid created upgrade", "created upgrade paid", "created change paid upgrade", "change paid created upgrade"]) {
    const messages = buyPlan(LIONHEART)
    messages.upgrade = () => messages.updated(bigger)
    messages.change = async () => void messages.plan(bigger) // changed at Stripe, the message is still on its way
    for (const step of order.split(" ")) await messages[step]()
    assert.equal(gems(messages.site), 3000, order)
    assert.equal(messages.site.rows("user_subscriptions")[0].tier, "LIONHEART_PLUS_PLUS", order)
  }
})

test("messages: the first bill of a plan with a price we do not know brings nothing", async () => {
  const messages = buyPlan("price_of_something_else", { tier: "LIONHEART", status: "INACTIVE", stripe_subscription_id: "sub_old" })
  await messages.paid()
  assert.equal(gems(messages.site), 0)
})

test("messages: the end of an old plan leaves the plan of today alone", async () => {
  const site = openShop()
  const before = ownPlan(site)
  await tell(site, "customer.subscription.updated", subscription("sub_old", LIONHEART, { status: "past_due" }))
  await tell(site, "customer.subscription.updated", subscription("sub_old", LIONHEART, { status: "unpaid" }))
  await tell(site, "customer.subscription.deleted", subscription("sub_old", LIONHEART, { status: "canceled" }))
  assert.deepEqual(ownPlan(site), before)

  await tell(site, "customer.subscription.deleted", subscription("sub_own", LIONHEART_PLUS_PLUS, { status: "canceled" }))
  assert.deepEqual([site.rows("user_subscriptions")[0].tier, site.rows("user_subscriptions")[0].status], ["NONE", "CANCELLED"])
  assert.deepEqual(site.rows("lionheart_server_premium"), [])
  assert.ok(site.rows("premium_guilds")[0].premium_until <= new Date())
})

test("messages: a month brings the gems of its highest plan", async () => {
  const site = openShop({ plan: false })
  const change = (price) => tell(site, "customer.subscription.updated", subscription("sub_own", price))
  const renew = (id) => tell(site, "invoice.payment_succeeded", bill(id, "sub_own", { billing_reason: "subscription_cycle" }))

  // Up in steps: every step brings the difference, as it always did.
  await tell(site, "customer.subscription.created", subscription("sub_own", LIONHEART))
  await renew("in_1")
  assert.equal(gems(site), 500)
  await change(LIONHEART_PLUS)
  assert.equal(gems(site), 1200)
  await change(LIONHEART_PLUS_PLUS)
  assert.equal(gems(site), 3000)

  // Other plans in the same month: still the gems of the highest one.
  for (const price of [LIONHEART, LIONHEART_PLUS_PLUS, LIONHEART_PLUS, LIONHEART_PLUS_PLUS, LIONHEART, LIONHEART_PLUS]) await change(price)
  assert.equal(gems(site), 3000)

  // The next month starts again.
  await change(LIONHEART)
  site.rows("gem_transactions").forEach((row) => (row.timestamp = inDays(-20)))
  await renew("in_2")
  assert.equal(gems(site), 3500)
  await tell(site, "customer.subscription.updated", subscription("sub_own", LIONHEART_PLUS_PLUS, { current_period_start: seconds(inDays(-2)) }))
  assert.equal(gems(site), 6000)
})

test("messages: an upgrade between the start of a month and its bill counts for that month", async () => {
  const site = openShop({ plan: false })
  const [start, next] = [seconds(inDays(-1)), seconds(inDays(29))]
  const renew = (id, from) => {
    const lines = [
      { type: "invoiceitem", proration: true, period: { start: seconds(inDays(-9)) } },
      { type: "subscription", proration: false, period: { start: from } },
    ]
    return tell(site, "invoice.payment_succeeded", bill(id, "sub_own", { billing_reason: "subscription_cycle", lines: { data: lines } }))
  }
  await tell(site, "customer.subscription.updated", subscription("sub_own", LIONHEART, { current_period_start: start }))
  await tell(site, "customer.subscription.updated", subscription("sub_own", LIONHEART_PLUS_PLUS, { current_period_start: start }))
  assert.equal(gems(site), 2500)
  await renew("in_1", start)
  assert.equal(gems(site), 3000)
  // The next month brings everything again.
  await renew("in_2", next)
  assert.equal(gems(site), 6000)
})

/** SENDER's gift with this number, claimed by PAYER. */
const claimedGift = (id, status = "ACTIVE") => ({
  id,
  sender_userid: BigInt(SENDER),
  recipient_userid: BigInt(PAYER),
  tier: "LIONHEART_PLUS_PLUS",
  status,
  stripe_subscription_id: `sub_gift_${id}`,
})
const giftMessage = (site, id, type, change) =>
  tell(site, `customer.subscription.${type}`, subscription(`sub_gift_${id}`, LIONHEART_PLUS_PLUS, {
    customer: `cus_of_${SENDER}`,
    metadata: { type: "LIONHEART_GIFT" },
    ...change,
  }))
/** PAYER has LionHeart++ from the gift with this number, and its slot is on the other server. */
function openGift(id, gifts) {
  const site = openShop()
  site.rows("user_subscriptions")[0].stripe_subscription_id = `sub_gift_${id}`
  site.db.tables.lionheart_gifts = gifts
  return site
}

test("messages: a gift that was cancelled runs until its end, and then it is over", async () => {
  const site = openGift(1, [claimedGift(1)])
  const plan = () => [site.rows("lionheart_gifts")[0].status, site.rows("user_subscriptions")[0].tier, site.rows("user_subscriptions")[0].status]

  await giftMessage(site, 1, "updated", { cancel_at_period_end: true })
  assert.deepEqual(plan(), ["CANCELLING", "LIONHEART_PLUS_PLUS", "CANCELLING"])
  assert.equal(site.rows("lionheart_server_premium").length, 1)
  assert.deepEqual(site.told, [])

  await giftMessage(site, 1, "deleted", { status: "canceled", cancel_at_period_end: true })
  assert.deepEqual(plan(), ["CANCELLED", "NONE", "CANCELLED"])
  assert.deepEqual(site.rows("lionheart_server_premium"), [])
  assert.ok(site.rows("premium_guilds")[0].premium_until <= new Date())
  assert.deepEqual(site.told.map(([user, title]) => [user, title]), [
    [PAYER, "Your gifted LionHeart subscription ended"],
    [SENDER, "Your LionHeart gift has ended"],
  ])
  assert.ok(site.told.every(([, , text]) => !/stay|keeps/.test(text)))
})

test("messages: the end of an older gift leaves the newer one alone", async () => {
  const site = openGift(2, [claimedGift(1, "PAST_DUE"), claimedGift(2)])
  const before = ownPlan(site)
  await giftMessage(site, 1, "updated", { status: "past_due" })
  await giftMessage(site, 1, "deleted", { status: "canceled" })
  assert.deepEqual(ownPlan(site), before)
  assert.deepEqual(site.rows("lionheart_gifts").map((gift) => gift.status), ["CANCELLED", "ACTIVE"])
})

test("messages: a gift and another plan of the same person: the plan that ends goes, the one that runs counts", async () => {
  const plan = (site) => {
    const [row] = site.rows("user_subscriptions")
    return `${row.tier} ${row.status} ${row.stripe_subscription_id}`
  }
  const own = (site, price, type, status) =>
    tell(site, `customer.subscription.${type}`, subscription("sub_own", price, { status }))

  // Their own bill was open, they claimed a gift, then their own bill is paid after all.
  let site = openGift(1, [claimedGift(1)])
  await own(site, LIONHEART, "updated", "active")
  assert.equal(plan(site), "LIONHEART ACTIVE sub_own")
  await giftMessage(site, 1, "updated")
  assert.equal(plan(site), "LIONHEART ACTIVE sub_own") // what they pay for themselves stays
  await own(site, LIONHEART, "deleted", "canceled")
  await giftMessage(site, 1, "updated")
  assert.equal(plan(site), "LIONHEART_PLUS_PLUS ACTIVE sub_gift_1")
  await giftMessage(site, 1, "updated", { status: "past_due" })
  assert.equal(plan(site), "LIONHEART_PLUS_PLUS PAST_DUE sub_gift_1")
  await giftMessage(site, 1, "deleted", { status: "canceled" })
  assert.equal(plan(site), "NONE CANCELLED sub_gift_1")

  // Two gifts, the bill of the first one was open for a while.
  site = openGift(2, [claimedGift(1, "PAST_DUE"), claimedGift(2)])
  await giftMessage(site, 1, "updated")
  assert.equal(plan(site), "LIONHEART_PLUS_PLUS ACTIVE sub_gift_2")
  await giftMessage(site, 2, "deleted", { status: "canceled" })
  await giftMessage(site, 1, "updated")
  assert.equal(plan(site), "LIONHEART_PLUS_PLUS ACTIVE sub_gift_1")
  await giftMessage(site, 1, "deleted", { status: "canceled" })
  assert.equal(plan(site), "NONE CANCELLED sub_gift_1")
})

test("messages: a claimed gift is the plan that is billed", async () => {
  const site = openGift(1, [claimedGift(1), { ...claimedGift(2, "PENDING_CLAIM"), recipient_userid: null }])
  const price = (id) => ({ items: { data: [{ price: { id } }] } })
  const month = async (id, billed) => {
    site.stripe.subscriptions.set("sub_gift_1", subscription("sub_gift_1", billed))
    const before = gems(site)
    await tell(site, "invoice.payment_succeeded", bill(id, "sub_gift_1", { customer: `cus_of_${SENDER}`, billing_reason: "subscription_cycle" }))
    return gems(site) - before
  }
  assert.equal(await month("in_1", LIONHEART_PLUS_PLUS), 3000)

  await giftMessage(site, 1, "updated", price(LIONHEART))
  assert.deepEqual([site.rows("lionheart_gifts")[0].tier, site.rows("user_subscriptions")[0].tier], ["LIONHEART", "LIONHEART"])
  assert.deepEqual(site.rows("lionheart_server_premium"), [])
  assert.ok(site.rows("premium_guilds")[0].premium_until <= new Date())
  assert.equal(await month("in_2", LIONHEART), 500)

  await giftMessage(site, 1, "updated", price(LIONHEART_PLUS))
  assert.equal(site.rows("user_subscriptions")[0].tier, "LIONHEART_PLUS")
  await giftMessage(site, 1, "updated", price("a price we do not know"))
  assert.equal(site.rows("user_subscriptions")[0].tier, "LIONHEART_PLUS")

  // Not claimed yet: the claim compares the two plans, so this one keeps its own.
  await giftMessage(site, 2, "updated", price(LIONHEART))
  assert.deepEqual([site.rows("lionheart_gifts")[1].tier, site.rows("lionheart_gifts")[1].status], ["LIONHEART_PLUS_PLUS", "PENDING_CLAIM"])
})

test("messages: the bill of a gift counts for the gift", async () => {
  const month = (site) => {
    site.stripe.subscriptions.set("sub_gift_1", subscription("sub_gift_1", LIONHEART_PLUS_PLUS, { current_period_end: seconds(inDays(50)) }))
    return tell(site, "invoice.payment_succeeded", bill("in_1", "sub_gift_1", { customer: `cus_of_${SENDER}`, billing_reason: "subscription_cycle" }))
  }
  // It is the plan of the friend: another month for the plan and for the server of its slot.
  const gifted = openGift(1, [claimedGift(1)])
  await month(gifted)
  assert.equal(gems(gifted), 3000)
  const [plan] = gifted.rows("user_subscriptions")
  assert.equal(plan.status, "ACTIVE")
  assert.ok(plan.current_period_end > inDays(49))
  assert.ok(gifted.rows("premium_guilds")[0].premium_until > inDays(49))
  assert.ok(gifted.rows("lionheart_gifts")[0].current_period_end > inDays(49))

  // The friend has a plan of their own on that row: that one stays exactly as it is, whatever its status.
  for (const status of ["PAST_DUE", "INACTIVE", "CANCELLING", "ACTIVE"]) {
    const own = openShop()
    own.db.tables.lionheart_gifts = [claimedGift(1)]
    own.rows("user_subscriptions")[0].status = status
    const before = ownPlan(own)
    await month(own)
    assert.deepEqual(ownPlan(own), before, status)
    assert.equal(gems(own), 3000)
    assert.ok(own.rows("lionheart_gifts")[0].current_period_end > inDays(49))
  }
})

test("messages: a paid month brings its gems, also while a claimed gift is on the row", async () => {
  const month = (site) => {
    site.stripe.subscriptions.set("sub_own", subscription("sub_own", LIONHEART))
    return tell(site, "invoice.payment_succeeded", bill("in_own", "sub_own", { billing_reason: "subscription_cycle" }))
  }
  // The card of the own plan did not work for a while, and the member claimed a gift. Then the card works again.
  const site = openShop()
  site.db.tables.lionheart_gifts = [claimedGift(1)]
  site.rows("user_subscriptions")[0].stripe_subscription_id = "sub_gift_1"
  await month(site)
  assert.equal(gems(site), 500)
  await month(site) // the same message again
  assert.equal(gems(site), 500)
  assert.equal(site.rows("user_subscriptions")[0].stripe_subscription_id, "sub_gift_1")

  // Somebody who deleted their account has no row, and nothing is written for them.
  const gone = openShop({ plan: false })
  gone.db.tables.user_config = []
  await month(gone)
  for (const table of ["user_config", "gem_transactions", "user_subscriptions"]) assert.deepEqual(gone.rows(table), [], table)
})

test("messages: a gift of somebody who deleted their account", async () => {
  // Every message is answered (tell checks that), and nobody comes back into our tables.
  const site = openShop({ plan: false })
  site.db.tables.user_config = []
  site.db.tables.lionheart_gifts = [claimedGift(1)]
  const plan = (change) => site.stripe.subscriptions.set("sub_gift_1", subscription("sub_gift_1", LIONHEART_PLUS_PLUS, change))
  const gift = () => site.rows("lionheart_gifts")[0].status
  const invoice = (type, id) =>
    tell(site, `invoice.${type}`, bill(id, "sub_gift_1", { customer: `cus_of_${SENDER}`, billing_reason: "subscription_cycle" }))

  plan()
  await giftMessage(site, 1, "updated")
  await invoice("payment_succeeded", "in_1")
  assert.equal(gift(), "ACTIVE")
  plan({ status: "past_due" })
  await invoice("payment_failed", "in_2")
  assert.equal(gift(), "PAST_DUE")
  await giftMessage(site, 1, "deleted", { status: "canceled" })
  assert.equal(gift(), "CANCELLED")
  for (const table of ["user_subscriptions", "user_config", "gem_transactions", "lionheart_server_premium"]) {
    assert.deepEqual(site.rows(table), [], table)
  }
  assert.deepEqual(site.told.map(([to]) => to), [SENDER])
})

test("messages: the status of a plan follows its bill, for every kind of plan", async () => {
  for (const [status, saved] of [["past_due", "PAST_DUE"], ["unpaid", "INACTIVE"], ["active", "CANCELLING"]]) {
    const change = { status, cancel_at_period_end: true }

    const own = openShop()
    await tell(own, "customer.subscription.updated", subscription("sub_own", LIONHEART_PLUS_PLUS, change))
    assert.equal(own.rows("user_subscriptions")[0].status, saved)

    const gifted = openGift(1, [claimedGift(1)])
    await giftMessage(gifted, 1, "updated", change)
    assert.deepEqual([gifted.rows("lionheart_gifts")[0].status, gifted.rows("user_subscriptions")[0].status], [saved, saved])

    const server = openShop({ plan: false })
    const messages = await buyServerPremium(server)
    await messages.checkout()
    await tell(server, "customer.subscription.updated", {
      ...server.stripe.subscriptions.get("sub_server"),
      ...change,
      current_period_end: seconds(inDays(60)),
    })
    assert.equal(server.rows("server_premium_subscriptions")[0].status, saved)
    assert.equal(server.rows("premium_guilds")[0].premium_until > inDays(50), status === "active")
  }
})

// ================================================================ one slot, one server

const SLOT = "pages/api/subscription/lionheart-server-apply.ts"
const MOVE = "pages/api/subscription/server-transfer.ts"
const TEN = Array.from({ length: 10 }, (_, n) => `21000000000000000${n}`)
const inPremium = (site) =>
  site.rows("premium_guilds").filter((g) => g.premium_until > inDays(1)).map((g) => String(g.guildid))

function openSlot(slot, days = 30) {
  const site = openSite(
    {
      guild_config: [SERVER, ...TEN].map((id) => ({ guildid: BigInt(id) })),
      premium_guilds: [{ guildid: BigInt(SERVER), premium_until: inDays(days) }],
      user_subscriptions: [
        { userid: BigInt(PAYER), tier: "LIONHEART_PLUS_PLUS", status: "ACTIVE", current_period_end: inDays(30) },
      ],
      lionheart_server_premium: slot ? [{ userid: BigInt(PAYER), last_transferred_at: null, ...slot }] : [],
      server_premium_subscriptions: [
        { id: 1, guildid: BigInt(SERVER), userid: BigInt(PAYER), status: "ACTIVE", current_period_end: inDays(30), transferred_at: null },
      ],
    },
    { admins: [PAYER], servers: [SERVER, ...TEN] }
  )
  site.user = PAYER
  return site
}

for (const [name, slot] of [
  ["never used", null],
  ["free", { guildid: null }],
  ["on a server", { guildid: BigInt(SERVER) }],
]) {
  test(`slot: one slot, one server (${name})`, async () => {
    const site = openSlot(slot)
    site.db.tables.server_premium_subscriptions = []
    site.db.tables.premium_guilds = []
    const answers = await Promise.all(TEN.map((guildId) => site.call(SLOT, { method: "POST", body: { guildId } })))
    assert.deepEqual(answers.map((a) => a.status).sort(), [200, ...Array(9).fill(409)])
    assert.ok(answers.every((a) => a.status === 200 || a.body.code === "SLOT_MOVED"))
    const won = TEN[answers.findIndex((a) => a.status === 200)]
    assert.deepEqual(inPremium(site), [won])
    assert.equal(site.rows("lionheart_server_premium")[0].guildid, BigInt(won))
  })
}

test("plan of a server: one plan, one server", async () => {
  const site = openSlot(null)
  const move = (newGuildId) => site.call(MOVE, { method: "POST", body: { subscriptionId: 1, newGuildId } })
  const answers = await Promise.all(TEN.map(move))
  assert.deepEqual(answers.map((a) => a.status).sort(), [200, ...Array(9).fill(409)])
  const won = TEN[answers.findIndex((a) => a.status === 200)]
  assert.deepEqual(inPremium(site), [won])
  assert.equal(site.rows("server_premium_subscriptions")[0].guildid, BigInt(won))
  assert.equal((await move(TEN.find((id) => id !== won))).status, 429) // seven days, as before
})

test("slot: when it leaves a server, days that came from somewhere else stay", async () => {
  for (const [days, left] of [[200, true], [10, false]]) {
    const site = openSlot(null, days)
    site.db.tables.server_premium_subscriptions = []
    const apply = (guildId) => site.call(SLOT, { method: "POST", body: { guildId } })
    assert.equal((await apply(SERVER)).status, 200)
    assert.equal((await apply(TEN[0])).status, 200)
    assert.equal(inPremium(site).includes(SERVER), left, `${days} days`)
    assert.ok(inPremium(site).includes(TEN[0]))
    assert.equal((await apply(TEN[1])).status, 429)
  }
})

for (const [how, message] of [
  ["a smaller plan", (site) => tell(site, "customer.subscription.updated", subscription("sub_own", LIONHEART))],
  ["the plan ends", (site) => tell(site, "customer.subscription.deleted", subscription("sub_own", LIONHEART_PLUS_PLUS, { status: "canceled" }))],
  ["the gift ends", (site) => giftMessage(site, 1, "deleted", { status: "canceled" })],
]) {
  test(`slot: days of a server that came from somewhere else stay (${how})`, async () => {
    for (const [days, left] of [[200, true], [29, false], [10, false]]) {
      const site = how === "the gift ends" ? openGift(1, [claimedGift(1)]) : openShop()
      site.rows("premium_guilds")[0].premium_until = new Date(seconds(inDays(days)) * 1000)
      await message(site)
      assert.deepEqual(site.rows("lionheart_server_premium"), [])
      assert.equal(inPremium(site).includes(OTHER_SERVER), left, `${days} days`)
    }
  })
}
