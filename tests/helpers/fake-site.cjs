// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: Runs the real source of the site (API routes and shared code) with
//          a database in memory, a pretend Stripe and a pretend Discord.
//          Nothing here opens a connection.
//          WEB_ROOT = the copy of the site to test (default: this one).
//          TEST_LOG=1 shows what the site writes into its log.
//          The fake database models what the routes rely on: unique columns,
//          and transactions that run one after the other and either save
//          everything or nothing. It is a model, not PostgreSQL.
// ============================================================
"use strict"
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const ts = require("typescript")

const ROOT = path.resolve(process.env.WEB_ROOT || path.join(__dirname, "..", ".."))
const quiet = process.env.TEST_LOG ? console : { log() {}, info() {}, warn() {}, error() {} }
const tick = () => new Promise((resolve) => setImmediate(resolve))
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8")

// ---------------------------------------------------------------- source loader

const compiled = new Map()

function compile(source, filename) {
  const { outputText } = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  })
  return vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname, console, fetch) {${outputText}\n})`,
    { filename }
  )
}

function findFile(base) {
  for (const end of [".ts", ".tsx", ".json", "/index.ts", "/index.tsx", ""]) {
    const file = base + end
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file
  }
  return null
}

/** Loads a module of the site. `fakes` replaces imports by name, everything else is the real source. */
function loadModule(rel, { fakes = {}, fetch = noFetch } = {}) {
  const loaded = new Map()
  const load = (file) => {
    if (loaded.has(file)) return loaded.get(file).exports
    if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"))
    const mod = { exports: {} }
    loaded.set(file, mod)
    if (!compiled.has(file)) compiled.set(file, compile(fs.readFileSync(file, "utf8"), file))
    const importer = (name) => {
      if (Object.prototype.hasOwnProperty.call(fakes, name)) return fakes[name]
      const base = name.startsWith("@/")
        ? path.join(ROOT, name.slice(2))
        : name.startsWith(".")
        ? path.resolve(path.dirname(file), name)
        : null
      if (!base) return require(name)
      const found = findFile(base)
      if (!found) throw new Error(`${path.relative(ROOT, file)} imports "${name}", which does not exist`)
      return load(found)
    }
    compiled.get(file)(mod.exports, importer, mod, file, path.dirname(file), quiet, fetch)
    return mod.exports
  }
  return load(path.join(ROOT, rel))
}

async function noFetch(url) {
  throw new Error(`unexpected request to ${url}`)
}

// ---------------------------------------------------------------- fake database

const copy = (value) => (value === undefined ? undefined : structuredClone(value))
const same = (a, b) =>
  a instanceof Date && b instanceof Date ? a.getTime() === b.getTime() : a === b
const OPERATORS = {
  equals: (have, want) => same(have, want),
  not: (have, want) => (want === null ? have != null : !same(have, want)),
  in: (have, want) => want.some((w) => same(have, w)),
  gt: (have, want) => have != null && have > want,
  gte: (have, want) => have != null && have >= want,
  lt: (have, want) => have != null && have < want,
  lte: (have, want) => have != null && have <= want,
  startsWith: (have, want) => have != null && have.startsWith(want),
}

function matches(row, where = {}) {
  return Object.entries(where).every(([field, want]) => {
    if (want === undefined) return true
    if (field === "AND") return [].concat(want).every((w) => matches(row, w))
    if (field === "OR") return want.some((w) => matches(row, w))
    if (field === "NOT") return ![].concat(want).some((w) => matches(row, w))
    const have = row[field] ?? null
    if (want === null || typeof want !== "object" || want instanceof Date) return same(have, want)
    const keys = Object.keys(want)
    if (keys.every((k) => k in OPERATORS)) return keys.every((k) => OPERATORS[k](have, want[k]))
    return matches(row, want) // a compound key: guildid_userid: { guildid, userid }
  })
}

function change(row, data) {
  for (const [field, value] of Object.entries(data)) {
    if (value === undefined) continue
    const step = value && typeof value === "object" && !(value instanceof Date) ? value : null
    const amount = step && (step.increment ?? step.decrement)
    if (amount === null || amount === undefined || Array.isArray(value)) row[field] = copy(value)
    else {
      const by = typeof row[field] === "bigint" ? BigInt(amount) : Number(amount)
      row[field] = (row[field] ?? 0) + (step.increment !== undefined ? by : -by)
    }
  }
}

/** Like a Prisma query: it runs when somebody awaits it, or inside $transaction([...]). */
class Query {
  constructor(run) {
    this.run = run
  }
  then(ok, failed) {
    return this.run().then(ok, failed)
  }
  catch(failed) {
    return this.then(undefined, failed)
  }
}

/**
 * tables:  { name: [rows] }        relations: { table: { field: (row, tables) => value } }
 * unique:  { name: ["column"] }    ids:       { name: "column that counts up" }
 * defaults: { name: { column: () => value } }, what the database fills in itself
 * db.fail = { table, action: /regex/ } makes the next such query fail once.
 */
function createDb({ tables = {}, unique = {}, ids = {}, defaults = {}, relations = {} } = {}) {
  const db = { tables: copy(tables), writes: [], fail: null }
  const rowsOf = (name) => (db.tables[name] ??= [])
  const say = (code, message) => Object.assign(new Error(message), { code })

  const model = (name) => {
    const query = (action, run) =>
      new Query(async () => {
        await tick()
        if (db.fail && db.fail.table === name && db.fail.action.test(action)) {
          db.fail = null
          throw say("P1001", `pretend failure: ${name}.${action}`)
        }
        if (!/^(find|count|aggregate)/.test(action)) db.writes.push(`${name}.${action}`)
        return run()
      })
    const out = (row, args) => {
      if (!row) return null
      const result = copy(row)
      for (const field of Object.keys(args?.include ?? {})) {
        result[field] = copy(relations[name]?.[field]?.(row, db.tables) ?? null)
      }
      return result
    }
    const find = (args = {}) => {
      let rows = rowsOf(name).filter((row) => matches(row, args.where))
      const [order] = [].concat(args.orderBy ?? [])
      if (order) {
        const [[field, direction]] = Object.entries(order)
        rows = [...rows].sort((a, b) => (a[field] > b[field] ? 1 : -1) * (direction === "desc" ? -1 : 1))
      }
      return args.take ? rows.slice(0, args.take) : rows
    }
    const insert = (data) => {
      const row = {}
      for (const [column, value] of Object.entries(defaults[name] ?? {})) row[column] = value()
      change(row, data)
      const id = ids[name]
      if (id && row[id] === undefined) {
        row[id] = Math.max(0, ...rowsOf(name).map((r) => r[id])) + 1
      }
      for (const column of unique[name] ?? []) {
        if (rowsOf(name).some((r) => same(r[column], row[column]))) {
          throw say("P2002", `${name}.${column} has to be unique`)
        }
      }
      rowsOf(name).push(row)
      return row
    }
    const one = (where) => {
      const row = rowsOf(name).find((r) => matches(r, where))
      if (!row) throw say("P2025", `${name}: no such row`)
      return row
    }
    const remove = (where) => {
      const rows = rowsOf(name)
      const keep = rows.filter((row) => !matches(row, where))
      db.tables[name] = keep
      return { count: rows.length - keep.length }
    }
    return {
      findUnique: (args) => query("findUnique", () => out(find(args)[0], args)),
      findFirst: (args) => query("findFirst", () => out(find(args)[0], args)),
      findMany: (args) => query("findMany", () => find(args).map((row) => out(row, args))),
      count: (args) => query("count", () => find(args).length),
      aggregate: (args) =>
        query("aggregate", () => {
          const [field] = Object.keys(args._sum)
          const rows = find(args)
          return { _sum: { [field]: rows.length ? rows.reduce((sum, r) => sum + r[field], 0) : null } }
        }),
      create: (args) => query("create", () => out(insert(args.data), args)),
      createMany: (args) =>
        query("createMany", () => {
          args.data.forEach(insert)
          return { count: args.data.length }
        }),
      update: (args) =>
        query("update", () => {
          const row = one(args.where)
          change(row, args.data)
          return out(row, args)
        }),
      updateMany: (args) =>
        query("updateMany", () => {
          const rows = find({ where: args.where })
          rows.forEach((row) => change(row, args.data))
          return { count: rows.length }
        }),
      upsert: (args) =>
        query("upsert", () => {
          const row = rowsOf(name).find((r) => matches(r, args.where))
          if (row) change(row, args.update)
          return out(row ?? insert(args.create), args)
        }),
      delete: (args) => query("delete", () => (one(args.where), remove(args.where))),
      deleteMany: (args) => query("deleteMany", () => remove(args?.where)),
    }
  }

  // The few lines of plain SQL these routes use.
  const sql = (strings, ...values) =>
    new Query(async () => {
      await tick()
      const text = strings.join("?").replace(/\s+/g, " ").trim()
      if (/^SELECT pg_advisory_xact_lock/.test(text)) return 1 // transactions run one after the other here
      if (/^SELECT gold FROM lg_families WHERE family_id = \? FOR UPDATE$/.test(text)) {
        return copy(rowsOf("lg_families").filter((r) => r.family_id === values[0]))
      }
      if (/^SELECT bank_entry_id FROM lg_family_bank WHERE family_id = \? FOR UPDATE$/.test(text)) return []
      const spend = /^UPDATE (user_config|lg_families) SET gold = gold - \? WHERE (userid|family_id) = \? AND gold >= \? RETURNING gold$/.exec(text)
      if (spend) {
        const [amount, id] = values
        const row = rowsOf(spend[1]).find((r) => r[spend[2]] === id && r.gold >= BigInt(amount))
        if (!row) return []
        row.gold -= BigInt(amount)
        return [{ gold: row.gold }]
      }
      if (/^UPDATE user_config SET gems = COALESCE\(gems, 0\) \+ \? WHERE userid = \?$/.test(text)) {
        const row = rowsOf("user_config").find((r) => r.userid === values[1])
        if (row) row.gems = (row.gems ?? 0) + values[0]
        return row ? 1 : 0
      }
      const add = /^INSERT INTO (\w+) \(guildid, (\w+)\) VALUES \(\?, \?\) ON CONFLICT DO NOTHING$/.exec(text)
      if (add) return rowsOf(add[1]).push({ guildid: values[0], [add[2]]: values[1] })
      const wipe = /^DELETE FROM (\w+) WHERE guildid = \?$/.exec(text)
      if (wipe) {
        const before = rowsOf(wipe[1]).length
        db.tables[wipe[1]] = rowsOf(wipe[1]).filter((r) => r.guildid !== values[0])
        return before - db.tables[wipe[1]].length
      }
      if (/FROM schedule_session_members/.test(text)) return []
      throw new Error(`fake database: unknown SQL: ${text}`)
    })
  const sqlText = (text, ...values) => sql(text.split(/\$\d+/), ...values)

  let queue = Promise.resolve()
  const client = {
    $executeRaw: sql,
    $queryRaw: sql,
    $executeRawUnsafe: sqlText,
    $queryRawUnsafe: sqlText,
    $transaction(work) {
      const run = async () => {
        const before = copy(db.tables)
        try {
          if (typeof work === "function") return await work(prisma)
          const results = []
          for (const step of work) results.push(await step)
          return results
        } catch (err) {
          db.tables = before
          throw err
        }
      }
      const result = queue.then(run)
      queue = result.catch(() => {})
      return result
    },
  }
  const models = new Map()
  const prisma = new Proxy(client, {
    get(target, name) {
      if (name in target || typeof name !== "string") return target[name]
      if (!models.has(name)) models.set(name, model(name))
      return models.get(name)
    },
  })
  db.prisma = prisma
  return db
}

// ---------------------------------------------------------------- fake Stripe

function createStripe() {
  const shop = { subscriptions: new Map(), customers: new Map(), checkouts: [], portals: [], cancelled: [], down: false }
  const answer = async (value) => {
    await tick()
    if (shop.down) throw new Error("pretend Stripe is not reachable")
    if (!value) throw Object.assign(new Error("No such object"), { code: "resource_missing" })
    return copy(value)
  }
  class Stripe {
    constructor() {
      this.subscriptions = {
        retrieve: async (id, options) => {
          const sub = await answer(shop.subscriptions.get(id))
          // Like Stripe: a linked object is only an id until somebody asks for it.
          if (!options?.expand?.includes("latest_invoice.charge")) sub.latest_invoice = sub.latest_invoice?.id
          return sub
        },
        list: ({ customer }) =>
          answer({ data: [...shop.subscriptions.values()].filter((sub) => sub.customer === customer) }),
        update: (id, data) => answer({ id, ...data }),
        del: (id) => {
          shop.cancelled.push(id)
          return answer({ id, status: "canceled" })
        },
      }
      this.customers = {
        list: () => answer({ data: [...shop.customers.values()] }),
        retrieve: (id) => answer(shop.customers.get(id)),
        create: (data) => {
          const customer = { id: `cus_new_${shop.customers.size + 1}`, ...data }
          shop.customers.set(customer.id, customer)
          return answer(customer)
        },
      }
      this.checkout = {
        sessions: {
          create: (params) => {
            const session = { id: `cs_${shop.checkouts.length + 1}`, url: "https://pay.example/1", params }
            shop.checkouts.push(session)
            return answer(session)
          },
        },
      }
      this.billingPortal = {
        configurations: { list: () => answer({ data: [] }) },
        sessions: {
          create: (params) => {
            shop.portals.push(params)
            return answer({ url: `https://billing.example/${params.customer}` })
          },
        },
      }
      this.webhooks = { constructEvent: (body) => JSON.parse(String(body)) }
    }
  }
  shop.module = { __esModule: true, default: Stripe }
  return shop
}

// ---------------------------------------------------------------- functions of a page

/**
 * The real functions `names` of a page component, cut out of its source. (Or a
 * constant at the top of the file.)
 * `scope` stands in for the page around them (its state, its props); a name
 * that is in neither does nothing.
 */
function pageFunctions(rel, component, names, scope) {
  const file = ts.createSourceFile(rel, read(rel), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const text = (node) => node.getText(file)
  const isConst = (node) => ts.isVariableStatement(node)
  const nameOf = (node) => text(node.declarationList.declarations[0].name)
  const parts = []
  for (const statement of file.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === component) {
      parts.push(...statement.body.statements.filter((s) => isConst(s) && names.includes(nameOf(s))).map(text))
    } else if (ts.isFunctionDeclaration(statement) || (isConst(statement) && !statement.modifiers?.length)) {
      parts.push(text(statement).replace(/^export default /, ""))
    }
  }
  const { outputText } = ts.transpileModule(parts.join("\n"), {
    compilerOptions: { module: ts.ModuleKind.None, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React },
  })
  const known = { React: { createElement: () => null }, ...scope }
  const world = new Proxy(known, {
    has: (_, name) => typeof name === "string",
    get: (_, name) => (name in known ? known[name] : name in globalThis ? globalThis[name] : () => {}),
  })
  return vm.runInThisContext(`(function (world) { with (world) { ${outputText}\n return { ${names.join(", ")} } } })`, { filename: rel })(world)
}

// ---------------------------------------------------------------- requests

/** Calls an API route like the browser does. `method` may come with a body and an address query. */
async function call(route, { method = "GET", query = {}, body, headers = {} } = {}) {
  const res = {
    statusCode: 200,
    headers: {},
    body: undefined,
    headersSent: false,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
      return this
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(value) {
      return this.send(JSON.parse(JSON.stringify(value)))
    },
    send(value) {
      this.body = value
      this.headersSent = true
      return this
    },
    end(value) {
      return this.send(value)
    },
  }
  const req = {
    method,
    query,
    body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)),
    headers: { host: "site.example", origin: "https://site.example", ...headers },
    url: "/test",
    // The payment webhook reads the raw body.
    on(event, listener) {
      if (event === "data") setImmediate(() => listener(Buffer.from(JSON.stringify(body ?? {}))))
      if (event === "end") setImmediate(() => setImmediate(listener))
      return this
    },
  }
  await route(req, res)
  return { status: res.statusCode, body: res.body, headers: res.headers }
}

module.exports = { ROOT, read, tick, loadModule, pageFunctions, createDb, createStripe, call }
