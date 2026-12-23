// node _build/test_guides.mjs  -> runs the code that is printed in the guides (_build/guides/code/).
// Google's services are simulated here, so this checks the logic, not Google's side.
import vm from "node:vm";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const code = f => readFileSync(new URL(`guides/code/${f}`, import.meta.url), "utf8");
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

// Automatic reply to a Google Form
{
  const mails = [], warnings = [];
  const g = vm.createContext({ MailApp: { sendEmail: m => mails.push(m) }, console: { warn: m => warnings.push(m) } });
  vm.runInContext(code("form-auto-reply.gs"), g);
  g.sendAutoReply({ namedValues: { Name: ["Anna"], Email: [" anna@example.com "] } });
  assert.equal(mails[0].to, "anna@example.com");
  assert.equal(mails[0].subject, "Thanks for your message, Anna");
  assert.match(mails[0].body, /^Hi Anna,\n\nThank you/);
  g.sendAutoReply({ namedValues: { Email: ["bo@example.com"] } });
  assert.match(mails[1].body, /^Hi there,/);
  g.sendAutoReply({ namedValues: { Email: ["a@b.com, c@d.com"] } });
  g.sendAutoReply({ namedValues: { "E-mail address": ["bo@example.com"] } });
  assert.equal(mails.length, 2);
  assert.match(warnings[1], /E-mail address/);
}

// Reminders by date, after and before
{
  const day = n => { const d = new Date(); d.setHours(15); d.setDate(d.getDate() + n); return d; };
  const run = (src, rows) => {
    const mails = [], data = [["Name", "Email", "Date", "What", "Paid", "Reminded"], ...rows];
    const sheet = { getDataRange: () => ({ getValues: () => data.map(r => [...r]) }), getRange: (r, c) => ({ setValue: v => { data[r - 1][c - 1] = v; } }) };
    const g = vm.createContext({ Date, MailApp: { sendEmail: m => mails.push(m.to) }, SpreadsheetApp: { getActive: () => ({ getSheetByName: () => sheet }) } });
    vm.runInContext(src, g);
    g.sendReminders();
    const first = [...mails];
    g.sendReminders();
    assert.equal(mails.length, first.length, "nobody is reminded twice");
    return first;
  };
  const after = code("date-reminders.gs");
  assert.deepEqual(run(after, [
    ["A", "due3", day(-3), "Invoice 1", "", ""], ["B", "due2", day(-2), "Invoice 2", "", ""], ["C", "missed", day(-9), "Invoice 3", "", ""],
    ["D", "paid", day(-9), "Invoice 4", "yes", ""], ["E", "text", "2026-12-01", "Invoice 5", "", ""], ["", "", "", "", "", ""],
  ]), ["due3", "missed"]);
  const old = /    var daysLate[^\n]*\n    if \(daysLate[^\n]*\n/;
  assert.match(after, old);
  const before = after.replace(old, code("date-reminders-before.gs")).replace("var DAYS_AFTER = 3;", "var DAYS_BEFORE = 1;");
  assert.deepEqual(run(before, [
    ["A", "tomorrow", day(1), "x", "", ""], ["B", "today", day(0), "x", "", ""], ["C", "in2", day(2), "x", "", ""], ["D", "past", day(-1), "x", "", ""],
  ]), ["tomorrow", "today"]);
}

// Game loop: same speed and same jump on every screen
{
  const play = (hz, seconds, jump) => {
    let cb, now = 1000;
    const g = vm.createContext({ Math, canvas: { width: 1, height: 1 }, ctx: { clearRect() {}, fillRect() {} }, requestAnimationFrame: f => { cb = f; } });
    vm.runInContext(`${code("loop-game.js")};${code("loop-fixed.js")};globalThis.p=player;globalThis.top=0;const step=update;update=dt=>{step(dt);top=Math.min(top,player.y)}`, g);
    if (jump) g.p.vy = -900;
    for (let i = 0; i <= seconds * hz; i++) { const f = cb; f(now); now += 1000 / hz; }
    return { x: g.p.x, top: -g.top };
  };
  const ref = play(60, 2, true);
  near(ref.x, 600, 5);
  for (const hz of [30, 75, 120, 144, 240]) { const r = play(hz, 2, true); near(r.x, ref.x, 5); assert.equal(r.top.toFixed(3), ref.top.toFixed(3)); }
  // The jump heights in the article: multiplying by the frame time only
  const top = hz => { let y = 0, vy = -900, m = 0; do { vy += 2400 / hz; y += vy / hz; m = Math.min(m, y); } while (y < 0); return Math.round(-m); };
  const page = readFileSync(new URL("guides/javascript-game-loop-fixed-timestep.html", import.meta.url), "utf8");
  for (const hz of [30, 60, 144]) assert.ok(page.includes(`<td>${hz} Hz</td><td>${top(hz)} pixels</td>`), `jump at ${hz} Hz should be ${top(hz)}`);
}

// CrazyGames SDK: works with the SDK, without it, and on another website
{
  const start = async sdk => {
    const calls = [], g = vm.createContext({ window: sdk ? { CrazyGames: { SDK: { init: async () => {}, environment: sdk, game: { gameplayStart: () => calls.push("start"), gameplayStop: () => calls.push("stop") } } } } : {} });
    vm.runInContext(code("crazygames-sdk.js"), g);
    await g.startSdk(); g.roundStarts(); g.roundStops();
    return calls;
  };
  assert.deepEqual(await start("crazygames"), ["start", "stop"]);
  assert.deepEqual(await start("disabled"), []);
  assert.deepEqual(await start(null), []);
}
console.log("guides: all code examples ok");
