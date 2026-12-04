/**
 * Gentle streak: consecutive weeks (Monday start) with at least one memory.
 * The current week never breaks a streak, and one empty week is forgiven.
 */
function weekStart(date: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export function weeksExplored(dates: (string | Date)[], now = new Date()) {
  const weeks = new Set(dates.map(d => weekStart(new Date(d))));
  const current = weekStart(now);
  const activeThisWeek = weeks.has(current);
  let streak = activeThisWeek ? 1 : 0;
  let skipUsed = false;
  const cursor = new Date(current);
  for (let guard = 0; guard < 520; guard++) {
    cursor.setDate(cursor.getDate() - 7);
    const key = weekStart(cursor);
    if (weeks.has(key)) { streak++; continue; }
    const earlier = new Date(cursor); earlier.setDate(earlier.getDate() - 7);
    if (!skipUsed && streak > 0 && weeks.has(weekStart(earlier))) { skipUsed = true; continue; }
    if (!skipUsed && streak === 0 && guard === 0 && weeks.has(weekStart(earlier))) { skipUsed = true; continue; }
    break;
  }
  return { weeks: streak, activeThisWeek, skipUsed };
}
