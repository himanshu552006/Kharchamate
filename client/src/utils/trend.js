/** Collapse daily rows into Monday-based weeks. Each row is labelled by its first day shown. */
export function groupByWeek(days) {
  const weeks = [];
  for (const day of days) {
    const isMonday = new Date(`${day.date}T00:00:00Z`).getUTCDay() === 1;
    if (!weeks.length || isMonday) weeks.push({ date: day.date, total: 0 });
    const week = weeks[weeks.length - 1];
    week.total = Math.round((week.total + day.total) * 100) / 100;
  }
  return weeks;
}
