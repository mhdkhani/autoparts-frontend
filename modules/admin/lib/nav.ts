// ⭐ The panel menu — the ONE place to change it (PROJECT-NOTES §8).
// Everything else reads from here: the sidebar (AdminNav), who may open each page (adminPage() in auth.ts),
// breadcrumbs, page titles, and the frontend's list of permission keys (Permission).
//
// Only sections that work are listed: a new section gets its item here when its page is built.
//
// Every item MUST declare its `acl`:
//   'superadmin'   only a role with «همه‌ی دسترسی‌ها» (مدیر کل)
//   '<key>'        roles that have this permission key (backend: admin-permissions.ts + @RequirePermission)
//   'any'          every signed-in admin — only the dashboard
import type { Crumb, IconName } from '@admin/components/ui';

type Acl = string;
export type NavLink = {
  readonly href: string;
  readonly label: string;
  readonly acl: Acl;
};
export type NavSection = { readonly title?: string; readonly items: readonly NavLink[] };
export type NavGroup = {
  readonly key: string;
  readonly label: string;
  readonly icon: IconName;
  readonly linkToFirstItem?: boolean;
  readonly sections: readonly NavSection[];
};
export type NavTop = NavLink & { readonly icon: IconName };
export type NavEntry = NavTop | NavGroup;

export const INVENTORY_LIST = '/admin/catalog/inventory';

export const REVIEWS_HREF = '/admin/catalog/reviews';

export const REPORTS_HREF = '/admin/reports';
export const ORDERS_HREF = '/admin/orders';
export const SHIPPING_METHODS_HREF = '/admin/shipping/methods';
export const CUSTOMERS_HREF = '/admin/customers';
export const CUSTOMER_SECTION = {
  href: CUSTOMERS_HREF, label: 'لیست مشتریان', acl: 'customers.view', editAcl: 'customers.manage',
} as const;
export const TICKETS_HREF = '/admin/tickets';
export const TICKETS_WORKLOAD_HREF = '/admin/tickets/workload';
export const PART_REQUESTS_HREF = '/admin/part-requests';
export const PRICING_REQUESTS_HREF = '/admin/pricing/requests';
export const DISCOUNTS_HREF = '/admin/marketing/discounts';
export const DAILY_OFFERS_HREF = '/admin/marketing/daily-offers';

export const LOCATION_SECTIONS = {
  regions: { href: '/admin/system/locations/regions', label: 'استان‌ها', singular: 'استان', acl: 'system.regions.view', editAcl: 'system.regions.edit' },
  cities: { href: '/admin/system/locations/cities', label: 'شهرها', singular: 'شهر', acl: 'system.cities.view', editAcl: 'system.cities.edit' },
} as const;

export type LocationKind = keyof typeof LOCATION_SECTIONS;

export const NAV = [
  { href: '/admin', label: 'داشبورد', icon: 'dashboard', acl: 'any' },
  {
    key: 'catalog',
    label: 'قطعات',
    icon: 'parts',
    sections: [
      {
        items: [
          { href: '/admin/catalog/categories', label: 'دسته‌بندی‌ها', acl: 'catalog.categories' },
          { href: '/admin/catalog/attributes', label: 'ویژگی‌ها', acl: 'catalog.attributes' },
          { href: '/admin/catalog/attribute-sets', label: 'مجموعه‌ی ویژگی‌ها', acl: 'catalog.attribute_sets' },
          { href: '/admin/catalog/brands', label: 'برندهای قطعه', acl: 'catalog.brands' },
          { href: INVENTORY_LIST, label: 'موجودی کالاها', acl: 'catalog.inventory' },
          { href: '/admin/catalog/products', label: 'محصولات', acl: 'catalog.products' },
          { href: '/admin/catalog/product-import', label: 'ایمپورت اکسل محصولات', acl: 'catalog.product_import' },
          { href: '/admin/catalog/vehicles', label: 'بانک خودرو', acl: 'catalog.vehicles' },
        ],
      },
    ],
  },
  { href: REPORTS_HREF, label: 'گزارش‌ها و تحلیل عملکرد', icon: 'dashboard', acl: 'reports.view' },
  { href: ORDERS_HREF, label: 'سفارش‌ها', icon: 'empty', acl: 'sales.orders.view' },
  { href: PRICING_REQUESTS_HREF, label: 'درخواست‌های قیمت‌گذاری', icon: 'empty', acl: 'pricing.manage' },
  { href: SHIPPING_METHODS_HREF, label: 'روش‌های ارسال', icon: 'shipping', acl: 'sales.shipping.methods' },
  {
    key: 'marketing',
    label: 'مارکتینگ',
    icon: 'marketing',
    sections: [
      { items: [
          { href: REVIEWS_HREF, label: 'نظرات محصولات', acl: 'catalog.reviews' },
          { href: '/admin/marketing/discounts', label: 'قوانین کد تخفیف', acl: 'marketing.discounts' },
          { href: '/admin/marketing/daily-offers', label: 'پیشنهادهای روزانه', acl: 'marketing.daily_offers' },
        ] },
    ],
  },
  {
    key: 'customers',
    label: 'مشتریان',
    icon: 'customers',
    linkToFirstItem: true,
    sections: [
      {
        items: [
          CUSTOMER_SECTION,
          { href: '/admin/garage', label: 'خودروهای مشتریان', acl: 'customers.garage' },
          { href: TICKETS_HREF, label: 'تیکت‌ها', acl: 'support.tickets' },
          { href: TICKETS_WORKLOAD_HREF, label: 'بار کاری کارشناسان', acl: 'support.tickets.workload' },
          { href: PART_REQUESTS_HREF, label: 'درخواست‌های قطعه', acl: 'support.part_requests' },
        ],
      },
    ],
  },
  {
    key: 'site',
    label: 'سایت',
    icon: 'system',
    sections: [
      {
        title: 'دسترسی‌ها',
        items: [
          { href: '/admin/system/users', label: 'همه‌ی کاربران', acl: 'system.users' },
          { href: '/admin/system/locked-users', label: 'کاربران قفل‌شده', acl: 'system.users' },
          { href: '/admin/system/roles', label: 'نقش‌های کاربری', acl: 'system.roles' },
        ],
      },
      {
        title: 'تقسیمات کشوری',
        items: [LOCATION_SECTIONS.regions, LOCATION_SECTIONS.cities],
      },
      {
        title: 'تنظیمات',
        items: [
          { href: '/admin/system/config', label: 'تنظیمات سایت', acl: 'system.config' },
          { href: '/admin/system/media', label: 'مدیریت فایل‌ها', acl: 'system.media' },
        ],
      },
    ],
  },
] as const satisfies readonly NavEntry[];

// ---------- derived from NAV (nothing below needs editing when the menu changes) ----------

type Entry = (typeof NAV)[number];
type ItemOf<E> = E extends { readonly sections: readonly (infer S)[] } ? (S extends { readonly items: readonly (infer I)[] } ? I : never) : E;
type Item = ItemOf<Entry>;
type AclOf<I> = I extends { readonly acl: infer A; readonly editAcl: infer E } ? A | E :
  I extends { readonly acl: infer A } ? A : never;
type HrefOf<I> = I extends { readonly href: infer H } ? H : never;

/** Permission keys the panel uses — taken from the menu's acl values (the backend list: admin-permissions.ts). */
export type Permission = Exclude<AclOf<Item>, 'superadmin' | 'any'>;
/** Every menu URL; adminPage() only accepts these, so a page can't point at a missing / removed item. */
export type NavHref = HrefOf<Item>;

/** What the admin's token allows (GET /api/admin/auth/me). */
export type Access = { allPermissions: boolean; permissions: readonly string[] };

export function hasAccess(acl: Acl, access: Access | null): boolean {
  if (!access) return false;
  if (acl === 'any' || access.allPermissions) return true;
  return acl !== 'superadmin' && access.permissions.includes(acl);
}

export const isNavGroup = (e: NavEntry): e is NavGroup => 'sections' in e;

export type NavHit = { item: NavLink; group?: NavGroup; section?: NavSection };

/** The menu item whose href is exactly `href` (with its group / section). */
export function navItem(href: string): NavHit | undefined {
  for (const e of NAV as readonly NavEntry[]) {
    if (!isNavGroup(e)) {
      if (e.href === href) return { item: e };
      continue;
    }
    for (const section of e.sections) {
      const item = section.items.find((i) => i.href === href);
      if (item) return { item, group: e, section };
    }
  }
  return undefined;
}

/** Breadcrumb of a menu page: group › section. linkItem = for its sub-pages (new / edit): group › item (link). */
export function navCrumbs(hit: NavHit, linkItem = false): Crumb[] {
  const crumbs: Crumb[] = hit.group ? [{ label: hit.group.label }] : [];
  if (linkItem) crumbs.push({ label: hit.item.label, href: hit.item.href });
  else if (hit.section?.title) crumbs.push({ label: hit.section.title });
  return crumbs;
}

/** The item's label, for `export const metadata = { title: navLabel('/admin/…') }`. */
export const navLabel = (href: NavHref): string => navItem(href)!.item.label;

/** id of the hidden checkbox that opens the sidebar on small screens (AdminShell / AdminNav) */
export const NAV_TOGGLE_ID = 'admin-nav-toggle';
