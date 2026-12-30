import { parseJalali, toGregorian } from '@admin/lib/jalali';

// Match the API's Jalali and Gregorian date-only formats, including pasted local digits.
function dayNumber(text: string) {
  const value = text.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) % 16)).replace(/\//g, '-');
  if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1300) return null;
  if (year < 1900) {
    const j = parseJalali(value);
    if (!j) return null;
    const { gy, gm, gd } = toGregorian(j.jy, j.jm, j.jd);
    return Date.UTC(gy, gm - 1, gd);
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date.getTime() : null;
}

export function dateFilterError(from: string, to: string) {
  const start = from ? dayNumber(from) : null;
  const end = to ? dayNumber(to) : null;
  if (from && start === null) return '«تاریخ از» معتبر نیست. تاریخ را به شکل ۱۴۰۵/۰۹/۱۴ وارد کنید.';
  if (to && end === null) return '«تاریخ تا» معتبر نیست. تاریخ را به شکل ۱۴۰۵/۰۹/۱۴ وارد کنید.';
  if (start !== null && end !== null && start > end) {
    return 'تاریخ شروع باید پیش از پایان یا برابر آن باشد.';
  }
}
