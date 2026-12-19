# fabrune-enquiry (Cloudflare Worker)

Tar emot förfrågningsformuläret på fabrune.se/contact.html och:
1. mejlar förfrågan till jesper@fabrune.se (svara på mejlet = svara kunden),
2. skickar direkt ett välkomstmejl från jesper@fabrune.se till kunden med priser och frågor anpassade efter valda tjänster, tidsram och ord i beskrivningen. Svenska om kundens webbläsare är svensk, annars engelska.

Texter och priser: `src/content.js`. Test + förhandsvisning: `node worker/test/run.mjs /tmp/previews`.
Skydd: bara anrop från fabrune.se, honeypot, minst 3 s ifyllnadstid, max 3 förfrågningar per IP per 10 min.

## Engångsinställning (Jesper)
1. **Resend** (resend.com, gratis 3 000 mejl/mån): Domains → Add domain `fabrune.se` (region EU). Lägg in DNS-posterna som visas hos Loopia. När den är Verified: API Keys → Create API key (Sending access).
2. **Cloudflare** (gratis konto): öppna Workers & Pages en gång så att workers.dev-underdomänen skapas. Kopiera Account ID. My Profile → API Tokens → Create Token → mallen "Edit Cloudflare Workers".
3. **GitHub**: repo Settings → Secrets and variables → Actions → New repository secret: `RESEND_API_KEY`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
4. Actions → "Enquiry worker" → Run workflow. Adressen blir `https://fabrune-enquiry.<din-underdomän>.workers.dev`.
5. Sätt `FORM_ENDPOINT` i `_build/gen2.py` till adressen, generera om contact.html + privacy.html och pusha.
