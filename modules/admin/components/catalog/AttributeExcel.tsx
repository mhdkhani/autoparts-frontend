'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminSend } from '@admin/lib/client-api';
import { ADMIN_ATTRIBUTE_TYPES } from '@admin/lib/types';
import { Button, FormError, Input, Select } from '../ui';
import { useToast } from '../ui/UiProvider';
import css from './catalog.module.css';

type Row = Record<string, string>;
type Draft = { attributes: Row[]; options: Row[] };
const path = '/catalog/attributes/excel';
const pageSize = 20;
const labels: Record<string,string> = {
  code: 'کد', label_fa: 'عنوان فارسی', label_en: 'عنوان انگلیسی', data_type: 'نوع مقدار',
  unit: 'واحد', min: 'حداقل مقدار', max: 'حداکثر مقدار', maxLength: 'حداکثر طول (کاراکتر)', help_text: 'راهنما', is_filterable: 'فیلتر در صفحه‌ی دسته‌بندی',
  is_searchable: 'در جستجوی سایت پیدا شود', attribute_code: 'کد ویژگی مادر', sort_order: 'ترتیب نمایش',
};
const columns = {
  attributes: ['code','label_fa','data_type','label_en','unit','min','max','maxLength','help_text','is_filterable','is_searchable'],
  options: ['attribute_code','code','label_fa','label_en','sort_order'],
};

export default function AttributeExcel() {
  const toast = useToast();
  const router = useRouter();
  const picker = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft,setDraft] = useState<Draft | null>(null);
  const [tab,setTab] = useState<keyof Draft>('attributes');
  const [page,setPage] = useState(0);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function download() {
    setBusy(true);
    try {
      const result = await adminSend<{ file: string }>('GET',path);
      if (!result.ok) { toast.error(result.error); return; }
      const bytes = Uint8Array.from(atob(result.data.file), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'product-attributes.xlsx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally { setBusy(false); }
  }
  async function preview(file?: File) {
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append('file',file);
    const result = await adminSend<Draft & { error: string }>('POST',path + '/preview',form);
    setBusy(false);
    if (!result.ok) { toast.error(result.error); return; }
    setDraft({ attributes: result.data.attributes, options: result.data.options });
    setTab('attributes');
    setPage(0);
    setError(result.data.error);
    dialog.current?.showModal();
  }
  async function apply() {
    setBusy(true);
    setError('');
    const form = new FormData();
    form.append('file',new Blob([JSON.stringify(draft)], { type: 'application/json' }), 'preview.json');
    const result = await adminSend<{ created: number; updated: number; unchanged: number }>('POST',path + '/apply',form);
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
      const rows = [...current[tab]];
      rows[index] = { ...rows[index], [column]: value };
      return { ...current, [tab]: rows };
    });
  }
  const rows = draft?.[tab] ?? [];
  return <>
    <Button disabled={busy} onClick={download}>خروجی اکسل</Button>
    <Button disabled={busy} onClick={() => picker.current?.click()}>ورود از اکسل</Button>
    <input hidden ref={picker} type="file" accept=".xlsx" onChange={e => { void preview(e.target.files?.[0]); e.target.value = ''; }} />
    <dialog ref={dialog} className={css.excelDialog} aria-labelledby="attribute-preview-title"
      onCancel={e => { if (busy) e.preventDefault(); }} onClose={() => setDraft(null)}>
      {draft && <>
        <h2 id="attribute-preview-title">پیش‌نمایش ورود ویژگی‌های قطعه</h2>
        <p>کد موجود ویرایش می‌شود و کد جدید یک ویژگی می‌سازد. گزینه‌های هر ویژگی با فهرست همین فایل جایگزین می‌شوند.</p>
        <div className={css.excelActions}>
          {(['attributes','options'] as const).map(key => <Button key={key} variant={tab === key ? 'primary' : 'default'}
            onClick={() => { setTab(key); setPage(0); }}>{key === 'attributes' ? 'ویژگی‌ها' : 'گزینه‌ها'} ({draft[key].length})</Button>)}
        </div>
        <FormError>{error}</FormError>
        <div className={css.excelScroll}><table><thead><tr><th>ردیف</th>
          {columns[tab].map(key => <th key={key}>{labels[key]}</th>)}
        </tr></thead><tbody>
          {rows.slice(page * pageSize, (page + 1) * pageSize).map((row, i) => {
            const index = page * pageSize + i;
            return <tr key={index}><th>{index + 2}</th>{columns[tab].map(key => {
              const choices = key === 'data_type' ? ADMIN_ATTRIBUTE_TYPES.map(t => t.label) :
                key === 'is_searchable' || key === 'is_filterable' ? ['بله','خیر'] : undefined;
              const props = { value: row[key], 'aria-label': labels[key] + ' ردیف ' + (index + 2), disabled: busy };
              return <td key={key}>{choices ? <Select {...props} onChange={e => change(index,key,e.target.value)}>
                {!choices.includes(row[key]) && <option>{row[key]}</option>}
                {choices.map(label => <option key={label}>{label}</option>)}
              </Select> : <Input {...props} dir="auto" onChange={e => change(index,key,e.target.value)} />}</td>;
            })}</tr>;
          })}
        </tbody></table></div>
        <div className={css.excelActions}>
          {rows.length > pageSize && <>
            <Button disabled={!page} onClick={() => setPage(page - 1)}>قبلی</Button>
            <span>صفحه {page + 1} از {Math.ceil(rows.length / pageSize)}</span>
            <Button disabled={(page + 1) * pageSize >= rows.length} onClick={() => setPage(page + 1)}>بعدی</Button>
          </>}
          <Button disabled={busy} onClick={() => dialog.current?.close()}>انصراف</Button>
          <Button variant="primary" loading={busy} disabled={!draft.attributes.length} onClick={apply}>اعمال</Button>
        </div>
      </>}
    </dialog>
  </>;
}
