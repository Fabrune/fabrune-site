// Pure rules: when things are sent, and how input is cleaned. No I/O here, so it is easy to test.
export const TZ = "Europe/Stockholm";
const DAY = 864e5;
export function local(ms, tz = TZ) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(ms).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, wd: p.weekday };
}
// The moment when the local clock shows h:00 on the local date of `ms`. Correct across daylight saving changes.
export function atHour(ms, h, tz = TZ) {
  const l = local(ms, tz), want = Date.UTC(l.y, l.m - 1, l.d, h);
  let t = want;
  for (let i = 0; i < 3; i++) { const x = local(t, tz); t += want - Date.UTC(x.y, x.m - 1, x.d, x.h, x.min); }
  return t;
}
// Swedish public holidays with a fixed date, plus the eves when nobody wants mail from a roofer.
const HOLIDAY = new Set(["1-1", "1-6", "5-1", "6-6", "12-24", "12-25", "12-26", "12-31"]);
// Easter Sunday (Gregorian), as days since 1970.
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1) / DAY;
}
// Good Friday, Easter Monday, Ascension Day, and Midsummer Eve (the Friday between 19 and 25 June).
const moving = (l) => [-2, 1, 39].includes(Date.UTC(l.y, l.m - 1, l.d) / DAY - easter(l.y)) || (l.m === 6 && l.wd === "Fri" && l.d >= 19 && l.d <= 25);
const off = (l) => l.wd === "Sat" || l.wd === "Sun" || HOLIDAY.has(`${l.m}-${l.d}`) || moving(l);
// Reminders and review requests: 10:00 on a working day, n days later.
export function workday(ms, days, tz = TZ) {
  let t = atHour(ms + days * DAY, 10, tz);
  while (off(local(t, tz))) t = atHour(t + DAY, 10, tz);
  return t;
}
// The first working day of the next month, 10:00.
export function monthly(ms, tz = TZ) { const l = local(ms, tz); return workday(Date.UTC(l.y, l.m, 1, 12), 0, tz); }
// A text after a missed call goes at once between 07 and 21, otherwise at 08 the next morning.
export function decent(ms, tz = TZ) {
  const { h } = local(ms, tz);
  if (h >= 7 && h < 21) return ms;
  return atHour(h >= 21 ? ms + DAY : ms, 8, tz);
}
export function phone(s, cc = "46") {
  let p = String(s ?? "").replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (p.startsWith("00")) p = "+" + p.slice(2);
  else if (p.startsWith("0")) p = "+" + cc + p.slice(1);
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : "";
}
// Only mobile numbers can answer a text. Swedish +467[02369], Spanish +346/+347, British +447.
export const mobile = (p) => /^\+(467[02369]\d{7}|34[67]\d{8}|447\d{9})$/.test(p);
export const email = (s) => { const e = String(s ?? "").trim().toLowerCase(); return e.length <= 200 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(e) ? e : ""; };
export const line = (s, n) => String(s ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n);
export const lang = (s, d = "sv") => { const l = String(s ?? "").slice(0, 2).toLowerCase(); return ["sv", "en", "es"].includes(l) ? l : d; };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
