'use client';

import { useState, type FormEvent } from 'react';
import { useAdminForm } from '@admin/lib/client-api';
import { INVENTORY_LIST } from '@admin/lib/nav';
import type { ProductInventory } from '@admin/lib/types';
import { Button, DataTable, Field, Fieldset, Form, FormActions, FormError, Input, StatusBadge, Textarea } from '../ui';

export function useInventoryAdjustments(inventory?: ProductInventory) {
  const [drafts, setDrafts] = useState<Record<number, { quantity: string; comment: string }>>({});
  function draft(row: ProductInventory['rows'][number]) {
    return drafts[row.id] ?? { quantity: String(row.onHand), comment: '' };
  }
  function change(row: ProductInventory['rows'][number], key: 'quantity' | 'comment', value: string) {
    setDrafts(old => ({ ...old, [row.id]: { ...draft(row), ...old[row.id], [key]: value } }));
  }
  function read() {
    const adjustments = [];
    for (const row of inventory?.rows ?? []) {
      const { quantity, comment } = draft(row);
      const onHand = Number(quantity);
      if (!/^\d+$/.test(quantity) || onHand < row.reserved || onHand > 2147483647) {
        return { error: `تعداد فیزیکی «${row.label}» باید عدد صحیح و حداقل برابر تعداد رزروشده باشد.` };
      }
      if (onHand === row.onHand) continue;
      if (!comment.trim()) return { error: `توضیح تغییر موجودی «${row.label}» را وارد کنید.` };
      adjustments.push({ warehouseId: row.id, previousOnHand: row.onHand, onHand, comment: comment.trim() });
    }
    return { adjustments };
  }
  return { draft, change, read };
}

const dateFormat = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Tehran' });

export function InventoryFields({ inventory, model }: {
  inventory: ProductInventory;
  model: ReturnType<typeof useInventoryAdjustments>;
}) {
  return <>
    <p>موجودی قابل فروش کل: {inventory.available.toLocaleString('fa-IR')} · <StatusBadge tone={inventory.isInStock ? 'success' : 'neutral'}>{inventory.isInStock ? 'موجود' : 'ناموجود'}</StatusBadge></p>
    {inventory.rows.map(row => {
      const { quantity, comment } = model.draft(row);
      return <Fieldset key={row.id} legend={row.label}>
        <p>{row.isOrderEnabled ? 'فعال برای سفارش‌گذاری' : 'غیرفعال برای سفارش‌گذاری'}</p>
        <p>فیزیکی ثبت‌شده: {row.onHand.toLocaleString('fa-IR')} · رزروشده: {row.reserved.toLocaleString('fa-IR')} · قابل فروش در انبار: {row.available.toLocaleString('fa-IR')}</p>
        <Field label="تعداد فیزیکی" htmlFor={`stock-quantity-${row.id}`}>
          <Input ltr id={`stock-quantity-${row.id}`} inputMode="numeric" value={quantity} onChange={e => model.change(row, 'quantity', e.target.value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) % 16)))} />
        </Field>
        {Number(quantity) !== row.onHand && <Field label="توضیح تغییر موجودی" htmlFor={`stock-comment-${row.id}`} required>
          <Textarea id={`stock-comment-${row.id}`} maxLength={500} value={comment} onChange={e => model.change(row, 'comment', e.target.value)} />
        </Field>}
      </Fieldset>;
    })}
    <Fieldset legend="تاریخچه تغییرات">
      <DataTable rows={inventory.history} rowKey={r => r.id} empty="تغییری ثبت نشده است." columns={[
        { key: 'createdAt', title: 'زمان', render: r => dateFormat.format(new Date(r.createdAt)) },
        { key: 'warehouse', title: 'انبار' },
        { key: 'previousOnHand', title: 'تعداد قبلی' },
        { key: 'onHand', title: 'تعداد جدید' },
        { key: 'delta', title: 'تغییر', ltr: true, render: r => r.delta > 0 ? `+${r.delta}` : r.delta },
        { key: 'comment', title: 'توضیح', wrap: true },
      ]} />
    </Fieldset>
  </>;
}

export function InventoryForm({ id, inventory }: { id: number; inventory: ProductInventory }) {
  const form = useAdminForm(INVENTORY_LIST);
  const model = useInventoryAdjustments(inventory);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = model.read();
    if (!result.adjustments) return form.setError(result.error);
    if (!result.adjustments.length) return form.setError('تعداد موجودی تغییر نکرده است.');
    await form.send('PUT', `/catalog/inventory/${id}`, result, 'موجودی ذخیره شد.');
  }
  return <Form onSubmit={submit}>
    <FormError>{form.error}</FormError>
    <InventoryFields inventory={inventory} model={model} />
    <FormActions><Button type="submit" variant="primary" disabled={Boolean(form.busy)}>ذخیره موجودی</Button><Button href={INVENTORY_LIST}>انصراف</Button></FormActions>
  </Form>;
}
