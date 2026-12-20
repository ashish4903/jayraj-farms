function pad(n) {
  return String(n).padStart(2, '0');
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Same-day delivery is possible only when the order is placed before the cut-off hour. */
export function sameDayOpen(now, cutoffHour) {
  return now.getHours() < cutoffHour;
}

/** Dates a customer can book: today (if before cut-off) and the following days. */
export function bookableDates(now, cutoffHour, days) {
  const dates = [];
  const start = sameDayOpen(now, cutoffHour) ? 0 : 1;
  for (let i = start; dates.length < days; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    dates.push(toISODate(d));
  }
  return dates;
}

/** Slots available on a date: only same-day slots are offered for today. */
export function slotsFor(dateISO, now, slots) {
  if (dateISO === toISODate(now)) return slots.filter((s) => s.sameDay);
  return slots;
}
