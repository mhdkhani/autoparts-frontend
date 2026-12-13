import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { Button, cx, EmptyState, Icon } from './base';
import { Input, Select } from './inputs';
import css from './ui.module.css';

// List-page table (server component). Search, sort and page live in the URL (?q=…&sort=name&dir=desc&page=2):
// they survive reloads and shared links, and server pages read them from `searchParams`.
//
//   const state = readTableState(await searchParams, { sortable: Object.keys(SORT), sort: 'id' });
//   <DataTable columns={...} rows={rows} rowKey={...} state={state} total={total} params={params} search="جستجو…" />

export type SortDir = 'asc' | 'desc';
/** `q` = search text ('' = no search) */
export type TableState = { page: number; pageSize: number; sort?: string; dir: SortDir; q: string };
export type TableFilter = {
  label: string;
  options?: { value: string; label: string }[];
};
export type SearchParams = Record<string, string | string[] | undefined>;

export type Column<T> = {
  key: string;
  title: ReactNode;
  /** cell content; default = row[key] */
  render?: (row: T) => ReactNode;
  /** the cell links here (row title → its edit page) */
  link?: (row: T) => string;
  /** the header becomes a sort link (?sort=<key>) */
  sortable?: boolean;
  /** left-to-right cell (usernames, emails, codes) */
  ltr?: boolean;
  /** let long text wrap instead of keeping one line */
  wrap?: boolean;
  width?: number | string;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
export function tableFilterValue(params: SearchParams, name: string): string {
  return one(params[name])?.trim() ?? '';
}

export function filterTableValue(params: SearchParams, name: string, options: NonNullable<TableFilter['options']>): string {
  const value = tableFilterValue(params, name);
  return options.some(option => option.value === value) ? value : '';
}

const fa = (n: number) => n.toLocaleString('fa-IR');

/** Reads page / sort / dir / q from the URL; `sortable` lists the allowed sort keys (anything else is ignored). */
export function readTableState(
  params: SearchParams,
  opts: { pageSize?: number; sortable?: string[]; sort?: string; dir?: SortDir } = {},
): TableState {
  const page = Number(one(params.page));
  const sort = one(params.sort);
  const dir = one(params.dir);
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    pageSize: opts.pageSize ?? 20,
    sort: sort && opts.sortable?.includes(sort) ? sort : opts.sort,
    dir: dir === 'asc' || dir === 'desc' ? dir : (opts.dir ?? 'asc'),
    q: (one(params.q) ?? '').trim(),
  };
}

/** a page past the end (old link, rows deleted) → the last page */
const clampPage = (page: number, pageSize: number, total: number) =>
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

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = 'موردی وجود ندارد.',
  state,
  total,
  params = {},
  search,
  filters = {},
  onPage,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  empty?: ReactNode;
  /** sort / page state (omit for a plain table) */
  state?: TableState;
  /** number of rows across all pages (shows pagination) */
  total?: number;
  params?: SearchParams;
  /** placeholder of a search box above the table (needs `state`) */
  search?: string;
  filters?: Record<string, TableFilter>;
  onPage?: (page: number) => void;
}) {
  const filterKeys = Object.keys(filters);
  const filtered = Boolean(state?.q || filterKeys.some(name => tableFilterValue(params, name)));
  return (
    <>
      {(search || filterKeys.length > 0) && state && (
        <TableFilters search={search} state={state} params={params} filters={filters} active={filtered} />
      )}
      <div className={css.tableWrap}>
        <table className={css.table}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} style={c.width ? { width: c.width } : undefined} aria-sort={ariaSort(c, state)}>
                  {c.sortable && state ? <SortLink column={c} state={state} params={params} /> : c.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((c) => {
                  const content = c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '');
                  return (
                    <td key={c.key} dir={c.ltr ? 'ltr' : undefined} className={c.wrap ? css.wrap : undefined}>
                      {c.link ? (
                        <Link href={c.link(row)} prefetch={false} className={css.rowLink}>
                          {content}
                        </Link>
                      ) : (
                        content
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <EmptyState
          icon={filtered ? 'search' : 'empty'}
          title={state?.q ? `نتیجه‌ای برای «${state.q}» پیدا نشد.` : filtered ? 'نتیجه‌ای مطابق فیلترها پیدا نشد.' : empty}
        />
      )}
      {state && total !== undefined && (
        <Pagination page={state.page} pageSize={state.pageSize} total={total} params={params} onPage={onPage} />
      )}
    </>
  );
}

function TableFilters({ search, state, params, filters, active }: {
  search?: string;
  state: TableState;
  params: SearchParams;
  filters: Record<string, TableFilter>;
  active: boolean;
}) {
  const clear = Object.fromEntries(['q', 'page', ...Object.keys(filters)].map(name => [name, undefined]));
  const keep = Object.entries(params).flatMap(([name, raw]) => {
    const value = one(raw);
    return Object.hasOwn(clear, name) || value === undefined ? [] : [[name, value] as const];
  });
  return (
    <form key={queryHref(params, { page: undefined })} role="search" method="get" className={css.tableSearch}>
      {keep.map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      {search && <Input type="search" name="q" defaultValue={state.q} placeholder={search} aria-label={search} />}
      {Object.entries(filters).map(([name, filter]) => filter.options ? (
        <Select key={name} name={name} aria-label={filter.label} defaultValue={filterTableValue(params, name, filter.options)}>
          <option value="">{filter.label}</option>
          {filter.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
      ) : (
        <Input key={name} type="search" name={name} aria-label={filter.label} placeholder={filter.label} defaultValue={tableFilterValue(params, name)} />
      ))}
      <Button type="submit" icon={<Icon name="search" size={16} />}>اعمال فیلتر</Button>
      {active && <Link href={queryHref(params, clear)} className={css.tableSearchClear}>پاک کردن فیلترها</Link>}
    </form>
  );
}

function SortLink<T>({ column, state, params }: { column: Column<T>; state: TableState; params: SearchParams }) {
  const active = state.sort === column.key;
  const next = active && state.dir === 'asc' ? 'desc' : 'asc';
  return (
    <Link
      href={queryHref(params, { sort: column.key, dir: next, page: undefined })}
      className={cx(css.sortLink, active && css.sortActive)}
      scroll={false}
    >
      {column.title}
      <span className={css.sortIcon} aria-hidden>
        {active ? (state.dir === 'asc' ? '▲' : '▼') : '⇅'}
      </span>
    </Link>
  );
}

function ariaSort<T>(c: Column<T>, state?: TableState) {
  if (!c.sortable || !state || state.sort !== c.key) return undefined;
  return state.dir === 'asc' ? 'ascending' : 'descending';
}

/** Page links under a table, kept in the URL (?page=). Hidden when everything fits on one page. */
export function Pagination({
  page,
  pageSize,
  total,
  params,
  onPage,
}: {
  page: number;
  pageSize: number;
  total: number;
  /** the page's current search params (other filters are kept in the links) */
  params: SearchParams;
  onPage?: (page: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (pageCount <= 1) return null;
  const current = clampPage(page, pageSize, total);
  function control(p: number, label: ReactNode, numbered = false) {
    const selected = numbered && p === current;
    const disabled = p < 1 || p > pageCount;
    const className = cx(css.pageLink, selected && css.pageCurrent, disabled && css.pageDisabled);
    const ariaCurrent = selected ? 'page' : undefined;
    if (disabled) return <span className={className} aria-disabled="true">{label}</span>;
    if (onPage) return <button type="button" className={className} onClick={() => onPage(p)} aria-current={ariaCurrent}>{label}</button>;
    return <Link prefetch={false} href={queryHref(params, { page: p === 1 ? undefined : p })} className={className} aria-current={ariaCurrent}>{label}</Link>;
  }
  const from = (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);

  return (
    <nav className={css.pager} aria-label="صفحه‌بندی">
      <span className={css.muted}>
        {fa(from)} تا {fa(to)} از {fa(total)}
      </span>
      <div className={css.pages}>
        {control(current - 1, 'قبلی')}
        {pageList(current, pageCount).map((p, i) => p === null ? (
          <span key={`gap${i}`} className={css.pageGap}>…</span>
        ) : (
          <Fragment key={p}>{control(p, fa(p), true)}</Fragment>
        ))}
        {control(current + 1, 'بعدی')}
      </div>
    </nav>
  );
}

/** 1 … 4 5 [6] 7 8 … 20 */
function pageList(current: number, count: number): (number | null)[] {
  const pages = new Set([1, count, current - 1, current, current + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? [null, p] : [p]));
}
