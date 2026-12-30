// Reminds customers about unpaid Shopify draft orders. One Durable Object per shop. No customer names or addresses are stored:
// Shopify itself sends the email, so the app only keeps the draft order's ID and how many reminders have gone.
import { DurableObject } from "cloudflare:workers";
import { shopOf, signed, newToken, gql } from "./shopify.js";
import { DAY, nextRun, dueAt, clean, defaults, fill, weekend, lang, shopDomain, SKIP_TAG } from "./rules.js";
import { page } from "./page.js";

const FIELDS = "id name status invoiceSentAt tags";
const LIST = `query($after: String) { draftOrders(first: 50, after: $after, query: "status:invoice_sent", sortKey: UPDATED_AT, reverse: true) { nodes { ${FIELDS} } pageInfo { hasNextPage endCursor } } }`;
const ONE = `query($id: ID!) { draftOrder(id: $id) { ${FIELDS} } }`;
const SEND = "mutation($id: ID!, $email: EmailInput) { draftOrderInvoiceSend(id: $id, email: $email) { draftOrder { invoiceSentAt } userErrors { message } } }";
const PAGES = 20, PER_RUN = 100, TRIES = 3;

const json = (b, status = 200, h = {}) => Response.json(b, { status, headers: { "Cache-Control": "no-store", ...h } });

export default {
  async fetch(req, env) {
    const u = new URL(req.url), stub = (shop) => env.SHOPS.get(env.SHOPS.idFromName(shop), { locationHint: "weur" });
    if (u.pathname === "/" && req.method === "GET") return page(shopDomain(u.searchParams.get("shop")), u.searchParams.get("locale"), env.SHOPIFY_API_KEY);
    if (u.pathname === "/webhooks" && req.method === "POST") {
      const raw = await req.arrayBuffer();
      if (!(await signed(raw, req.headers.get("X-Shopify-Hmac-Sha256"), env))) return new Response(null, { status: 401 });
      const shop = shopDomain(req.headers.get("X-Shopify-Shop-Domain")), topic = req.headers.get("X-Shopify-Topic");
      if (shop && topic === "app/uninstalled") await stub(shop).stop(Date.parse(req.headers.get("X-Shopify-Triggered-At")) || Date.now());
      if (shop && topic === "shop/redact") await stub(shop).forget();
      return new Response(null, { status: 200 }); // customers/*: nothing about customers is stored
    }
    if (u.pathname === "/api/state" && ["GET", "POST"].includes(req.method)) {
      const id = (req.headers.get("Authorization") || "").replace(/^Bearer /, ""), shop = await shopOf(id, env);
      const retry = () => json({ error: "session" }, 401, { "X-Shopify-Retry-Invalid-Session-Request": "1" });
      if (!shop) return retry();
      let body = null;
      if (req.method === "POST") { try { body = await req.json(); } catch { return json({ error: "steps" }, 400); } }
      const r = await stub(shop).open(shop, id, lang(u.searchParams.get("locale")), body);
      return r.error === "session" ? retry() : json(r, r.error ? (r.error === "shopify" ? 502 : 400) : 200);
    }
    return new Response("Not found", { status: 404 });
  },
};

export class Shop extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)");
    // before: the invoice time just before our last try, kept until we have seen that the email really went.
    this.sql.exec("CREATE TABLE IF NOT EXISTS drafts (id TEXT PRIMARY KEY, sent INTEGER DEFAULT 0, tries INTEGER DEFAULT 0, before INTEGER, paid INTEGER DEFAULT 0)");
  }
  get(k) { const r = this.sql.exec("SELECT v FROM kv WHERE k = ?", k).toArray()[0]; return r ? JSON.parse(r.v) : null; }
  set(k, v) { this.sql.exec("INSERT OR REPLACE INTO kv VALUES (?, ?)", k, JSON.stringify(v)); }
  now() { return Date.now() + (this.env.TEST_CLOCK ? this.get("clock") || 0 : 0); }

  // Only one refresh at a time: Shopify replaces the refresh token on every use.
  access() {
    return this.busy ??= (async () => {
      let t = this.get("token");
      if (!t) throw new Error("auth");
      if (t.until < Date.now() + 12e4) {
        try { t = await newToken(this.get("shop").domain, this.env, { refresh: t.refresh }); }
        catch (e) { if (e.message === "auth") this.sql.exec("DELETE FROM kv WHERE k = 'token'"); throw e; }
        this.set("token", t);
      }
      return t.access;
    })().finally(() => { this.busy = null; });
  }
  async ask(q, v) { return gql(this.get("shop").domain, await this.access(), q, v); }

  // The settings page: signs in when needed, saves when there is a body, and returns everything the page shows.
  async open(domain, id, l, body) {
    try {
      if (!this.get("shop")) this.set("shop", { domain, name: "", tz: "UTC" });
      if (!this.get("token")) { this.set("token", await newToken(domain, this.env, { id })); this.set("since", this.now()); }
      const { shop } = await this.ask("{ shop { name ianaTimezone } }");
      this.set("shop", { domain, name: shop.name, tz: shop.ianaTimezone });
    } catch (e) {
      if (e.message !== "auth") { console.error(domain, e.message); return { error: "shopify" }; }
      this.sql.exec("DELETE FROM kv WHERE k = 'token'");
      return { error: "session" };
    }
    if (!this.get("settings")) this.set("settings", defaults(l));
    if (body) {
      const { settings, error } = clean(body);
      if (error) return { error };
      // Turning it on starts from now, so old drafts never get a surprise reminder.
      if (settings.enabled && !this.get("settings").enabled) this.set("from", this.now());
      this.set("settings", settings);
    }
    const s = this.get("settings"), { tz } = this.get("shop");
    if (s.enabled) await this.ctx.storage.setAlarm(this.env.TEST_CLOCK ? Date.now() + DAY : nextRun(this.now(), tz)); else await this.ctx.storage.deleteAlarm();
    let list = [];
    try { if (s.enabled) list = (await this.waiting()).map((d) => this.view(d, s, tz)); } catch (e) { console.error(domain, e.message); return { error: "shopify" }; }
    const n = this.sql.exec("SELECT COALESCE(SUM(sent), 0) AS sent, COALESCE(SUM(paid), 0) AS paid FROM drafts").one();
    return { settings: s, list, sent: n.sent, paid: n.paid, tz };
  }
  row(id) { return this.sql.exec("SELECT * FROM drafts WHERE id = ?", id).toArray()[0] || { id, sent: 0, tries: 0, before: null, paid: 0 }; }
  put(r) { this.sql.exec("INSERT OR REPLACE INTO drafts (id, sent, tries, before, paid) VALUES (?, ?, ?, ?, ?)", r.id, r.sent, r.tries, r.before, r.paid); }
  view(d, s, tz) {
    const r = this.row(d.id), skipped = d.tags.includes(SKIP_TAG), sent = r.sent - (r.before !== null && Date.parse(d.invoiceSentAt) <= r.before ? 1 : 0);
    let next = dueAt(Date.parse(d.invoiceSentAt), sent, s, tz);
    if (next !== null) { next = Math.max(next, nextRun(this.now(), tz)); while (s.weekdays && weekend(next, tz)) next = nextRun(next, tz); }
    return { name: d.name, sent, state: skipped ? "skipped" : r.tries >= TRIES ? "problem" : next === null ? "done" : "next", next };
  }
  // Unpaid drafts whose last invoice email went out after reminders were turned on.
  async waiting() {
    const from = this.get("from") || 0, out = [];
    for (let i = 0, after = null; i < PAGES; i++) {
      const { draftOrders: p } = await this.ask(LIST, { after });
      out.push(...p.nodes.filter((d) => open(d) && Date.parse(d.invoiceSentAt) >= from));
      if (!p.pageInfo.hasNextPage) break;
      after = p.pageInfo.endCursor;
    }
    return out;
  }
  async alarm() {
    const s = this.get("settings"), shop = this.get("shop");
    if (!s?.enabled || !this.get("token")) return;
    // The next run is booked first, so that an error today never stops tomorrow.
    await this.ctx.storage.setAlarm(this.env.TEST_CLOCK ? Date.now() + DAY : nextRun(this.now() + 6e4, shop.tz));
    try { await this.run(s, shop); } catch (e) { console.error(shop.domain, e.message); }
  }
  async run(s, shop) {
    const now = this.now();
    await this.followPaid();
    if (s.weekdays && weekend(now, shop.tz)) return;
    let left = PER_RUN;
    for (const seen of await this.waiting()) {
      if (left <= 0) break;
      if (!this.due(seen, s, shop.tz, now)) continue;
      // Look again right before sending: the customer may have paid, or the shop may have turned reminders off.
      const { draftOrder: d } = await this.ask(ONE, { id: seen.id });
      if (!d || !open(d) || !this.get("settings").enabled || !this.due(d, s, shop.tz, now)) continue;
      const r = this.row(d.id), v = { order: d.name, shop: shop.name }, step = s.steps[r.sent];
      this.put({ ...r, sent: r.sent + 1, tries: r.tries + 1, before: Date.parse(d.invoiceSentAt) });
      left--;
      try {
        const { draftOrderInvoiceSend: a } = await this.ask(SEND, { id: d.id, email: { subject: fill(step.subject, v), customMessage: fill(step.message, v) } });
        if (a.userErrors.length) { console.error(shop.domain, "not sent:", a.userErrors.map((e) => e.message).join("; ")); this.put({ ...r, tries: r.tries + 1 }); }
        else this.put({ ...r, sent: r.sent + 1, tries: 0, before: null });
      } catch (e) {
        if (e.message === "auth") { this.put(r); throw e; }
        console.error(shop.domain, e.message); // Unknown if it went. The next run compares Shopify's own invoice time.
      }
    }
  }
  due(d, s, tz, now) {
    const at = Date.parse(d.invoiceSentAt); let r = this.row(d.id);
    if (r.before !== null) { r = at > r.before ? { ...r, before: null, tries: 0 } : { ...r, before: null, sent: r.sent - 1 }; this.put(r); }
    const t = dueAt(at, r.sent, s, tz);
    return !d.tags.includes(SKIP_TAG) && r.tries < TRIES && t !== null && t <= now;
  }
  // Reminded drafts that have since been paid or deleted.
  async followPaid() {
    const ids = this.sql.exec("SELECT id FROM drafts WHERE sent > 0 AND paid = 0 AND before IS NULL ORDER BY rowid DESC LIMIT 500").toArray().map((r) => r.id);
    for (let i = 0; i < ids.length; i += 100) {
      const { nodes } = await this.ask("query($ids: [ID!]!) { nodes(ids: $ids) { ... on DraftOrder { id status } } }", { ids: ids.slice(i, i + 100) });
      for (const n of nodes) if (n?.status === "COMPLETED") this.sql.exec("UPDATE drafts SET paid = 1 WHERE id = ?", n.id);
    }
  }
  // Uninstalled. The message can arrive late, after the shop has installed again, and is then ignored.
  async stop(at) {
    if (at < (this.get("since") || 0)) return;
    this.sql.exec("DELETE FROM kv WHERE k = 'token'");
    const s = this.get("settings"); if (s) this.set("settings", { ...s, enabled: false });
    await this.ctx.storage.deleteAlarm();
  }
  async forget() { if (this.get("token")) return; await this.ctx.storage.deleteAlarm(); this.sql.exec("DELETE FROM kv"); this.sql.exec("DELETE FROM drafts"); }

  async testRun(ms) { if (!this.env.TEST_CLOCK) return; this.set("clock", ms - Date.now()); await this.alarm(); }
}
const open = (d) => d.status === "INVOICE_SENT" && !!d.invoiceSentAt;
