// Fabrune enquiry worker: receives the form on fabrune.se/contact.html,
// sends an automatic welcome e-mail (prices + tailored questions) from jesper@fabrune.se
// and forwards the enquiry to jesper@fabrune.se. E-mail is sent through Resend.
import { SERVICES, KEYWORDS, TIMELINE, GENERAL, CRAFT } from "./content.js";

const ORIGINS = ["https://fabrune.se", "https://www.fabrune.se"];
const LIMIT = { name: 120, company: 160, email: 200, phone: 60, message: 5000, timeline: 60 };
const recent = new Map(); // simple per-isolate limit: max 3 per IP per 10 min

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const oneLine = (s) => String(s ?? "").replace(/[\r\n]+/g, " ").trim();

export function clean(input) {
  const d = {};
  for (const k of Object.keys(LIMIT)) d[k] = String(input?.[k] ?? "").trim().slice(0, LIMIT[k]);
  for (const k of ["name", "company", "email", "phone", "timeline"]) d[k] = oneLine(d[k]);
  const svc = Array.isArray(input?.services) ? input.services : String(input?.services ?? "").split(",");
  d.services = svc.map((s) => String(s).trim()).filter((s) => SERVICES[s]).slice(0, 4);
  d.lang = /^sv/i.test(String(input?.lang ?? "")) ? "sv" : "en";
  d.craft = svc.some((s) => String(s).trim() === "Kundström");
  if (d.craft) { d.services = ["Kundström"]; if (/^es/i.test(String(input?.lang ?? ""))) d.lang = "es"; }
  d.question = !d.craft && !d.services.length && svc.some((s) => String(s).trim() === "Fråga");
  return d;
}

export function validate(d) {
  if (!d.name) return "name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return "email";
  if (d.message.length < 2) return "message";
  return null;
}

function craftWelcome(d) {
  const c = CRAFT[d.lang], first = d.name.split(/\s+/)[0], hi = { sv: "Hej", en: "Hi", es: "¡Hola" }[d.lang], ps = c.p.map((x) => x.replace("{p}", c.price));
  const text = [`${hi} ${first}!`, ...ps, c.q.map((x, i) => `${i + 1}. ${x}`).join("\n"), `${c.bye}\nJesper\nFabrune · https://fabrune.se · jesper@fabrune.se`, `--- ${c.yours} ---\n${d.message}`].join("\n\n");
  const P = (x) => `<p style="margin:0 0 16px">${esc(x)}</p>`;
  const html = `<!DOCTYPE html><html lang="${d.lang}"><body style="margin:0;font:16px/1.55 Arial,sans-serif;color:#0e1116;background:#fff"><div style="max-width:580px;margin:auto;padding:24px 18px">${P(`${hi} ${first}!`)}${ps.map(P).join("")}<ol style="margin:0 0 20px;padding-left:22px">${c.q.map((x) => `<li style="margin:0 0 6px">${esc(x)}</li>`).join("")}</ol><p style="margin:0 0 20px">${c.bye}<br><b>Jesper</b><br>Fabrune · <a href="https://fabrune.se">fabrune.se</a> · <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p><div style="background:#f3f4f6;padding:12px 14px;font-size:14px"><b>${c.yours}</b><br>${esc(d.message).replace(/\n/g, "<br>")}</div></div></body></html>`;
  return { subject: c.subject.replace("{n}", () => first), text, html };
}

// The Swedish contact page sends "Fråga": a short confirmation without prices, for people who only ask or answer something.
function questionWelcome(d) {
  const first = d.name.split(/\s+/)[0];
  const ps = [`Hej ${first}!`, "Tack för ditt meddelande. Det har kommit fram och du får svar på mejl. Vill du lägga till något kan du svara direkt på det här mejlet."];
  const sign = ["Vänliga hälsningar", "Jesper Holmström", "Fabrune · jesper@fabrune.se"];
  return { subject: "Tack, ditt meddelande har kommit fram", text: [...ps, sign.join("\n"), `--- Ditt meddelande ---\n${d.message}`].join("\n\n"),
    html: `<!DOCTYPE html><html lang="sv"><body style="margin:0;font:16px/1.55 Arial,sans-serif;color:#14263a;background:#fff"><div style="max-width:580px;margin:auto;padding:24px 18px">${ps.map((x) => `<p style="margin:0 0 16px">${esc(x)}</p>`).join("")}<p style="margin:0 0 20px">${sign.map(esc).join("<br>")}</p><div style="background:#f3f4f6;padding:12px 14px;font-size:14px"><b>Ditt meddelande</b><br>${esc(d.message).replace(/\n/g, "<br>")}</div></div></body></html>` };
}

export function welcome(d) {
  if (d.question) return questionWelcome(d);
  if (d.craft) return craftWelcome(d);
  const L = d.lang, sv = L === "sv";
  const first = d.name.split(/\s+/)[0];
  const picked = d.services.length ? d.services : null;
  const names = picked ? picked.map((s) => SERVICES[s][L].title) : [];
  const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + (sv ? " och " : " and ") + a.at(-1));

  const subject = sv
    ? `Tack för din förfrågan, ${first}! Priser och nästa steg från Fabrune`
    : `Thanks for your enquiry, ${first}! Prices and next steps from Fabrune`;

  const intro = sv
    ? `Tack för att du hörde av dig till Fabrune${picked ? ` om ${list(names)}` : ""}. Jag har fått din förfrågan och återkommer personligen inom en arbetsdag.`
    : `Thanks for contacting Fabrune${picked ? ` about ${list(names)}` : ""}. I have received your enquiry and will get back to you personally within one working day.`;
  const tl = TIMELINE[d.timeline]?.[L] ?? "";
  const priceIntro = sv
    ? "Här är våra priser så att du får en första bild. Det slutliga priset står alltid i offerten, efter att vi förstått projektet."
    : "Here are our prices so you get a first idea. The final price is always in the proposal, once we understand the project.";

  // Questions: per service, plus keyword-based extras, without duplicates.
  const sections = (picked ?? []).map((s) => SERVICES[s][L]);
  const extras = KEYWORDS.filter((k) => k.re.test(d.message)).map((k) => k[L]);
  const questions = [...new Set([...(picked ? sections.flatMap((s) => s.questions) : GENERAL[L]), ...extras])].slice(0, 10);

  const qHead = sv ? "Frågor som hjälper mig ge ett skarpt förslag" : "Questions that help me write a sharp proposal";
  const qText = sv
    ? "Svara gärna direkt på det här mejlet. Det räcker med korta svar, och hoppa över det som inte passar."
    : "Just reply to this e-mail. Short answers are fine, and skip anything that does not fit.";
  const vat = sv ? "Alla priser exkl. moms." : "All prices excl. VAT.";
  const overviewHead = sv ? "Våra tjänster, från-priser" : "Our services, starting prices";
  const sign = sv ? "Vänliga hälsningar" : "Best regards";
  const ps = sv ? "PS. Ingenting är bindande förrän du säger ja till en offert." : "PS. Nothing is binding until you say yes to a proposal.";
  const yours = sv ? "Din förfrågan" : "Your enquiry";

  // ---- plain text ----
  const t = [];
  t.push(`${sv ? "Hej" : "Hi"} ${first},`, "", intro);
  if (tl) t.push("", tl);
  t.push("", priceIntro);
  if (picked) {
    for (const s of sections) {
      t.push("", `${s.title.toUpperCase()} (${s.rate})`);
      for (const [n, p, x] of s.packages) t.push(`- ${n}: ${p}. ${x}`);
      if (s.extra) t.push(s.extra);
    }
  } else {
    t.push("", overviewHead.toUpperCase());
    for (const s of Object.values(SERVICES)) t.push(`- ${s[L].title}: ${s[L].packages[0][1]}${sv ? " och uppåt" : " and up"} (${s[L].rate})`);
  }
  t.push(vat, "", qHead.toUpperCase(), qText);
  questions.forEach((q, i) => t.push(`${i + 1}. ${q}`));
  t.push("", ps, "", sign, "Jesper", "Fabrune · https://fabrune.se · jesper@fabrune.se", "", `--- ${yours} ---`, d.message);
  const text = t.join("\n");

  // ---- HTML ----
  const lime = "#c6f432", ink = "#0e1116";
  const p = (s, st = "") => `<p style="margin:0 0 14px;line-height:1.55;${st}">${esc(s)}</p>`;
  const h = (s) => `<h2 style="margin:26px 0 10px;font-size:17px;color:${ink}">${esc(s)}</h2>`;
  const table = (s) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 6px">` +
    s.packages.map(([n, pr, x]) => `<tr><td style="padding:9px 0;border-bottom:1px solid #e6e8ec;vertical-align:top"><b>${esc(n)}</b><br><span style="color:#5b6270;font-size:14px">${esc(x)}</span></td><td style="padding:9px 0 9px 12px;border-bottom:1px solid #e6e8ec;text-align:right;white-space:nowrap;vertical-align:top;font-weight:700">${esc(pr)}</td></tr>`).join("") +
    `</table><p style="margin:0 0 4px;color:#5b6270;font-size:13px">${sv ? "Timpris" : "Hourly rate"}: ${esc(s.rate)}</p>` + (s.extra ? `<p style="margin:6px 0 0;font-size:14px">${esc(s.extra).replace(/(https:\/\/\S+)/, '<a href="$1" style="color:#3b6d00">$1</a>')}</p>` : "");
  let body = `<p style="margin:0 0 14px">${sv ? "Hej" : "Hi"} ${esc(first)},</p>` + p(intro) + (tl ? p(tl) : "") + p(priceIntro);
  if (picked) for (const s of sections) body += h(s.title) + table(s);
  else body += h(overviewHead) + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">` +
    Object.values(SERVICES).map((s) => `<tr><td style="padding:9px 0;border-bottom:1px solid #e6e8ec"><b>${esc(s[L].title)}</b></td><td style="padding:9px 0;border-bottom:1px solid #e6e8ec;text-align:right;font-weight:700;white-space:nowrap">${sv ? "från" : "from"} ${esc(s[L].packages[0][1].replace(/^(från|from) /, ""))}</td></tr>`).join("") + `</table>`;
  body += `<p style="margin:8px 0 0;color:#5b6270;font-size:13px">${vat}</p>`;
  body += `<div style="margin:26px 0 0;padding:18px 20px;background:#f4fbe0;border-left:4px solid ${lime};border-radius:6px"><h2 style="margin:0 0 6px;font-size:17px">${esc(qHead)}</h2>${p(qText, "color:#3d4450;font-size:14px")}<ol style="margin:0;padding-left:20px;line-height:1.55">${questions.map((q) => `<li style="margin:0 0 6px">${esc(q)}</li>`).join("")}</ol></div>`;
  body += `<p style="margin:22px 0 14px;line-height:1.55">${esc(ps)}</p><p style="margin:0;line-height:1.5">${sign}<br><b>Jesper</b><br>Fabrune · <a href="https://fabrune.se" style="color:#3b6d00">fabrune.se</a> · <a href="mailto:jesper@fabrune.se" style="color:#3b6d00">jesper@fabrune.se</a></p>`;
  body += `<div style="margin:28px 0 0;padding:14px 16px;background:#f5f6f8;border-radius:6px;font-size:13px;color:#5b6270"><b>${esc(yours)}</b><br>${esc(d.message).replace(/\n/g, "<br>")}</div>`;
  const html = `<!DOCTYPE html><html lang="${L}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>` +
    `<body style="margin:0;padding:0;background:#eef0f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Arial,sans-serif;color:${ink};font-size:15px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:10px;overflow:hidden">` +
    `<tr><td style="background:${ink};padding:20px 28px"><span style="color:#fff;font-weight:800;letter-spacing:.18em;font-size:16px">FABRUNE</span><span style="color:${lime};font-size:13px;margin-left:10px">Make business move.</span></td></tr>` +
    `<tr><td style="padding:28px">${body}</td></tr></table></td></tr></table></body></html>`;
  return { subject, text, html };
}

export function notify(d, w) {
  const rows = [["Name", d.name], ["Company", d.company || "-"], ["E-mail", d.email], ["Phone", d.phone || "-"],
    ["Services", d.services.join(", ") || (d.question ? "Fråga" : "Not sure yet")], ["Timeline", d.timeline || "-"], ["Language", d.lang]];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nProject:\n${d.message}\n\n--- Welcome e-mail sent automatically: "${w.subject}" ---\nReply to this e-mail to answer the customer directly.`;
  return { subject: `Enquiry: ${d.services.join(", ") || (d.question ? "Fråga" : "Not sure yet")} (${d.name})`, text };
}

async function send(env, msg) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  });
  if (!r.ok) throw new Error(`resend ${r.status}: ${await r.text()}`);
}

function cors(origin) {
  return { "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0], "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
}
const json = (o, status, origin) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
    if (req.method !== "POST") return json({ ok: false, error: "method" }, 405, origin);
    if (!ORIGINS.includes(origin) && !(env.ALLOW_ORIGIN && origin === env.ALLOW_ORIGIN)) return json({ ok: false, error: "origin" }, 403, origin);

    let input;
    try { input = await req.json(); } catch { return json({ ok: false, error: "json" }, 400, origin); }
    // Bots: honeypot ticked or form sent faster than 3 seconds after loading. Pretend success.
    if (input.botcheck || Number(input.elapsed) < 3000) return json({ ok: true }, 200, origin);

    const ip = req.headers.get("CF-Connecting-IP") || "?", now = Date.now();
    const hits = (recent.get(ip) || []).filter((x) => now - x < 600000);
    if (hits.length >= 3) return json({ ok: false, error: "rate" }, 429, origin);
    recent.set(ip, [...hits, now]);

    const d = clean(input), bad = validate(d);
    if (bad) return json({ ok: false, error: bad }, 400, origin);

    const owner = env.OWNER_EMAIL || "jesper@fabrune.se";
    const from = env.FROM || "Jesper på Fabrune <jesper@fabrune.se>";
    const w = welcome(d), n = notify(d, w);
    // Enquiry to Jesper first: if that fails, the visitor gets an error and can e-mail instead.
    try {
      await send(env, { from: env.NOTIFY_FROM || `fabrune.se <${owner}>`, to: [owner], reply_to: d.email, subject: n.subject, text: n.text });
    } catch (e) {
      console.error(String(e));
      return json({ ok: false, error: "send" }, 502, origin);
    }
    // Welcome e-mail. If only this fails, Jesper already has the enquiry, so the visitor still sees success.
    try {
      await send(env, { from, to: [d.email], reply_to: owner, subject: w.subject, text: w.text, html: w.html });
    } catch (e) {
      console.error(String(e));
      await send(env, { from: `fabrune.se <${owner}>`, to: [owner], subject: `Welcome e-mail FAILED for ${d.email}`, text: String(e) }).catch(() => {});
    }
    return json({ ok: true }, 200, origin);
  },
};
