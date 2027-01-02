// Everything a customer can receive. {firm} {name} {link} {stop} are filled in by the engine.
// SMS texts are kept inside one 160-character message for normal company names.
export const T = {
  sv: {
    own: {
      report: { subject: "Månadsrapport för", intro: "Hej!\n\nSå här gick {month} för {firm}.", rows: ["Nya förfrågningar från hemsidan", "Nya kunder via missade samtal", "Skickade sms", "Skickade påminnelser om offert", "Skickade frågor om omdöme"], now: "Just nu i kundlistan:", open: ["Nya som väntar på offert", "Offerter utan svar", "Pågående jobb"], tip: "Har du fått svar på en offert? Markera det i kundlistan, så stämmer påminnelserna.", months: ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"] },
      name: "Namn", phone: "Telefon", email: "Mejl", all: "Alla kunder", owner: ["Ny förfrågan"], ownercall: ["Missat samtal", "Inget sms skickades till numret."], ownersms: ["Nytt sms"], ownerfail: ["Ett meddelande gick inte fram", "Kontakta kunden själv."],
      welcome: "Välkommen till Kundström, så kommer du i gång", welcomeText: "Hej!\n\nNu är Kundström klart att fylla i för {firm}. Allt görs på din egen sida. Öppna länken i mobilen och spara den på hemskärmen. Dela den inte med någon.",
      welcomeSite: "Gör så här:\n1. Tryck på Min hemsida och fyll i texter och egna bilder. Det går att spara och fortsätta senare.\n2. Tryck på Visa hemsidan och läs igenom den.\n3. Tryck på Godkänn när allt stämmer. Då får vi besked och gör resten.", welcomeEnd: "Behöver du hjälp? Svara på det här mejlet.\n\nVänliga hälsningar\nFabrune",
      link: "Din länk till kundlistan", linkText: "Här är din personliga länk till kundlistan. Öppna den i mobilen och spara den på hemskärmen. Dela den inte med någon.", linkNot: "Har du inte bett om länken kan du strunta i det här mejlet." },
    hi: "Hej", bye: "Vänliga hälsningar",
    missed: "Hej! Vi missade ditt samtal. Svara här med namn, ort och vad du behöver hjälp med, så hör vi av oss. /{firm} (Svara STOPP för att slippa sms)",
    leadSubject: "Vi har fått din förfrågan", lead: "Tack för din förfrågan! Vi har tagit emot den och hör av oss så snart vi kan. Vill du lägga till något, till exempel bilder eller mått, kan du svara på det här mejlet.",
    yours: "Det här skickade du",
    quoteSubject: "Hann du titta på offerten?", quote1: "Vi ville bara höra om du har hunnit titta på offerten från oss. Undrar du över något är det bara att svara på det här mejlet.",
    quote2: "Offerten från oss ligger fortfarande kvar. Vill du gå vidare eller ändra något räcker det att svara här. Har du valt någon annan får du gärna säga till, så slutar vi påminna.",
    reviewSubject: "Hur gick det?", review: "Tack för att du anlitade oss! Vi vill gärna veta hur du tyckte att jobbet gick. Lämna gärna ett ärligt omdöme här:",
    fix: "Är det något du inte är nöjd med? Svara på mejlet, så tar vi hand om det.",
    stop: "Vill du inte få fler automatiska mejl från oss?", stopLink: "Avsluta här",
    stopAsk: "Vill du sluta få automatiska meddelanden från {firm}?", stopBtn: "Ja, sluta skicka", stopDone: "Klart. Du får inga fler automatiska meddelanden från {firm}.", stopSms: "Klart, du får inga fler sms från {firm}.",
  },
  en: {
    own: {
      report: { subject: "Monthly report for", intro: "Hi!\n\nThis is how {month} went for {firm}.", rows: ["New requests from the website", "New customers through missed calls", "Texts sent", "Quote reminders sent", "Review requests sent"], now: "In your customer list right now:", open: ["New, waiting for a quote", "Quotes without an answer", "Jobs in progress"], tip: "Have you had an answer to a quote? Mark it in the customer list so that the reminders are right.", months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] },
      name: "Name", phone: "Phone", email: "Email", all: "All customers", owner: ["New request"], ownercall: ["Missed call", "No text was sent to this number."], ownersms: ["New text message"], ownerfail: ["A message did not get through", "Please contact the customer yourself."],
      welcome: "Welcome to Obrento: how to get started", welcomeText: "Hi!\n\nObrento is ready for {firm} to fill in. Everything is done on your own page. Open the link on your phone and save it to the home screen. Do not share it with anyone.",
      welcomeSite: "What to do:\n1. Press My website and fill in texts and your own photos. You can save and continue later.\n2. Press View the website and read it through.\n3. Press Approve when everything is right. We are told at once and do the rest.", welcomeEnd: "Need help? Reply to this email.\n\nKind regards\nFabrune",
      link: "Your link to the customer list", linkText: "Here is your personal link to the customer list. Open it on your phone and save it to the home screen. Do not share it with anyone.", linkNot: "If you did not ask for the link, you can ignore this email." },
    hi: "Hi", bye: "Kind regards",
    missed: "Hi! We missed your call. Reply with your name, town and what you need help with and we'll get back to you. /{firm} (Reply STOP to opt out)",
    leadSubject: "We have received your request", lead: "Thank you for your request! We have received it and will get back to you as soon as we can. If you want to add anything, such as photos or measurements, just reply to this email.",
    yours: "What you sent",
    quoteSubject: "Have you had time to look at the quote?", quote1: "We just wanted to check whether you have had time to look at our quote. If you have any questions, simply reply to this email.",
    quote2: "Our quote is still open. If you want to go ahead or change something, just reply here. If you chose someone else, let us know and we will stop reminding you.",
    reviewSubject: "How did it go?", review: "Thank you for choosing us! We would like to know how you felt the job went. Please leave an honest review here:",
    fix: "Is there anything you are not happy with? Reply to this email and we will take care of it.",
    stop: "Don't want any more automatic emails from us?", stopLink: "Stop them here",
    stopAsk: "Do you want to stop getting automatic messages from {firm}?", stopBtn: "Yes, stop sending", stopDone: "Done. You will get no more automatic messages from {firm}.", stopSms: "Done, you will get no more texts from {firm}.",
  },
  es: {
    own: {
      report: { subject: "Informe mensual de", intro: "¡Hola!\n\nAsí fue {month} para {firm}.", rows: ["Nuevas solicitudes desde la web", "Nuevos clientes por llamadas perdidas", "SMS enviados", "Recordatorios de presupuesto enviados", "Peticiones de opinión enviadas"], now: "Ahora mismo en tu lista de clientes:", open: ["Nuevos, a la espera de presupuesto", "Presupuestos sin respuesta", "Trabajos en curso"], tip: "¿Te han contestado a un presupuesto? Márcalo en la lista de clientes para que los recordatorios sean correctos.", months: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] },
      name: "Nombre", phone: "Teléfono", email: "Correo", all: "Todos los clientes", owner: ["Nueva solicitud"], ownercall: ["Llamada perdida", "No se envió ningún SMS a este número."], ownersms: ["Nuevo SMS"], ownerfail: ["Un mensaje no ha llegado", "Contacta tú mismo con el cliente."],
      welcome: "Te damos la bienvenida a Obrento: cómo empezar", welcomeText: "¡Hola!\n\nObrento está listo para que {firm} lo complete. Todo se hace en tu propia página. Abre el enlace en el móvil y guárdalo en la pantalla de inicio. No lo compartas con nadie.",
      welcomeSite: "Qué hacer:\n1. Pulsa Mi web y rellena los textos y tus propias fotos. Puedes guardar y seguir más tarde.\n2. Pulsa Ver la web y léela entera.\n3. Pulsa Aprobar cuando todo esté bien. Recibimos el aviso y hacemos el resto.", welcomeEnd: "¿Necesitas ayuda? Responde a este correo.\n\nUn saludo\nFabrune",
      link: "Tu enlace a la lista de clientes", linkText: "Este es tu enlace personal a la lista de clientes. Ábrelo en el móvil y guárdalo en la pantalla de inicio. No lo compartas con nadie.", linkNot: "Si no has pedido el enlace, puedes ignorar este correo." },
    hi: "¡Hola", bye: "Un saludo",
    missed: "Hola, hemos perdido tu llamada. Responde con tu nombre, localidad y lo que necesitas y te contactamos. /{firm} (Responde STOP para no recibir mas)",
    leadSubject: "Hemos recibido tu solicitud", lead: "¡Gracias por tu solicitud! La hemos recibido y te responderemos lo antes posible. Si quieres añadir algo, como fotos o medidas, responde a este correo.",
    yours: "Lo que nos enviaste",
    quoteSubject: "¿Has podido ver el presupuesto?", quote1: "Queríamos saber si has podido ver nuestro presupuesto. Si tienes alguna duda, responde a este correo.",
    quote2: "Nuestro presupuesto sigue abierto. Si quieres seguir adelante o cambiar algo, responde aquí. Si has elegido a otra empresa, dínoslo y dejaremos de recordártelo.",
    reviewSubject: "¿Qué tal ha ido?", review: "¡Gracias por confiar en nosotros! Nos gustaría saber qué te ha parecido el trabajo. Deja una opinión sincera aquí:",
    fix: "¿Hay algo con lo que no estés satisfecho? Responde a este correo y lo solucionamos.",
    stop: "¿No quieres recibir más correos automáticos nuestros?", stopLink: "Cancelar aquí",
    stopAsk: "¿Quieres dejar de recibir mensajes automáticos de {firm}?", stopBtn: "Sí, dejar de enviar", stopDone: "Hecho. No recibirás más mensajes automáticos de {firm}.", stopSms: "Hecho, no recibiras mas SMS de {firm}.",
  },
};
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
// Characters that keep a text in the cheap 160-character alphabet (GSM 03.38).
export const GSM = /[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà]/;
// Fills in the firm's name so that the text always fits in one SMS.
export function sms(s, firm) {
  const plain = [...firm.replace(/\s+(AB|S\.?L\.?U?\.?|Ltd\.?)$/i, "")].map((c) => GSM.test(c) ? c : c.normalize("NFD")[0]).filter((c) => GSM.test(c)).join("").trim();
  return fill(s, { firm: plain.slice(0, 160 - fill(s, {}).length).trim() });
}
