import { DAYS_OF_WEEK } from '../constants/assessment';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Formats a Date in LOCAL timezone as YYYY-MM-DD (avoids UTC drift).
 */
export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses YYYY-MM-DD strictly in local timezone without UTC shift.
 */
export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('T')[0].split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  }
  return new Date(dateStr);
}

export function formatReadableDate(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatShortDate(dateStr: string): string {
  const d = parseLocalDate(dateStr);
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function formatGreeting(name?: string, date: Date = new Date()): string {
  const hour = date.getHours();
  const prefix = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const firstName = name?.trim().split(/\s+/)[0] || 'there';
  return `${prefix}, ${firstName}!`;
}

export function formatTodayBanner(date: Date = new Date()): string {
  return `${DAYS_OF_WEEK[date.getDay()]}, ${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/**
 * Returns the Monday-based local week key YYYY-MM-DD.
 */
export function getWeekStartKey(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? parseLocalDate(dateInput) : new Date(dateInput);
  d.setHours(12, 0, 0, 0);
  const day = d.getDay(); // 0=Sun .. 6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toLocalDateString(d);
}

/**
 * Computes consecutive weekly assessment streak ending at the current or previous week.
 */
export function calculateWeeklyStreak(assessmentDates: string[], today: Date = new Date()): number {
  if (!assessmentDates.length) return 0;
  const uniqueWeeks = Array.from(new Set(assessmentDates.map((d) => getWeekStartKey(d)))).sort(
    (a, b) => (a > b ? -1 : a < b ? 1 : 0)
  );

  const currentWeek = getWeekStartKey(today);
  const prevWeekDate = parseLocalDate(currentWeek);
  prevWeekDate.setDate(prevWeekDate.getDate() - 7);
  const prevWeek = toLocalDateString(prevWeekDate);

  if (uniqueWeeks[0] !== currentWeek && uniqueWeeks[0] !== prevWeek) {
    return 0;
  }

  let streak = 1;
  let expectedDate = parseLocalDate(uniqueWeeks[0]);
  for (let i = 1; i < uniqueWeeks.length; i++) {
    expectedDate.setDate(expectedDate.getDate() - 7);
    const expectedKey = toLocalDateString(expectedDate);
    if (uniqueWeeks[i] === expectedKey) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getNextCheckInDate(preferredDay = 'Sunday', fromDate: Date = new Date()): Date {
  const targetIdx = DAYS_OF_WEEK.indexOf(preferredDay);
  const dayIdx = targetIdx >= 0 ? targetIdx : 0;
  const result = new Date(fromDate);
  result.setHours(18, 0, 0, 0);
  let delta = (dayIdx - result.getDay() + 7) % 7;
  if (delta === 0) delta = 7;
  result.setDate(result.getDate() + delta);
  return result;
}

export function hasAssessmentThisWeek(assessmentDates: string[], today: Date = new Date()): boolean {
  const thisWeek = getWeekStartKey(today);
  return assessmentDates.some((d) => getWeekStartKey(d) === thisWeek);
}

export function isSameDay(a: string, b: string): boolean {
  return a.split('T')[0] === b.split('T')[0];
}
