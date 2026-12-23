var TAB = "Invoices";
var DAYS_AFTER = 3;            // remind when the date is this many days ago
var COMPANY = "My Company";
var DAY = 24 * 60 * 60 * 1000;

function sendReminders() {
  var sheet = SpreadsheetApp.getActive().getSheetByName(TAB);
  var rows = sheet.getDataRange().getValues();
  var today = midnight(new Date());

  for (var i = 1; i < rows.length; i++) {        // row 0 is the headings
    var name = rows[i][0], email = rows[i][1], due = rows[i][2];
    var what = rows[i][3], paid = rows[i][4], reminded = rows[i][5];
    if (!email || paid || reminded || !(due instanceof Date)) continue;

    var daysLate = Math.round((today - midnight(due)) / DAY);
    if (daysLate < DAYS_AFTER) continue;

    MailApp.sendEmail({
      to: email,
      subject: "Reminder: " + what,
      body: "Hi " + name + ",\n\n" +
        "We have not seen a payment for " + what + " yet. " +
        "If you have already paid, thank you, and please ignore this message.\n\n" +
        "Best regards,\n" + COMPANY,
      name: COMPANY
    });
    // Column F: never remind this row again
    sheet.getRange(i + 1, 6).setValue(new Date());
  }
}

function midnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
