// Fabrune Kundström: the engine behind "the system works while you are on the roof".
// One Durable Object per firm keeps that firm's customers and planned messages apart from every other firm's.
import { DurableObject } from "cloudflare:workers";
import { T, fill, sms } from "./texts.js";
import { workday, monthly, decent, local, phone, mobile, email, line, lang, esc } from "./rules.js";
import { APP } from "./app.js";
import { check, change, pictures, TRY, SLUG, IMAGE, OWN_IMAGE } from "./firm.js";
import { render } from "./site.js";

const enc = new TextEncoder();
// The signing secret is made by the engine itself on first use and kept in its own storage: never in the repository, a log or a reply.
// Setting SECRET by hand overrides it, which also changes every link.
let made;
async function secret(env) {
  if (env.SECRET) { if (env.SECRET.length < 32) throw new Error("SECRET too short"); return env.SECRET; }
  return (made ??= await env.FIRMS.get(env.FIRMS.idFromName("#secret")).secret()); // "#" can never be part of a firm's name
}
async function sign(env, what) {
  const k = await crypto.subtle.importKey("raw", enc.encode(await secret(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(what)))].slice(0, 20).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
// Personal data is kept in the EU. The try-out firm started before that and stays where it is. (Cloudflare's local runtime has no jurisdictions.)
const near = (env, ns) => (env.EU ? ns.jurisdiction("eu") : ns);
const box = (env, slug) => { const ns = slug === "exempeltak" ? env.FIRMS : near(env, env.FIRMS); return ns.get(ns.idFromName(slug)); };
// The list of firms lives in its own storage, never in this public repository. A fault there throws: it must never look like "the firm has left".
const registry = (env) => { const ns = near(env, env.REGISTRY); return ns.get(ns.idFromName("all")); };
async function firm(env, slug) {
  if (!SLUG.test(slug || "")) return null;
  return slug === "exempeltak" ? { slug, ...TRY } : registry(env).find(slug);
}
const ownerKey = (env, f) => sign(env, `owner:${f.slug}:${f.keyVersion || 1}`);
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...h } });
const page = (body, l = "sv", status = 200) => new Response(`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Fabrune</title></head><body style="font:18px/1.5 system-ui,sans-serif;max-width:32em;margin:12vh auto;padding:0 20px;color:#15181c;background:#fff">${body}</body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'" } });
async function read(req, max = 12000) {
  const t = await req.text();
  if (t.length > max) throw new RangeError("too big");
  return t;
}

// ---- the firm's website ----
const SITE = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" };
async function site(env, f, root, path) {
  const html = (p, status = 200) => new Response(render(f, root, p), { status, headers: root ? { ...SITE, "Cache-Control": "no-store" } : SITE }), text = (t, type) => new Response(t, { headers: { "Content-Type": type } });
  if (path === "/" || path === "/integritet") return html(path);
  if (path.startsWith("/bild/")) {
    const i = IMAGE.test(path.slice(6)) && (await box(env, f.slug).image(path.slice(6)));
    if (i) return new Response(i.data, { headers: { "Content-Type": i.type, "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'" } });
  }
  if (!root && path === "/robots.txt") return text(`User-agent: *\nAllow: /\nSitemap: https://${f.domain}/sitemap.xml\n`, "text/plain");
  if (!root && path === "/sitemap.xml") return text(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://${f.domain}/</loc></url></urlset>\n`, "application/xml");
  return page(`<p>404</p><p><a href="${root}/">${esc(f.name)}</a></p>`, f.lang, 404);
}

// ---- the firm changes its own website ----
async function edit(req, env, f, own, what) {
  if (what === "image") { // the page has already made it small and turned it into a jpeg, which also removes where it was taken
    const data = await req.arrayBuffer(), h = new Uint8Array(data.slice(0, 3));
    if (data.byteLength > 18e5 || h[0] !== 0xff || h[1] !== 0xd8 || h[2] !== 0xff) return json({ ok: false, error: "image" }, 400);
    if ((await own.images()).length >= 40) await own.tidy(pictures(f.site));
    const name = `b${[...crypto.getRandomValues(new Uint8Array(10))].map((b) => b.toString(16).padStart(2, "0")).join("")}.jpg`;
    await own.saveImage(name, "image/jpeg", data);
    return json({ ok: true, name });
  }
  if (what === "site") {
    const r = change(f, JSON.parse(await read(req, 60000)));
    if (!r.ok) return json(r, 400);
    const have = await own.images();
    if (pictures(r.firm.site).some((i) => !have.includes(i) && !pictures(f.site).includes(i))) return json({ ok: false, error: "image" }, 400);
    if (!(await registry(env).save(f.slug, r.firm))) return json({ ok: false, error: "server" }, 500);
    await own.tidy(pictures(r.firm.site));
    return json({ ok: true });
  }
  if (f.approved) return json({ ok: true });
  if (!f.site.orgnr || !f.site.address) return json({ ok: false, error: "org" }, 400);
  await own.mailApproved(f); // first the mail: if it fails the firm sees an error and can press again
  await registry(env).save(f.slug, check({ ...f, approved: Date.now() }).firm);
  return json({ ok: true });
}

// ---- adding firms: Fabrune only ----
// The code is mailed to Fabrune and works for one to two hours. Nothing has to be kept anywhere.
const adminCode = (env, at) => sign(env, `admin:${Math.floor(at / 36e5)}`);
async function admin(req, env, what, slug, name) {
  if (req.method === "POST" && what === "code") { await box(env, "exempeltak").mailCode(await adminCode(env, Date.now())); return json({ ok: true }); }
  const key = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  if (!same(key, await adminCode(env, Date.now())) && !same(key, await adminCode(env, Date.now() - 36e5))) return json({ ok: false, error: "key" }, 401);
  const reg = registry(env);
  if (what === "firms" && req.method === "GET") return json({ ok: true, firms: await reg.list() });
  if (what === "usage" && req.method === "GET") return json({ ok: true, firms: await usage(env) });
  if (req.method !== "POST" || !SLUG.test(slug || "") || slug === "exempeltak") return json({ ok: false, error: "not found" }, 404);
  if (what === "firm") {
    const x = JSON.parse(await read(req, 60000)) || {}, old = await reg.find(slug);
    // The firm edits its own website, so leaving "site" out means "keep it as it is". null takes it away.
    if (old) for (const k of ["site", "approved"]) if (x[k] === undefined && old[k]) x[k] = old[k];
    const r = check(x);
    if (!r.ok) return json({ ok: false, errors: r.errors }, 400);
    if (!(await reg.save(slug, r.firm))) return json({ ok: false, errors: ["domain: used by another firm"] }, 400);
    await box(env, slug).wake(slug);
    const s = r.firm.site, have = await box(env, slug).images();
    return json({ ok: true, missingImages: pictures(s).filter((i) => !have.includes(i)), ...(s ? { preview: `${env.BASE}/site/${slug}/` } : {}) });
  }
  if (what === "image") {
    const type = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }[(name || "").split(".")[1]], data = await req.arrayBuffer();
    if (!IMAGE.test(name || "") || !data.byteLength || data.byteLength > 18e5) return json({ ok: false, error: "image: name.jpg, .png or .webp, at most 1.8 MB" }, 400);
    if (!(await firm(env, slug))) return json({ ok: false, error: "not found" }, 404);
    await box(env, slug).saveImage(name, type, data);
    return json({ ok: true });
  }
  if (what === "invite") {
    const f = await firm(env, slug);
    if (!f) return json({ ok: false, error: "not found" }, 404);
    await box(env, slug).mailWelcome(f);
    return json({ ok: true });
  }
  if (what === "remove") { const gone = await reg.remove(slug); await box(env, slug).wake(slug); return json({ ok: gone }); }
  return json({ ok: false, error: "not found" }, 404);
}

// ---- watching over it all ----
async function usage(env) {
  const all = ["exempeltak", ...(await registry(env).list()).map((f) => f.slug)];
  return Promise.all(all.map(async (slug) => { try { return { slug, ...(await box(env, slug).status()) }; } catch (e) { console.error(String(e)); return { slug, broken: true }; } }));
}
async function watch(env) {
  const bad = (await usage(env)).filter((x) => x.broken || x.failed || x.late);
  // Names no customers: only which firm, and how many messages.
  if (bad.length) await box(env, "exempeltak").mailAlarm(bad.map((x) => `${x.slug}: ${x.broken ? "databasen svarar inte" : `${x.failed} gick inte fram senaste dygnet, ${x.late} är försenade`}`).join("\n"));
  await registry(env).watched(Date.now());
}

export default {
  // Once a day. Fabrune only gets mail when something is wrong.
  async scheduled(_, env) { await watch(env); },
  async fetch(req, env, ctx) {
    const u = new URL(req.url), [, a, slug, c, d] = u.pathname.split("/");
    try {
      const base = new URL(env.BASE);
      if (u.hostname !== base.hostname) { // a firm's own domain
        const host = u.hostname.replace(/^www\./, ""), f = await registry(env).byDomain(host);
        if (!f?.site) return page("404", "sv", 404);
        if (u.hostname !== host) return Response.redirect(`https://${host}${u.pathname}`, 301);
        if (a !== "lead") return req.method === "GET" || req.method === "HEAD" ? site(env, f, "", u.pathname) : json({ ok: false, error: "method" }, 405);
        if (slug !== f.slug) return json({ ok: false, error: "not found" }, 404);
      }
      if (a === "health") { // for the check that runs on GitHub: says nothing but yes or no
        const at = await registry(env).lastWatch(), ok = !!env.RESEND_API_KEY && (!at || Date.now() - at < 2 * DAY);
        return json({ ok }, ok ? 200 : 503);
      }
      if (a === "admin") return await admin(req, env, slug, c, d);
      if (a === "app" && req.method === "GET") return new Response(APP, { headers: { "Content-Type": "text/html; charset=utf-8", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'" } });
      if (a === "link" && req.method === "POST") { // "send me my link again": same answer whether or not the address is known
        const to = email(JSON.parse(await read(req))?.email);
        if (!to) return json({ ok: false, error: "email" }, 400);
        const mine = await registry(env).byEmail(to);
        if (to === TRY.email) mine.push("exempeltak");
        for (const x of mine) { const f = await firm(env, x); if (f) ctx.waitUntil(box(env, x).mailLink(f).catch((e) => console.error(String(e)))); }
        return json({ ok: true });
      }
      const f = await firm(env, slug);
      if (!f) return json({ ok: false, error: a === "api" ? "key" : "not found" }, a === "api" ? 401 : 404);
      const own = box(env, slug);
      if (a === "site" && f.site) return c === undefined ? Response.redirect(`${env.BASE}/site/${slug}/`, 302) : await site(env, f, `/site/${slug}`, u.pathname.slice(6 + slug.length));

      if (a === "lead") {
        const origin = req.headers.get("Origin") || "", ok = [...(f.origins || []), base.origin, ...(f.domain ? [`https://${f.domain}`] : [])].includes(origin);
        const cors = ok ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" } : {};
        if (!ok) return json({ ok: false, error: "origin" }, 403);
        if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
        if (req.method !== "POST") return json({ ok: false, error: "method" }, 405, cors);
        const b = JSON.parse(await read(req));
        if (!b || typeof b !== "object") return json({ ok: false, error: "json" }, 400, cors);
        if (b.botcheck || !(Number(b.elapsed) >= 3000)) return json({ ok: true }, 200, cors); // bots get a polite nothing
        const r = await own.lead(f, b, req.headers.get("CF-Connecting-IP") || "?");
        return json(r, r.ok ? 200 : r.error === "rate" ? 429 : 400, cors);
      }

      if (a === "hook") { // called by 46elks; the address holds a secret key
        if (req.method !== "POST" || !same(d || "", await sign(env, `hook:${slug}`))) return json({ ok: false }, 404);
        const p = new URLSearchParams(await read(req));
        if (c === "call") { await own.missed(f, p.get("from"), p.get("callid") || p.get("id")); return json({ hangup: "busy" }); }
        if (c === "sms") { // 46elks texts any response body back to the customer, so no answer must mean an empty body
          const r = await own.inbound(f, p.get("from"), p.get("message"), p.get("id"));
          return r.reply ? json(r) : new Response(null, { status: 204 });
        }
        return json({ ok: false }, 404);
      }

      if (a === "stop") {
        const l = lang(u.searchParams.get("l"), f.lang), t = T[l], v = { firm: esc(f.name) };
        if (!same(d || "", await sign(env, `stop:${slug}:${c}`))) return page("404", l, 404);
        if (req.method === "POST") { await own.stop(Number(c)); return page(`<p>${fill(t.stopDone, v)}</p>`, l); }
        // Asking first keeps mail scanners that open every link from unsubscribing people.
        return page(`<form method="post"><p>${fill(t.stopAsk, v)}</p><button style="font:inherit;padding:12px 18px;border:0;border-radius:8px;background:#15181c;color:#fff">${t.stopBtn}</button></form>`, l);
      }

      if (a === "api") {
        const key = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
        if (!same(key, await ownerKey(env, f))) return json({ ok: false, error: "key" }, 401);
        if (c === "hooks" && req.method === "GET") { const k = await sign(env, `hook:${slug}`); return json({ ok: true, voice_start: `${env.BASE}/hook/${slug}/call/${k}`, sms_url: `${env.BASE}/hook/${slug}/sms/${k}` }); }
        if (c === "list" && req.method === "GET") return json(await own.list(f));
        if (c === "all" && req.method === "GET") return json({ ok: true, customers: await own.everyone() });
        const mine = f.site && slug !== "exempeltak"; // the built-in firm lives in the code and cannot be changed
        if (c === "site" && req.method === "GET") return mine ? json({ ok: true, site: f.site, review: f.review, domain: f.domain, approved: f.approved || 0 }) : json({ ok: false, error: "not found" }, 404);
        if (req.method !== "POST") return json({ ok: false, error: "method" }, 405);
        if (["site", "image", "approve"].includes(c)) return mine ? await edit(req, env, f, own, c) : json({ ok: false, error: "not found" }, 404);
        const b = JSON.parse(await read(req)) || {};
        if (c === "add") return json(await own.add(f, b));
        if (c === "edit") return json(await own.edit(f, Number(b.id), b));
        if (c === "move") return json(await own.move(f, Number(b.id), String(b.to)));
        if (c === "delete") return json(await own.erase(Number(b.id)));
      }
      return json({ ok: false, error: "not found" }, 404);
    } catch (e) {
      if (e instanceof SyntaxError) return json({ ok: false, error: "json" }, 400);
      if (e instanceof RangeError) return json({ ok: false, error: "too big" }, 413);
      console.error(String(e?.stack || e));
      return json({ ok: false, error: "server" }, 500);
    }
  },
};

// The product is called Obrento outside Sweden.
const from = (env, l) => env.FROM_OWNER || `Fabrune ${lang(l) === "sv" ? "Kundström" : "Obrento"} <kund@fabrune.se>`;
const STATES = ["new", "quoted", "won", "done", "lost"], MIN = 6e4, DAY = 864e5, KEEP = 365 * DAY, GRACE = 30 * DAY, SMS_DAY = 40;

export class Firm extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS customer(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, phone TEXT, note TEXT, lang TEXT, state TEXT, src TEXT, stopped INTEGER DEFAULT 0, created INTEGER, changed INTEGER);
      CREATE TABLE IF NOT EXISTS out(id INTEGER PRIMARY KEY AUTOINCREMENT, customer INTEGER, kind TEXT, channel TEXT, due INTEGER, status TEXT, tries INTEGER DEFAULT 0, sent INTEGER, err TEXT, body TEXT, key TEXT);
      CREATE INDEX IF NOT EXISTS out_due ON out(status, due);
      CREATE TABLE IF NOT EXISTS stopped(address TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS seen(key TEXT PRIMARY KEY, at INTEGER);
      CREATE TABLE IF NOT EXISTS image(name TEXT PRIMARY KEY, type TEXT, data BLOB);
      CREATE TABLE IF NOT EXISTS texts(month TEXT PRIMARY KEY, n INTEGER);
      CREATE TABLE IF NOT EXISTS conf(id INTEGER PRIMARY KEY, firm TEXT);`);
  }
  async secret() {
    let s = await this.ctx.storage.get("secret");
    if (!s) { s = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""); await this.ctx.storage.put("secret", s); }
    return s;
  }
  async testClock(ms) { if (!this.env.TEST_CLOCK) return; this.sql.exec("INSERT INTO seen VALUES('clock',?) ON CONFLICT(key) DO UPDATE SET at=at+excluded.at", ms); await this.plan(); }
  now() { return Date.now() + (this.env.TEST_CLOCK ? Number(this.one("SELECT at FROM seen WHERE key='clock'")?.at || 0) : 0); }
  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  one(q, ...a) { return this.all(q, ...a)[0]; }
  // Remembers something for a while. True the first time, false when it is a repeat.
  first(key, ms) {
    const n = this.now(), r = this.one("SELECT at FROM seen WHERE key=?", key);
    if (r && r.at > n) return false;
    this.sql.exec("INSERT INTO seen VALUES(?,?) ON CONFLICT(key) DO UPDATE SET at=excluded.at", key, n + ms);
    return true;
  }
  isStopped(...x) { return x.some((v) => v && this.one("SELECT 1 a FROM stopped WHERE address=?", v)); }
  customer(id) { return this.one("SELECT * FROM customer WHERE id=?", id); }
  insert(f, c) {
    const n = this.now();
    return this.one("INSERT INTO customer(name,email,phone,note,lang,state,src,stopped,created,changed) VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING *",
      c.name, c.email, c.phone, c.note, c.lang, c.state || "new", c.src, this.isStopped(c.email, c.phone) ? 1 : 0, n, n);
  }
  // A new matter from a number. An earlier customer keeps their name and address.
  again(f, p, src) {
    const old = this.one("SELECT * FROM customer WHERE phone=? ORDER BY id DESC LIMIT 1", p);
    return this.insert(f, { name: old?.name || "", email: old?.email || "", phone: p, note: "", lang: old?.lang || lang(f.lang), src });
  }
  queue(customer, kind, channel, due, body = "", key = null) { this.sql.exec("INSERT INTO out(customer,kind,channel,due,status,body,key) VALUES(?,?,?,?,'wait',?,?)", customer, kind, channel, due, body, key); }
  async plan() {
    const r = this.one("SELECT min(due) d FROM out WHERE status='wait'");
    this.sql.exec("INSERT OR IGNORE INTO seen VALUES('clean',?)", this.now() + DAY); // the daily clean-up is never pushed forward by new activity
    const clean = this.one("SELECT at FROM seen WHERE key='clean'").at, next = Math.min(r?.d ?? clean, clean, this.one("SELECT at FROM seen WHERE key='report'")?.at ?? clean);
    await this.ctx.storage.setAlarm(Math.max(Date.now() + 50, Date.now() + next - this.now()));
  }
  // Called when the firm is saved or removed, so that a removed firm's data is on its way out even if nothing else happens.
  async wake(slug) { this.remember({ slug }); await this.ctx.storage.setAlarm(Date.now() + 50); }
  image(name) { return this.one("SELECT type, data FROM image WHERE name=?", name) || null; }
  images() { return this.all("SELECT name FROM image").map((r) => r.name); }
  saveImage(name, type, data) { this.sql.exec("INSERT INTO image VALUES(?,?,?) ON CONFLICT(name) DO UPDATE SET type=excluded.type, data=excluded.data", name, type, data); }
  // Removes pictures the firm uploaded itself and no longer shows.
  tidy(keep) { for (const n of this.images()) if (OWN_IMAGE.test(n) && !keep.includes(n)) this.sql.exec("DELETE FROM image WHERE name=?", n); }
  month(f) { const l = local(this.now(), f?.tz); return `${l.y}-${String(l.m).padStart(2, "0")}`; }
  countText(f) { this.sql.exec("INSERT INTO texts VALUES(?,1) ON CONFLICT(month) DO UPDATE SET n=n+1", this.month(f)); }
  // How it is going, without a word about any customer.
  status() {
    const n = this.now(), c = (q, ...a) => this.one(`SELECT count(*) n FROM out WHERE ${q}`, ...a).n;
    return { texts: Object.fromEntries(this.all("SELECT * FROM texts ORDER BY month DESC LIMIT 13").map((r) => [r.month, r.n])), failed: c("status='failed' AND sent>?", n - DAY), late: this.one("SELECT 1 a FROM seen WHERE key='gone'") ? 0 : c("status='wait' AND due<?", n - 6 * 60 * MIN) };
  }
  everyone() { return this.all("SELECT name,email,phone,note,state,src,stopped,created FROM customer ORDER BY created DESC"); }
  remember(f) { this.sql.exec("INSERT INTO conf VALUES(1,?) ON CONFLICT(id) DO UPDATE SET firm=excluded.firm", f.slug); }

  async lead(f, b, ip) {
    this.remember(f);
    const c = { name: line(b.name, 120), email: email(b.email), phone: phone(b.phone, f.cc), note: String(b.message ?? "").replace(/\u0000/g, "").trim().slice(0, 4000), lang: lang(b.lang, f.lang), src: "form" };
    if (!c.name) return { ok: false, error: "name" };
    if (!c.email) return { ok: false, error: "email" };
    if (String(b.phone ?? "").trim() && !c.phone) return { ok: false, error: "phone" };
    const n = this.now(), hit = `ip:${ip}:`;
    this.sql.exec("DELETE FROM seen WHERE at<? AND key NOT IN('clock','clean','gone','report')", n);
    if (this.one("SELECT count(*) n FROM seen WHERE substr(key,1,?)=?", hit.length, hit).n >= 5) return { ok: false, error: "rate" };
    this.first(hit + crypto.randomUUID(), 10 * MIN);
    if (!this.first(`lead:${c.email}:${c.note.slice(0, 200)}`, 10 * MIN)) return { ok: true }; // double click
    const row = this.insert(f, c);
    this.queue(row.id, "owner", "email", n);
    if (this.first(`hello:${c.email}`, DAY)) this.queue(row.id, "lead", "email", n); // nobody can flood a stranger's inbox through the form
    await this.plan();
    return { ok: true };
  }
  async missed(f, from, callid) {
    this.remember(f);
    const p = phone(from, f.cc), n = this.now();
    if (!p || (callid && !this.first(`call:${callid}`, DAY))) return { ok: false };
    let c = this.one("SELECT * FROM customer WHERE phone=? AND state NOT IN('done','lost') ORDER BY id DESC LIMIT 1", p);
    if (!c) c = this.again(f, p, "call");
    if (f.sms && mobile(p) && !this.isStopped(p) && !c.stopped) { if (this.first(`missed:${p}`, DAY / 2)) this.queue(c.id, "missed", "sms", decent(n, f.tz)); }
    else if (this.first(`missedmail:${p}`, DAY / 2)) this.queue(c.id, "ownercall", "email", n);
    await this.plan();
    return { ok: true };
  }
  async inbound(f, from, message, id) {
    this.remember(f);
    const p = phone(from, f.cc), text = String(message ?? "").trim().slice(0, 1500), n = this.now();
    if (!p || (id && !this.first(`sms:${id}`, DAY))) return {};
    if (/^\W*(stopp?a?|sluta|avsluta|unsubscribe|baja|cancelar)(\W+(sms|tack|please|por favor|gracias))*\W*$/i.test(text)) {
      this.block(p); await this.plan();
      this.countText(f); // the answer is a text too
      return { reply: sms(T[lang(f.lang)].stopSms, f.name) };
    }
    let c = this.one("SELECT * FROM customer WHERE phone=? ORDER BY id DESC LIMIT 1", p);
    if (!c || ["done", "lost"].includes(c.state)) c = this.again(f, p, "sms");
    this.sql.exec("UPDATE customer SET note=?, changed=? WHERE id=?", [c.note, text].filter(Boolean).join("\n").slice(0, 6000), n, c.id);
    this.queue(c.id, "ownersms", "email", n, text);
    await this.plan();
    return {};
  }
  block(...x) {
    for (const v of x.filter(Boolean)) {
      this.sql.exec("INSERT OR IGNORE INTO stopped VALUES(?,?)", v, this.now());
      this.sql.exec("UPDATE customer SET stopped=1 WHERE email=? OR phone=?", v, v);
    }
    this.sql.exec("UPDATE out SET status='stopped' WHERE status='wait' AND kind NOT LIKE 'owner%' AND customer IN(SELECT id FROM customer WHERE stopped=1)");
  }
  async stop(id) { const c = this.customer(id); if (c) this.block(c.email, c.phone); return { ok: true }; }

  // ---- the owner's page ----
  async list(f) {
    const waits = {}, sent = {};
    for (const o of this.all("SELECT customer,kind,due,status,sent FROM out WHERE kind NOT LIKE 'owner%' ORDER BY id")) {
      if (o.status === "wait") (waits[o.customer] ??= []).push({ kind: o.kind, due: o.due });
      else (sent[o.customer] ??= []).push({ kind: o.kind, status: o.status, at: o.sent });
    }
    return { ok: true, firm: f.name, lang: lang(f.lang), number: f.sms ? f.number : "", live: !!f.live, sms: !!f.sms, texts: this.one("SELECT n FROM texts WHERE month=?", this.month(f))?.n || 0, site: !!f.site && f.slug !== "exempeltak", review: !!f.review, now: this.now(), customers: this.all("SELECT * FROM customer ORDER BY changed DESC LIMIT 300").map((c) => ({ ...c, waits: waits[c.id] || [], sent: sent[c.id] || [] })) };
  }
  read(f, b) {
    const c = { name: line(b.name, 120), email: email(b.email), phone: phone(b.phone, f.cc), note: String(b.note ?? "").trim().slice(0, 4000), lang: lang(b.lang, f.lang), src: "owner" };
    if (String(b.email ?? "").trim() && !c.email) return { ok: false, error: "email" };
    if (String(b.phone ?? "").trim() && !c.phone) return { ok: false, error: "phone" };
    if (!c.email && !c.phone) return { ok: false, error: "contact" };
    return { ok: true, c };
  }
  async add(f, b) {
    this.remember(f);
    const r = this.read(f, b);
    if (r.ok && !r.c.name) return { ok: false, error: "name" };
    if (!r.ok) return r;
    const row = this.insert(f, r.c); await this.plan();
    return { ok: true, id: row.id };
  }
  // Callers start as a bare number. Adding an address here is what makes reminders possible for them.
  async edit(f, id, b) {
    const old = this.customer(id), r = this.read(f, b);
    if (!old) return { ok: false, error: "not found" };
    if (!r.ok) return r;
    const c = r.c;
    this.sql.exec("UPDATE customer SET name=?, email=?, phone=?, note=?, lang=?, stopped=?, changed=? WHERE id=?", c.name, c.email, c.phone, c.note, c.lang, old.stopped || this.isStopped(c.email, c.phone) ? 1 : 0, this.now(), id);
    if (!c.email || this.customer(id).stopped) this.cancel(id);
    else if (!old.email) this.follow(f, id);
    await this.plan();
    return { ok: true };
  }
  cancel(id) { this.sql.exec("UPDATE out SET status='cancelled' WHERE customer=? AND status='wait' AND kind IN('quote1','quote2','review')", id); }
  // Plans what belongs to the customer's state. Each message goes at most once per customer, also after undo.
  follow(f, id) {
    const c = this.customer(id), n = this.now();
    if (c.stopped || !c.email) return;
    const once = (kind, days) => { if (!this.one("SELECT 1 a FROM out WHERE customer=? AND kind=? AND status IN('wait','sent','test')", id, kind)) this.queue(id, kind, "email", workday(n, days, f.tz)); };
    if (c.state === "quoted") { once("quote1", 3); once("quote2", 10); }
    if (c.state === "done" && f.review) once("review", 2);
  }
  async move(f, id, to) {
    const c = this.customer(id);
    if (!c || !STATES.includes(to)) return { ok: false, error: "not found" };
    if (c.state === to) return { ok: true };
    const n = this.now();
    this.sql.exec("UPDATE customer SET state=?, changed=? WHERE id=?", to, n, id);
    // A new state cancels everything the old one had planned.
    this.cancel(id); this.follow(f, id);
    await this.plan();
    return { ok: true, noEmail: !c.email && ["quoted", "done"].includes(to) };
  }
  async erase(id) {
    this.sql.exec("DELETE FROM out WHERE customer=?", id); this.sql.exec("DELETE FROM customer WHERE id=?", id);
    return { ok: true };
  }

  // ---- sending ----
  async alarm() {
    const slug = this.one("SELECT firm FROM conf WHERE id=1")?.firm, n = this.now();
    let f;
    try { f = slug && (await firm(this.env, slug)); } catch (e) { console.error(String(e)); await this.ctx.storage.setAlarm(Date.now() + 60 * MIN); return; } // our fault: wait, touch nothing
    const gone = this.one("SELECT at FROM seen WHERE key='gone'")?.at;
    if (!f) { // the firm has left: nothing is sent, and its data goes after 30 days, in case it was a mistake
      if (gone && gone <= n) { for (const t of ["customer", "out", "stopped", "seen", "conf", "image", "texts"]) this.sql.exec(`DELETE FROM ${t}` + (t === "seen" ? " WHERE key<>'clock'" : "")); return; }
      if (!gone) this.sql.exec("INSERT INTO seen VALUES('gone',?)", n + GRACE);
      await this.ctx.storage.setAlarm(Date.now() + DAY);
      return;
    }
    if (gone) { // back again: messages that should have gone while it was away are too old to make sense
      this.sql.exec("DELETE FROM seen WHERE key='gone'");
      this.sql.exec("UPDATE out SET status='cancelled' WHERE status='wait' AND kind NOT LIKE 'owner%' AND due<?", n - DAY);
    }
    for (const { id } of this.all("SELECT id FROM out WHERE status='wait' AND due<=? ORDER BY due, id LIMIT 25", n)) {
      const o = this.one("SELECT * FROM out WHERE id=? AND status='wait'", id); // the customer may have answered or said stop while the previous one was being sent
      if (!o) continue;
      const c = this.customer(o.customer);
      if (!c) { this.sql.exec("DELETE FROM out WHERE id=?", o.id); continue; }
      const own = o.kind.startsWith("owner");
      if (!own && o.kind !== "lead" && c.stopped) { this.mark(o.id, "stopped"); continue; }
      if (o.channel === "sms" && !this.smsLeft(n)) { this.sql.exec("UPDATE out SET due=? WHERE id=?", decent(n + 60 * MIN, f.tz), o.id); continue; }
      // The key makes a repeated e-mail harmless, should the runtime stop between sending and noting it.
      const key = o.key || crypto.randomUUID();
      this.sql.exec("UPDATE out SET key=?, tries=tries+1 WHERE id=?", key, o.id);
      try {
        const m = await this.compose(f, c, o);
        const real = f.live && !(f.only && !own && c.email !== f.email);
        if (real) await (o.channel === "sms" ? this.text(f, m) : this.mail(m, key));
        if (real && o.channel === "sms") this.countText(f);
        if (this.one("SELECT 1 a FROM out WHERE id=?", o.id)) this.sql.exec("UPDATE out SET status=?, sent=?, body=? WHERE id=?", real ? "sent" : "test", this.now(), real ? "" : JSON.stringify(m), o.id);
      } catch (e) {
        const again = [15, 60, 240][o.tries], perm = e.permanent;
        if (again && !perm) this.sql.exec("UPDATE out SET due=?, err=? WHERE id=?", o.channel === "sms" ? decent(n + again * MIN, f.tz) : n + again * MIN, line(e.message, 300), o.id);
        else {
          this.sql.exec("UPDATE out SET status='failed', sent=?, err=? WHERE id=?", n, line(e.message, 300), o.id);
          if (!own) this.queue(c.id, "ownerfail", "email", n, o.kind);
        }
      }
    }
    await this.report(f, n);
    // Personal data is not kept for ever.
    this.sql.exec("DELETE FROM seen WHERE key='clean'");
    this.sql.exec("DELETE FROM customer WHERE changed<?", n - KEEP);
    this.sql.exec("DELETE FROM out WHERE customer NOT IN(SELECT id FROM customer)");
    this.sql.exec("DELETE FROM seen WHERE at<? AND key NOT IN('clock','clean','gone','report')", n);
    await this.plan();
  }
  // Once a month, on the first working day, the owner hears what the month gave. Only numbers, no customers.
  async report(f, n) {
    const due = this.one("SELECT at FROM seen WHERE key='report'")?.at, later = (at) => this.sql.exec("INSERT INTO seen VALUES('report',?) ON CONFLICT(key) DO UPDATE SET at=excluded.at", at);
    if (due && due > n) return;
    if (due && f.live) {
      const m = this.summary(f, n);
      if (m) try { await this.mail(m.mail, `report:${f.slug}:${m.month}`); } catch (e) {
        console.error(String(e));
        if (!e.permanent && local(n, f.tz).d < 10) return later(n + 60 * MIN);
      }
    }
    later(monthly(n, f.tz));
  }
  summary(f, n) {
    const now = local(n, f.tz), y = now.m === 1 ? now.y - 1 : now.y, mo = now.m === 1 ? 12 : now.m - 1, month = `${y}-${String(mo).padStart(2, "0")}`;
    const inside = (ms) => { const l = local(ms, f.tz); return l.y === y && l.m === mo; }, since = n - 70 * DAY;
    const came = this.all("SELECT src, created at FROM customer WHERE created>?", since).filter((r) => inside(r.at)), went = this.all("SELECT kind, sent at FROM out WHERE status='sent' AND sent>?", since).filter((r) => inside(r.at));
    const src = (k) => came.filter((r) => r.src === k).length, kind = (...k) => went.filter((r) => k.includes(r.kind)).length, state = (k) => this.one("SELECT count(*) n FROM customer WHERE state=?", k).n;
    const v = [src("form"), src("call"), ...(f.sms ? [this.one("SELECT n FROM texts WHERE month=?", month)?.n || 0] : []), kind("quote1", "quote2"), kind("review")], open = [state("new"), state("quoted"), state("won")];
    if (f.only && ![...v, ...open].some(Boolean)) return null; // the built-in test firm stays quiet when nothing has happened
    const w = T[lang(f.lang)].own, r = w.report, name = `${r.months[mo - 1]} ${y}`, rows = f.sms ? r.rows : r.rows.filter((_, i) => i !== 2);
    const text = [fill(r.intro, { firm: f.name, month: name }), rows.map((x, i) => `${x}: ${v[i]}`).join("\n"), `${r.now}\n${r.open.map((x, i) => `${x}: ${open[i]}`).join("\n")}`, ...(open[1] ? [r.tip] : []), `${w.all}: ${this.env.BASE}/app`].join("\n\n");
    return { month, mail: { from: from(this.env, f.lang), to: [f.email], reply_to: TRY.email, subject: `${r.subject} ${name}`, text } };
  }
  mark(id, s) { this.sql.exec("UPDATE out SET status=? WHERE id=?", s, id); }
  smsLeft(n) { return this.one("SELECT count(*) n FROM out WHERE channel='sms' AND status IN('sent','test') AND sent>?", n - DAY).n < SMS_DAY; }
  async compose(f, c, o) {
    const t = T[lang(c.lang)];
    if (o.channel === "sms") return { to: c.phone, message: sms(t.missed, f.smsName || f.name) };
    if (o.kind.startsWith("owner")) {
      const w = T[lang(f.lang)].own, who = c.name || c.phone || c.email, rows = [[w.name, c.name], [w.phone, c.phone], [w.email, c.email]].filter((r) => r[1]).map((r) => r.join(": ")).join("\n");
      const [head, tail = o.kind === "owner" ? c.note : o.body] = w[o.kind];
      return { from: from(this.env, f.lang), to: [f.email], ...(c.email ? { reply_to: c.email } : {}), subject: line(`${head}: ${who}`, 150), text: `${rows}\n\n${tail}\n\n${w.all}: ${this.env.BASE}/app` };
    }
    const key = `${this.env.BASE}/stop/${f.slug}/${c.id}/${await sign(this.env, `stop:${f.slug}:${c.id}`)}?l=${lang(c.lang)}`;
    const body = o.kind === "lead" ? [t.lead] : o.kind === "review" ? [t.review, f.review, t.fix] : [t[o.kind]];
    const subject = o.kind.startsWith("quote") ? t.quoteSubject : t[o.kind + "Subject"], first = c.name.split(/\s+/)[0];
    const quoted = o.kind === "lead" && c.note ? c.note : "";
    const text = [`${t.hi}${first ? " " + first : ""}!`, ...body, `${t.bye}\n${f.name}`, ...(quoted ? [`${t.yours}:\n${quoted}`] : []), ...(o.kind === "lead" ? [] : [`${t.stop} ${key}`])].join("\n\n");
    const P = (s) => `<p style="margin:0 0 16px">${/^https:\/\//.test(s) ? `<a href="${esc(s)}">${esc(s)}</a>` : esc(s)}</p>`;
    const html = `<!DOCTYPE html><html lang="${lang(c.lang)}"><body style="margin:0;font:16px/1.55 Arial,sans-serif;color:#15181c;background:#fff"><div style="max-width:560px;margin:auto;padding:24px 18px">${P(`${t.hi}${first ? " " + first : ""}!`)}${body.map(P).join("")}<p style="margin:0 0 16px">${t.bye}<br><b>${esc(f.name)}</b></p>${quoted ? `<div style="background:#f2f3f5;padding:12px 14px;font-size:14px"><b>${t.yours}</b><br>${esc(quoted).replace(/\n/g, "<br>")}</div>` : ""}${o.kind === "lead" ? "" : `<p style="font-size:13px;color:#59606a;margin-top:28px">${t.stop} <a href="${esc(key)}" style="color:#59606a">${t.stopLink}</a></p>`}</div></body></html>`;
    return { from: `${f.name.replace(/[^\p{L}\p{N} &.\-]/gu, "")} <kund@fabrune.se>`, to: [c.email], reply_to: f.email, subject, text, html, ...(o.kind === "lead" ? {} : { headers: { "List-Unsubscribe": `<${key}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }) };
  }
  async mailLink(f) {
    if (![0, 1, 2].some((i) => this.first(`link:${i}`, DAY))) return; // three a day is plenty
    const w = T[lang(f.lang)].own;
    await this.mail({ from: from(this.env, f.lang), to: [f.email], subject: w.link, text: `${w.linkText}\n\n${this.env.BASE}/app#${f.slug}.${await ownerKey(this.env, f)}\n\n${w.linkNot}` }, crypto.randomUUID());
  }
  // Everything a new firm needs to get going without a phone call.
  async mailWelcome(f) {
    const w = T[lang(f.lang)].own;
    await this.mail({ from: from(this.env, f.lang), to: [f.email], reply_to: TRY.email, subject: w.welcome, text: [fill(w.welcomeText, { firm: f.name }), `${this.env.BASE}/app#${f.slug}.${await ownerKey(this.env, f)}`, ...(f.site ? [w.welcomeSite] : []), w.welcomeEnd].join("\n\n") }, crypto.randomUUID());
  }
  mailFabrune(subject, text) { return this.mail({ from: from(this.env, "sv"), to: [TRY.email], subject, text }, crypto.randomUUID()); }
  mailApproved(f) { return this.mailFabrune(`${line(f.name, 80)} har godkänt sin hemsida`, `${f.name} har läst igenom och godkänt hemsidan.\n\n${this.env.BASE}/site/${f.slug}/\n\nKvar att göra: koppla domänen och sätt företaget i drift.`); }
  mailAlarm(text) { return this.mailFabrune("Något har fastnat i Kundström", `${text}\n\nBe Claude titta på det.`); }
  async mailCode(code) {
    if (![...Array(10).keys()].some((i) => this.first(`code:${i}`, DAY))) return;
    await this.mail({ from: from(this.env, "sv"), to: [TRY.email], subject: "Kod för att lägga in företag", text: `Koden gäller i minst en timme:\n\n${code}\n\nHar du inte bett om koden kan du strunta i det här mejlet.` }, crypto.randomUUID());
  }
  async mail(m, key) {
    if (!this.env.RESEND_API_KEY) throw Object.assign(new Error("RESEND_API_KEY missing"), { permanent: true });
    await call("https://api.resend.com/emails", { Authorization: `Bearer ${this.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": key }, JSON.stringify(m));
  }
  async text(f, m) {
    if (!this.env.ELKS_USER || !this.env.ELKS_PASS || !f.number) throw Object.assign(new Error("46elks not set up"), { permanent: true });
    // 46elks cannot recognise a repeat, so an unclear answer is never retried: better one text too few than two.
    await call("https://api.46elks.com/a1/sms", { Authorization: "Basic " + btoa(`${this.env.ELKS_USER}:${this.env.ELKS_PASS}`), "Content-Type": "application/x-www-form-urlencoded" }, new URLSearchParams({ from: f.number, to: m.to, message: m.message }).toString()).catch((e) => { throw Object.assign(e, { permanent: e.status !== 429 }); });
  }
}
async function call(url, headers, body) {
  const r = await fetch(url, { method: "POST", headers, body, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Object.assign(new Error(`${new URL(url).host} ${r.status}: ${(await r.text()).slice(0, 200)}`), { status: r.status, permanent: r.status >= 400 && r.status < 500 && r.status !== 429 });
  await r.body?.cancel();
}
// The list of firms: one storage for all, holding settings and website texts but no customers.
export class Registry extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.sql = ctx.storage.sql; this.sql.exec("CREATE TABLE IF NOT EXISTS watch(id INTEGER PRIMARY KEY, at INTEGER); CREATE TABLE IF NOT EXISTS firm(slug TEXT PRIMARY KEY, email TEXT, domain TEXT UNIQUE, conf TEXT, changed INTEGER)"); }
  rows(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  one(q, v) { const r = this.rows(q, v)[0]; return r ? { ...JSON.parse(r.conf), slug: r.slug } : null; }
  find(slug) { return this.one("SELECT * FROM firm WHERE slug=?", slug); }
  byDomain(domain) { return this.one("SELECT * FROM firm WHERE domain=?", domain); }
  byEmail(email) { return this.rows("SELECT slug FROM firm WHERE email=?", email).map((r) => r.slug); }
  watched(at) { this.sql.exec("INSERT INTO watch VALUES(1,?) ON CONFLICT(id) DO UPDATE SET at=excluded.at", at); }
  lastWatch() { return this.rows("SELECT at FROM watch")[0]?.at || 0; }
  list() { return this.rows("SELECT * FROM firm ORDER BY slug").map((r) => ({ slug: r.slug, changed: r.changed, ...JSON.parse(r.conf) })); }
  save(slug, f) {
    if (f.domain && this.rows("SELECT 1 FROM firm WHERE domain=? AND slug<>?", f.domain, slug).length) return false;
    this.sql.exec("INSERT INTO firm VALUES(?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET email=excluded.email, domain=excluded.domain, conf=excluded.conf, changed=excluded.changed", slug, f.email, f.domain || null, JSON.stringify(f), Date.now());
    return true;
  }
  remove(slug) { const had = !!this.find(slug); this.sql.exec("DELETE FROM firm WHERE slug=?", slug); return had; }
}
export { sign };
