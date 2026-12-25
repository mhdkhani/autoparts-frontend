export function toGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  jy += 1595;
  let days = -355668 + 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const salA = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (; gm < 13 && gd > salA[gm]; gm++) gd -= salA[gm];
  return { gy, gm, gd };
}

export function toJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  let d4 = gy >= 0 ? gy - 1600 : gy - 1599;
  const gdm = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let day = 365 * d4 + Math.floor(d4 / 4) - Math.floor(d4 / 100) + Math.floor(d4 / 400);
  for (let i = 0; i < gm; i++) day += gdm[i];
  day += gd - 1;
  let jdn = day - 79;
  let jnp = Math.floor(jdn / 12053);
  jdn %= 12053;
  let jy = 979 + 33 * jnp + 4 * Math.floor(jdn / 1461);
  jdn %= 1461;
  if (jdn >= 366) {
    jy += Math.floor((jdn - 1) / 365);
    jdn = (jdn - 1) % 365;
  }
  let jm: number, jd: number;
  if (jdn < 186) {
    jm = 1 + Math.floor(jdn / 31);
    jd = (jdn % 31) + 1;
  } else {
    jm = 7 + Math.floor((jdn - 186) / 30);
    jd = ((jdn - 186) % 30) + 1;
  }
  return { jy, jm, jd };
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
  const parts = str.trim().replace(/-/g, '/').split('/').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const [jy, jm, jd] = parts;
  if (jy < 1300 || jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;
  return { jy, jm, jd };
}

export function jalaliMonthDays(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  // Esfand
  const isLeap = ((jy % 33) * 8 + 13) % 33 < 8; // approximate; use exact
  // exact leap check:
  const leap = (jy % 33 === 1 || jy % 33 === 5 || jy % 33 === 9 || jy % 33 === 13 || jy % 33 === 17 || jy % 33 === 22 || jy % 33 === 26 || jy % 33 === 30);
  return leap ? 30 : 29;
}

export const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const JALALI_WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];