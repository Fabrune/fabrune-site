# Kundström (Obrento på engelska och spanska)

Motorn bakom fabrune.se/hantverkare/. En Cloudflare Worker där varje hantverkare har sin egen avskilda databas.

| Händelse | Vad som skickas |
| --- | --- |
| Formulär på kundens hemsida | Förfrågan till hantverkaren, bekräftelse till kunden |
| Missat samtal | Ett sms, kl. 07–21, högst ett per nummer på 12 timmar |
| "Offert skickad" | Påminnelse efter 3 och 10 dagar, vardag kl. 10, högst två per kund |
| "Jobbet är klart" | En fråga om omdöme efter 2 dagar, aldrig två |
| Ny månad | Rapport till hantverkaren första vardagen kl. 10, bara siffror och inga kunder |

Kunden kan alltid säga stopp. Uppgifter raderas efter ett år utan aktivitet. Högst 40 sms per dygn och företag.
Mejl försöks om vid tillfälliga fel. Går något inte fram får hantverkaren veta det.

Förslag på svar till omdömen finns längst ner på hantverkarens sida. Det är färdiga texter, ingen AI. Genomgången av Google-profilen görs för hand vid starten: `google-profil.md`.

Texter: `src/texts.js`. Kundens hemsida: `src/site.js`. Vad ett företag får innehålla: `src/firm.js`. Tider: `src/rules.js`. Hantverkarens sida: `src/app.js`.
Test: `cd kundstrom && npm install && node test/run.mjs` (eller `1/3`, `2/3`, `3/3` sida vid sida)

## Nytt företag
Repot är publikt. **Skriv aldrig in en kund här.** Företagen ligger i motorns egen databas och läggs in med en kod som mejlas till Fabrune.

1. `POST /admin/code` mejlar koden till jesper@fabrune.se. Den gäller i minst en timme. Skicka den som `Authorization: Bearer <kod>`.
2. `POST /admin/firm/<företag>` med JSON:en nedan. Svaret säger vad som är fel, eller ger länken till förhandsvisningen och vilka bilder som saknas.
3. `POST /admin/image/<företag>/<namn>.jpg` med bilden som innehåll (jpg, png eller webp, högst 1,8 MB, helst 1600 px bred).
4. `POST /admin/invite/<företag>` mejlar hantverkaren ett välkomstmejl med personlig länk och tre steg: fyll i, titta, godkänn. **Mejlet går till kunden, så skicka det bara när avtalet är klart.**
5. Hantverkaren ändrar själv texter, bilder och omdömen under "Min hemsida" och trycker på Godkänn. Då kommer ett mejl till jesper@fabrune.se. Förhandsvisningen `/site/<företag>/` syns inte i sökmotorer.
6. Sätt `"live": true` och skicka JSON:en igen utan `site`. Först då skickas mejl och sms till deras kunder.

Tappar hantverkaren bort länken skriver hen sin mejladress på `/app` och får den igen.

```json
{"name": "Exempeltak AB", "email": "info@exempel.se", "lang": "sv", "live": false, "review": "https://g.page/r/.../review",
 "sms": false, "number": "+46...", "domain": "",
 "site": {"accent": "#1f4f7a", "headline": "...", "lead": "...", "hero": "hus.jpg", "heroAlt": "...",
  "phone": "...", "email": "...", "orgnr": "...", "address": "...", "about": "...", "facts": ["..."], "areas": ["..."],
  "services": [{"title": "...", "text": "..."}], "jobs": [{"img": "jobb-1.jpg", "alt": "...", "text": "..."}],
  "reviews": [{"text": "...", "name": "...", "source": "https://..."}]}}
```

Hela JSON:en ersätter den gamla, utom `site`: utelämnas den behålls hemsidan som den är, även det hantverkaren har ändrat själv. `"site": null` tar bort den. Hämta alltid den senaste med `GET /admin/firms` innan du skickar en ny `site`.
 `GET /admin/firms` visar vad som ligger inne, `POST /admin/remove/<företag>` tar bort.
Tomma delar av hemsidan visas inte. Omdömen måste ha en källa. Bara kundens egna bilder och texter.
Ingen `site` behövs om kunden behåller sin gamla hemsida: ange den i `"origins": ["https://exempel.se"]` och koppla dess formulär enligt nedan.

`lang` styr språket på hemsidan, hantverkarens sida och mejl: `sv`, `en` eller `es`. Kundens språk följer formuläret.
Frivilligt: `smsName` (kort namn i sms), `tz` (tidszon), `cc` (landsnummer, till exempel `"34"`) och `keyVersion` (höj den om länken kommit på villovägar, så slutar den gamla gälla).
Tas företaget bort slutar allt skickas direkt. Uppgifterna raderas efter 30 dagar, så att ett misstag går att ångra. Kunduppgifter lagras inom EU.

**Egen domän**: sätt `domain` (kräver organisationsnummer och adress) och koppla domänen till workern i Cloudflare. Det kräver att domänen ligger i Fabrunes Cloudflare-konto. Flytta med alla DNS-poster, särskilt för mejl. Kopplingen är inte provad med en riktig domän ännu.

Formuläret på hantverkarens hemsida skickar JSON med POST till `/lead/<företag>`:
`{"name", "email", "phone", "message", "lang", "elapsed": <ms sedan sidan öppnades>, "botcheck": <dold kryssruta>}`.
Svaret är `{"ok": true}` eller `{"ok": false, "error": "name" | "email" | "phone" | "rate"}`.

## Sms (först när en kund betalar)
Pris 25 december 2026, exkl. moms: 30 kr/mån per nummer, 0,52 kr per sms-del, 0 kr för inkommande sms och samtal. https://46elks.com/pricing/se-sek
Kräver konto och nummer hos 46elks. Lägg till `ELKS_USER` och `ELKS_PASS` bland hemligheterna i GitHub och kör workflowen igen. Peka numrets adresser hit, färdiga adresser finns på `/api/<företag>/hooks` med hantverkarens nyckel:
`voice_start` = `/hook/<företag>/call/<nyckel>`, `sms_url` = `/hook/<företag>/sms/<nyckel>`.
Hantverkaren vidarekopplar obesvarade samtal till numret. Koden visas på hantverkarens sida när `sms` är på. Varje samtal dit är alltså ett missat samtal. Det ersätter röstbrevlådan.
Prova med hantverkarens egen operatör innan `sms` sätts till `true`.

## Koll på driften
- Motorn letar varje dygn efter meddelanden som inte gått fram eller fastnat. Bara då kommer ett mejl till jesper@fabrune.se.
- GitHub kontrollerar var tredje timme att motorn, säljsidan och demon svarar (`.github/workflows/uppe.yml`) och mejlar högst en gång per dygn om något är nere. GitHub stänger av schemat efter 60 dagar utan ändringar i repot. Slå på det igen under Actions.
- `GET /admin/usage` visar antal sms per företag och månad. 100 ingår i avtalet. Hantverkaren ser sitt eget antal.
- Hantverkaren kan ladda ner hela kundlistan som en fil för Excel.

## Starterbjudandet
Gäller de fem första kunderna. Ta bort det i `hantverkare/index.html` och `worker/src/content.js` när fem har skrivit på.

## Inte provat på riktigt ännu
Riktiga samtal och sms via 46elks, vidarekoppling hos olika operatörer, och egen domän.
Innan första kunden: påskrivet avtal med personuppgiftsbiträdesavtal, eftersom Fabrune hanterar hantverkarens kunduppgifter.

## Start
Actions → Kundström → Run workflow. Inga hemligheter behövs utöver dem som redan finns.
Nyckeln som skyddar länkarna skapas av motorn själv vid första körningen och ligger bara i dess egen databas. (`KUNDSTROM_SECRET` kan sättas för hand, men då slutar alla gamla länkar att gälla.)
Testföretaget `exempeltak` finns inbyggt och kan bara mejla sig självt. Prova hemsidan på `/site/exempeltak/`.
