function pad(n) {
  return String(n).padStart(2, '0');
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function hoursNow(now) {
  return now.getHours() + now.getMinutes() / 60;
}

/** Slots still open today: a slot must start at least `leadHours` from now. */
export function openSlotsToday(now, slots, leadHours) {
  const earliest = hoursNow(now) + leadHours;
  return slots.filter((s) => s.start >= earliest);
}

/** Dates a customer can book: today (if a slot is still open) and the following days. */
export function bookableDates(now, slots, leadHours, days) {
  const dates = [];
  const start = openSlotsToday(now, slots, leadHours).length > 0 ? 0 : 1;
  for (let i = start; dates.length < days; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    dates.push(toISODate(d));
  }
  return dates;
}

/** Slots available on a date: today only offers slots that start late enough. */
export function slotsFor(dateISO, now, slots, leadHours) {
  if (dateISO === toISODate(now)) return openSlotsToday(now, slots, leadHours);
  return slots;
}

/** Event dates: from tomorrow up to `months` ahead, as min/max for a date input. */
export function eventDateRange(now, months = 6) {
  const min = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const max = new Date(now.getFullYear(), now.getMonth() + months, now.getDate());
  return { min: toISODate(min), max: toISODate(max) };
}
