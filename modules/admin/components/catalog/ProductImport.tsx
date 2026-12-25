'use client';

import { useState } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Card, Checkbox, DataTable, Pagination, Field, Fieldset, FormActions, FormError, Hint, Input, Select, StatusBadge } from '@admin/components/ui';

type Choice = { id: number; name: string };
type Inspection = {
  rowCount: number;
  sets: Choice[];
  sheet: string;
  targets: { code: string; label: string; required: boolean; format: string; options?: ChoiceOption[] }[];
  columns: { name: string; samples: string[] }[];
  mapping: string[];
  numberRows: number;
};
type ChoiceOption = { code: string; label: string; labelEn?: string | null };
type Issue = { sheet: string; row: number; column?: string; message: string };
type Change = { code: string; label: string; before: unknown; after: unknown; protected: boolean };
type Report = {
  pageSize: number; rowCount: number; errorCount: number;
  rows: {
    row: number; sku: string; setId: number; action: 'create' | 'update' | 'unchanged'; changes: Change[];
    numbers: { row: number; type: string; number: string; issuer: string; relation: string; other: string; direction: string }[];
  }[];
  errors: Issue[];
  token?: string;
  committed?: boolean;
};

type JobStatus = { state: 'running'; done: number; total: number } |
  { state: 'failed'; message: string } | { state: 'finished'; report: Report };
const base = '/catalog/product-import';
const actionLabels = { create: 'محصول جدید', update: 'به‌روزرسانی', unchanged: 'بدون تغییر' };
const sameSelection = (left: string[], right: string[]) =>
  left.length === right.length && left.every(key => right.includes(key));

function display(value: unknown): string {
  if (value == null) return 'خالی';
  if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
  return String(value).slice(0, 250);
}

export default function ProductImport() {
  const [file, setFile] = useState<File>();
  const [inspection, setInspection] = useState<Inspection>();
  const [mapping, setMapping] = useState<string[]>([]);
  const [report, setReport] = useState<Report>();
  const [overwrite, setOverwrite] = useState<string[]>([]);
  const [reviewedOverwrite, setReviewedOverwrite] = useState<string[]>([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');
  const [rowPage, setRowPage] = useState(1);
  const [errorPage, setErrorPage] = useState(1);

  const [jobId, setJobId] = useState('');

  function reset() {
    setJobId('');
    setInspection(undefined);
    setMapping([]);
    setReport(undefined);
    setOverwrite([]);
    setReviewedOverwrite([]);
    setRowPage(1);
    setErrorPage(1);
    setProgress('');
    setError('');
  }

  async function download() {
    setBusy('template');
    setError('');
    try {
      const result = await adminSend<{ data: string }>('GET', `${base}/template`);
      if (!result.ok) { setError(result.error); return; }
      const bytes = Uint8Array.from(atob(result.data.data), char => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'cartopart-products.xlsx';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setError('قالب قابل دانلود نیست. دوباره تلاش کنید.'); }
    finally { setBusy(''); }
  }

  async function inspect(selectedFile?: File) {
    reset();
    setFile(selectedFile);
    if (!selectedFile) return;
    if (selectedFile.size > 12 * 1024 * 1024) { setError('حداکثر حجم فایل ۱۲ مگابایت است.'); return; }
    setBusy('inspect');
    try {
      const body = new FormData();
      body.append('file', selectedFile);
      const result = await adminSend<Inspection>('POST', `${base}/inspect`, body);
      if (!result.ok) { setError(result.error); return; }
      setInspection(result.data);
      setMapping(result.data.mapping);
    } finally { setBusy(''); }
  }

  async function upload(step: 'preview' | 'commit') {
    if (!file) return;
    setBusy(step);
    setError('');
    setProgress(step === 'preview' ? 'در حال بررسی فایل…' : 'در حال ثبت فایل…');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('options', JSON.stringify({ mapping, overwrite, token: report?.token }));
      const started = await adminSend<{ id: string }>('POST', `${base}/${step}`, body);
      if (!started.ok) { setError(started.error); return; }
      let failures = 0;
      for (;;) {
        await new Promise(resolve => setTimeout(resolve, 1200));
        const result = await adminSend<JobStatus>('GET', `${base}/jobs/${started.data.id}`);
        if (!result.ok) {
          if ((result.status === 0 || result.status >= 500) && ++failures < 5) continue;
          setError(result.error);
          setReport(undefined);
          return;
        }
        failures = 0;
        const job = result.data;
        if (job.state === 'failed') { setError(job.message); setReport(undefined); return; }
        if (job.state === 'finished') {
          setJobId(started.data.id);
          setReport(job.report);
          setReviewedOverwrite(overwrite);
          setRowPage(1);
          setErrorPage(1);
          return;
        }
        if (job.total) setProgress(`${job.done.toLocaleString('fa-IR')} از ${job.total.toLocaleString('fa-IR')} ردیف پردازش شد…`);
      }
    } finally { setBusy(''); setProgress(''); }
  }

  async function reportPage(row: number, error: number) {
    setBusy('report');
    setError('');
    try {
      const result = await adminSend<JobStatus>('GET', `${base}/jobs/${jobId}?rowPage=${row}&errorPage=${error}`);
      if (!result.ok) { setError(result.error); return; }
      if (result.data.state === 'finished') {
        setReport(result.data.report);
        setRowPage(row);
        setErrorPage(error);
      }
    } finally { setBusy(''); }
  }

  const selected = mapping.filter(Boolean);
  const canPreview = selected.includes('sku') && new Set(selected).size === selected.length;
  const canCommit = report?.token && !report.committed && sameSelection(overwrite, reviewedOverwrite);

  return <Card>
    <Fieldset legend="فایل محصولات" disabled={!!busy}>
      <Field label="فایل اکسل" htmlFor="import-file" hint="فایل XLSX تا ۱۲ مگابایت و ۱۰٬۰۰۰ محصول.">
        <Input id="import-file" type="file" accept=".xlsx" onChange={event => inspect(event.target.files?.[0])} />
      </Field>
      {busy === 'inspect' && <p role="status">در حال خواندن سرستون‌ها…</p>}
      <FormActions>
        <Button type="button" disabled={!!busy} loading={busy === 'template'} onClick={download}>دانلود قالب محصولات</Button>
      </FormActions>
    </Fieldset>

    {inspection && <Fieldset legend="مپ ستون‌های فایل" disabled={!!busy || report?.committed}>
      <Hint>شیت {inspection.sheet} · {inspection.rowCount.toLocaleString('fa-IR')} ردیف محصول. مقصد هر ستون را انتخاب کنید. اگر مقصدی را به ستون دیگری بدهید، ستون قبلی نادیده گرفته می‌شود.</Hint>
      <Hint>مجموعه‌ی کالای موجود از روی SKU مشخص می‌شود. برای کالای جدید، اگر ویژگی‌ها مجموعه را مشخص نمی‌کنند، ستون نام یا شناسه‌ی مجموعه را هم مپ کنید.</Hint>
      <DataTable rows={inspection.columns.map((column, index) => ({ ...column, index }))} rowKey={column => column.index}
        columns={[
          { key: 'name', title: 'سرستون فایل', wrap: true, render: col => <bdi>{col.name || `ستون ${col.index + 1}`}</bdi> },
          { key: 'samples', title: 'نمونه‌ی داده', wrap: true, render: col => <bdi>{col.samples.join('، ') || '—'}</bdi> },
          { key: 'target', title: 'فیلد یا ویژگی محصول', width: '45%', render: col => {
            const target = inspection.targets.find(item => item.code === mapping[col.index]);
            return <>
              <Select id={`column-${col.index}`} aria-label={`مقصد ${col.name || col.index + 1}`}
                value={mapping[col.index]} onChange={event => {
                  const value = event.target.value;
                  setMapping(current => current.map((code, index) => {
                    if (index === col.index) return value;
                    return code === value ? '' : code;
                  }));
                  setReport(undefined);
                  setOverwrite([]);
                  setReviewedOverwrite([]);
                }}>
                <option value="">نادیده گرفتن ستون</option>
                {inspection.targets.map(item => <option key={item.code} value={item.code}>
                  {item.label} ({item.code})
                </option>)}
              </Select>
              {target && <Hint>{target.format}</Hint>}
              {!!target?.options?.length && <details><summary>عنوان‌های قابل ورود در اکسل</summary>
                {target.options.map(option => <div key={option.code}>{option.label}{option.labelEn && <> · <bdi>{option.labelEn}</bdi></>}</div>)}
              </details>}
              {target?.code === 'attribute_set' && <Hint>{inspection.sets.map(set => `${set.name} (${set.id})`).join('، ')}</Hint>}
            </>;
          } },
        ]} />
      {inspection.numberRows > 0 && <Hint>{inspection.numberRows.toLocaleString('fa-IR')} ردیف در شیت PartNumbers خوانده شد.</Hint>}
      {!canPreview && <Hint>مپ SKU و یکتا بودن مقصد ستون‌ها را بررسی کنید.</Hint>}
      <FormActions><Button type="button" variant="primary" disabled={!canPreview || !!busy} loading={busy === 'preview'}
        onClick={() => upload('preview')}>بررسی و پیش‌نمایش</Button></FormActions>
    </Fieldset>}

    {progress && <p role="status">{progress}</p>}
    <FormError>{error}</FormError>
    {report && <Fieldset legend={report.committed ? 'نتیجه‌ی ثبت' : 'نتیجه‌ی پیش‌نمایش'} disabled={!!busy}>
      <p role="status">{report.committed
        ? `${report.rowCount.toLocaleString('fa-IR')} ردیف پردازش شد.`
        : `${report.rowCount.toLocaleString('fa-IR')} ردیف معتبر، ${report.errorCount.toLocaleString('fa-IR')} خطا. هنوز چیزی ثبت نشده است.`}</p>
      {!!report.errorCount && <ul>
        {report.errors.map((issue, index) => <li key={index}>
          <strong>{issue.sheet}، ردیف {issue.row.toLocaleString('fa-IR')}{issue.column && `، ستون ${issue.column}`}</strong>
          {' — '}{issue.message}
        </li>)}
      </ul>}
      {report.errorCount > report.pageSize && <Pagination page={errorPage} total={report.errorCount} pageSize={report.pageSize} params={{}} onPage={p => reportPage(rowPage, p)} />}
      {report.rows.map(row => <details key={row.row} open={row.changes.some(change => change.protected) || undefined}>
        <summary>ردیف {row.row.toLocaleString('fa-IR')} · <bdi>{row.sku}</bdi> · {actionLabels[row.action]} · {inspection?.sets.find(set => set.id === row.setId)?.name}
          {row.numbers.length > 0 && ` · ${row.numbers.length.toLocaleString('fa-IR')} ردیف شماره فنی`}</summary>
        {row.changes.length ? <ul>
          {row.changes.map(change => {
            const key = `${row.row}:${change.code}`;
            return <li key={key}>
              {change.label} از «{display(change.before)}» به «{display(change.after)}»
              {change.protected && <> <StatusBadge>مقدار فعلی حفظ می‌شود</StatusBadge>
                {!report.committed && <Checkbox label="جایگزینی این مقدار" checked={overwrite.includes(key)}
                  onChange={event => setOverwrite(current => event.target.checked
                    ? [...current, key] : current.filter(item => item !== key))} />}</>}
              {!change.protected && !report.committed && overwrite.includes(key) && <Checkbox label="جایگزینی این مقدار"
                checked onChange={() => setOverwrite(current => current.filter(item => item !== key))} />}
            </li>;
          })}
        </ul> : <Hint>تغییری در فیلدهای محصول دیده نشد.</Hint>}
        {!!row.numbers.length && <ul>
          {row.numbers.map(number => <li key={number.row}>
            PartNumbers، ردیف {number.row.toLocaleString('fa-IR')} · <bdi>{number.type} {number.number}</bdi>
            {number.issuer && ` · ${number.issuer}`}
            {number.relation && <> · <bdi>{number.relation} {number.other} {number.direction}</bdi></>}
          </li>)}
        </ul>}
      </details>)}
      {report.rowCount > report.pageSize && <Pagination page={rowPage} total={report.rowCount} pageSize={report.pageSize} params={{}} onPage={p => reportPage(p, errorPage)} />}
      {!report.committed && <>
        {!sameSelection(overwrite, reviewedOverwrite) && <Hint>برای اعمال انتخاب‌های جدید، دوباره پیش‌نمایش بگیرید.</Hint>}
        <FormActions><Button type="button" variant="primary" disabled={!canCommit || !!busy} loading={busy === 'commit'}
          onClick={() => upload('commit')}>ثبت محصولات</Button></FormActions>
      </>}
    </Fieldset>}
  </Card>;
}
