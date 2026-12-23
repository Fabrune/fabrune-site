    var daysLeft = Math.round((midnight(due) - today) / DAY);
    if (daysLeft < 0 || daysLeft > DAYS_BEFORE) continue;
