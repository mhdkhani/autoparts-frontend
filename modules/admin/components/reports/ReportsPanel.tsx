'use client';
import { FormEvent, useEffect, useState } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Card } from '../ui/base';
import { FormError } from '../ui/form';
import { PersianDatePicker } from '../ui/PersianDatePicker';
import css from './reports.module.css';

export type ReportOption = { id: string; group: string; label: string; note: string; snapshot?: boolean };
type Result = {
  columns: string[];
  rows: Record<string, string | number | null>[];
  page: number;
  size: number;
  total: number;
  filters: { from: string; to: string };
};
const groupsOf = (options: ReportOption[]) => Array.from(new Set(options.map((s) => s.group)));
const persian = new Intl.NumberFormat('fa-IR');
function display(value: string | number | null, column: string) {
  if (value == null || value === '') return '—';
  if (typeof value === 'number') return persian.format(value);
  if (column !== 'شناسه فروش' && /^\d{4}-\d{2}-\d{2}$/.test(value))
    return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeZone: 'UTC' }).format(
      new Date(value + 'T00:00:00Z')
    );
  if (/مبلغ|میزان فروش|ریال|تعداد|فیزیکی|رزرو|قابل تخصیص|در راه|دقیقه/.test(column) && /^\d+(\.0+)?$/.test(value))
    return persian.format(BigInt(value.split('.')[0]));
  return value;
}
export default function ReportsPanel({ catalog }: { catalog: ReportOption[] }) {
  const [id, setId] = useState(catalog[0].id);
  const spec = catalog.find((c) => c.id === id)!;
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  useEffect(() => {
    let current = true;
    setError('');
    setResult(null);
    adminSend<Result>('GET', '/reports/' + id + '?' + query + '&page=' + page).then((res) => {
      if (!current) return;
      if (res.ok) setResult(res.data);
      else setError(res.error);
    });
    return () => {
      current = false;
    };
  }, [id, query, page, revision]);
  function dateQuery(snapshot?: boolean) {
    const params = new URLSearchParams();
    if (!snapshot && from) params.set('from', from);
    if (!snapshot && to) params.set('to', to);
    return params.toString();
  }
  function apply(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setQuery(dateQuery(spec.snapshot));
    setRevision((n) => n + 1);
  }
  function select(next: string) {
    if (next === id) return;
    setId(next);
    setPage(1);
    setResult(null);
    setQuery(dateQuery(catalog.find((c) => c.id === next)?.snapshot));
  }
  async function download() {
    setExporting(true);
    try {
      const res = await adminSend<{ file: string }>('GET', '/reports/' + id + '/excel?' + query);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const bytes = Uint8Array.from(atob(res.data.file), (s) => s.charCodeAt(0));
      const url = URL.createObjectURL(
        new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = spec.label + '.xlsx';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setExporting(false);
    }
  }
  return (
    <div className={css.stack}>
      <Card>
        <nav className={css.groups} aria-label="بخش گزارش‌ها">
          {groupsOf(catalog).map((group) => (
            <Button
              key={group}
              variant={spec.group === group ? 'primary' : 'default'}
              onClick={() => select(catalog.find((c) => c.group === group)!.id)}
            >
              {group}
            </Button>
          ))}
        </nav>
      </Card>
      <Card title={spec.group}>
        <form onSubmit={apply} className={css.filters}>
          <label>
            نوع گزارش
            <select value={id} onChange={(e) => select(e.target.value)}>
              {catalog
                .filter((c) => c.group === spec.group)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
            </select>
          </label>
          {!spec.snapshot && (
            <>
              <label>
                از تاریخ
                <PersianDatePicker name="from" value={from} onChange={setFrom} />
              </label>
              <label>
                تا تاریخ
                <PersianDatePicker name="to" value={to} onChange={setTo} />
              </label>
              <Button type="submit" variant="primary">اعمال فیلتر</Button>
            </>
          )}
        </form>
      </Card>
      <Card
        title={spec.label}
        description={spec.note}
        actions={
          <Button disabled={!result || exporting} onClick={download} loading={exporting}>
            خروجی اکسل
          </Button>
        }
      >
        <FormError>{error}</FormError>
        {result ? (
          <>
            <div className={css.meta}>
              {!spec.snapshot && (
                <>
                  <span>{display(result.filters.from, 'روز')} تا {display(result.filters.to, 'روز')}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{persian.format(result.total)} ردیف</span>
            </div>
            {result.rows.length ? (
              <div className={css.scroll}>
                <table>
                  <thead>
                    <tr>
                      {result.columns.map((c) => (
                        <th key={c}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((r, i) => (
                      <tr key={i}>
                        {result.columns.map((c) => (
                          <td key={c}>{display(r[c], c)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>داده‌ای مطابق این فیلترها ثبت نشده است.</p>
            )}
            {result.total > result.size && (
              <div className={css.groups}>
                <Button disabled={result.page <= 1} onClick={() => setPage(result.page - 1)}>
                  قبلی
                </Button>
                صفحه {persian.format(result.page)} از {persian.format(Math.ceil(result.total / result.size))}
                <Button
                  disabled={result.page * result.size >= result.total}
                  onClick={() => setPage(result.page + 1)}
                >
                  بعدی
                </Button>
              </div>
            )}
          </>
        ) : (
          !error && <p role="status">در حال دریافت گزارش…</p>
        )}
      </Card>
    </div>
  );
}
