// Ready-made reminders that the shop can change, and the words on the settings page.
export const LANGS = ["en", "sv", "es", "fr", "de"];
export const DEFAULTS = {
  en: [{ days: 3, subject: "A reminder about {order} from {shop}", message: "Hi! Your order is ready and waiting for you. Use the link in this email when you want to complete it. Any questions? Just reply and we will help." },
    { days: 7, subject: "Do you still want {order}?", message: "Hi again! Your order with {shop} is not completed yet. The link in this email still works. If you have changed your mind, you can ignore this email." }],
  sv: [{ days: 3, subject: "Påminnelse om {order} från {shop}", message: "Hej! Din order är klar och väntar på dig. Använd länken i mejlet när du vill slutföra den. Har du frågor? Svara gärna, så hjälper vi dig." },
    { days: 7, subject: "Vill du fortfarande ha {order}?", message: "Hej igen! Din order hos {shop} är inte slutförd än. Länken i mejlet fungerar fortfarande. Har du ändrat dig kan du bortse från mejlet." }],
  es: [{ days: 3, subject: "Recordatorio de {order} de {shop}", message: "¡Hola! Tu pedido está listo y te espera. Usa el enlace de este correo cuando quieras completarlo. ¿Tienes alguna duda? Responde a este correo y te ayudamos." },
    { days: 7, subject: "¿Todavía quieres {order}?", message: "¡Hola de nuevo! Tu pedido en {shop} aún no está completado. El enlace de este correo sigue funcionando. Si has cambiado de idea, puedes ignorar este mensaje." }],
  fr: [{ days: 3, subject: "Rappel concernant {order} de {shop}", message: "Bonjour ! Votre commande est prête et vous attend. Utilisez le lien dans cet e-mail pour la finaliser. Une question ? Répondez simplement à ce message." },
    { days: 7, subject: "Souhaitez-vous toujours {order} ?", message: "Bonjour ! Votre commande chez {shop} n'est pas encore finalisée. Le lien dans cet e-mail fonctionne toujours. Si vous avez changé d'avis, vous pouvez ignorer ce message." }],
  de: [{ days: 3, subject: "Erinnerung an {order} von {shop}", message: "Guten Tag! Ihre Bestellung ist fertig vorbereitet und wartet auf Sie. Über den Link in dieser E-Mail können Sie sie abschließen. Haben Sie Fragen? Antworten Sie einfach auf diese E-Mail." },
    { days: 7, subject: "Möchten Sie {order} noch?", message: "Guten Tag! Ihre Bestellung bei {shop} ist noch nicht abgeschlossen. Der Link in dieser E-Mail funktioniert weiterhin. Falls Sie es sich anders überlegt haben, können Sie diese E-Mail ignorieren." }],
};
const en = {
  title: "Draft order reminders", save: "Save", saved: "Saved", loading: "Loading", failed: "Something went wrong. Reload the page and try again.",
  on: "Reminders are on", off: "Reminders are off", offText: "Nothing is sent until you turn them on. Only invoices sent after that are followed up, so old drafts are left alone.",
  onText: "Unpaid draft orders are checked every day at 10:00 in your store's time zone.",
  enable: "Send reminders automatically", weekdays: "Only send on weekdays",
  step: "Reminder", days: "Days after the previous email", subject: "Subject", message: "Message", remove: "Remove", add: "Add a reminder",
  help: "{order} becomes the draft order number and {shop} your store's name. Shopify sends the email with your own invoice template and payment link.",
  language: "Ready-made texts", use: "Use these texts",
  results: "Results", sentCount: "Reminders sent", paidCount: "Paid after a reminder", paidHelp: "They may have paid without the reminder too.",
  waiting: "Being followed up", none: "No unpaid draft orders to follow up right now.", order: "Draft order", sent: "Reminders sent", next: "Next reminder", done: "All sent", skipped: "Skipped (tag)", problem: "Could not be sent",
  skip: "Add the tag no-reminder to a draft order to leave it out.",
  steps: "Use one to three reminders.", daysError: "Days must be a whole number from 1 to 60.", text: "Every reminder needs a subject and a message.",
};
const sv = {
  title: "Påminnelser för utkastordrar", save: "Spara", saved: "Sparat", loading: "Laddar", failed: "Något gick fel. Ladda om sidan och försök igen.",
  on: "Påminnelserna är på", off: "Påminnelserna är av", offText: "Inget skickas förrän du slår på dem. Bara fakturor som skickas efter det följs upp, så gamla utkast lämnas i fred.",
  onText: "Obetalda utkastordrar kontrolleras varje dag kl. 10.00 i butikens tidszon.",
  enable: "Skicka påminnelser automatiskt", weekdays: "Skicka bara på vardagar",
  step: "Påminnelse", days: "Dagar efter förra mejlet", subject: "Ämne", message: "Meddelande", remove: "Ta bort", add: "Lägg till en påminnelse",
  help: "{order} blir utkastorderns nummer och {shop} butikens namn. Shopify skickar mejlet med din egen fakturamall och betallänk.",
  language: "Färdiga texter", use: "Använd texterna",
  results: "Resultat", sentCount: "Skickade påminnelser", paidCount: "Betalda efter en påminnelse", paidHelp: "De kan ha betalat även utan påminnelsen.",
  waiting: "Följs upp nu", none: "Inga obetalda utkastordrar att följa upp just nu.", order: "Utkastorder", sent: "Skickade påminnelser", next: "Nästa påminnelse", done: "Alla skickade", skipped: "Hoppas över (tagg)", problem: "Gick inte att skicka",
  skip: "Lägg taggen no-reminder på en utkastorder för att hoppa över den.",
  steps: "Använd en till tre påminnelser.", daysError: "Dagar måste vara ett heltal från 1 till 60.", text: "Varje påminnelse behöver ett ämne och ett meddelande.",
};
const es = {
  title: "Recordatorios de pedidos preliminares", save: "Guardar", saved: "Guardado", loading: "Cargando", failed: "Algo ha fallado. Recarga la página e inténtalo de nuevo.",
  on: "Los recordatorios están activados", off: "Los recordatorios están desactivados", offText: "No se envía nada hasta que los actives. Solo se siguen las facturas enviadas después, así que los pedidos antiguos no se tocan.",
  onText: "Los pedidos preliminares sin pagar se revisan cada día a las 10:00 en la zona horaria de tu tienda.",
  enable: "Enviar recordatorios automáticamente", weekdays: "Enviar solo de lunes a viernes",
  step: "Recordatorio", days: "Días después del correo anterior", subject: "Asunto", message: "Mensaje", remove: "Eliminar", add: "Añadir un recordatorio",
  help: "{order} será el número del pedido preliminar y {shop} el nombre de tu tienda. Shopify envía el correo con tu propia plantilla de factura y el enlace de pago.",
  language: "Textos preparados", use: "Usar estos textos",
  results: "Resultados", sentCount: "Recordatorios enviados", paidCount: "Pagados tras un recordatorio", paidHelp: "Puede que hubieran pagado también sin el recordatorio.",
  waiting: "En seguimiento", none: "Ahora no hay pedidos preliminares sin pagar.", order: "Pedido preliminar", sent: "Recordatorios enviados", next: "Próximo recordatorio", done: "Todos enviados", skipped: "Omitido (etiqueta)", problem: "No se pudo enviar",
  skip: "Añade la etiqueta no-reminder a un pedido preliminar para omitirlo.",
  steps: "Usa de uno a tres recordatorios.", daysError: "Los días deben ser un número entero de 1 a 60.", text: "Cada recordatorio necesita un asunto y un mensaje.",
};
export const UI = { en, sv, es };
