// URL state shared by admin list tables (?page=&size=&sort=&dir=&q=&filters): used by the server
// DataTable and the client Pager, so it has no hooks and no server-only imports.

export type SortDir = 'asc' | 'desc';
/** `q` = search text ('' = no search) */
export type TableState = { page: number; pageSize: number; sort?: string; dir: SortDir; q: string };
export type TableFilter = {
  label: string;
  options?: { value: string; label: string }[];
  /** input type for a free-text filter (default 'search') */
  inputType?: string;
  /** custom control renderer (e.g. date picker) */
  render?: (ctx: { name: string; params: SearchParams; label: string }) => React.ReactNode;
};
export type SearchParams = Record<string, string | string[] | undefined>;

/** Rows per page offered by every admin list (?size=). */
export const PAGE_SIZES = [20, 50, 100, 200];

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function pageSizeOf(value: string | string[] | undefined, fallback = PAGE_SIZES[0]): number {
  const n = Number(one(value));
  return PAGE_SIZES.includes(n) ? n : fallback;
}

export function tableFilterValue(params: SearchParams, name: string): string {
  return one(params[name])?.trim() ?? '';
}

export function filterTableValue(params: SearchParams, name: string, options: NonNullable<TableFilter['options']>): string {
  const value = tableFilterValue(params, name);
  return options.some(option => option.value === value) ? value : '';
}

/** Reads page / size / sort / dir / q from the URL; `sortable` lists the allowed sort keys (anything else is ignored). */
export function readTableState(
  params: SearchParams,
  opts: { pageSize?: number; sortable?: string[]; sort?: string; dir?: SortDir } = {},
): TableState {
  const page = Number(one(params.page));
  const sort = one(params.sort);
  const dir = one(params.dir);
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    pageSize: opts.pageSize ?? pageSizeOf(params.size),
    sort: sort && opts.sortable?.includes(sort) ? sort : opts.sort,
    dir: dir === 'asc' || dir === 'desc' ? dir : (opts.dir ?? 'asc'),
    q: (one(params.q) ?? '').trim(),
  };
}

/** a page past the end (old link, rows deleted) → the last page */
export const clampPage = (page: number, pageSize: number, total: number) =>
  Math.min(page, Math.max(1, Math.ceil(total / pageSize)));

/** "?a=1&page=2" from the current params with some keys changed (undefined removes a key). */
export function queryHref(params: SearchParams, patch: Record<string, string | number | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const value = one(v);
    if (value !== undefined && !(k in patch)) q.set(k, value);
  }
  for (const [k, v] of Object.entries(patch)) if (v !== undefined) q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : '?';
}

/** Only panel paths are accepted as a return target (?back=…); anything else is null. */
export function safeBackPath(value: string | null | undefined): string | null {
  if (
    value &&
    /^\/admin(\/|\?|$)/.test(value) &&
    !value.startsWith('/admin/login') &&
    !value.startsWith('/admin/api') &&
    !value.includes('//') &&
    !value.includes('\\')
  ) {
    return value;
  }
  return null;
}

/**
 * Return target for ?back=: a panel path (/admin/…) or a query string (?page=2&size=50) relative to `listHref`.
 * Anything else → null.
 */
export function backHref(listHref: string, value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith('?')) {
    return /^\?[^/\\]*$/.test(value) && !value.includes('//') ? listHref + value : null;
  }
  return safeBackPath(value);
}

/** Row link that remembers the list's page/size/search/filters, so «بازگشت» returns to the same list view. */
export function withBack(href: string, params: SearchParams): string {
  const current = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const value = one(v);
    if (value !== undefined) current.set(k, value);
  }
  const query = current.toString();
  if (!query) return href;
  return `${href}${href.includes('?') ? '&' : '?'}back=${encodeURIComponent('?' + query)}`;
}
