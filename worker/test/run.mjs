// node worker/test/run.mjs [outdir]  -> runs checks and writes preview e-mails as HTML
import worker, { clean, welcome } from "../src/index.js";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";

const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const sent = [];
globalThis.fetch = async (url, o) => { sent.push(JSON.parse(o.body)); return new Response("{}", { status: 200 }); };
const env = { RESEND_API_KEY: "test" };
const post = (body, origin = "https://fabrune.se", ip = "1.1.1.1") => worker.fetch(new Request("https://x/", { method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json", "CF-Connecting-IP": ip }, body: JSON.stringify(body) }), env);
const base = { name: "Anna Svensson", email: "anna@example.se", company: "Exempel AB", message: "Vi vill automatisera fakturor från Fortnox och få en AI-chatbot på sajten.", services: ["Automation & AI"], timeline: "As soon as possible", lang: "sv-SE", elapsed: 9000 };

let r = await post(base); assert.equal(r.status, 200); assert.equal(sent.length, 2);
assert.deepEqual(sent[0].to, ["jesper@fabrune.se"]); assert.equal(sent[0].reply_to, "anna@example.se");
assert.deepEqual(sent[1].to, ["anna@example.se"]); assert.equal(sent[1].reply_to, "jesper@fabrune.se");
assert.match(sent[1].text, /24 900 kr/); assert.match(sent[1].text, /fakturor eller verifikationer/); assert.match(sent[1].text, /bråttom/);
sent.length = 0; r = await post({ ...base, botcheck: true }, undefined, "2.2.2.2"); assert.equal(r.status, 200); assert.equal(sent.length, 0);
r = await post({ ...base, elapsed: 500 }, undefined, "2.2.2.2"); assert.equal(sent.length, 0);
r = await post(base, "https://evil.example", "3.3.3.3"); assert.equal(r.status, 403);
r = await post({ ...base, email: "nope" }, undefined, "4.4.4.4"); assert.equal(r.status, 400);
for (let i = 0; i < 3; i++) await post(base, undefined, "5.5.5.5");
r = await post(base, undefined, "5.5.5.5"); assert.equal(r.status, 429);
const x = welcome(clean({ ...base, name: "<b>Evil</b>", message: "<script>alert(1)</script>" }));
assert.ok(!x.html.includes("<script>alert")); assert.ok(!x.html.includes("<b>Evil"));
assert.equal(clean({ ...base, services: ["Hack", "Web development"] }).services.join(), "Web development");
for (const [l, re] of [["sv", /Allt sköts på mejl[\s\S]*Google-företagsprofil/], ["en-GB", /handled by email/], ["es-ES", /^¡Hola [\s\S]*Sin llamadas/], ["de", /handled by email/]]) {
  sent.length = 0; r = await post({ ...base, services: ["Kundström"], lang: l, message: "<script>x</script> tak" }, undefined, "k" + l); assert.equal(r.status, 200); assert.equal(sent.length, 2);
  assert.match(sent[0].subject, /Kundström/); { const [name, other] = l === "sv" ? ["Kundström", "Obrento"] : ["Obrento", "Kundström"], all = sent[1].subject + sent[1].text; assert.ok(sent[1].subject.includes(name) && !all.includes(other)); } assert.match(sent[1].text, re); assert.match(sent[1].text, /2.482/); assert.ok(!/1.495/.test(sent[1].text)); assert.match(sent[1].text, /fem första|first five|cinco primeros/); assert.ok(!sent[1].html.includes("<script>")); assert.ok(!/19 900|24 900/.test(sent[1].text));
}
assert.equal(clean({ ...base, lang: "es" }).lang, "en"); // the general reply has no Spanish
// Swedish contact page: a plain confirmation without prices or sales questions
sent.length = 0; r = await post({ ...base, services: ["Fråga"], message: "<script>x</script> nej tack" }, undefined, "q1"); assert.equal(r.status, 200); assert.equal(sent.length, 2);
assert.match(sent[0].subject, /Fråga/); assert.match(sent[1].text, /kommit fram/); assert.ok(!/\d kr|offert/i.test(sent[1].text)); assert.ok(!sent[1].html.includes("<script>"));
console.log("all checks passed");

if (out) {
  const samples = {
    "sv-automation-ai": base,
    "sv-webb-webbshop": { ...base, name: "Erik Lund", services: ["Web development"], timeline: "In 1 to 3 months", message: "Vi behöver en ny företagssajt med webbshop för ca 200 produkter." },
    "sv-spel-och-webb": { ...base, name: "Sara Berg", services: ["Game development", "Web development"], timeline: "Within a month", message: "Ett kampanjspel till vår lansering i mars, plus en landningssida." },
    "sv-inte-saker": { ...base, name: "Olle Nilsson", services: [], timeline: "Just exploring", message: "Vi funderar på hur vi kan använda teknik bättre." },
    "en-tech-consulting": { ...base, name: "John Smith", lang: "en-GB", services: ["Tech & consulting"], timeline: "Later this year", message: "We need advice on moving our systems to the cloud." },
  };
  for (const [k, v] of Object.entries(samples)) {
    const w = welcome(clean(v));
    writeFileSync(`${out}/${k}.html`, w.html.replace("<body", `<body data-subject="${w.subject.replace(/"/g, "")}"`));
    writeFileSync(`${out}/${k}.txt`, `Subject: ${w.subject}\n\n${w.text}\n`);
  }
  console.log("previews written to", out);
}
