// Pure rules: when a reminder is due, and how settings are cleaned. No I/O here, so it is easy to test.
import { DEFAULTS, LANGS } from "./texts.js";
export const DAY = 864e5, HOUR = 10, MAX_STEPS = 3, SKIP_TAG = "no-reminder";
export function local(ms, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(ms).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, wd: p.weekday };
}
// The moment when the local clock shows h:00 on the local date of `ms`. Correct across daylight saving changes.
export function atHour(ms, h, tz) {
  const l = local(ms, tz), want = Date.UTC(l.y, l.m - 1, l.d, h);
  let t = want;
  for (let i = 0; i < 3; i++) { const x = local(t, tz); t += want - Date.UTC(x.y, x.m - 1, x.d, x.h, x.min); }
  return t;
}
export const weekend = (ms, tz) => ["Sat", "Sun"].includes(local(ms, tz).wd);
// The next daily run: 10:00 in the shop's own time.
export function nextRun(ms, tz) {
  const t = atHour(ms, HOUR, tz);
  return t > ms ? t : atHour(t + DAY, HOUR, tz);
}
// The day reminder number `sent + 1` goes out, counted from the last invoice email, whoever sent it. Null when there are none left.
export function dueAt(lastEmail, sent, s, tz) {
  const step = s.steps[sent];
  if (!step) return null;
  let t = atHour(atHour(lastEmail, 12, tz) + step.days * DAY, HOUR, tz);
  while (s.weekdays && weekend(t, tz)) t = atHour(t + DAY, HOUR, tz);
  return t;
}
export const line = (s, n) => String(s ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
const block = (s, n) => String(s ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, n);
export const lang = (s) => { const l = String(s ?? "").slice(0, 2).toLowerCase(); return LANGS.includes(l) ? l : "en"; };
export const defaults = (l) => ({ enabled: false, weekdays: true, steps: DEFAULTS[l].map((s) => ({ ...s })) });
// Returns { settings } or { error: "steps" | "days" | "text" }.
export function clean(b) {
  if (!Array.isArray(b?.steps) || !b.steps.length || b.steps.length > MAX_STEPS) return { error: "steps" };
  const steps = b.steps.map((s) => ({ days: Number(s?.days), subject: line(s?.subject, 150), message: block(s?.message, 2000) }));
  if (steps.some((s) => !Number.isInteger(s.days) || s.days < 1 || s.days > 60)) return { error: "days" };
  if (steps.some((s) => !s.subject || !s.message)) return { error: "text" };
  return { settings: { enabled: b.enabled === true, weekdays: b.weekdays !== false, steps } };
}
export const fill = (t, v) => t.replace(/\{(order|shop)\}/g, (_, k) => v[k]);
export const shopDomain = (s) => /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(String(s ?? "")) ? s : "";
