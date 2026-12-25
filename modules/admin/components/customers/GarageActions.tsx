'use client';
import { useEffect, useId, useRef, useState } from 'react';
import css from './customers.module.css';
import { useRouter } from 'next/navigation';
import { adminSend } from '@admin/lib/client-api';
import { Button, Input, Select, Textarea, FormError, useConfirm, useToast } from '../ui';
import { vehicleName, type Vehicle } from '@admin/lib/vehicles';

type Owner = { id: number; firstName: string | null; lastName: string | null; mobile: string | null };
export type GarageRow = {
  id: number;
  customerId: number;
  year: number | null;
  vin?: string | null;
  active?: boolean;
  configId?: number | null;
  details?: Vehicle | string | null;
  status?: string;
  make?: string;
  model?: string;
  reason?: string | null;
  createdAt: string;
};
type Option = { id: number; label: string };
function Lookup({
  kind,
  initial,
  onChange,
}: {
  kind: 'owners' | 'catalog';
  initial?: Option;
  onChange: (id: number) => void;
}) {
  const [text, setText] = useState(''),
    [page, setPage] = useState(1),
    [total, setTotal] = useState(0);
  const [rows, setRows] = useState<Option[]>([]),
    [value, setValue] = useState(initial?.id ?? 0),
    [error, setError] = useState('');
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const res = await adminSend<{ rows: (Owner | Vehicle)[]; total: number }>(
        'GET',
        '/garage/' + kind + '/page?' + new URLSearchParams({ q: text, page: String(page) })
      );
      if (!current) return;
      if (!res.ok) {
        setRows([]);
        setError(res.error);
        return;
      }
      setError('');
      setTotal(res.data.total);
      setRows(
        res.data.rows.map((r) => ({
          id: r.id,
          label:
            'make' in r
              ? vehicleName(r)
              : [r.firstName, r.lastName, r.mobile, '#' + r.id].filter(Boolean).join(' '),
        }))
      );
    }, 180);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text, page, kind]);
  const label = kind === 'owners' ? 'مشتری' : 'نسخه‌ی منتشرشده‌ی خودرو';
  return (
    <fieldset className={css.lookup}>
      <legend>{label}</legend>
      <Input
        aria-label={'جست‌وجوی ' + label}
        placeholder={kind === 'owners' ? 'نام یا موبایل مشتری' : 'برند، مدل، تیپ یا شماره‌ی نسخه'}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setPage(1);
          setValue(0);
          onChange(0);
        }}
      />
      <Select
        aria-label={label}
        required
        value={value || ''}
        onChange={(e) => {
          setValue(Number(e.target.value));
          onChange(Number(e.target.value));
        }}
      >
        <option value="">انتخاب کنید</option>
        {initial && !rows.some((r) => r.id === initial.id) && <option value={initial.id}>{initial.label}</option>}
        {rows.map((r) => (
          <option key={r.id} value={r.id}>
            {r.label}
          </option>
        ))}
      </Select>
      {total > 20 && (
        <>
          <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            قبلی
          </Button>{' '}
          {page} / {Math.ceil(total / 20)}{' '}
          <Button disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>
            بعدی
          </Button>
        </>
      )}
      <FormError>{error}</FormError>
    </fieldset>
  );
}

export default function GarageActions({
  owner,
  row,
  canCreateCatalog = false,
}: {
  owner?: number;
  row?: GarageRow;
  canCreateCatalog?: boolean;
}) {
  const router = useRouter(),
    confirm = useConfirm(),
    toast = useToast();
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const [customer, setCustomer] = useState(owner ?? row?.customerId ?? 0),
    [config, setConfig] = useState(row?.configId ?? 0);
  const [reject, setReject] = useState(false);
  const request = !!row?.status;
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const title = request ? 'بررسی درخواست خودرو' : row ? 'ویرایش خودروی مشتری' : 'افزودن خودرو';

  async function send(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown) {
    setBusy(true);
    setError('');
    const res = await adminSend(method, path, body);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    dialog.current?.close();
    toast.success('تغییرات ثبت شد');
    router.refresh();
  }
  const path = '/garage/customers/' + customer + (row ? '/' + row.id : '');
  if (request && row?.status !== 'pending') return <>{row?.reason || '—'}</>;
  return (
    <>
      <Button
        size="sm"
        onClick={() => {
          setOpen(true);
          setCustomer(owner ?? row?.customerId ?? 0);
          dialog.current?.showModal();
          setReject(false);
          setError('');
          setConfig(row?.configId ?? 0);
        }}
      >
        {request ? 'بررسی درخواست' : row ? 'ویرایش' : 'افزودن خودرو'}
      </Button>
      {row && !request && (
        <Button
          size="sm"
          disabled={busy}
          onClick={async () => {
            if (
              await confirm({
                title: 'حذف خودرو از گاراژ',
                message: 'این خودرو از گاراژ همین مشتری حذف شود؟',
                danger: true,
              })
            )
              await send('DELETE', path);
          }}
        >
          حذف
        </Button>
      )}
      <dialog ref={dialog} className={css.garageDialog} aria-labelledby={titleId}
        onCancel={e=>{if (busy) e.preventDefault();}} onClose={()=>setOpen(false)}>
        {open && <><header className={css.dialogHead}>
          <h2 id={titleId}>{title}</h2>
          {request && <p>{[row?.make,row?.model,row?.year].filter(Boolean).join(' · ')}{row?.details && typeof row.details==='string' && ' — '+row.details}</p>}
        </header>
        <form className={css.garageForm}
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (request)
              await send(
                'POST',
                '/garage/requests/' + row!.id + (reject ? '/reject' : '/approve'),
                reject ? { reason: f.get('reason') } : { configId: config }
              );
            else
              await send(row ? 'PUT' : 'POST', path, {
                configId: config,
                year: f.get('year') ? Number(f.get('year')) : null,
                vin:
                  String(f.get('vin') || '')
                    .trim()
                    .toUpperCase() || null,
              });
          }}
        >
          {!owner && !row && <Lookup kind="owners" onChange={setCustomer} />}
          {request && (
            <label>
              تصمیم
              <Select
                value={reject ? 'reject' : 'approve'}
                onChange={(e) => setReject(e.target.value === 'reject')}
              >
                <option value="approve">تأیید و افزودن به گاراژ</option>
                <option value="reject">رد درخواست</option>
              </Select>
            </label>
          )}
          {reject ? (
            <label>
              دلیل رد
              <Textarea required name="reason" maxLength={500} />
            </label>
          ) : (
            <Lookup
              kind="catalog"
              onChange={setConfig}
              initial={
                row?.configId && typeof row.details === 'object' && row.details
                  ? { id: row.configId, label: vehicleName(row.details) }
                  : undefined
              }
            />
          )}
          {request && !reject && canCreateCatalog && (
            <Button size="sm" href="/admin/catalog/vehicles/new" target="_blank">
              ثبت نسخه در بانک خودرو
            </Button>
          )}
          {!request && (
            <>
              <label>
                سال مدل
                <Input type="number" name="year" min={1880} max={2500} defaultValue={row?.year ?? ''} />
              </label>
              <label>
                شماره شاسی (VIN)
                <Input ltr name="vin" maxLength={17} defaultValue={row?.vin ?? ''} />
              </label>
            </>
          )}
          <FormError>{error}</FormError>
          <footer className={css.dialogActions}>
          <Button disabled={busy} onClick={()=>dialog.current?.close()}>انصراف</Button>
          <Button type="submit" variant="primary" loading={busy} disabled={(!reject && !config) || !customer}>
            {request ? (reject ? 'ثبت دلیل و رد درخواست' : 'تأیید و افزودن به گاراژ') : 'ذخیره'}
          </Button>
          </footer>
        </form></>}
      </dialog>
      {!open && <FormError>{error}</FormError>}
    </>
  );
}
