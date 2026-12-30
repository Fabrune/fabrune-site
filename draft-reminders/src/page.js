// The settings page inside Shopify's admin. It holds no shop data itself: everything is fetched with a signed ID token.
import { UI, DEFAULTS } from "./texts.js";
import { MAX_STEPS } from "./rules.js";
const NAMES = { en: "English", sv: "Svenska", es: "Español", fr: "Français", de: "Deutsch" };
export function page(shop, locale, apiKey) {
  const l = UI[String(locale).slice(0, 2).toLowerCase()] ? String(locale).slice(0, 2).toLowerCase() : "en", t = UI[l];
  const data = JSON.stringify({ t, texts: DEFAULTS, names: NAMES, max: MAX_STEPS, l }).replace(/</g, "\\u003c");
  return new Response(`<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${t.title}</title><meta name="shopify-api-key" content="${String(apiKey || "").replace(/[^\w-]/g, "")}">
<script src="https://cdn.shopify.com/shopifycloud/app-bridge.js"></script>
<script src="https://cdn.shopify.com/shopifycloud/polaris-2.js"></script></head>
<body><s-page heading="${t.title}"><s-button slot="primary-action" variant="primary" id="save" disabled>${t.save}</s-button>
<div id="top"><s-spinner accessibilityLabel="${t.loading}"></s-spinner></div><div id="form"></div><div id="list"></div></s-page>
<script type="application/json" id="data">${data}</script><script>(${client})()</script></body></html>`, { headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": `frame-ancestors ${shop ? `https://${shop} https://admin.shopify.com` : "'none'"};` } });
}
// Runs in the browser.
function client() {
  const { t, texts, names, max, l } = JSON.parse(document.getElementById("data").textContent), $ = (id) => document.getElementById(id);
  // Everything is built as elements, never as HTML text, so a draft order's name can not become code.
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...kids); return e; };
  let s, picked = l;
  const call = async (body, again) => {
    const r = await fetch("/api/state" + location.search, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + await shopify.idToken(), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    return r.status === 401 && !again ? call(body, true) : r.json();
  };
  const banner = (heading, tone, text) => $("top").replaceChildren(el("s-banner", { heading, tone }, text || ""));
  const status = () => s.enabled ? banner(t.on, "success", t.onText) : banner(t.off, "info", t.offText);
  const field = (tag, step, k, label, more = {}) => { const f = el(tag, { label, value: step[k], ...more, oninput: () => { step[k] = f.value; }, onchange: () => { step[k] = f.value; } }); return f; };
  const check = (k, label) => { const f = el("s-checkbox", { label, checked: s[k], onchange: () => { s[k] = f.checked; } }); return f; };
  const form = () => {
    const select = el("s-select", { label: t.language, value: picked, onchange: () => { picked = select.value; } }, ...Object.entries(names).map(([v, n]) => el("s-option", { value: v }, n)));
    $("form").replaceChildren(
      el("s-section", {}, el("s-stack", { gap: "base" }, check("enabled", t.enable), check("weekdays", t.weekdays))),
      ...s.steps.map((step, i) => el("s-section", { heading: `${t.step} ${i + 1}` }, el("s-stack", { gap: "base" },
        field("s-number-field", step, "days", t.days, { min: 1, max: 60, step: 1 }), field("s-text-field", step, "subject", t.subject, { maxLength: 150 }), field("s-text-area", step, "message", t.message, { rows: 4, maxLength: 2000 }),
        ...(s.steps.length > 1 ? [el("s-button", { tone: "critical", onclick: () => { s.steps.splice(i, 1); form(); } }, t.remove)] : [])))),
      el("s-section", {}, el("s-stack", { gap: "base" },
        ...(s.steps.length < max ? [el("s-button", { onclick: () => { const last = texts[picked][texts[picked].length - 1]; s.steps.push({ ...last }); form(); } }, t.add)] : []),
        select, el("s-button", { onclick: () => { s.steps = texts[picked].map((x) => ({ ...x })); form(); } }, t.use), el("s-paragraph", {}, t.help))));
  };
  const show = (r) => {
    s = r.settings; status(); form();
    const date = (ms) => new Intl.DateTimeFormat(l, { dateStyle: "medium", timeZone: r.tz }).format(ms), cell = (x) => el("s-table-cell", {}, String(x));
    const state = (d) => d.state === "next" ? date(d.next) : t[{ done: "done", skipped: "skipped", problem: "problem" }[d.state]];
    $("list").replaceChildren(
      el("s-section", { heading: t.results }, el("s-paragraph", {}, `${t.sentCount}: ${r.sent}`), el("s-paragraph", {}, `${t.paidCount}: ${r.paid}. ${t.paidHelp}`)),
      el("s-section", { heading: t.waiting }, r.list.length ? el("s-table", {}, el("s-table-header-row", {}, ...[t.order, t.sent, t.next].map((x) => el("s-table-header", {}, x))), el("s-table-body", {}, ...r.list.map((d) => el("s-table-row", {}, cell(d.name), cell(d.sent), cell(state(d)))))) : el("s-paragraph", {}, t.none), el("s-paragraph", {}, t.skip)));
    $("save").removeAttribute("disabled");
  };
  $("save").addEventListener("click", async () => {
    $("save").setAttribute("disabled", "");
    try {
      const r = await call({ ...s, steps: s.steps.map((x) => ({ ...x, days: x.days === "" ? 0 : Number(x.days) })) });
      if (r.error) banner({ steps: t.steps, days: t.daysError, text: t.text }[r.error] || t.failed, "critical"); else { show(r); shopify.toast.show(t.saved); }
    } catch { banner(t.failed, "critical"); }
    $("save").removeAttribute("disabled");
  });
  call().then((r) => r.error ? banner(t.failed, "critical") : show(r)).catch(() => banner(t.failed, "critical"));
}
