var COMPANY = "My Company";
var NAME_QUESTION = "Name";    // exactly as written in the form
var EMAIL_QUESTION = "Email";  // exactly as written in the form
var SUBJECT = "Thanks for your message, {name}";
var MESSAGE = "Hi {name},\n\n" +
  "Thank you for getting in touch. We have your message " +
  "and will answer within one working day.\n\n" +
  "Best regards,\n" + COMPANY;

function sendAutoReply(e) {
  var name = answer(e, NAME_QUESTION) || "there";
  var email = answer(e, EMAIL_QUESTION);
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    console.warn("No valid email address, nothing sent. Questions: " +
      Object.keys(e.namedValues).join(" | "));
    return;
  }
  MailApp.sendEmail({
    to: email,
    subject: SUBJECT.replace("{name}", name),
    body: MESSAGE.replace("{name}", name),
    name: COMPANY
  });
}

function answer(e, question) {
  return (e.namedValues[question] || [""]).join(", ").trim();
}
