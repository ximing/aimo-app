export function localDay(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDay(day: string, delta: number): string {
  const [year, month, date] = day.split('-').map(Number);
  const next = new Date(year, (month || 1) - 1, date || 1);
  next.setDate(next.getDate() + delta);
  return localDay(next);
}

/** Half-open local midnight range for the API. */
export function dayRange(day: string): { from: string; to: string } {
  const [year, month, date] = day.split('-').map(Number);
  const start = new Date(year, (month || 1) - 1, date || 1, 0, 0, 0, 0);
  const end = new Date(year, (month || 1) - 1, (date || 1) + 1, 0, 0, 0, 0);
  return { from: start.toISOString(), to: end.toISOString() };
}

export function dayLabel(day: string, today: string): string {
  if (day === today) return '今天';
  if (day === shiftDay(today, -1)) return '昨天';
  const [year, month, date] = day.split('-');
  if (year === today.slice(0, 4)) return `${Number(month)}月${Number(date)}日`;
  return `${year}年${Number(month)}月${Number(date)}日`;
}

export function clockLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}
