# Kundström

Motorn bakom fabrune.se/hantverkare/. En Cloudflare Worker där varje hantverkare har sin egen avskilda databas.

| Händelse | Vad som skickas |
| --- | --- |
| Formulär på kundens hemsida | Förfrågan till hantverkaren, bekräftelse till kunden |
| Missat samtal | Ett sms, kl. 07–21, högst ett per nummer på 12 timmar |
| "Offert skickad" | Påminnelse efter 3 och 10 dagar, vardag kl. 10, högst två per kund |
| "Jobbet är klart" | En fråga om omdöme efter 2 dagar, aldrig två |

Kunden kan alltid säga stopp. Uppgifter raderas efter ett år utan aktivitet. Högst 40 sms per dygn och företag.
Mejl försöks om vid tillfälliga fel. Går något inte fram får hantverkaren veta det.

Texter: `src/texts.js`. Tider: `src/rules.js`. Hantverkarens sida: `src/app.js`.
Test: `cd kundstrom && npm install && node test/run.mjs` (eller `1/3`, `2/3`, `3/3` sida vid sida)

## Nytt företag
Repot är publikt. **Skriv aldrig in en kund här.** Företagen ligger i hemligheten `KUNDSTROM_TENANTS`:

```json
{"exempeltak": {"name": "Exempeltak", "email": "info@exempel.se", "origins": ["https://exempel.se"], "lang": "sv",
  "live": false, "sms": false, "number": "+46...", "review": "https://g.page/r/.../review"}}
```

`live: false` är testläge: allt körs men inget skickas. Byt till `true` när hantverkaren har godkänt.
`lang` styr språket på hantverkarens sida och mejl: `sv`, `en` eller `es`. Kundens språk följer formuläret.
Frivilligt: `smsName` (kort namn i sms), `tz` (tidszon) och `cc` (landsnummer, till exempel `"34"`).

Personlig länk: hantverkaren öppnar `/app`, skriver sin mejladress och får länken på mejl. Det fungerar även i testläge, högst tre gånger per dygn.
Har länken kommit på villovägar: sätt `"keyVersion": 2`, så slutar den gamla gälla.
Tas företaget bort ur listan slutar allt skickas direkt. Uppgifterna raderas efter 30 dagar, så att ett misstag går att ångra.

Formuläret på hantverkarens hemsida skickar JSON med POST till `/lead/<företag>`:
`{"name", "email", "phone", "message", "lang", "elapsed": <ms sedan sidan öppnades>, "botcheck": <dold kryssruta>}`.
Svaret är `{"ok": true}` eller `{"ok": false, "error": "name" | "email" | "phone" | "rate"}`.

## Sms (först när en kund betalar)
Kräver konto och nummer hos 46elks. Lägg till `ELKS_USER` och `ELKS_PASS` bland hemligheterna i GitHub och kör workflowen igen. Peka numrets adresser hit, färdiga adresser finns på `/api/<företag>/hooks` med hantverkarens nyckel:
`voice_start` = `/hook/<företag>/call/<nyckel>`, `sms_url` = `/hook/<företag>/sms/<nyckel>`.
Hantverkaren vidarekopplar obesvarade samtal till numret. Varje samtal dit är alltså ett missat samtal. Det ersätter röstbrevlådan.
Prova med hantverkarens egen operatör innan `sms` sätts till `true`.

## Inte provat på riktigt ännu
Riktiga samtal och sms via 46elks, vidarekoppling hos olika operatörer, och drift på Cloudflare.
Innan första kunden: personuppgiftsbiträdesavtal, eftersom Fabrune hanterar hantverkarens kunduppgifter.

## Start
Actions → Kundström → Run workflow. Inga hemligheter behövs utöver dem som redan finns.
Nyckeln som skyddar länkarna skapas av motorn själv vid första körningen och ligger bara i dess egen databas. (`KUNDSTROM_SECRET` kan sättas för hand, men då slutar alla gamla länkar att gälla.)
Testföretaget `exempeltak` finns inbyggt och kan bara mejla sig självt. Riktiga företag läggs i `KUNDSTROM_TENANTS`.
