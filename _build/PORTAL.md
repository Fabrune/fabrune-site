# Kundportalen (fabrune.se/portal/)

Kunder loggar in med en engångslänk via e-post (ingen lösenord). De ser bara sitt eget företags
projekt, uppgifter, uppdateringar, fakturor och dokument. Sajten är statisk (GitHub Pages);
inloggning, databas och filer ligger hos Supabase (gratisnivån räcker).

Demo med exempeldata: https://fabrune.se/portal/?demo

## Engångsinställning (ca 15 min)

1. Skapa konto på https://supabase.com och ett nytt projekt. Region: **EU (Stockholm eller Frankfurt)**.
2. **SQL Editor** -> New query -> klistra in hela `_build/portal-schema.sql` -> Run.
3. **Authentication -> Sign In / Providers**: stäng av "Allow new users to sign up" (bara inbjudna kunder).
   E-post ska vara på.
4. **Authentication -> URL Configuration**: Site URL `https://fabrune.se/portal/`,
   lägg till samma adress under Redirect URLs.
5. **Project Settings -> API**: kopiera *Project URL* och *anon public key*.
   Sätt `PORTAL_URL` och `PORTAL_KEY` i `_build/gen2.py`, kör generatorn och pusha
   (eller ge nycklarna till Claude). Anon-nyckeln är gjord för att ligga publikt; säkerheten sitter i RLS.
6. Rekommenderat: **Authentication -> Emails -> SMTP Settings** med egen avsändare
   (t.ex. jesper@fabrune.se via Loopia eller Resend). Supabase egna e-post skickar bara ett fåtal mejl per timme.

## Lägga till en kund

1. **Table Editor -> clients**: ny rad med företagsnamn.
2. **Authentication -> Users -> Invite user**: kundens e-post. Kunden får en länk och hamnar inloggad i portalen.
3. **Table Editor -> client_members**: ny rad med kundens `client_id` och användarens `user_id` (från Users).
4. **projects**: ny rad (status: planned/active/review/paused/done, progress 0-100 eller tomt = räknas från uppgifter).
5. **tasks**: uppgifter med status todo/doing/done. **updates**: korta nyheter som visas i tidslinjen.

## Fakturor och dokument

1. **Storage -> portal**: skapa en mapp med kundens client id, ladda upp PDF:en.
2. **invoices** (eller **documents**): ny rad, `file_path` = `<client id>/filnamn.pdf`, belopp inkl. moms i `total`,
   status unpaid/paid/overdue/credited.

Kunden öppnar filer via en tidsbegränsad länk (5 min); bucketen är privat.
