const persian = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
});
const DAY_MS = 86400000;

export function toJalali(gy: number, gm: number, gd: number) {
  const parts = persian.formatToParts(Date.UTC(gy, gm - 1, gd));
  const part = (key: Intl.DateTimeFormatPartTypes) => Number(parts.find(p => p.type === key)?.value);
  return { jy: part('year'), jm: part('month'), jd: part('day') };
}

// March 25 always falls in Farvardin for the years supported by the picker.
function newYearUtc(jy: number): number {
  const gy = jy + 621;
  return Date.UTC(gy, 2, 25) - (toJalali(gy, 3, 25).jd - 1) * DAY_MS;
}

export function toGregorian(jy: number, jm: number, jd: number) {
  const offset = (jm - 1) * 30 + Math.min(jm - 1, 6) + jd - 1;
  const date = new Date(newYearUtc(jy) + offset * DAY_MS);
  return { gy: date.getUTCFullYear(), gm: date.getUTCMonth() + 1, gd: date.getUTCDate() };
}

export function todayJalali(): { jy: number; jm: number; jd: number } {
  const now = new Date();
  return toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function formatJalali(jy: number, jm: number, jd: number): string {
  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
}

export function isoToJalali(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const j = toJalali(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  return formatJalali(j.jy, j.jm, j.jd);
}

export function parseJalali(str: string): { jy: number; jm: number; jd: number } | null {
  if (!str) return null;
  const normalized = str.trim().replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/-/g, '/');
  if (!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(normalized)) return null;
  const [jy, jm, jd] = normalized.split('/').map(Number);
  if (jy < 1000 || jy > 9377 || jm < 1 || jm > 12 || jd < 1 || jd > jalaliMonthDays(jy, jm)) return null;
  return { jy, jm, jd };
}

export function jalaliMonthDays(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return (newYearUtc(jy + 1) - newYearUtc(jy)) / DAY_MS - 336;
}

export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const JALALI_WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];