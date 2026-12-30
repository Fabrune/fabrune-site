# Draft Reminders (arbetsnamn), Shopify-app

Testversion. Appen finns inte hos Shopify än och är inte driftsatt.

En butik skickar en faktura för en utkastorder (draft order). Betalar kunden inte skickar appen fakturan igen med ett påminnelsemeddelande, som standard efter 3 dagar och sedan 7 dagar till.

- Kontrollen körs kl. 10 i butikens tidszon, som standard bara på vardagar.
- Allt är avstängt tills butiken slår på det. Bara fakturor som skickas efter det följs upp.
- Skickar butiken själv fakturan igen börjar väntan om. Taggen `no-reminder` hoppar över en order.
- Shopify skickar mejlen (`draftOrderInvoiceSend`). Appen sparar inga namn eller mejladresser, bara orderns id och antal påminnelser.
- Högst 100 påminnelser per butik och dag. Högst tre försök per påminnelse.

Tider och inställningar: `src/rules.js`. Texter: `src/texts.js`. Inloggning och anrop till Shopify: `src/shopify.js`. Butikens sida: `src/page.js`.
Test: `cd draft-reminders && npm install && node test/run.mjs`

## Inte provat på riktigt
Allt är testat mot en låtsasbutik. Kvar att prova i en testbutik hos Shopify: installation, sidans utseende, att mejlet kommer fram och att filtret `status:invoice_sent` fungerar.

## Saknas före App Store
Betalning via Shopify, integritetspolicy, namn, ikon, demofilm och Shopifys godkännande för kunddata (utkastordrar räknas som skyddad kunddata).

## Start
1. Skapa appen i Shopifys Dev Dashboard. Lägg klient-id i `wrangler.toml` och `shopify.app.toml`.
2. Lägg `SHOPIFY_API_SECRET` som hemlighet i workern. Den får aldrig ligga i repot, som är publikt.
3. Driftsätt workern och installera appen i en testbutik.
