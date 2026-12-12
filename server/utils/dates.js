// Calendar dates are plain "YYYY-MM-DD" strings. An expense made on 1 March stays on
// 1 March in every time zone. All arithmetic is done in UTC so DST never shifts a day.
const DAY_MS = 86_400_000;

const parse = (date) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const format = (d) => d.toISOString().slice(0, 10);

export const isValidDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parse(s).getTime()) && format(parse(s)) === s;
export const addDays = (date, n) => format(new Date(parse(date).getTime() + n * DAY_MS));
export const monthOf = (date) => date.slice(0, 7);
export const dayOfMonth = (date) => Number(date.slice(8, 10));
export const daysInMonth = (month) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};
export const monthRange = (month) => ({
  start: `${month}-01`,
  end: `${month}-${String(daysInMonth(month)).padStart(2, '0')}`,
});
/** Monday-to-Sunday week containing `date`. */
export const weekRange = (date) => {
  const start = addDays(date, -((parse(date).getUTCDay() + 6) % 7));
  return { start, end: addDays(start, 6) };
};
export const eachDay = (start, end) => {
  const days = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  return days;
};
/** Server's own "today" (UTC). Clients normally send their local date instead. */
export const utcToday = () => format(new Date());
