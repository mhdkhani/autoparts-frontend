'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Field, Form, FormActions, FormError, Input, PersianDatePicker } from '@admin/components/ui';
import { useToast } from '@admin/components/ui/UiProvider';
import { DAILY_OFFERS_HREF } from '@admin/lib/nav';
import { isoToJalali } from '@admin/lib/jalali';
import ProductPickerModal from './ProductPickerModal';
import type { DailyOffer } from './dailyOffers';

type Item = { productId: string; productTitle?: string; quantity: string; discountPercent: string };

export default function DailyOfferForm({ offer, backHref }: { offer?: DailyOffer; backHref?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState<'' | 'continue' | 'list'>('');
  const [error, setError] = useState('');
  const busy = !!saving;
  const [items, setItems] = useState<Item[]>(
    offer?.items?.length
      ? offer.items.map(i => ({ productId: String(i.productId), productTitle: i.productTitle ?? i.productSku, quantity: String(i.quantity), discountPercent: String(i.discountPercent) }))
      : [],
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  function addItem() { setItems(prev => [...prev, { productId: '', quantity: '1', discountPercent: '0' }]); }
  function removeItem(idx: number) { setItems(prev => prev.filter((_, i) => i !== idx)); }
  function updateItem(idx: number, key: keyof Item, val: string) {
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [key]: val } : it));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === 'continue' ? 'continue' : 'list';
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const startDate = String(data.get('startDate') ?? '').trim();
    const endDate = String(data.get('endDate') ?? '').trim();
    if (!name || !startDate || !endDate) { setError('نام، تاریخ شروع و پایان الزامی است.'); return; }
    const parsed = items.map(i => ({
      productId: Number(i.productId), quantity: Number(i.quantity), discountPercent: Number(i.discountPercent),
    }));
    if (parsed.some(i => !i.productId || i.quantity < 1)) { setError('شناسه محصول و تعداد را درست وارد کنید.'); return; }
    const body: Record<string, unknown> = { name, startDate, endDate, items: parsed };
    if (offer) body.version = offer.version;
    const method = offer ? 'PATCH' : 'POST';
    const path = offer ? `/marketing/daily-offers/${offer.id}` : '/marketing/daily-offers';
    const msg = offer ? 'پیشنهاد روزانه ذخیره شد.' : 'پیشنهاد روزانه افزوده شد.';
    setError('');
    setSaving(action);
    const res = await adminSend<{ id?: number }>(method, path, body);
    if (!res.ok) { setError(res.error); setSaving(''); return; }
    toast.success(msg);
    if (action === 'list') {
      router.push(backHref ?? DAILY_OFFERS_HREF);
      router.refresh();
      return;
    }
    if (!offer && res.data?.id) {
      router.replace(`${DAILY_OFFERS_HREF}/${res.data.id}`);
      router.refresh();
      return;
    }
    router.refresh();
    setSaving('');
  }

  return <Form id="daily-offer-form" onSubmit={save}>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 12 }}>
      <Button type="submit" name="action" value="continue" variant="primary" loading={saving === 'continue'} disabled={busy}>ذخیره و ادامه</Button>
      <Button type="submit" name="action" value="list" loading={saving === 'list'} disabled={busy}>ذخیره و بازگشت به لیست</Button>
      {backHref && <Link href={backHref}><Button>بازگشت</Button></Link>}
    </div>
    <FormError>{error}</FormError>
    <Field label="نام" htmlFor="name" required>
      <Input id="name" name="name" defaultValue={offer?.name} maxLength={180} required />
    </Field>
    <Field label="تاریخ شروع" htmlFor="startDate" required>
      <PersianDatePicker name="startDate" defaultValue={offer ? isoToJalali(offer.startDate) : ''} />
    </Field>
    <Field label="تاریخ پایان" htmlFor="endDate" required>
      <PersianDatePicker name="endDate" defaultValue={offer ? isoToJalali(offer.endDate) : ''} />
    </Field>
    <Field label="محصولات" htmlFor="items">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((it, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span>{it.productTitle || `محصول #${it.productId}`}</span>
            <Input placeholder="تعداد" type="number" value={it.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
            <Input placeholder="درصد تخفیف" type="number" value={it.discountPercent} onChange={e => updateItem(idx, 'discountPercent', e.target.value)} />
            <Button type="button" size="sm" onClick={() => removeItem(idx)}>حذف</Button>
          </div>
        ))}
        <Button type="button" size="sm" onClick={() => setPickerOpen(true)}>+ افزودن محصول</Button>
      </div>
    </Field>
    <ProductPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(products) => {
      setItems(prev => [...prev, ...products.map(p => ({ productId: String(p.id), productTitle: p.name, quantity: '1', discountPercent: '0' }))]);
    }} />
  </Form>;
}