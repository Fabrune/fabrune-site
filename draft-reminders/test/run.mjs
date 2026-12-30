// node draft-reminders/test/run.mjs   Runs the app in Cloudflare's own runtime (miniflare) against a pretend Shopify.
import { Miniflare, Response } from "miniflare";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { local, nextRun, dueAt, clean, defaults, DAY } from "../src/rules.js";
import { DEFAULTS, UI, LANGS } from "../src/texts.js";

const KEY = "client-id", SECRET = "hush", SHOP = "test-shop.myshopify.com", TZ = "Europe/Stockholm";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const token = (c = {}, secret = SECRET, head = { alg: "HS256", typ: "JWT" }) => { const t = Math.floor(Date.now() / 1000), shop = c.shop || SHOP, body = `${b64(head)}.${b64({ iss: `https://${shop}/admin`, dest: `https://${shop}`, aud: KEY, exp: t + 60, nbf: t - 1, ...c })}`; return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`; };

// The pretend Shopify: its drafts, its tokens, and every email it was asked to send.
let shops, mails, nr, mode, exchanges, refreshes, valid, queries;
const reset = () => { shops = { [SHOP]: [] }; mails = []; nr = 0; mode = null; exchanges = 0; refreshes = 0; valid = {}; queries = []; };
const shopify = async (r) => {
  const u = new URL(r.url), shop = u.host, body = await r.text(), J = (b, status = 200) => new Response(JSON.stringify(b), { status });
  if (u.pathname === "/admin/oauth/access_token") {
    const p = new URLSearchParams(body); assert.equal(p.get("client_secret"), SECRET);
    if (p.get("grant_type") === "refresh_token") { if (p.get("refresh_token") !== valid[shop]?.refresh) return J({ error: "invalid_grant" }, 401); refreshes++; }
    else { assert.equal(p.get("expiring"), "1"); exchanges++; }
    valid[shop] = { access: `a${++nr}`, refresh: `r${nr}` }; return J({ access_token: valid[shop].access, refresh_token: valid[shop].refresh, expires_in: mode === "short" ? 1 : 3600 });
  }
  assert.equal(u.pathname, "/admin/api/2026-10/graphql.json");
  if (r.headers.get("X-Shopify-Access-Token") !== valid[shop]?.access) return J({}, 401);
  const { query, variables: v } = JSON.parse(body), all = shops[shop]; queries.push(query);
  if (mode === "throttle") { mode = null; return J({ errors: [{ extensions: { code: "THROTTLED" } }] }); }
  if (query.includes("ianaTimezone")) return J({ data: { shop: { name: "Test & Co", ianaTimezone: TZ } } });
  if (query.includes("draftOrders(")) { const i = Number(v.after || 0), n = all.filter((d) => !d.gone); return J({ data: { draftOrders: { nodes: n.slice(i, i + 50), pageInfo: { hasNextPage: n.length > i + 50, endCursor: String(i + 50) } } } }); }
  if (query.includes("nodes(")) return J({ data: { nodes: v.ids.map((id) => all.find((d) => d.id === id && !d.gone) || null) } });
  if (query.includes("draftOrder(id")) { if (mode === "pays") all.forEach((d) => { d.status = "COMPLETED"; }); return J({ data: { draftOrder: all.find((d) => d.id === v.id) || null } }); }
  if (mode === "refuse") return J({ data: { draftOrderInvoiceSend: { draftOrder: null, userErrors: [{ message: "To is invalid" }] } } });
  if (mode === "down") return J({}, 500);
  const d = all.find((x) => x.id === v.id); mails.push({ shop, id: d.id, ...v.email }); d.invoiceSentAt = new Date(clock).toISOString();
  if (mode === "lost") return J({}, 500); // sent, but the answer never came back
  return J({ data: { draftOrderInvoiceSend: { draftOrder: { invoiceSentAt: d.invoiceSentAt }, userErrors: [] } } });
};
let clock = Date.now(), mf, pass = 0;
const src = new URL("../src/", import.meta.url);
const fresh = async (bindings = { TEST_CLOCK: "1" }) => { await mf?.dispose(); reset(); mf = new Miniflare({ modules: ["index.js", "rules.js", "texts.js", "shopify.js", "page.js"].map((f) => ({ type: "ESModule", path: f, contents: readFileSync(new URL(f, src), "utf8") })), compatibilityDate: "2026-08-01", durableObjects: { SHOPS: { className: "Shop", useSQLite: true } }, bindings: { SHOPIFY_API_KEY: KEY, SHOPIFY_API_SECRET: SECRET, ...bindings }, outboundService: shopify }); };
const http = (p, o) => mf.dispatchFetch("https://app.test" + p, o);
const state = async (body, t = token()) => { const r = await http("/api/state?locale=sv", { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + t }, body: body && JSON.stringify(body) }); return { code: r.status, retry: r.headers.get("X-Shopify-Retry-Invalid-Session-Request"), ...await r.json() }; };
const hook = (topic, { shop = SHOP, at = new Date().toISOString(), sign, body = "{}" } = {}) => http("/webhooks", { method: "POST", body, headers: { "X-Shopify-Topic": topic, "X-Shopify-Shop-Domain": shop, "X-Shopify-Triggered-At": at, "X-Shopify-Hmac-Sha256": sign ?? createHmac("sha256", SECRET).update(body).digest("base64") } });
const at = async (ms, shop = SHOP) => { clock = ms; const ns = await mf.getDurableObjectNamespace("SHOPS"); await ns.get(ns.idFromName(shop)).testRun(ms); };
// Runs the daily check once a day, at 10:00 shop time, for n days from `ms`.
const days = async (ms, n) => { for (let i = 0, t = ms; i < n; i++) { t = nextRun(t, TZ); await at(t); } };
const draft = (id, sentAt, o = {}) => { const d = { id: `gid://shopify/DraftOrder/${id}`, name: `#D${id}`, status: "INVOICE_SENT", invoiceSentAt: new Date(sentAt).toISOString(), tags: [], ...o }; shops[SHOP].push(d); return d; };
const on = { ...defaults("sv"), enabled: true, weekdays: false };
const start = async (s = on) => { await fresh(); const r = await state(s); assert.equal(r.code, 200, JSON.stringify(r)); return Date.now() + 1000; };
const test = async (name, f) => { try { await f(); pass++; console.log("ok  " + name); } catch (e) { console.error("FAIL " + name + "\n", e); process.exitCode = 1; } };

await test("reminders go at 10:00 shop time, also across daylight saving, and wait for Monday", () => {
  for (const tz of [TZ, "America/Los_Angeles", "Asia/Kolkata", "Australia/Adelaide", "Pacific/Auckland"]) for (const d of ["2027-03-12", "2027-03-27", "2027-10-30", "2027-04-03", "2027-01-01"]) for (const h of ["00:10", "09:59", "15:20", "23:50"]) {
    const t = Date.parse(`${d}T${h}:00Z`), due = dueAt(t, 0, on, tz), a = local(t, tz), b = local(due, tz); assert.equal(b.h, 10); assert.equal(b.min, 0); assert.equal(Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d), 3 * DAY);
    const wd = local(dueAt(t, 0, { ...on, weekdays: true }, tz), tz).wd; assert.ok(!["Sat", "Sun"].includes(wd)); const n = nextRun(t, tz); assert.ok(n > t && n - t <= DAY + 36e5); assert.equal(local(n, tz).h, 10);
  }
  assert.equal(dueAt(0, 2, on, TZ), null);
});
await test("every language has every text", () => {
  for (const l of LANGS) { assert.equal(DEFAULTS[l].length, 2); for (const s of DEFAULTS[l]) assert.deepEqual(clean({ steps: [s] }).settings.steps[0], s); assert.ok(DEFAULTS[l].every((s) => s.subject.includes("{order}"))); }
  for (const l of Object.keys(UI)) { assert.deepEqual(Object.keys(UI[l]).sort(), Object.keys(UI.en).sort()); assert.ok(Object.values(UI[l]).every(Boolean)); }
});
await test("only a genuine, current ID token for this app opens anything", async () => {
  await fresh(); const t = Math.floor(Date.now() / 1000), good = token();
  for (const bad of ["", "a.b.c", good + "x", good + ".x", token({}, "wrong"), token({ exp: t - 60 }), token({ nbf: t + 60 }), token({ aud: "other" }), token({ iss: "https://evil.myshopify.com/admin" }), token({ shop: "evil.example" }), token({}, SECRET, { alg: "none" })]) { const r = await state(null, bad); assert.equal(r.code, 401, bad); assert.equal(r.retry, "1"); }
  assert.equal(exchanges, 0); assert.equal((await state()).code, 200); assert.equal(exchanges, 1); await state(); assert.equal(exchanges, 1);
});
await test("nothing is sent before the shop turns it on, and bad settings are refused", async () => {
  await fresh(); draft(1, Date.now() + 1000); const r = await state(); assert.equal(r.settings.enabled, false); assert.match(r.settings.steps[0].message, /^Hej/);
  await days(Date.now(), 15); assert.equal(mails.length, 0);
  for (const [b, e] of [[{}, "steps"], [{ steps: [] }, "steps"], [{ steps: Array(4).fill(on.steps[0]) }, "steps"], [{ steps: [{ ...on.steps[0], days: 0 }] }, "days"], [{ steps: [{ ...on.steps[0], days: 1.5 }] }, "days"], [{ steps: [{ ...on.steps[0], days: 61 }] }, "days"], [{ steps: [{ ...on.steps[0], subject: " " }] }, "text"]]) { const x = await state(b); assert.equal(x.code, 400); assert.equal(x.error, e); }
  assert.equal((await http("/api/state", { method: "POST", headers: { Authorization: "Bearer " + token() }, body: "{" })).status, 400);
});
await test("two reminders, after 3 and 7 more days, then silence", async () => {
  const t = await start(); draft(1, t); await days(t, 2); assert.equal(mails.length, 0); await days(t + 2 * DAY, 1); assert.equal(mails.length, 1);
  assert.equal(mails[0].subject, "Påminnelse om #D1 från Test & Co"); assert.equal(mails[0].to, undefined);
  await days(t + 3 * DAY, 6); assert.equal(mails.length, 1); await days(t + 9 * DAY, 1); assert.equal(mails.length, 2); await days(t + 10 * DAY, 40); assert.equal(mails.length, 2);
  const r = await state(); assert.equal(r.sent, 2); assert.equal(r.list[0].state, "done");
});
await test("running twice the same day sends once", async () => { const t = await start(); draft(1, t); const d = nextRun(t + 3 * DAY, TZ); await at(d); await at(d); await at(d + 36e5); assert.equal(mails.length, 1); });
await test("drafts from before it was turned on are left alone, also after a pause", async () => {
  const t = await start(); draft(1, Date.now() - DAY); await days(t, 12); assert.equal(mails.length, 0); draft(2, Date.now() - 1000);
  await state({ ...on, enabled: false }); await days(t, 12); assert.equal(mails.length, 0);
});
await test("paid, untouched, tagged and deleted drafts get nothing", async () => {
  const t = await start(); draft(1, t, { status: "COMPLETED" }); draft(2, t, { status: "OPEN", invoiceSentAt: null }); draft(3, t, { tags: ["no-reminder"] }); draft(4, t, { gone: true });
  assert.equal((await state()).list[0].state, "skipped"); await days(t, 12); assert.equal(mails.length, 0);
});
await test("a customer who pays at the last moment gets no reminder", async () => { const t = await start(); draft(1, t); mode = "pays"; await days(t, 4); assert.equal(mails.length, 0); });
await test("a payment after a reminder is counted once, and stops the rest", async () => {
  const t = await start(), d = draft(1, t); draft(2, t, { status: "COMPLETED" }); await days(t, 4); d.status = "COMPLETED"; await days(t + 4 * DAY, 12); const r = await state(); assert.equal(r.paid, 1); assert.equal(r.sent, 1); assert.equal(mails.length, 1);
});
await test("when the shop resends the invoice itself, the wait starts over", async () => {
  const t = await start(), d = draft(1, t); await days(t, 2); d.invoiceSentAt = new Date(t + 2 * DAY).toISOString(); await days(t + 2 * DAY, 2); assert.equal(mails.length, 0); await days(t + 4 * DAY, 1); assert.equal(mails.length, 1);
});
await test("a lost answer never gives the customer the same reminder twice", async () => { const t = await start(); draft(1, t); mode = "lost"; await days(t, 3); mode = null; assert.equal(mails.length, 1); await days(t + 3 * DAY, 6); assert.equal(mails.length, 1); assert.equal((await state()).sent, 1); await days(t + 9 * DAY, 1); assert.equal(mails.length, 2); assert.match(mails[1].subject, /fortfarande/); });
await test("Shopify being down is retried the next day, a refusal stops after three tries", async () => {
  let t = await start(); draft(1, t); mode = "down"; await days(t, 3); mode = null; assert.equal(mails.length, 0); await days(t + 3 * DAY, 1); assert.equal(mails.length, 1); assert.match(mails[0].subject, /^Påminnelse/);
  t = await start(); draft(1, t); draft(2, t); mode = "refuse"; await days(t, 10); assert.equal(queries.filter((q) => q.includes("InvoiceSend")).length, 6); assert.equal((await state()).list[0].state, "problem"); assert.equal((await state()).sent, 0);
});
await test("throttling is waited out", async () => { const t = await start(); draft(1, t); mode = "throttle"; await days(t + 2 * DAY, 1); assert.equal(mails.length, 1); });
await test("tokens are renewed one at a time, and a dead one is replaced when the shop opens the app", async () => {
  await fresh(); mode = "short"; await state(on); const n = refreshes; mode = null; await Promise.all([state(), state(), state()]); assert.ok(refreshes - n <= 1 + 0, `${refreshes - n}`); assert.equal(exchanges, 1);
  valid[SHOP] = { access: "x", refresh: "y" }; let r = await state(); assert.equal(r.code, 401); assert.equal(r.retry, "1"); r = await state(); assert.equal(r.code, 200); assert.equal(r.settings.enabled, true); assert.equal(exchanges, 2);
});
await test("shops never see each other", async () => {
  const t = await start(), other = "other.myshopify.com"; shops[other] = []; draft(1, t); const r = await state(null, token({ shop: other })); assert.equal(r.settings.enabled, false); assert.equal(r.list.length, 0); await days(t, 4); assert.ok(mails.every((m) => m.shop === SHOP));
});
await test("more drafts than one page, at most 100 a day, the rest the next day", async () => { const t = await start(); for (let i = 1; i <= 130; i++) draft(i, t); await days(t, 3); assert.equal(mails.length, 100); await days(t + 3 * DAY, 1); assert.equal(mails.length, 130); assert.equal(new Set(mails.map((m) => m.id)).size, 130); });
await test("webhooks must be signed; uninstalling stops everything and deletion empties the store", async () => {
  const t = await start(); draft(1, t); assert.equal((await hook("app/uninstalled", { sign: "bm8=" })).status, 401); assert.equal((await hook("app/uninstalled", { sign: "" })).status, 401);
  await hook("app/uninstalled", { at: new Date(Date.now() - DAY).toISOString() }); await days(t, 3); assert.equal(mails.length, 1, "a late message from an earlier install is ignored");
  for (const c of ["customers/data_request", "customers/redact"]) assert.equal((await hook(c)).status, 200);
  await hook("shop/redact"); assert.equal((await state()).sent, 1, "installed again: nothing is deleted");
  await hook("app/uninstalled"); await days(t + 3 * DAY, 12); assert.equal(mails.length, 1); await hook("shop/redact"); const r = await state(); assert.equal(r.settings.enabled, false); assert.equal(r.sent, 0);
});
await test("the page may only be shown inside that shop's admin, and holds no secrets", async () => {
  await fresh(); let r = await http(`/?shop=${SHOP}&locale=sv-SE`), h = await r.text(); assert.equal(r.headers.get("Content-Security-Policy"), `frame-ancestors https://${SHOP} https://admin.shopify.com;`); assert.match(h, /lang="sv"/); assert.ok(!h.includes(SECRET)); assert.ok(h.includes(`content="${KEY}"`));
  for (const x of ["evil.example", "a.myshopify.com;*", ""]) { r = await http(`/?shop=${encodeURIComponent(x)}&locale=%3Cscript%3E`); assert.match(r.headers.get("Content-Security-Policy"), /'none'/); assert.match(await r.text(), /lang="en"/); }
  assert.equal((await http("/nope")).status, 404);
});
await test("without the test clock the real daily alarm can be booked, and the clock can not be moved", async () => { await fresh({}); draft(1, Date.now() + 1000); assert.equal((await state(on)).code, 200); await days(Date.now(), 5); assert.equal(mails.length, 0); });
await mf.dispose(); console.log(`${pass} passed`);
