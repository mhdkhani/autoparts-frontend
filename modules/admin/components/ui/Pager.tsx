'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useState, type FormEvent, type ReactNode } from 'react';
import { cx } from './base';
import { clampPage, PAGE_SIZES, queryHref, type SearchParams } from './table-state';
import css from './ui.module.css';

const fa = (n: number) => n.toLocaleString('fa-IR');

const toNumber = (value: string) => {
  const latin = value.trim()
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660));
  const n = Number(latin);
  return Number.isSafeInteger(n) ? n : NaN;
};

/**
 * Shared list pager: first/previous, numbered pages with first/last and a window around the current page,
 * next/last, rows-per-page select and a «go to page» box. Shown above and below a table.
 * With `onPage` (client tables) it works on local state; otherwise page/size live in the URL.
 */
export function Pagination({
  page,
  pageSize,
  total,
  params,
  onPage,
  onSize,
}: {
  page: number;
  pageSize: number;
  total: number;
  /** the page's current search params (search, filters and sort are kept in page/size links) */
  params: SearchParams;
  onPage?: (page: number) => void;
  onSize?: (pageSize: number) => void;
}) {
  const router = useRouter();
  const [target, setTarget] = useState('');
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (total <= 0) return null;
  const current = clampPage(page, pageSize, total);
  const from = (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);
  const showSize = !onPage || Boolean(onSize);

  function go(p: number) {
    const next = Math.min(Math.max(1, p), pageCount);
    if (onPage) return onPage(next);
    router.push(queryHref(params, { page: next === 1 ? undefined : next }));
  }

  function control(p: number, label: ReactNode, opts: { numbered?: boolean; className?: string } = {}) {
    const selected = Boolean(opts.numbered) && p === current;
    const disabled = p < 1 || p > pageCount;
    const className = cx(css.pageLink, opts.className, selected && css.pageCurrent, disabled && css.pageDisabled);
    const ariaCurrent = selected ? 'page' : undefined;
    if (disabled) return <span className={className} aria-disabled="true">{label}</span>;
    if (onPage) {
      return <button type="button" className={className} onClick={() => go(p)} aria-current={ariaCurrent}>{label}</button>;
    }
    return (
      <Link prefetch={false} href={queryHref(params, { page: p === 1 ? undefined : p })} className={className} aria-current={ariaCurrent}>
        {label}
      </Link>
    );
  }

  function changeSize(value: number) {
    if (onSize) return onSize(value);
    router.push(queryHref(params, { size: value === PAGE_SIZES[0] ? undefined : value, page: undefined }));
  }

  function submitGo(event: FormEvent) {
    event.preventDefault();
    const n = toNumber(target);
    if (!Number.isSafeInteger(n) || n < 1) return;
    setTarget('');
    go(n);
  }

  const goBox = pageCount > 1 && (
    <form className={css.pagerGo} onSubmit={submitGo}>
      <label>
        <span>برو به</span>
        <input
          className={css.pagerInput}
          inputMode="numeric"
          value={target}
          onChange={event => setTarget(event.target.value)}
          aria-label="شماره صفحه"
          placeholder={fa(current)}
        />
        <span>صفحه</span>
      </label>
      <button type="submit" className={cx(css.pageLink, css.pagerGoButton)}>برو</button>
    </form>
  );

  return (
    <nav className={css.pager} aria-label="صفحه‌بندی">
      <span className={css.pagerInfo}>
        {fa(from)} تا {fa(to)} از {fa(total)}
      </span>
      {pageCount > 1 && (
        <div className={css.pages}>
          {control(1, 'اول', { className: css.pagerEdge })}
          {control(current - 1, 'قبلی')}
          {pageList(current, pageCount).map((p, i) => p === null ? (
            <span key={`gap${i}`} className={css.pageGap}>…</span>
          ) : (
            <Fragment key={p}>{control(p, fa(p), { numbered: true })}</Fragment>
          ))}
          {control(current + 1, 'بعدی')}
          {control(pageCount, 'آخر', { className: css.pagerEdge })}
        </div>
      )}
      <div className={css.pagerTools}>
        {showSize && (
          <label className={css.pagerSize}>
            <span className={css.pagerSizeText}>در هر صفحه</span>
            <select
              className={css.pagerInput}
              aria-label="تعداد ردیف در هر صفحه"
              value={pageSize}
              onChange={event => changeSize(Number(event.target.value))}
            >
              {PAGE_SIZES.map(size => <option key={size} value={size}>{fa(size)}</option>)}
            </select>
          </label>
        )}
        {goBox}
      </div>
    </nav>
  );
}

/** 1 2 3 4 5 … 9 around the current page, plus the first and last page. */
function pageList(current: number, count: number): (number | null)[] {
  const start = Math.max(1, Math.min(current - 2, count - 4));
  const end = Math.min(count, start + 4);
  const pages = new Set<number>([1, count]);
  for (let p = start; p <= end; p++) pages.add(p);
  const sorted = [...pages].filter(p => p >= 1 && p <= count).sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? [null, p] : [p]));
}
