'use client';

import { useState } from 'react';
import type { SimpleProduct } from '@admin/lib/types';
import { Button, Field, Input } from '../ui';

const labels = {
  primary: 'شماره اصلی ثبت‌شده',
  equivalent: 'معادل',
  reference: 'مرجع قبلی',
  supersession: 'رابطه‌ی جانشینی قبلی',
};

export default function ProductNumbers({ history, current, pending, onChange }: {
  history: SimpleProduct['numberHistory']; current?: string; pending: string[]; onChange: (numbers: string[]) => void;
}) {
  const [draft, setDraft] = useState('');
  const number = draft.trim();
  const listed = new Set(history.filter(row => row.kind === 'equivalent').map(row => row.raw));
  const duplicate = listed.has(number) || pending.includes(number);
  const rows = new Map<string, Set<string>>();
  for (const { raw, kind } of history) {
    const tags = rows.get(raw) ?? new Set<string>();
    tags.add(kind === 'primary' && raw === current ? 'شماره اصلی فعلی' : labels[kind]);
    rows.set(raw, tags);
  }
  function add() {
    if (!number || duplicate) return;
    onChange([...pending, number]);
    setDraft('');
  }
  return <>
    <Field label="شماره فنی معادل" htmlFor="equivalent-number" hint="شماره‌های افزوده‌شده با ذخیره‌ی محصول ثبت می‌شوند.">
      <Input id="equivalent-number" ltr maxLength={160} value={draft} onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
    </Field>
    <Button type="button" disabled={!number || duplicate} onClick={add}>افزودن معادل</Button>
    {duplicate && <p>این معادل در فهرست هست.</p>}
    {history.length + pending.length === 0 ? <p>هنوز شماره‌ای ثبت نشده است.</p> : <ul>
      {Array.from(rows, ([raw, tags]) => <li key={raw}><bdi dir="ltr">{raw}</bdi> · {Array.from(tags).join('، ')}</li>)}
      {pending.map(raw => <li key={'draft:' + raw}><bdi dir="ltr">{raw}</bdi> · معادل جدید{' '}
        <Button type="button" onClick={() => onChange(pending.filter(value => value !== raw))}>برداشتن</Button></li>)}
    </ul>}
  </>;
}
