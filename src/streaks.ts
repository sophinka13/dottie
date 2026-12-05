import { keyFor } from './data';

function dayNumber(key: string) {
  return Date.parse(key + 'T00:00:00Z') / 86_400_000;
}

export function streaks(dates: string[], today: Date, year: number) {
  const end = year === today.getFullYear() ? dayNumber(keyFor(today)) : dayNumber(`${year}-12-31`);
  const days = dates.map(dayNumber).filter(day => day <= end).sort((a, b) => a - b);
  let length = 0;
  let longest = 0;
  let previous = -Infinity;
  for (const day of days) {
    length = day === previous + 1 ? length + 1 : 1;
    longest = Math.max(longest, length);
    previous = day;
  }
  const current = year === today.getFullYear() && previous >= end - 1 ? length : 0;
  return { current, longest };
}
