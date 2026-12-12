/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function previousDayKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return dayKey(new Date(year, month - 1, day - 1));
}

/** A streak only counts if the last play was today or yesterday. */
export function activeStreak(streak, today = dayKey()) {
  return streak.lastDay === today || streak.lastDay === previousDayKey(today) ? streak.current : 0;
}
