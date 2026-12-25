// What a firm looks like, and the check every firm passes before it is saved. Pure, so it is easy to test.
import { email, phone, line, mobile } from "./rules.js";

const text = (s, n) => String(s ?? "").replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n);
const web = (s) => { try { const u = new URL(String(s)); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
export const IMAGE = /^[a-z0-9-]{1,40}\.(jpg|webp|png)$/;
// Names given to pictures that the firm uploads itself.
export const OWN_IMAGE = /^b[0-9a-f]{20}\.jpg$/;
export const SLUG = /^[a-z0-9][a-z0-9-]{1,39}$/;
// Contrast between a colour and white. Buttons carry white text, so 4.5 is the least that can be read.
export function contrast(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

export function check(b) {
  const bad = [], x = b && typeof b === "object" ? b : {}, need = (ok, what) => { if (!ok) bad.push(what); };
  const f = { name: line(x.name, 80), email: email(x.email), lang: ["sv", "en", "es"].includes(x.lang) ? x.lang : "sv", live: x.live === true, sms: x.sms === true,
    review: x.review ? web(x.review) : "", number: x.number ? phone(x.number, x.cc) : "", domain: String(x.domain ?? "").trim().toLowerCase().replace(/^www\./, ""),
    keyVersion: Number.isInteger(x.keyVersion) && x.keyVersion > 0 ? x.keyVersion : 1, origins: (Array.isArray(x.origins) ? x.origins : []).map(web).map((o) => o && new URL(o).origin) };
  if (Number.isInteger(x.approved) && x.approved > 0) f.approved = x.approved; // when the firm said yes to its website
  if (x.smsName) f.smsName = line(x.smsName, 40);
  if (x.cc) f.cc = String(x.cc);
  if (x.tz) f.tz = String(x.tz);
  need(f.name, "name"); need(f.email, "email"); need(!x.review || f.review, "review: must start with https://");
  need(!x.number || f.number, "number"); need(!f.sms || mobile(f.number), "number: sms needs a mobile number");
  need(f.origins.every(Boolean), "origins"); need(!f.cc || /^[1-9]\d{0,2}$/.test(f.cc), "cc");
  need(!f.domain || /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(f.domain), "domain: write it like example.se");
  if (f.tz) try { new Intl.DateTimeFormat("sv", { timeZone: f.tz }); } catch { bad.push("tz"); }
  if (x.site) f.site = site(x.site, f, need);
  need(!f.domain || f.site, "site: a domain needs a site");
  return { ok: !bad.length, errors: bad, firm: f };
}

function site(s, f, need) {
  const list = (v, n) => (Array.isArray(v) ? v : []).slice(0, n), img = (v, what) => { const i = String(v ?? ""); need(!i || IMAGE.test(i), `${what}: "${i}"`); return i; };
  const o = { accent: String(s.accent || "#a83a25").toLowerCase(), headline: line(s.headline, 90), lead: line(s.lead, 260), hero: img(s.hero, "hero"), heroAlt: line(s.heroAlt, 160), notice: line(s.notice, 160),
    phone: s.phone ? phone(s.phone, f.cc) : "", email: s.email ? email(s.email) : f.email, orgnr: line(s.orgnr, 30), address: line(s.address, 160), about: text(s.about, 1500),
    facts: list(s.facts, 8).map((v) => line(v, 80)).filter(Boolean), areas: list(s.areas, 30).map((v) => line(v, 50)).filter(Boolean),
    services: list(s.services, 10).map((v) => ({ title: line(v?.title, 60), text: line(v?.text, 300) })),
    jobs: list(s.jobs, 12).map((v) => ({ img: img(v?.img, "jobs"), alt: line(v?.alt, 160), text: line(v?.text, 160) })),
    reviews: list(s.reviews, 6).map((v) => ({ text: line(v?.text, 500), name: line(v?.name, 60), source: web(v?.source) })) };
  need(/^#[0-9a-f]{6}$/.test(o.accent) && contrast(o.accent) >= 4.5, "accent: a dark enough #rrggbb");
  need(o.headline, "headline"); need(!s.phone || o.phone, "site phone"); need(!s.email || o.email, "site email"); need(!o.hero || o.heroAlt, "heroAlt");
  need(o.services.every((v) => v.title), "services: title"); need(o.jobs.every((v) => v.img && v.alt), "jobs: img and alt");
  // A review must be traceable to where the customer wrote it. Invented reviews are illegal.
  need(o.reviews.every((v) => v.text && v.name && v.source), "reviews: text, name and an https source");
  // The law on e-commerce asks for these on a live business site.
  need(!f.domain || (o.orgnr && o.address), "orgnr and address are needed before the site gets its domain");
  return o;
}

export const pictures = (s) => (s ? [...new Set([s.hero, ...s.jobs.map((j) => j.img)].filter(Boolean))] : []);
// What the firm may change on its own. Everything else (domain, sending, the notice line) belongs to Fabrune.
const MINE = ["accent", "headline", "lead", "hero", "heroAlt", "phone", "email", "orgnr", "address", "about", "facts", "areas", "services", "jobs", "reviews"];
const WHY = [[/^headline/, "headline"], [/^accent/, "accent"], [/phone/, "phone"], [/email/, "email"], [/^(heroAlt|jobs)/, "alt"], [/^services/, "service"], [/^reviews/, "source"], [/^review:/, "review"], [/^orgnr/, "org"]];
export function change(f, b) {
  const x = b && typeof b === "object" ? b : {}, s = { ...f.site };
  for (const k of MINE) if (k in x) s[k] = x[k];
  const r = check({ ...f, site: s, ...("review" in x ? { review: x.review } : {}) });
  return r.ok ? r : { ok: false, error: WHY.find(([re]) => re.test(r.errors[0]))?.[1] || "server" };
}

// Made-up firm for trying the live engine. "only": customer mail goes to its own address and nobody else.
export const TRY = { name: "Exempeltak", email: "jesper@fabrune.se", origins: ["https://fabrune.se"], lang: "sv", live: true, only: true, sms: false, review: "https://fabrune.se/demo/tak/",
  site: { accent: "#a83a25", headline: "Nytt tak på villan, med fast pris", lead: "Vi lägger om, lagar och besiktar tak i Halland. Beskriv ditt tak, så återkommer vi med en offert.", hero: "", heroAlt: "", notice: "Exempel från Fabrune. Exempeltak är ett påhittat företag.", phone: "+46701740605", email: "jesper@fabrune.se", orgnr: "", address: "",
    about: "Här berättar företaget kort om sig självt: vilka som gör jobbet, hur länge de har hållit på och hur ett takbyte går till.", facts: ["Här står garantier", "Här står försäkring"], areas: ["Halmstad", "Falkenberg", "Laholm"],
    services: [{ title: "Takbyte", text: "Vi river, lägger ny underlagspapp och läkt och avslutar med pannor eller plåt." }, { title: "Läckor", text: "Vi letar upp felet, tätar och visar med bilder vad som är gjort." }, { title: "Besiktning", text: "Du får ett protokoll med bilder och vet vad som behöver göras nu och vad som kan vänta." }], jobs: [], reviews: [] } };
