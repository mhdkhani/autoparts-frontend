import type { Glyph } from './AccountGlyph';

export const accountNavigation = [
  ['dashboard', 'داشبورد', 'grid'],
  ['orders', 'سفارش‌های من', 'box', 'orders'],
  ['track', 'پیگیری سفارش', 'truck'],
  ['addresses', 'نشانی‌های من', 'pin'],
  ['wishlist', 'علاقه‌مندی‌ها', 'heart', 'wishlist'],
  ['vehicles', 'خودروهای من', 'car', 'vehicles'],
  ['reviews', 'نظرات من', 'chat', 'reviews'],
  ['profile', 'اطلاعات حساب', 'idcard'],
] as const satisfies readonly (readonly [string, string, Glyph, string?])[];

export type AccountSection = (typeof accountNavigation)[number][0];
export type AccountRoute = { section: AccountSection; code?: string };

export function accountPath(section: AccountSection, code?: string) {
  const base = section === 'dashboard' ? '/account' : '/account/' + section;
  return code ? base + '/' + encodeURIComponent(code) : base;
}

export function matchAccountRoute(segments: string[]): AccountRoute | undefined {
  if (!segments.length) return { section: 'dashboard' };
  const [name, code] = segments;
  const entry = accountNavigation.find(([section]) => section === name);
  if (!entry || name === 'dashboard') return;
  if (segments.length === 1) return { section: entry[0] };
  if (segments.length !== 2 || (name !== 'orders' && name !== 'track')) return;
  if (!code || /[/\\]/.test(code) || code === '.' || code === '..') return;
  return { section: name, code };
}
