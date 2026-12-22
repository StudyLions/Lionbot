// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: The small test server the web-protect tests work with: its people
//          and channels, and openSite, one copy of the site with its own data.
// ============================================================
"use strict"
const { loadModule, createDb, createStripe, call } = require("./fake-site.cjs")

const SERVER = "200000000000000001"
const OTHER_SERVER = "200000000000000002"
const CHANNEL = "300000000000000001"
const CHANNEL_2 = "300000000000000002"
const OLD_CHANNEL = "300000000000000003" // saved long ago, deleted in Discord since
const OTHER_CHANNEL = "300000000000000009" // a channel of the other server
const ROLES = [501, 502, 503, 504, ...Array.from({ length: 30 }, (_, n) => 600 + n)].map(String)
const OTHER_ROLE = "700" // a role of the other server
const [ADMIN, PAYER, PAYER_2, STRANGER, SENDER, FRIEND, FRIEND_2] = [1, 2, 3, 4, 5, 6, 7].map(
  (n) => `10000000000000000${n}`
)
const DAY = 86400000
const inDays = (days) => new Date(Date.now() + days * DAY)

const PRICES = {
  STRIPE_PRICE_LIONHEART_USD: "price_test_lionheart",
  STRIPE_PRICE_LIONHEART_PLUS_USD: "price_test_lionheart_plus",
  STRIPE_PRICE_LIONHEART_PLUS_PLUS_USD: "price_test_lionheart_plus_plus",
  STRIPE_PRICE_SERVER_PREMIUM_MONTHLY: "price_test_server_monthly",
  STRIPE_PRICE_SERVER_PREMIUM_YEARLY: "price_test_server_yearly",
}
Object.assign(process.env, PRICES, { BOT_RENDER_URL: "https://render.example" })

/** One copy of the site with its own data. `site.user` is the person who is signed in. */
function openSite(tables = {}, { admins = [ADMIN], servers = [SERVER] } = {}) {
  const db = createDb({
    tables: { premium_guilds: [{ guildid: BigInt(SERVER), premium_until: inDays(30) }], ...tables },
    unique: {
      xp_ranks: ["roleid"],
      voice_ranks: ["roleid"],
      msg_ranks: ["roleid"],
      timers: ["channelid"],
      user_subscriptions: ["userid"],
      lionheart_server_premium: ["userid"],
      untracked_text_channels: ["channelid"],
    },
    ids: {
      lionheart_gifts: "id",
      xp_ranks: "rankid",
      voice_ranks: "rankid",
      msg_ranks: "rankid",
      leaderboard_autopost_config: "configid",
      server_premium_subscriptions: "id",
    },
    defaults: {
      lg_family_gold_withdrawals: { withdrawn_at: () => new Date() },
      gem_transactions: { timestamp: () => new Date() },
    },
    relations: {
      lg_family_members: {
        lg_families: (row, all) => all.lg_families.find((family) => family.family_id === row.family_id),
      },
      lg_family_farm_plots: {
        lg_farm_seeds: (row, all) => all.lg_farm_seeds.find((seed) => seed.seed_id === row.seed_id),
      },
      schedule_guild_config: {
        schedule_channels: (row, all) => (all.schedule_channels ?? []).filter((c) => c.guildid === row.guildid),
      },
    },
  })
  const stripe = createStripe()
  const site = { db, stripe, user: ADMIN, told: [], discord: { asked: 0, status: 200, channels: [CHANNEL, CHANNEL_2], roles: ROLES } }

  const signedIn = async (req, res) => {
    if (site.user) return { discordId: site.user, userId: BigInt(site.user), accessToken: "test" }
    res.status(401).json({ error: "Not signed in" })
    return null
  }
  const admin = async (req, res, guildId) => {
    const auth = await signedIn(req, res)
    if (!auth || (admins.includes(auth.discordId) && servers.includes(String(guildId)))) return auth
    res.status(403).json({ error: "Not an admin of this server" })
    return null
  }
  const nothing = () => {}
  const empty = { __esModule: true, default: () => null }
  const fakes = {
    stripe: stripe.module,
    "@/utils/prisma": { prisma: db.prisma },
    "@/utils/adminAuth": { requireAuth: signedIn, requireAdmin: admin, requireModerator: admin },
    "@/utils/notifyQueue": {
      notifyUser: async ({ userId, payload }) => void site.told.push([String(userId), payload.title, payload.body]),
      notifyGuildAdmins: async () => {},
    },
    "@/utils/email/send": { sendEmail: async () => {} },
    "@/utils/discordAudit": { sendGemAuditLog: nothing, sendStripeAuditLog: nothing },
    "../../../emails/GiftReceived": empty,
    "../../../emails/GiftClaimable": empty,
  }
  const fetch = async (url, { signal } = {}) => {
    for (const kind of ["channels", "roles"]) {
      if (url !== `https://discord.com/api/v10/guilds/${SERVER}/${kind}`) continue
      site.discord.asked++
      if (site.discord.silent) {
        if (!signal) throw new Error("Discord says nothing, and this request has no end")
        await new Promise((_, giveUp) => signal.addEventListener("abort", () => giveUp(signal.reason)))
      }
      return new Response(JSON.stringify(site.discord[kind].map((id) => ({ id, name: "x" }))), {
        status: site.discord.status,
      })
    }
    if (String(url).startsWith("https://render.example/")) return new Response("picture")
    throw new Error(`unexpected request to ${url}`)
  }
  site.load = (rel) => loadModule(rel, { fakes, fetch })
  site.call = (rel, options) => call(site.load(rel).default, options)
  site.rows = (name) => db.tables[name] ?? []
  return site
}

module.exports = {
  SERVER, OTHER_SERVER, CHANNEL, CHANNEL_2, OLD_CHANNEL, OTHER_CHANNEL, ROLES, OTHER_ROLE,
  ADMIN, PAYER, PAYER_2, STRANGER, SENDER, FRIEND, FRIEND_2,
  DAY, inDays, PRICES, openSite,
}
