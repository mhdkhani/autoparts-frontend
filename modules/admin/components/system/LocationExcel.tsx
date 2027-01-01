'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminSend } from '@admin/lib/client-api';
import { Button, FormError, Input, Select, useToast } from '../ui';
import css from '../catalog/catalog.module.css';

type Row = Record<string, string>;
type Draft = { rows: Row[] };

const columns: Record<'regions' | 'cities', string[]> = {
  regions: ['name'],
  cities: ['name', 'region'],
};

const labels: Record<string, string> = {
  id: 'شناسه',
  name: 'نام',
  region: 'استان',
};

const sheetName: Record<'regions' | 'cities', string> = {
  regions: 'استان‌ها',
  cities: 'شهرها',
};

export default function LocationExcel({ kind }: { kind: 'regions' | 'cities' }) {
  const toast = useToast();
  const router = useRouter();
  const picker = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const path = `/locations/${kind}/excel`;
  const cols = columns[kind];

  async function download() {
    setBusy(true);
    try {
      const result = await adminSend<{ file: string }>('GET', path);
      if (!result.ok) { toast.error(result.error); return; }
      const bytes = Uint8Array.from(atob(result.data.file), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = kind === 'regions' ? 'regions.xlsx' : 'cities.xlsx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally { setBusy(false); }
  }

  async function preview(file?: File) {
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append('file', file);
    const result = await adminSend<{ regions?: Row[]; cities?: Row[]; error: string }>('POST', path + '/preview', form);
    setBusy(false);
    if (!result.ok) { toast.error(result.error); return; }
    const rows = kind === 'regions' ? (result.data.regions ?? []) : (result.data.cities ?? []);
    setDraft({ rows });
    setPage(0);
    setError(result.data.error ?? '');
    dialog.current?.showModal();
  }

  async function apply() {
    setBusy(true);
    setError('');
    const form = new FormData();
    form.append('file', new Blob([JSON.stringify({ [kind === 'regions' ? 'regions' : 'cities']: draft?.rows })], { type: 'application/json' }), 'preview.json');
    const result = await adminSend<{ created: number; updated: number; unchanged: number }>('POST', path + '/apply', form);
    setBusy(false);
    if (!result.ok) { setError(result.error); return; }
    dialog.current?.close();
    const counts = result.data;
    toast.success(counts.created + ' ایجاد، ' + counts.updated + ' ویرایش، ' + counts.unchanged + ' بدون تغییر');
    router.refresh();
  }

  function change(index: number, column: string, value: string) {
    setDraft(current => {
      if (!current) return current;
      const rows = [...current.rows];
      rows[index] = { ...rows[index], [column]: value };
      return { rows };
    });
  }

  const rows = draft?.rows ?? [];
  const pageSize = 20;

  return <>
    <Button disabled={busy} onClick={download}>خروجی اکسل</Button>
    <Button disabled={busy} onClick={() => picker.current?.click()}>ورود از اکسل</Button>
    <input hidden ref={picker} type="file" accept=".xlsx" onChange={e => { void preview(e.target.files?.[0]); e.target.value = ''; }} />
    <dialog ref={dialog} className={css.excelDialog} aria-labelledby="location-preview-title"
      onCancel={e => { if (busy) e.preventDefault(); }} onClose={() => setDraft(null)}>
      {draft && <>
        <h2 id="location-preview-title">پیش‌نمایش ورود {sheetName[kind]}</h2>
        <FormError>{error}</FormError>
        <div className={css.excelScroll}><table><thead><tr><th>ردیف</th>
          {cols.map(key => <th key={key}>{labels[key]}</th>)}
        </tr></thead><tbody>
          {rows.slice(page * pageSize, (page + 1) * pageSize).map((row, i) => {
            const index = page * pageSize + i;
            return <tr key={index}><th>{index + 2}</th>{cols.map(key => (
              <td key={key}><Input value={row[key]} aria-label={labels[key] + ' ردیف ' + (index + 2)} disabled={busy}
                dir="auto" onChange={e => change(index, key, e.target.value)} /></td>
            ))}</tr>;
          })}
        </tbody></table></div>
        <div className={css.excelActions}>
          {rows.length > pageSize && <>
            <Button disabled={!page} onClick={() => setPage(page - 1)}>قبلی</Button>
            <span>صفحه {page + 1} از {Math.ceil(rows.length / pageSize)}</span>
            <Button disabled={(page + 1) * pageSize >= rows.length} onClick={() => setPage(page + 1)}>بعدی</Button>
          </>}
          <Button disabled={busy} onClick={() => dialog.current?.close()}>انصراف</Button>
          <Button variant="primary" loading={busy} disabled={!draft.rows.length} onClick={apply}>اعمال</Button>
        </div>
      </>}
    </dialog>
  </>;
}
