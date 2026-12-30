import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button, cx, EmptyState, Icon } from './base';
import { Input, Select } from './inputs';
import { FormError } from './form';
import { Pagination } from './Pager';
import {
  filterTableValue,
  queryHref,
  tableFilterValue,
  withBack,
  type SearchParams,
  type TableFilter,
  type TableState,
} from './table-state';
import css from './ui.module.css';

// List-page table (server component). Search, size, sort and page live in the URL
// (?q=…&size=50&sort=name&dir=desc&page=2): they survive reloads, shared links and the return from a detail page.
//
//   const state = readTableState(await searchParams, { sortable: Object.keys(SORT), sort: 'id' });
//   <DataTable columns={...} rows={rows} rowKey={...} state={state} total={total} params={params} search="جستجو…" />

export {
  backHref,
  filterTableValue,
  PAGE_SIZES,
  pageSizeOf,
  queryHref,
  readTableState,
  safeBackPath,
  tableFilterValue,
  withBack,
  type SearchParams,
  type TableFilter,
  type TableState,
} from './table-state';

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

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty = 'موردی وجود ندارد.',
  state,
  total,
  params = {},
  search,
  filterError,
  filters = {},
  onPage,
  onSize,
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
  filterError?: string;
  filters?: Record<string, TableFilter>;
  onPage?: (page: number) => void;
  onSize?: (pageSize: number) => void;
}) {
  const filterKeys = Object.keys(filters);
  const filtered = Boolean(state?.q || filterKeys.some(name => tableFilterValue(params, name)));
  const controls = (search || filterKeys.length > 0) && state && (
    <TableFilters search={search} state={state} params={params} filters={filters} active={filtered} />
  );
  if (filterError) return <>{controls}<FormError>{filterError}</FormError></>;
  const pager = state && total !== undefined && (
    <Pagination page={state.page} pageSize={state.pageSize} total={total} params={params} onPage={onPage} onSize={onSize} />
  );
  return (
    <>
      {controls}
      {pager && <div className={css.pagerTop}>{pager}</div>}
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
                        <Link href={withBack(c.link(row), params)} prefetch={false} className={css.rowLink}>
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
      {pager}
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
    const value = Array.isArray(raw) ? raw[0] : raw;
    return Object.hasOwn(clear, name) || value === undefined ? [] : [[name, value] as const];
  });
  return (
    <form key={queryHref(params, { page: undefined })} role="search" method="get" className={css.tableSearch}>
      {keep.map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      {search && <Input type="search" name="q" defaultValue={state.q} placeholder={search} aria-label={search} />}
            {Object.entries(filters).map(([name, filter]) => filter.render ? (
        <div key={name}>{filter.render({ name, params, label: filter.label })}</div>
      ) : filter.options ? (
        <Select key={name} name={name} aria-label={filter.label} defaultValue={filterTableValue(params, name, filter.options)}>
          <option value="">{filter.label}</option>
          {filter.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </Select>
            ) : (
        <Input key={name} type={filter.inputType ?? 'search'} name={name} aria-label={filter.label} placeholder={filter.label} defaultValue={tableFilterValue(params, name)} />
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
