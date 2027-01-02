// node kundstrom/test/run.mjs   Runs the engine in Cloudflare's own runtime (miniflare) with fake mail and SMS services.
import { Miniflare, Response } from "miniflare";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { workday, monthly, decent, atHour, local, phone, mobile, email } from "../src/rules.js";
import { T, fill, sms, GSM } from "../src/texts.js";

const src = new URL("../src/", import.meta.url), SECRET = "x".repeat(40), DAY = 864e5;
const sig = (w) => createHmac("sha256", SECRET).update(w).digest("hex").slice(0, 40);
const base = { name: "Exempeltak", email: "tak@example.se", origins: ["https://tak.example"], lang: "sv", live: true, sms: true, number: "+46766861234", review: "https://g.page/r/exempel/review" };
const TENANTS = { tak: base, annan: { ...base, name: "Annan & Co", email: "annan@example.se" }, test: { ...base, live: false }, utan: { ...base, sms: false, review: "" } };
let out = [], fail = null, hold = null;
const mk = (dir, extra, registry = true) => new Miniflare({ ...(dir ? { durableObjectsPersist: dir } : {}), modules: ["index.js", "texts.js", "rules.js", "app.js", "firm.js", "site.js"].map((f) => ({ type: "ESModule", path: f, contents: readFileSync(new URL(f, src), "utf8") })), compatibilityDate: "2026-08-01",
  durableObjects: { FIRMS: { className: "Firm", useSQLite: true }, ...(registry ? { REGISTRY: { className: "Registry", useSQLite: true } } : {}) }, bindings: { SECRET, BASE: "https://k.test", RESEND_API_KEY: "r", ELKS_USER: "u", ELKS_PASS: "p", TEST_CLOCK: "1", ...extra },
  async outboundService(r) { const t = await r.text(); const m = { url: r.url, key: r.headers.get("idempotency-key"), body: r.url.includes("resend") ? JSON.parse(t) : Object.fromEntries(new URLSearchParams(t)) }; await hold?.(m); const s = fail?.(m); if (s) return new Response("nope", { status: s }); out.push(m); return new Response("{}"); } });
let mf = mk(), pass = 0;
const http = (p, o = {}) => mf.dispatchFetch("https://k.test" + p, o);
const lead = (b, firm = "tak", ip = "1.1.1.1", origin = "https://tak.example") => http(`/lead/${firm}`, { method: "POST", headers: { Origin: origin, "CF-Connecting-IP": ip }, body: JSON.stringify({ name: "Anna Ek", email: "anna@example.se", phone: "070-123 45 67", message: "Byta tak", elapsed: 9000, ...b }) });
const api = (w, b, firm = "tak", key = sig(`owner:${firm}:1`)) => http(`/api/${firm}/${w}`, { method: b ? "POST" : "GET", headers: { Authorization: "Bearer " + key }, body: b ? JSON.stringify(b) : undefined }).then((r) => r.json());
const hook = (c, b, firm = "tak", k = sig(`hook:${firm}`)) => http(`/hook/${firm}/${c}/${k}`, { method: "POST", body: new URLSearchParams(b) });
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const jump = async (ms, firm = "tak") => { const ns = await mf.getDurableObjectNamespace("FIRMS"); await ns.get(ns.idFromName(firm)).testClock(ms); await wait(); };
const mails = (to) => out.filter((m) => m.url.includes("resend") && m.body.to[0] === to), texts = () => out.filter((m) => m.url.includes("46elks"));
const admin = (w, b, key = sig(`admin:${Math.floor(Date.now() / 36e5)}`)) => http(`/admin/${w}`, { method: b === undefined ? "GET" : "POST", headers: { Authorization: "Bearer " + key }, body: b && (b.byteLength ? b : JSON.stringify(b)) });
const seed = async (t = TENANTS) => { for (const [slug, f] of Object.entries(t)) { const r = await admin("firm/" + slug, f); assert.equal(r.status, 200, await r.text()); } };
const fresh = async (t) => { await mf.dispose(); mf = mk(); await seed(t); out = []; fail = null; };
// The first reminder and the review question have gone, the second reminder has not, however the holidays fall: 2-3 days can become 8.4, 10 days are never under 9.4.
const SOON = 9 * DAY;
// "node test/run.mjs 1/3" runs every third test, so that parts can run side by side.
const [part, parts] = (process.argv[2] || "1/1").split("/").map(Number); let nr = 0;
const test = async (name, f) => { if (nr++ % parts !== part - 1) return; try { await f(); pass++; console.log("ok  " + name); } catch (e) { console.error("FAIL " + name + "\n", e); process.exitCode = 1; } };

await seed();
await test("times follow Swedish clocks, also when daylight saving changes", () => {
  for (const d of ["2027-03-26", "2027-03-28", "2027-10-29", "2027-10-31", "2027-01-05"]) for (const n of [0, 1, 2, 3, 10]) { const t = workday(Date.parse(d + "T15:20:00Z"), n), l = local(t); assert.equal(l.h, 10); assert.equal(l.min, 0); assert.ok(!["Sat", "Sun"].includes(l.wd)); }
  for (const [from, n, m, d] of [["2027-03-23", 3, 3, 30], ["2027-05-03", 3, 5, 7], ["2027-06-22", 3, 6, 28], ["2028-04-11", 3, 4, 18]]) { const l = local(workday(Date.parse(from + "T12:00:00Z"), n)); assert.deepEqual([l.m, l.d], [m, d], from); }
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
  for (const l of ["sv", "en", "es"]) { assert.deepEqual(Object.keys(T[l]).sort(), Object.keys(T.sv).sort()); assert.deepEqual(Object.keys(T[l].own).sort(), Object.keys(T.sv.own).sort());
    for (const firm of ["Exempeltak", "Norra Hallands Tak & Plåtslageri Entreprenad AB", "Tejados Martínez – Hijos, S.L."]) for (const k of ["missed", "stopSms"]) { const s = sms(T[l][k], firm); assert.ok(s.length <= 160, `${l} ${s.length}`); assert.ok([...s].every((c) => GSM.test(c)), s); assert.ok(s.includes(firm.slice(0, 11))); } }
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
  await jump(SOON); assert.equal(mails("bo@example.se").length, 1); await jump(SOON); assert.equal(mails("bo@example.se").length, 2); await jump(60 * DAY); assert.equal(mails("bo@example.se").length, 2);
  assert.match(mails("bo@example.se")[0].body.headers["List-Unsubscribe"], /\/stop\/tak\//);
});
await test("won or lost job stops the reminders, undo starts them again", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se" }); await api("move", { id, to: "quoted" }); await api("move", { id, to: "won" }); await jump(20 * DAY); assert.equal(out.length, 0);
  await api("move", { id, to: "quoted" }); assert.equal((await api("list")).customers[0].waits.length, 2); await api("move", { id, to: "quoted" }); assert.equal((await api("list")).customers[0].waits.length, 2);
  await api("move", { id, to: "lost" }); assert.equal((await api("list")).customers[0].waits.length, 0);
});
await test("finished job: one review question, never two", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se", lang: "es" }); await api("move", { id, to: "done" }); await jump(SOON);
  assert.equal(mails("bo@example.se").length, 1); assert.match(mails("bo@example.se")[0].body.text, /Hola Bo![\s\S]*g\.page/);
  await api("move", { id, to: "won" }); await api("move", { id, to: "done" }); await jump(10 * DAY); assert.equal(mails("bo@example.se").length, 1);
  const u = await api("add", { name: "Utan", email: "u@example.se" }, "utan"); await api("move", { id: u.id, to: "done" }, "utan"); await jump(SOON, "utan"); assert.equal(mails("u@example.se").length, 0);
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
await test("undo never sends the same reminder twice", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se" }); await api("move", { id, to: "quoted" }); await jump(SOON); assert.equal(mails("bo@example.se").length, 1);
  await api("move", { id, to: "won" }); await api("move", { id, to: "quoted" }); assert.deepEqual((await api("list")).customers[0].waits.map((w) => w.kind), ["quote2"]); await jump(40 * DAY); assert.equal(mails("bo@example.se").length, 2);
  await api("move", { id, to: "lost" }); await api("move", { id, to: "new" }); await api("move", { id, to: "quoted" }); await jump(40 * DAY); assert.equal(mails("bo@example.se").length, 2);
});
await test("a caller gets reminders once an address is added", async () => {
  await fresh(); await hook("sms", { from: "+46701234567", message: "Kalle, Umeå", id: "1" }); const { id } = (await api("list")).customers[0]; assert.equal((await api("move", { id, to: "quoted" })).noEmail, true);
  assert.equal((await api("edit", { id, name: "Kalle", email: "fel", phone: "0701234567" })).error, "email"); assert.equal((await api("edit", { id, name: "Kalle" })).error, "contact"); assert.equal((await api("edit", { id: 99, name: "x", phone: "0701234567" })).error, "not found");
  assert.ok((await api("edit", { id, name: "Kalle", email: "kalle@example.se", phone: "070-123 45 67", note: "Läcka", lang: "en" })).ok); assert.equal((await api("list")).customers[0].waits.length, 2);
  await jump(SOON); assert.match(mails("kalle@example.se")[0].body.text, /^Hi Kalle!/); await api("edit", { id, name: "Kalle", phone: "0701234567" }); await jump(20 * DAY); assert.equal(mails("kalle@example.se").length, 1);
  await api("move", { id, to: "done" }); await hook("call", { from: "+46701234567", callid: "9" }); const l = (await api("list")).customers; assert.equal(l.length, 2); assert.ok(l.every((c) => c.name === "Kalle"));
});
await test("a changed address cannot get round a stop", async () => {
  await fresh(); const { id } = await api("add", { name: "Bo", email: "bo@example.se", phone: "0701234567" }); await hook("sms", { from: "+46701234567", message: "Stoppa sms tack", id: "1" }); assert.equal((await api("list")).customers[0].stopped, 1);
  await api("edit", { id, name: "Bo", email: "ny@example.se" }); await api("move", { id, to: "quoted" }); await jump(20 * DAY); assert.equal(mails("ny@example.se").length, 0);
});
await test("a job won while mail is going out stops the rest of the batch", async () => {
  await fresh(); const ids = []; for (const n of ["a", "b"]) { const { id } = await api("add", { name: n, email: n + "@example.se" }); await api("move", { id, to: "quoted" }); ids.push(id); }
  let go; const gate = new Promise((r) => (go = r)); hold = (m) => m.body.to?.[0] === "a@example.se" ? gate : null; await jump(SOON); await api("move", { id: ids[1], to: "won" }); go(); await wait(); hold = null;
  assert.equal(mails("a@example.se").length, 1); assert.equal(mails("b@example.se").length, 0);
});
await test("46elks gets an empty body when there is nothing to answer", async () => { await fresh(); const r = await hook("sms", { from: "+46701234567", message: "Hej", id: "1" }); assert.equal(r.status, 204); assert.equal(await r.text(), ""); });
await test("texts held back by the cap still wait for daytime", async () => {
  await fresh(); for (let i = 0; i < 41; i++) await hook("call", { from: "+4670" + String(1000000 + i), callid: "n" + i }); await jump(DAY / 2.4); await wait(900);
  for (const c of (await api("list")).customers) for (const w of c.waits) { const h = local(w.due).h; assert.ok(h >= 7 && h < 21, String(h)); }
});
await test("the owner can ask for the link by e-mail, and only the owner gets it", async () => {
  await fresh(); const ask = (e) => http("/link", { method: "POST", body: JSON.stringify({ email: e }) }).then((r) => r.json());
  assert.deepEqual(await ask("okand@example.se"), { ok: true }); await wait(); assert.equal(out.length, 0); assert.equal((await ask("x")).error, "email");
  for (let i = 0; i < 5; i++) assert.deepEqual(await ask(" Annan@example.se"), { ok: true }); await wait(); assert.equal(out.length, 3); assert.equal(out[0].body.to[0], "annan@example.se");
  const key = out[0].body.text.match(/\/app#annan\.([0-9a-f]{40})/)[1]; assert.ok((await api("list", null, "annan", key)).ok);
});
await test("owner mail follows the firm's language", async () => { await fresh({ tak: { ...base, lang: "es" } }); await lead({ lang: "sv" }); await wait(); assert.match(mails("tak@example.se")[0].body.subject, /^Nueva solicitud: Anna Ek/); assert.match(mails("tak@example.se")[0].body.text, /Teléfono: [\s\S]*Todos los clientes/); assert.match(mails("anna@example.se")[0].body.text, /^Hej Anna!/); assert.equal((await api("list")).lang, "es"); });
await test("a broken or missing firm list deletes nothing, a removed firm is erased after 30 days", async () => {
  const dir = mkdtempSync(tmpdir() + "/k-"), swap = async (reg) => { await mf.dispose(); mf = mk(dir, {}, reg); out = []; };
  await swap(true); await seed(); const { id } = await api("add", { name: "Bo", email: "bo@example.se" }); await api("move", { id, to: "quoted" });
  await swap(false); await jump(20 * DAY); assert.equal((await http("/api/tak/list")).status, 500);
  await swap(true); assert.equal((await (await admin("remove/tak", {})).json()).ok, true); await jump(2 * DAY); await jump(2 * DAY); assert.equal(out.length, 0);
  await seed(); await wait(); await jump(1000); assert.equal((await api("list")).customers.length, 1); assert.equal(out.length, 0); // back again, and old reminders stay unsent
  await admin("remove/tak", {}); await wait(); assert.equal((await api("list")).error, "key"); await jump(31 * DAY); await seed(); assert.equal((await api("list")).customers.length, 0);
  await mf.dispose(); rmSync(dir, { recursive: true }); mf = mk(); await seed();
});
await test("without any secrets the engine makes its own key, and the try-out firm only mails itself", async () => {
  const dir = mkdtempSync(tmpdir() + "/k-"), swap = async () => { await mf.dispose(); mf = mk(dir, { SECRET: "" }); out = []; }, mine = "jesper@fabrune.se", from = "https://fabrune.se";
  const link = async () => { await http("/link", { method: "POST", body: JSON.stringify({ email: mine }) }); await wait(); return mails(mine).at(-1).body.text.match(/#exempeltak\.([0-9a-f]{40})/)[1]; };
  await swap(); const key = await link(); assert.notEqual(key, sig("owner:exempeltak:1")); assert.ok((await api("list", null, "exempeltak", key)).ok); assert.equal((await api("list", null, "exempeltak", sig("owner:exempeltak:1"))).error, "key");
  const h = await api("hooks", null, "exempeltak", key); assert.match(h.sms_url, /\/hook\/exempeltak\/sms\/[0-9a-f]{40}$/); assert.equal((await api("hooks", null, "exempeltak", "x")).error, "key");
  await lead({}, "exempeltak", "1.1.1.1", from); await lead({ email: mine }, "exempeltak", "1.1.1.1", from); await wait(); assert.equal(mails("anna@example.se").length, 0); assert.ok(mails(mine).some((m) => /^Vi har fått/.test(m.body.subject)));
  await swap(); assert.equal(await link(), key); await mf.dispose(); rmSync(dir, { recursive: true }); mf = mk(); await seed(); // the key survives a restart
});
const SITE = { domain: "tak.example", orgnr: "556000-0000", address: "Storgatan 1, 302 42 Halmstad" };
const full = { ...base, domain: "tak.example", site: { accent: "#1f5f3a", headline: "Nytt tak <i>i</i> Halland", lead: "Vi lägger om tak.", hero: "hus.jpg", heroAlt: "Ett hus", phone: "035-12 34 56", orgnr: SITE.orgnr, address: SITE.address, about: "Rad ett\nRad två", areas: ["Halmstad"], facts: ["F-skatt"], services: [{ title: "Takbyte", text: "</script><script>alert(1)</script>" }], jobs: [{ img: "jobb-1.webp", alt: "Rött tegeltak", text: "Halmstad 2026" }], reviews: [{ text: "Bra jobb", name: "Bo", source: "https://g.page/r/x" }] } };
await test("only Fabrune can add firms, with a code that comes by e-mail and runs out", async () => {
  await fresh({}); const h = Math.floor(Date.now() / 36e5);
  for (const k of ["", "x", sig("admin:"), sig(`admin:${h - 3}`), sig(`admin:${h + 1}`), sig("owner:tak:1")]) for (const w of ["firm/tak", "remove/tak", "image/tak/a.jpg"]) assert.equal((await admin(w, base, k)).status, 401);
  assert.equal((await admin("firms", undefined, "x")).status, 401);
  assert.deepEqual(await (await http("/admin/code", { method: "POST" })).json(), { ok: true }); await wait(); assert.equal(out.length, 1); assert.deepEqual(out[0].body.to, ["jesper@fabrune.se"]);
  const code = out[0].body.text.match(/^[0-9a-f]{40}$/m)[0]; assert.equal((await admin("firm/tak", base, code)).status, 200); assert.equal((await (await admin("firms", undefined, code)).json()).firms[0].slug, "tak");
  assert.equal((await admin("firm/exempeltak", base)).status, 404);
});
await test("a badly filled in firm is refused, with the reason", async () => {
  await fresh({}); const why = async (f) => (await (await admin("firm/ny", f)).json()).errors?.join() || "ok";
  for (const [f, re] of [[{}, /name.*email/], [{ ...base, email: "x" }, /email/], [{ ...base, review: "javascript:alert(1)" }, /review/], [{ ...base, sms: true, number: "+46812345678" }, /mobile/], [{ ...base, tz: "Mars/X" }, /tz/], [{ ...base, domain: "https://x.se" }, /domain/], [{ ...full, site: { ...full.site, accent: "#ffee00" } }, /accent/], [{ ...full, site: { ...full.site, orgnr: "" } }, /orgnr/], [{ ...full, site: { ...full.site, reviews: [{ text: "Bäst", name: "Bo" }] } }, /source/], [{ ...full, site: { ...full.site, hero: "../x.jpg" } }, /hero/]]) assert.match(await why(f), re, JSON.stringify(f).slice(0, 200));
  assert.equal(await why(full), "ok"); assert.match((await (await admin("firm/annan", full)).json()).errors[0], /another firm/); assert.equal(await why(full), "ok");
});
await test("the firm's website: preview, own domain, pictures and form", async () => {
  await fresh({ tak: full }); const img = new Uint8Array([1, 2, 3]).buffer, on = (p, o) => mf.dispatchFetch("https://tak.example" + p, { redirect: "manual", ...o });
  assert.deepEqual((await (await admin("firm/tak", full)).json()).missingImages, ["hus.jpg", "jobb-1.webp"]); assert.equal((await admin("image/tak/hus.jpg", img)).status, 200); assert.deepEqual((await (await admin("firm/tak", full)).json()).missingImages, ["jobb-1.webp"]);
  assert.equal((await admin("image/tak/x.svg", img)).status, 400); assert.equal((await admin("image/tak/x.jpg", new ArrayBuffer(19e5))).status, 400);
  const pre = await (await http("/site/tak/")).text(); assert.match(pre, /noindex/); assert.match(pre, /src="\/site\/tak\/bild\/hus\.jpg"/); assert.ok(!pre.includes("<script>alert")); assert.ok(!pre.includes("<i>i"));
  const r = await on("/"), h = await r.text(); assert.equal(r.status, 200); assert.ok(!h.includes("noindex")); assert.match(h, /canonical" href="https:\/\/tak\.example\/"/); for (const x of ["556000-0000", "Storgatan 1", "Bra jobb", "Rött tegeltak", "Halmstad"]) assert.ok(h.includes(x), x);
  assert.equal(JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1]).name, "Exempeltak"); assert.match(await (await on("/integritet")).text(), /imy\.se/); assert.match(await (await on("/robots.txt")).text(), /Sitemap/); assert.match(await (await on("/sitemap.xml")).text(), /tak\.example/);
  const b = await on("/bild/hus.jpg"); assert.equal(b.headers.get("content-type"), "image/jpeg"); assert.equal((await b.arrayBuffer()).byteLength, 3); assert.equal((await on("/bild/nej.jpg")).status, 404); assert.equal((await on("/finnsinte")).status, 404);
  for (const p of ["/app", "/admin/firms", "/api/tak/list"]) assert.equal((await on(p)).status, 404, p); assert.equal((await mf.dispatchFetch("https://okand.example/")).status, 404);
  const w = await mf.dispatchFetch("https://www.tak.example/integritet", { redirect: "manual" }); assert.equal(w.status, 301); assert.equal(w.headers.get("location"), "https://tak.example/integritet");
  const send = (to, origin) => mf.dispatchFetch(to, { method: "POST", headers: { Origin: origin }, body: JSON.stringify({ name: "Anna", email: "anna@example.se", elapsed: 9000 }) }); out = [];
  assert.equal((await send("https://tak.example/lead/tak", "https://tak.example")).status, 200); assert.equal((await send("https://tak.example/lead/annan", "https://tak.example")).status, 404); await wait(); assert.equal(mails("anna@example.se").length, 1);
  await fresh({ kal: base }); assert.equal((await http("/site/kal/")).status, 404);
});
await test("every language has every website text", async () => { for (const l of ["sv", "en", "es"]) { await fresh({ tak: { ...full, lang: l } }); for (const p of ["/site/tak/", "/site/tak/integritet"]) { const h = await (await http(p)).text(); assert.ok(!/undefined|\[object|NaN/.test(h.replace(/<script>[\s\S]*/, "")), l + p); assert.match(h, new RegExp(`lang="${l}"`)); } } });
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2]).buffer;
const put = (what, body, firm = "tak", key = sig(`owner:${firm}:1`)) => http(`/api/${firm}/${what}`, { method: "POST", headers: { Authorization: "Bearer " + key }, body }).then((r) => r.json());
await test("the firm changes its own website, and only that", async () => {
  await fresh({ tak: full, utan: base }); const site = async () => (await (await http("/site/tak/")).text());
  assert.equal((await api("site")).site.lead, "Vi lägger om tak."); assert.equal((await api("list")).site, true); assert.equal((await api("list", null, "utan")).site, false); assert.equal((await api("site", null, "utan")).error, "not found");
  assert.deepEqual(await api("site", { lead: "Ny text <b>", review: "https://g.page/r/ny", notice: "Reklam", domain: "annan.example", live: false, keyVersion: 7, slug: "annan" }), { ok: true });
  const f = (await (await admin("firms")).json()).firms.find((x) => x.slug === "tak"); assert.equal(f.domain, "tak.example"); assert.equal(f.live, true); assert.equal(f.keyVersion, 1); assert.equal(f.site.notice, ""); assert.equal(f.review, "https://g.page/r/ny"); assert.equal(f.site.headline, full.site.headline);
  assert.match(await site(), /Ny text &lt;b&gt;/);
  for (const [b, e] of [[{ headline: "" }, "headline"], [{ accent: "#ffee00" }, "accent"], [{ phone: "abc" }, "phone"], [{ email: "x" }, "email"], [{ heroAlt: "" }, "alt"], [{ jobs: [{ img: "jobb-1.webp" }] }, "alt"], [{ services: [{ text: "x" }] }, "service"], [{ reviews: [{ text: "Bäst", name: "Bo", source: "http://x.se" }] }, "source"], [{ review: "javascript:1" }, "review"], [{ orgnr: "" }, "org"], [{ hero: "nej.jpg" }, "image"]]) assert.equal((await api("site", b)).error, e, JSON.stringify(b));
  assert.equal((await api("site", { lead: "x" }, "tak", sig("owner:utan:1"))).error, "key"); assert.match(await site(), /Ny text/);
  const { site: _, ...rest } = full; assert.equal((await admin("firm/tak", rest)).status, 200); assert.match(await site(), /Ny text/); // Fabrune's own save does not undo it
  assert.equal((await admin("firm/tak", { ...rest, domain: "", site: null })).status, 200); assert.equal((await http("/site/tak/")).status, 404);
});
await test("the firm's own pictures: only real jpegs, and unused ones are thrown away", async () => {
  await fresh({ tak: full }); await admin("image/tak/hus.jpg", JPG); assert.equal((await put("image", new Uint8Array([1, 2, 3]).buffer)).error, "image"); assert.equal((await put("image", JPG, "tak", "x")).error, "key"); assert.equal((await put("image", new ArrayBuffer(19e5))).error, "image");
  const a = (await put("image", JPG)).name, b = (await put("image", JPG)).name, on = async (n) => (await http("/site/tak/bild/" + n)).status; assert.match(a, /^b[0-9a-f]{20}\.jpg$/); assert.equal(await on(a), 200);
  assert.ok((await api("site", { hero: a, heroAlt: "Vårt senaste tak" })).ok); assert.equal(await on(a), 200); assert.equal(await on(b), 404); assert.equal(await on("hus.jpg"), 200);
  assert.ok((await api("site", { hero: "", heroAlt: "" })).ok); assert.equal(await on(a), 404);
  for (let i = 0; i < 45; i++) await put("image", JPG); await api("site", {}); assert.equal((await api("site")).site.jobs.length, 1);
});
await test("a new firm gets going on its own: welcome, approval, message to Fabrune", async () => {
  for (const [l, re] of [["sv", /Tryck på Godkänn/], ["en", /Press Approve/], ["es", /Pulsa Aprobar/]]) {
    await fresh({ tak: { ...full, lang: l, live: false, domain: "", site: { ...full.site, address: "" } }, utan: { ...base, lang: l } }); assert.equal((await admin("invite/tak", {}, "x")).status, 401); assert.equal((await admin("invite/tak", {})).status, 200); assert.equal((await admin("invite/nej", {})).status, 404); assert.equal(out.length, 1);
    const m = mails("tak@example.se")[0].body; assert.match(m.text, re); { const [name, other] = l === "sv" ? ["Kundström", "Obrento"] : ["Obrento", "Kundström"]; for (const x of [m.from, m.subject, m.text]) assert.ok(!x.includes(other)); assert.ok(m.from.startsWith(`Fabrune ${name} <`) && m.subject.includes(name)); } assert.match(m.text, /Exempeltak/); assert.ok(!/undefined|\{/.test(m.text)); assert.ok((await api("list", null, "tak", m.text.match(/#tak\.([0-9a-f]{40})/)[1])).ok);
    out = []; await admin("invite/utan", {}); assert.ok(!re.test(out[0].body.text)); out = [];
    assert.equal((await api("approve", {})).error, "org"); assert.equal(out.length, 0); await api("site", { address: "Storgatan 1" }); fail = () => 500; assert.equal((await api("approve", {})).ok, false); assert.equal((await api("site")).approved, 0); fail = null;
    assert.ok((await api("approve", {})).ok); assert.ok((await api("approve", {})).ok); assert.equal(mails("jesper@fabrune.se").length, 1); assert.ok((await api("site")).approved > 0);
    await admin("firm/tak", { ...base, lang: l }); assert.ok((await api("site")).approved > 0);
  }
});
await test("the built-in firm cannot be changed", async () => { await fresh({}); const k = sig("owner:exempeltak:1"); assert.equal((await api("list", null, "exempeltak", k)).site, false); for (const w of ["site", "approve", "image"]) assert.equal((await api(w, {}, "exempeltak", k)).error, "not found"); });
await test("the whole customer list can be fetched, and texts are counted per month", async () => {
  await fresh(); for (let i = 0; i < 305; i++) await api("add", { name: "Kund " + i, phone: "070" + String(1000000 + i) }); assert.equal((await api("all")).customers.length, 305); assert.equal((await api("list")).customers.length, 300); assert.equal((await api("all", null, "tak", "x")).error, "key");
  await fresh(); await hook("call", { from: "+46701234567", callid: "a" }); await jump(DAY / 2.4); await hook("sms", { from: "+46701234567", message: "stopp", id: "b" }); assert.equal((await api("list")).texts, 2);
  const u = (await (await admin("usage")).json()).firms.find((x) => x.slug === "tak"); assert.equal(Object.values(u.texts)[0], 2); assert.equal((await http("/admin/usage")).status, 401); await jump(32 * DAY); assert.equal((await api("list")).texts, 0);
});
await test("Fabrune hears about faults once a day, and never which customer", async () => {
  await fresh(); const watch = async () => { await (await mf.getWorker()).scheduled({ cron: "17 6 * * *" }); await wait(); }, alarms = () => mails("jesper@fabrune.se");
  assert.deepEqual(await (await http("/health")).json(), { ok: true }); await watch(); assert.equal(alarms().length, 0); assert.equal((await http("/health")).status, 200);
  fail = (m) => (m.body.to?.[0] === "anna@example.se" ? 422 : 0); await lead(); await wait(700); await watch(); assert.equal(alarms().length, 1); assert.match(alarms()[0].body.text, /^tak: 1 gick inte fram/); assert.ok(!/anna/i.test(JSON.stringify(alarms()[0].body)));
  await jump(2 * DAY); await watch(); assert.equal(alarms().length, 1);
});
await test("the owner gets one report a month, with numbers and no customers", async () => {
  for (const [a, b] of [["2027-01-15", "2027-02-01"], ["2026-12-31", "2027-01-04"], ["2027-04-30", "2027-05-03"], ["2027-02-01", "2027-03-01"]]) { const l = local(monthly(Date.parse(a + "T12:00:00Z"))); assert.equal(`${l.y}-${String(l.m).padStart(2, "0")}-${String(l.d).padStart(2, "0")}`, b); assert.equal(l.h, 10); }
  await fresh(); const due = monthly(Date.now()), to = due - Date.now(), reports = (x = "tak@example.se") => mails(x).filter((m) => /^Månadsrapport/.test(m.body.subject));
  await lead(); await wait(); await hook("call", { from: "+46701234599", callid: "r1" }); await wait(); await jump(to - 36e5); assert.equal(reports().length, 0);
  fail = (m) => (/^Månadsrapport/.test(m.body.subject || "") ? 500 : 0); await jump(2 * 36e5); assert.equal(reports().length, 0); fail = null; await jump(2 * 36e5); assert.equal(reports().length, 1);
  const b = reports()[0].body; assert.match(b.text, /från hemsidan: 1\n.*missade samtal: 1\nSkickade sms: \d/); assert.match(b.text, /väntar på offert: 2/); assert.ok(!/anna|070|\+46|undefined|\{/i.test(b.text));
  await jump(5 * DAY); assert.equal(reports().length, 1); await jump(monthly(due + DAY) - due); assert.equal(reports().length, 2); assert.match(reports()[1].body.text, /från hemsidan: 0/);
  await lead({}, "utan"); await wait(); await jump(to + 36e5, "utan"); assert.equal(reports("tak@example.se").length, 3); assert.ok(!/sms/i.test(reports()[2].body.text));
  await lead({}, "test"); await wait(); await jump(to + 36e5, "test"); assert.equal(reports().length, 3); // not live: silent
});
await mf.dispose(); console.log(`${pass} tests passed`);
