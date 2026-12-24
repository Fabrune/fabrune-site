// Everything a customer can receive. {firm} {name} {link} {stop} are filled in by the engine.
// SMS texts are kept inside one 160-character message for normal company names.
export const T = {
  sv: {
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
    hi: "Hola", bye: "Un saludo",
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
