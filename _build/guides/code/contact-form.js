const form = document.getElementById("contact");
const note = document.getElementById("status");
const button = form.querySelector("button");

form.addEventListener("submit", async event => {
  event.preventDefault();
  button.disabled = true;
  note.textContent = "Sending…";
  try {
    const reply = await fetch(form.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    if (!reply.ok) throw new Error("HTTP " + reply.status);
    form.reset();
    note.textContent = "Thank you. We have your message.";
  } catch (error) {
    note.textContent = "Your message was not sent. " +
      "Please email us at hello@example.com instead.";
  }
  button.disabled = false;
});
