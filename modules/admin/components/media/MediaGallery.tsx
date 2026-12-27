'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { faDate } from '@admin/lib/format';
import { adminSend } from '@admin/lib/client-api';
import { Button, Card, EmptyState, FormError, ImagePreview, useConfirm, useToast } from '@admin/components/ui';
import css from './gallery.module.css';

type Use = { label: string; href: string };
type Entry = { name: string; path: string; directory: boolean; size: number; format: string; modified: string; url: string; uses: Use[] };
export type Listing = { rows: Entry[]; next: boolean };
export type Summary = { measured: string; total: number; sections: Record<string, number> };
const home = '/admin/system/media';
const labels: Record<string, string> = { product: 'محصولات', category: 'دسته‌بندی‌ها', config: 'تنظیمات سایت',
  ticket: 'تصاویر تیکت‌ها', vehicles: 'تصاویر خودروها', brand: 'برندها' };
function folderLabel(name: string) { return Object.hasOwn(labels, name) ? labels[name] : name; }
function href(folder: string, page = 1) { return home + '?' + new URLSearchParams({ folder, page: String(page) }); }
function bytes(n: number) {
  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
  let unit = 0;
  while (n >= 1024 && unit < units.length - 1) { n /= 1024; unit++; }
  return n.toLocaleString('fa-IR', { maximumFractionDigits: 2 }) + ' ' + units[unit];
}
function Links({ uses }: { uses: Use[] }) {
  return <div>{uses.map(u => <div key={u.href+u.label}><Link href={u.href}>{u.label}</Link></div>)}</div>;
}

export default function MediaGallery({ folder, page, listing, initial }: { folder: string; page: number; listing: { rows: (Entry & { modifiedLabel: string })[]; next: boolean }; initial: (Summary & { measuredLabel: string }) | null }) {
  const router = useRouter(), confirm = useConfirm(), toast = useToast();
  const [summary, setSummary] = useState(initial);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function measure() {
    setBusy('usage'); setError('');
    try {
      const r = await adminSend<{ summary: Summary }>('POST', '/media/usage');
      if (r.ok) setSummary({ ...r.data.summary, measuredLabel: faDate(r.data.summary.measured) }); else setError(r.error);
    } finally { setBusy(''); }
  }
  async function remove(row: Entry) {
    setBusy(row.path); setError('');
    try {
      const qs = '?' + new URLSearchParams({ path: row.path });
      const check = await adminSend<{ uses: Use[] }>('GET', '/media/uses' + qs);
      if (!check.ok) { setError(check.error); return; }
      if (check.data.uses.length) {
        await confirm({ title: 'فایل در حال استفاده است', message: <Links uses={check.data.uses} />, confirmLabel: 'بستن' });
        return;
      }
      if (!await confirm({ title: 'حذف فایل', danger: true, message: `«${row.name}» از دیسک حذف شود؟` })) return;
      const r = await adminSend('DELETE', '/media' + qs);
      if (!r.ok) { setError(r.error); return; }
      toast.success('فایل حذف شد.');
      if (page > 1 && listing.rows.length === 1) router.replace(href(folder, page - 1));
      router.refresh();
    } finally { setBusy(''); }
  }
  const parts = folder ? folder.split('/') : [];
  return <div className={css.layout}>
    <Card title="فضای فایل‌های آپلودشده" actions={<Button onClick={measure} disabled={!!busy} loading={busy === 'usage'}>محاسبه‌ی حجم</Button>}>
      {summary ? <><strong>{bytes(summary.total)}</strong> · {summary.measuredLabel}
        <div className={css.breakdown}>{Object.entries(summary.sections).map(([k,v]) => <span key={k}>{k ? folderLabel(k) : 'ریشه'} · {bytes(v)}</span>)}</div>
      </> : 'هنوز محاسبه نشده است.'}
    </Card>
    <FormError>{error}</FormError>
    <nav aria-label="مسیر پوشه" className={css.trail}>
      {parts.length > 0 && <Button href={parts.length === 1 ? home : href(parts.slice(0, -1).join('/'))}>
        {parts.length === 1 ? 'بازگشت به فهرست پوشه‌ها' : 'بازگشت به پوشه‌ی بالاتر'}
      </Button>}
      <Link href={home}>همه‌ی فایل‌ها</Link>
      {parts.map((p,i) => <span key={i}> / <Link href={href(parts.slice(0,i+1).join('/'))}>{i === 0 ? folderLabel(p) : p}</Link></span>)}
    </nav>
    {listing.rows.length === 0 && <EmptyState title="این صفحه فایلی ندارد" />}
    <div className={css.grid}>{listing.rows.map(row => {
      if (row.directory) return <Link key={row.path} href={href(row.path)} className={css.folder}>
        <span aria-hidden="true">📁</span> {folder ? row.name : folderLabel(row.name)}</Link>;
      const image = /^(png|jpe?g|gif|webp|avif|bmp|ico|svg|apng)$/i.test(row.format);
      return <article className={css.file} key={row.path}>
        <div className={image ? css.imageHeading : undefined}>
          {image && <ImagePreview images={row.url} alt={row.name} />}
          <a href={row.format === 'svg' ? home + '?' + new URLSearchParams({ preview: row.path }) : row.url} target="_blank" rel="noopener noreferrer" download={!image} title={row.name}>
            {!image && <div className={css.extension}>{row.format.toUpperCase()}</div>}
            <bdi>{row.name}</bdi>
          </a>
        </div>
        <div>{row.format.toUpperCase() || 'بدون پسوند'} · <span title={row.size.toLocaleString('fa-IR')+' بایت'}>{bytes(row.size)}</span></div>
        <small>آخرین تغییر · {row.modifiedLabel}</small>
        <Links uses={row.uses} />
        <Button size="sm" variant="danger" disabled={!!busy} onClick={() => remove(row)}>بررسی و حذف</Button>
      </article>;
    })}</div>
    <nav aria-label="صفحه‌بندی" className={css.trail}>
      {page > 1 && <Button href={href(folder, page-1)}>قبلی</Button>}
      <span>صفحه‌ی {page.toLocaleString('fa-IR')}</span>
      {listing.next && <Button href={href(folder, page+1)}>بعدی</Button>}
    </nav>
  </div>;
}
