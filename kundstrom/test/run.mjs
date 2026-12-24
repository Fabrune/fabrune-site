// node kundstrom/test/run.mjs   Runs the engine in Cloudflare's own runtime (miniflare) with fake mail and SMS services.
import { Miniflare, Response } from "miniflare";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { workday, decent, atHour, local, phone, mobile, email } from "../src/rules.js";
import { T, fill } from "../src/texts.js";

const src = new URL("../src/", import.meta.url), SECRET = "x".repeat(40), DAY = 864e5;
const sig = (w) => createHmac("sha256", SECRET).update(w).digest("hex").slice(0, 40);
const base = { name: "Exempeltak", email: "tak@example.se", origins: ["https://tak.example"], lang: "sv", live: true, sms: true, number: "+46766861234", review: "https://g.page/r/exempel/review" };
const TENANTS = { tak: base, annan: { ...base, name: "Annan & Co", email: "annan@example.se" }, test: { ...base, live: false }, utan: { ...base, sms: false, review: "" } };
let out = [], fail = null;
const mk = (tenants = TENANTS) => new Miniflare({ modules: ["index.js", "texts.js", "rules.js", "app.js"].map((f) => ({ type: "ESModule", path: f, contents: readFileSync(new URL(f, src), "utf8") })), compatibilityDate: "2026-08-01",
  durableObjects: { FIRMS: { className: "Firm", useSQLite: true } }, bindings: { SECRET, TENANTS: JSON.stringify(tenants), BASE: "https://k.test", RESEND_API_KEY: "r", ELKS_USER: "u", ELKS_PASS: "p", TEST_CLOCK: "1" },
  async outboundService(r) { const t = await r.text(); const m = { url: r.url, key: r.headers.get("idempotency-key"), body: r.url.includes("resend") ? JSON.parse(t) : Object.fromEntries(new URLSearchParams(t)) }; const s = fail?.(m); if (s) return new Response("nope", { status: s }); out.push(m); return new Response("{}"); } });
let mf = mk(), pass = 0;
const http = (p, o = {}) => mf.dispatchFetch("https://k.test" + p, o);
const lead = (b, firm = "tak", ip = "1.1.1.1", origin = "https://tak.example") => http(`/lead/${firm}`, { method: "POST", headers: { Origin: origin, "CF-Connecting-IP": ip }, body: JSON.stringify({ name: "Anna Ek", email: "anna@example.se", phone: "070-123 45 67", message: "Byta tak", elapsed: 9000, ...b }) });
const api = (w, b, firm = "tak", key = sig(`owner:${firm}:1`)) => http(`/api/${firm}/${w}`, { method: b ? "POST" : "GET", headers: { Authorization: "Bearer " + key }, body: b ? JSON.stringify(b) : undefined }).then((r) => r.json());
const hook = (c, b, firm = "tak", k = sig(`hook:${firm}`)) => http(`/hook/${firm}/${c}/${k}`, { method: "POST", body: new URLSearchParams(b) });
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const jump = async (ms, firm = "tak") => { const ns = await mf.getDurableObjectNamespace("FIRMS"); await ns.get(ns.idFromName(firm)).testClock(ms); await wait(); };
const mails = (to) => out.filter((m) => m.url.includes("resend") && m.body.to[0] === to), texts = () => out.filter((m) => m.url.includes("46elks"));
const fresh = async (t) => { await mf.dispose(); mf = mk(t); out = []; fail = null; };
const test = async (name, f) => { try { await f(); pass++; console.log("ok  " + name); } catch (e) { console.error("FAIL " + name + "\n", e); process.exitCode = 1; } };

await test("times follow Swedish clocks, also when daylight saving changes", () => {
  for (const d of ["2027-03-26", "2027-03-28", "2027-10-29", "2027-10-31", "2027-01-05"]) for (const n of [0, 1, 2, 3, 10]) { const t = workday(Date.parse(d + "T15:20:00Z"), n), l = local(t); assert.equal(l.h, 10); assert.equal(l.min, 0); assert.ok(!["Sat", "Sun"].includes(l.wd)); }
  assert.equal(local(workday(Date.parse("2026-12-21T12:00:00Z"), 3)).d, 28); assert.equal(local(workday(Date.parse("2026-12-29T12:00:00Z"), 3)).d, 4);
  assert.equal(local(decent(Date.parse("2027-01-05T22:30:00Z"))).h, 8); assert.equal(local(decent(Date.parse("2027-01-05T22:30:00Z"))).d, 6);
  assert.equal(local(decent(Date.parse("2027-01-05T03:00:00Z"))).d, 5); const day = Date.parse("2027-01-05T12:00:00Z"); assert.equal(decent(day), day); assert.equal(local(atHour(day, 8)).h, 8);
});
await test("numbers and addresses are read the way people write them", () => {
  for (const x of ["070-123 45 67", "+46 (0)70 123 45 67", "0046701234567", "0701234567"]) assert.equal(phone(x), "+46701234567");
  assert.equal(phone("anonymous"), ""); assert.equal(phone("12"), ""); assert.ok(mobile("+46701234567")); assert.ok(!mobile("+46812345678")); assert.ok(mobile("+34612345678"));
  for (const x of ["a@b", "a b@c.se", "a@b.se,c@d.se", "x@y.se\nBcc: z@q.se", "<a@b.se>"]) assert.equal(email(x), ""); assert.equal(email(" Anna@Ex.SE "), "anna@ex.se");
});
await test("every language has every text, and the SMS fits in one message", () => {
  const gsm = /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà]*$/;
  for (const l of ["sv", "en", "es"]) { assert.deepEqual(Object.keys(T[l]).sort(), Object.keys(T.sv).sort()); const s = fill(T[l].missed, { firm: "Exempeltak" }); assert.ok(s.length <= 160, `${l} ${s.length}`); assert.match(s, gsm); assert.match(fill(T[l].stopSms, { firm: "Exempeltak" }), gsm); }
});
await test("a request reaches the firm and is confirmed to the customer", async () => {
  assert.equal((await lead()).status, 200); await wait();
  const [o] = mails("tak@example.se"), [c] = mails("anna@example.se"); assert.equal(o.body.reply_to, "anna@example.se"); assert.match(o.body.text, /Byta tak/); assert.match(o.body.text, /\+46701234567/);
  assert.equal(c.body.reply_to, "tak@example.se"); assert.match(c.body.from, /^Exempeltak </); assert.ok(c.key);
});
await test("double clicks, bots, wrong sites and bad input", async () => {
  await fresh(); await Promise.all([lead(), lead()]); await wait(); assert.equal(mails("tak@example.se").length, 1);
  await lead({ botcheck: true, email: "b@b.se" }); await lead({ elapsed: 100, email: "b@b.se" }); await lead({ elapsed: undefined, email: "b@b.se" }); assert.equal((await api("list")).customers.length, 1);
  assert.equal((await lead({}, "tak", "1", "https://evil.example")).status, 403); assert.equal((await lead({ email: "nej" })).status, 400); assert.equal((await lead({ phone: "abc" })).status, 400);
  assert.equal((await http("/lead/tak", { method: "POST", headers: { Origin: "https://tak.example" }, body: "{" })).status, 400);
  assert.equal((await lead({ message: "x".repeat(20000) })).status, 413); assert.equal((await lead({}, "finnsinte")).status, 404); assert.equal((await lead({}, "constructor")).status, 404);
  assert.equal((await http("/lead/tak", { method: "OPTIONS", headers: { Origin: "https://tak.example" } })).status, 204);
});
await test("the form cannot be used to flood anyone", async () => {
  await fresh(); const st = []; for (let i = 0; i < 7; i++) st.push((await lead({ message: "nr " + i }, "tak", "9.9.9.9")).status);
  assert.deepEqual(st, [200, 200, 200, 200, 200, 429, 429]); await wait(); assert.equal(mails("anna@example.se").length, 1);
});
await test("customer text can never become code in an e-mail", async () => {
  await fresh(); await lead({ name: "<img src=x onerror=alert(1)>", message: "<script>alert(1)</script>\nhej" }); await wait();
  const h = mails("anna@example.se")[0].body.html; assert.ok(!h.includes("<script")); assert.ok(!h.includes("<img")); assert.match(h, /&lt;script&gt;/);
});
await test("quote: two reminders, then silence", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo Berg", email: "bo@example.se" }); await api("move", { id, to: "quoted" }); await wait(); assert.equal(out.length, 0);
  await jump(6 * DAY); assert.equal(mails("bo@example.se").length, 1); await jump(9 * DAY); assert.equal(mails("bo@example.se").length, 2); await jump(60 * DAY); assert.equal(mails("bo@example.se").length, 2);
  assert.match(mails("bo@example.se")[0].body.headers["List-Unsubscribe"], /\/stop\/tak\//);
});
await test("won or lost job stops the reminders, undo starts them again", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se" }); await api("move", { id, to: "quoted" }); await api("move", { id, to: "won" }); await jump(20 * DAY); assert.equal(out.length, 0);
  await api("move", { id, to: "quoted" }); assert.equal((await api("list")).customers[0].waits.length, 2); await api("move", { id, to: "quoted" }); assert.equal((await api("list")).customers[0].waits.length, 2);
  await api("move", { id, to: "lost" }); assert.equal((await api("list")).customers[0].waits.length, 0);
});
await test("finished job: one review question, never two", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se", lang: "es" }); await api("move", { id, to: "done" }); await jump(5 * DAY);
  assert.equal(mails("bo@example.se").length, 1); assert.match(mails("bo@example.se")[0].body.text, /Hola Bo![\s\S]*g\.page/);
  await api("move", { id, to: "won" }); await api("move", { id, to: "done" }); await jump(10 * DAY); assert.equal(mails("bo@example.se").length, 1);
  const u = await api("add", { name: "Utan", email: "u@example.se" }, "utan"); await api("move", { id: u.id, to: "done" }, "utan"); await jump(5 * DAY, "utan"); assert.equal(mails("u@example.se").length, 0);
});
await test("missed call: one text, no repeats, answer reaches the firm", async () => {
  await fresh(); const r = await hook("call", { from: "+46701234567", callid: "c1" }); assert.deepEqual(await r.json(), { hangup: "busy" }); await hook("call", { from: "+46701234567", callid: "c1" }); await hook("call", { from: "+46701234567", callid: "c2" });
  await jump(DAY / 2.4); assert.equal(texts().length, 1); assert.equal(texts()[0].body.from, "+46766861234"); assert.match(texts()[0].body.message, /Exempeltak/);
  await hook("sms", { from: "+46701234567", message: "Kalle, Umeå, läcka", id: "s1" }); await hook("sms", { from: "+46701234567", message: "Kalle, Umeå, läcka", id: "s1" }); await wait();
  assert.equal(mails("tak@example.se").length, 1); const l = await api("list"); assert.equal(l.customers.length, 1); assert.equal(l.customers[0].note, "Kalle, Umeå, läcka");
});
await test("landline and hidden numbers get no text", async () => {
  await fresh(); await hook("call", { from: "+46812345678", callid: "a" }); await hook("call", { from: "anonymous", callid: "b" }); await wait(); assert.equal(texts().length, 0); assert.equal(mails("tak@example.se").length, 1);
});
await test("STOPP is obeyed everywhere", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se", phone: "0701234567" }); await api("move", { id, to: "quoted" });
  assert.match((await (await hook("sms", { from: "+46701234567", message: " Stopp! ", id: "q" })).json()).reply, /inga fler/); await hook("call", { from: "+46701234567", callid: "z" }); await jump(20 * DAY); assert.equal(texts().length, 0); assert.equal(mails("bo@example.se").length, 0);
  const n = await api("add", { name: "Bo igen", phone: "070 123 45 67", email: "ny@example.se" }); await api("move", { id: n.id, to: "quoted" }); await jump(20 * DAY); assert.equal(mails("ny@example.se").length, 0);
});
await test("the stop link asks first, then works, and cannot be guessed", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se" }); await api("move", { id, to: "quoted" }); const p = `/stop/tak/${id}/${sig(`stop:tak:${id}`)}?l=en`;
  assert.match(await (await http(p)).text(), /<form/); assert.equal((await api("list")).customers[0].stopped, 0); assert.match(await (await http(p, { method: "POST" })).text(), /Done/); await jump(20 * DAY); assert.equal(out.length, 0);
  assert.equal((await http(`/stop/tak/${id}/${"0".repeat(40)}`, { method: "POST" })).status, 404);
});
await test("firms cannot see each other, and keys are required", async () => {
  await fresh(); await api("add", { name: "Hemlig", email: "h@example.se" }); assert.equal((await api("list", null, "annan")).customers.length, 0); assert.equal((await api("list", null, "tak", sig("owner:annan:1"))).error, "key"); assert.equal((await api("list", null, "tak", "")).error, "key");
  assert.equal((await hook("call", { from: "+46701234567" }, "tak", "x")).status, 404); await fresh({ tak: { ...base, keyVersion: 2 } }); assert.equal((await api("list")).error, "key");
});
await test("temporary faults are retried, permanent ones are reported", async () => {
  await fresh(); let n = 0; fail = (m) => m.body.to?.[0] === "anna@example.se" && ++n < 3 ? 503 : 0; await lead(); await wait(); assert.equal(mails("anna@example.se").length, 0); await jump(16 * 6e4); await jump(61 * 6e4); assert.equal(mails("anna@example.se").length, 1);
  await fresh(); fail = (m) => m.body.to?.[0] === "anna@example.se" ? 422 : 0; await lead(); await wait(700); assert.ok(mails("tak@example.se").some((m) => /gick inte fram/.test(m.body.subject)));
  await fresh(); let k = 0; fail = (m) => m.url.includes("46elks") ? (k++, 400) : 0; await hook("call", { from: "+46701234567", callid: "1" }); await jump(DAY / 2.4); await jump(DAY); assert.equal(k, 1);
});
await test("test mode sends nothing at all", async () => { await fresh(); await lead({}, "test"); await wait(); assert.equal(out.length, 0); const c = (await api("list", null, "test")).customers[0]; assert.equal(c.sent[0].status, "test"); });
await test("SMS cost is capped at 40 a day", async () => { await fresh(); for (let i = 0; i < 45; i++) await hook("call", { from: "+4670" + String(1000000 + i), callid: "n" + i }); await jump(DAY / 2.4); await wait(1200); assert.ok(texts().length <= 40, String(texts().length)); assert.ok(texts().length >= 25); });
await test("deleted customers are gone, and old ones are removed after a year", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se" }); await api("move", { id, to: "quoted" }); await api("delete", { id }); await jump(20 * DAY); assert.equal(out.length, 0); assert.equal((await api("list")).customers.length, 0);
  await api("add", { name: "Gammal", email: "g@example.se" }); await jump(367 * DAY); assert.equal((await api("list")).customers.length, 0);
});
await mf.dispose(); console.log(`${pass} tests passed`);
