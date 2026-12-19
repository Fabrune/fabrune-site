// Texts and prices for the automatic welcome e-mail.
// Edit here: prices are excl. VAT (moms). Keys must match the service names in the form.

export const SERVICES = {
  "Automation & AI": {
    sv: { title: "Automation & AI", rate: "1 650 kr/h",
      packages: [["AI-kartläggning", "24 900 kr", "Vi går igenom era flöden och pekar ut var automation och AI ger mest."],
                 ["Automationsstart", "59 900 kr", "Ett första flöde byggt, testat och i drift."],
                 ["AI-agent / integration", "från 149 000 kr", "Egen AI-assistent eller integration mellan era system."],
                 ["Drift & förbättring", "4 900 kr/mån", "Övervakning, justeringar och nya små flöden."]],
      questions: ["Vilka system använder ni i dag (t.ex. Fortnox, Visma, Microsoft 365, Google Workspace, CRM)?",
                  "Vilken manuell uppgift tar mest tid varje vecka, och ungefär hur många timmar?",
                  "Hur många personer berörs av flödet?",
                  "Finns det data som inte får lämna EU eller era egna system?",
                  "Hur ser ett lyckat resultat ut för er om tre månader?"] },
    en: { title: "Automation & AI", rate: "SEK 1,650/h",
      packages: [["AI audit", "SEK 24,900", "We map your workflows and point out where automation and AI pay off most."],
                 ["Automation starter", "SEK 59,900", "A first workflow built, tested and running."],
                 ["AI agent / integration", "from SEK 149,000", "Your own AI assistant or an integration between your systems."],
                 ["Run & improve", "SEK 4,900/month", "Monitoring, tweaks and new small workflows."]],
      questions: ["Which systems do you use today (e.g. Microsoft 365, Google Workspace, your CRM or accounting tool)?",
                  "Which manual task takes the most time each week, and roughly how many hours?",
                  "How many people are involved in the workflow?",
                  "Is there data that must not leave the EU or your own systems?",
                  "What does a successful result look like for you in three months?"] } },

  "Web development": {
    sv: { title: "Webbutveckling", rate: "1 350 kr/h",
      packages: [["Landningssida", "19 900 kr", "En snabb sida för en kampanj, produkt eller tjänst."],
                 ["Företagssajt", "59 900 kr", "Komplett sajt med flera sidor, kontaktformulär och SEO-grund."],
                 ["Webbshop / webbapp", "från 129 000 kr", "E-handel eller skräddarsydd webbapplikation."],
                 ["Förvaltning", "1 490 kr/mån", "Uppdateringar, säkerhet, backup och små ändringar."]],
      questions: ["Har ni en befintlig sajt och domän? Skicka gärna länken.",
                  "Ungefär hur många sidor, och vilka funktioner behövs (bokning, webbshop, flera språk)?",
                  "Finns logotyp, grafisk profil, texter och bilder, eller ska vi ta fram dem?",
                  "Vem ska uppdatera innehållet efter lansering?",
                  "Nämn gärna 2–3 sajter ni gillar och vad ni gillar med dem."] },
    en: { title: "Web development", rate: "SEK 1,350/h",
      packages: [["Landing page", "SEK 19,900", "A fast page for a campaign, product or service."],
                 ["Company website", "SEK 59,900", "A complete multi-page site with contact form and SEO basics."],
                 ["Web shop / web app", "from SEK 129,000", "E-commerce or a custom web application."],
                 ["Care plan", "SEK 1,490/month", "Updates, security, backups and small changes."]],
      questions: ["Do you have an existing site and domain? Please send the link.",
                  "Roughly how many pages, and which features (booking, shop, several languages)?",
                  "Do you have a logo, brand guide, texts and images, or should we create them?",
                  "Who will update the content after launch?",
                  "Name 2–3 sites you like and what you like about them."] } },

  "Game development": {
    sv: { title: "Spelutveckling", rate: "1 450 kr/h",
      packages: [["Spelprototyp", "39 900 kr", "En spelbar prototyp att testa idén på."],
                 ["Kampanj- / webbspel", "99 000 kr", "Färdigt webbspel för kampanj, mässa eller varumärke."],
                 ["Casualspel med progression", "från 249 000 kr", "Spel med banor, uppgraderingar och upplåsbart innehåll."]],
      questions: ["Vad är syftet: kampanj, varumärke, utbildning eller intäkter?",
                  "Vilken plattform: webbläsare, mobil eller båda?",
                  "Har ni en spelidé eller ett spel ni vill att det ska påminna om?",
                  "Behövs topplista, tävling med priser eller insamling av e-post?",
                  "Finns ett lanseringsdatum eller en kampanjperiod?"],
      extra: "Våra egna spel med Pip spelas på CrazyGames: https://fabrune.se/games.html" },
    en: { title: "Game development", rate: "SEK 1,450/h",
      packages: [["Game prototype", "SEK 39,900", "A playable prototype to test the idea."],
                 ["Campaign / web game", "SEK 99,000", "A finished browser game for a campaign, event or brand."],
                 ["Casual game with progression", "from SEK 249,000", "Levels, upgrades and unlockable content."]],
      questions: ["What is the goal: campaign, brand, education or revenue?",
                  "Which platform: browser, mobile or both?",
                  "Do you have a game idea, or a game it should feel like?",
                  "Do you need a leaderboard, a prize contest or e-mail sign-up?",
                  "Is there a launch date or campaign period?"],
      extra: "Our own Pip games are played on CrazyGames: https://fabrune.se/games.html" } },

  "Tech & consulting": {
    sv: { title: "Tech & konsultation", rate: "1 850 kr/h",
      packages: [["Teknisk genomlysning", "19 900 kr", "Vi granskar er nuvarande teknik och ger konkreta råd."],
                 ["Strategi & arkitektur", "49 900 kr", "Plan för system, leverantörer och nästa steg."],
                 ["Deltids-CTO", "24 900 kr/mån", "16 timmar i månaden som er tekniska ledare."]],
      questions: ["Vilket är det viktigaste tekniska beslutet eller problemet ni står inför?",
                  "Hur ser er tekniska miljö ut i dag (system, leverantörer, eget team)?",
                  "Finns det ett beslutsdatum eller en budgetram?",
                  "Vem fattar beslutet, och vem blir vår kontaktperson?"] },
    en: { title: "Tech & consulting", rate: "SEK 1,850/h",
      packages: [["Tech review", "SEK 19,900", "We review your current tech and give concrete advice."],
                 ["Strategy & architecture", "SEK 49,900", "A plan for systems, vendors and next steps."],
                 ["Part-time CTO", "SEK 24,900/month", "16 hours a month as your technical lead."]],
      questions: ["What is the most important technical decision or problem you face?",
                  "What does your tech look like today (systems, vendors, own team)?",
                  "Is there a decision date or a budget range?",
                  "Who makes the decision, and who will be our contact?"] } },
};

// Extra questions added when the project description mentions these words.
export const KEYWORDS = [
  { re: /webb?shop|e-?handel|e-?commerce|butik|shopify|woocommerce|\bshop\b/i,
    sv: "Ungefär hur många produkter har ni, och vilka betal- och fraktsätt behövs?",
    en: "Roughly how many products, and which payment and shipping options do you need?" },
  { re: /chat ?bot|chatt|assistent|assistant|gpt|claude|\bllm\b|\bai\b/i,
    sv: "Om AI ska ingå: vilka data eller källor ska den arbeta utifrån (dokument, databas, webbsida, ärendesystem)?",
    en: "If AI is part of it: which data or sources should it work from (documents, database, website, ticket system)?" },
  { re: /\bapp\b|iphone|android|ios/i,
    sv: "Ska det vara en app i App Store/Google Play, eller räcker en webbapp?",
    en: "Should it be an app in the App Store/Google Play, or is a web app enough?" },
  { re: /faktur|invoice|bokföring|accounting|fortnox|visma|ekonomi/i,
    sv: "Ungefär hur många fakturor eller verifikationer hanterar ni i månaden?",
    en: "Roughly how many invoices or records do you handle per month?" },
  { re: /boka|booking|bokning|kalender|calendar/i,
    sv: "Vilket bokningssystem eller vilken kalender använder ni i dag?",
    en: "Which booking system or calendar do you use today?" },
];

export const TIMELINE = {
  "As soon as possible": { sv: "Du skrev att det är bråttom, så din förfrågan hamnar först i kön.", en: "You said it is urgent, so your enquiry goes to the front of the queue." },
  "Within a month": { sv: "Inom en månad går bra. Ju snabbare vi får svar på frågorna nedan, desto snabbare kan vi starta.", en: "Within a month works. The sooner we have answers to the questions below, the sooner we can start." },
  "In 1 to 3 months": { sv: "Med 1–3 månader har vi gott om tid att planera det ordentligt.", en: "With 1 to 3 months we have good time to plan it properly." },
  "Later this year": { sv: "Det är smart att börja i god tid. Vi kan boka in en start redan nu.", en: "Starting early is smart. We can book a start date already now." },
  "Just exploring": { sv: "Helt okej att bara utforska. Ett kort samtal reder ofta ut mycket, och det kostar ingenting.", en: "Just exploring is fine. A short call often clears up a lot, and it costs nothing." },
};

export const GENERAL = {
  sv: ["Vad vill ni uppnå, och varför just nu?", "Vilka verktyg och system använder ni i dag?", "Finns det en tidsplan eller en budgetram?"],
  en: ["What do you want to achieve, and why now?", "Which tools and systems do you use today?", "Is there a time plan or a budget range?"],
};

// Short answers added when the project description raises these topics (statements, not questions).
export const NOTES = [
  { re: /\bnda\b|sekretess|confidential|non-disclosure/i,
    sv: "Sekretess: ja, vi skriver gärna på ett sekretessavtal (NDA) innan du delar känsliga detaljer. Skicka ert, eller svara så skickar jag vårt.",
    en: "Confidentiality: yes, we are happy to sign an NDA before you share sensitive details. Send yours, or reply and I will send ours." },
  { re: /budget|billig|kostnad|dyrt|cheap|afford|small budget/i,
    sv: "Budget: berätta gärna ungefär vilken ram ni har. Då föreslår jag ett upplägg som ryms, till exempel en mindre första version som kan byggas ut senare.",
    en: "Budget: feel free to tell me roughly what you have in mind. I will suggest a scope that fits, for example a smaller first version that can grow later." },
  { re: /tävling|vinst|veckopris|prize|contest|giveaway|e-?mail sign|lämna(r)? (sin |sina |er )?e-?post|leave (their|your) e-?mail/i,
    sv: "Tävling och e-post: vi bygger det så att vinnare avgörs av skicklighet (poäng), inte slump, och så att e-post bara samlas in med tydligt samtycke enligt GDPR.",
    en: "Contests and e-mail: we build it so winners are decided by skill (score), not chance, and e-mail is only collected with clear GDPR consent." },
  { re: /personuppgift|gdpr|kunddata|patient|customer data|personal data/i,
    sv: "Personuppgifter: när vi hanterar personuppgifter åt er skriver vi ett personuppgiftsbiträdesavtal, och vi väljer tjänster med lagring inom EU.",
    en: "Personal data: when we handle personal data for you we sign a data processing agreement, and we pick services that store data in the EU." },
];

// "What happens next": shown in the welcome e-mail. One list per service; GENERAL_NEXT when several or none are picked.
export const NEXT = {
  "Automation & AI": {
    sv: ["Kort samtal (20–30 min, kostnadsfritt) där du visar hur flödet går till i dag.",
         "Offert med fast pris och tidsplan inom 2 arbetsdagar efter samtalet.",
         "Vi bygger med era riktiga verktyg. Första flödet brukar vara i drift inom 1–3 veckor, och du testar det med riktiga data.",
         "Överlämning med enkel dokumentation och 30 dagars support. Vill ni kan vi sedan sköta drift och förbättringar."],
    en: ["A short call (20–30 min, free) where you show how the workflow runs today.",
         "A proposal with a fixed price and time plan within 2 working days of the call.",
         "We build it with your real tools. The first workflow is usually running within 1–3 weeks, and you test it with real data.",
         "Hand-over with simple documentation and 30 days of support. If you like, we then run and improve it for you."] },
  "Web development": {
    sv: ["Kort samtal eller mejl om mål, innehåll och funktioner.",
         "Offert med fast pris och tidsplan inom 2 arbetsdagar.",
         "En första version att klicka runt i inom 1 vecka för en landningssida och 2–3 veckor för en företagssajt. Två feedbackrundor ingår.",
         "Lansering på er domän med mobilanpassning, SEO-grund och delningsbilder. Sedan sköter ni den själva, eller så tar vi förvaltningen."],
    en: ["A short call or e-mail about goals, content and features.",
         "A proposal with a fixed price and time plan within 2 working days.",
         "A first version to click through within 1 week for a landing page and 2–3 weeks for a company site. Two feedback rounds are included.",
         "Launch on your domain with mobile layout, SEO basics and share images. Then you run it yourselves, or we take care of it."] },
  "Game development": {
    sv: ["Samtal om mål, målgrupp och datum.",
         "Offert med en kort spelidé, fast pris och tidsplan inom 3 arbetsdagar.",
         "En spelbar prototyp inom 1–2 veckor, sedan en ny spelbar version varje vecka som du testar i mobilen.",
         "Lansering på er sajt, kampanjsida eller en spelportal, med statistik. Räkna med 4–6 veckor totalt för ett kampanjspel."],
    en: ["A call about goals, audience and dates.",
         "A proposal with a short game concept, fixed price and time plan within 3 working days.",
         "A playable prototype within 1–2 weeks, then a new playable build every week that you test on your phone.",
         "Launch on your site, campaign page or a game portal, with stats. Plan for 4–6 weeks in total for a campaign game."] },
  "Tech & consulting": {
    sv: ["Kort samtal (30 min, kostnadsfritt) om frågan ni vill ha svar på.",
         "Förslag på upplägg och fast pris inom 2 arbetsdagar.",
         "Genomlysningen tar normalt 1–2 veckor och avslutas med en skriftlig rapport och en genomgång.",
         "Därefter bestämmer ni: ni bygger själva, vi bygger, eller vi fortsätter som deltids-CTO."],
    en: ["A short call (30 min, free) about the question you need answered.",
         "A suggested approach and fixed price within 2 working days.",
         "A review normally takes 1–2 weeks and ends with a written report and a walkthrough.",
         "Then you decide: you build it yourselves, we build it, or we stay on as part-time CTO."] },
};
export const GENERAL_NEXT = {
  sv: ["Kort samtal (20–30 min, kostnadsfritt) om vad ni vill uppnå.", "Offert med fast pris och tidsplan inom 2–3 arbetsdagar.",
       "Vi bygger och visar något som fungerar tidigt, ofta inom dagar.", "Överlämning och support, eller fortsatt förvaltning om ni vill."],
  en: ["A short call (20–30 min, free) about what you want to achieve.", "A proposal with a fixed price and time plan within 2–3 working days.",
       "We build and show you something working early, often within days.", "Hand-over and support, or ongoing care if you like."],
};

// Intro offers for the first customers (intakter/1-introerbjudande.md). Jesper 2026-12-19: NOT in the welcome e-mail,
// only offered in his follow-up once the customer shows interest. Shown to Jesper in the enquiry notification.
export const INTRO = {
  "Automation & AI": ["AI-koll 4 900 kr (ord. AI-kartläggning 24 900): 60 min möte, rapport om vad som går att automatisera, en quick win ingår, klart på 5 arbetsdagar. Avdras om de beställer automation inom 30 dagar.",
                      "Automationsstart light 14 900 kr (ord. 59 900): ett färdigt flöde i verktyg de redan har, dokumentation + 30 dagars support."],
  "Web development": ["Hemsida 9 900 kr (ord. Landningssida 19 900): mobilanpassad sida med 1–4 sektioner och kontaktformulär, gratis hosting, klar på 7 arbetsdagar. Förvaltning 490 kr/mån (ord. 1 490)."],
};
