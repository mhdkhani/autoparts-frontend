'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { adminSend, useAdminForm } from '@admin/lib/client-api';
import { INVENTORY_LIST } from '@admin/lib/nav';
import type { ProductInventory } from '@admin/lib/types';
import { Button, Card, Checkbox, DataTable, Field, Fieldset, Form, FormActions, FormError, Input, StatusBadge, Textarea, readTableState } from '../ui';
import ui from '../ui/ui.module.css';
import css from './catalog.module.css';

export function useInventoryAdjustments(inventory?: ProductInventory) {
  const [drafts, setDrafts] = useState<Record<number, { quantity: string; comment: string }>>({});
  const [forceOutOfStock, setForceOutOfStock] = useState(inventory?.forceOutOfStock ?? false);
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
    const changedStatus = Boolean(inventory) && forceOutOfStock !== inventory?.forceOutOfStock;
    const data = adjustments.length || changedStatus
      ? { adjustments, forceOutOfStock: changedStatus ? forceOutOfStock : undefined }
      : undefined;
    return { data };
  }
  return { draft, change, read, forceOutOfStock, setForceOutOfStock };
}

const dateFormat = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Tehran' });

export function InventoryFields({ inventory, model }: {
  inventory: ProductInventory;
  model: ReturnType<typeof useInventoryAdjustments>;
}) {
  return <>
    <section className={css.inventorySummary} aria-label="وضعیت فروش">
      <div className={css.inventoryStatus}>
        <strong>وضعیت فعلی</strong>
        <StatusBadge tone={inventory.isInStock ? 'success' : 'neutral'}>
          {inventory.isInStock ? 'موجود' : 'ناموجود'}
        </StatusBadge>
      </div>
      <p className={css.inventoryBalance}>تعداد آزاد در انبارهای فعال <strong>{inventory.available.toLocaleString('fa-IR')}</strong></p>
      <Checkbox
        label="ناموجود کردن دستی"
        hint="تا وقتی این گزینه فعال است، کالا حتی با موجودی مثبت قابل سفارش نیست."
        checked={model.forceOutOfStock}
        onChange={event => model.setForceOutOfStock(event.target.checked)}
      />
    </section>
    <div className={css.inventoryWarehouses}>
      {inventory.rows.map(row => {
        const { quantity, comment } = model.draft(row);
        return <Fieldset key={row.id} legend={row.label} className={css.inventoryWarehouse}>
          <StatusBadge tone={row.isOrderEnabled ? 'success' : 'neutral'}>
            {row.isOrderEnabled ? 'فعال برای سفارش' : 'غیرفعال برای سفارش'}
          </StatusBadge>
          <dl className={css.inventoryMetrics}>
            <div><dt>فیزیکی ثبت‌شده</dt><dd>{row.onHand.toLocaleString('fa-IR')}</dd></div>
            <div><dt>رزروشده</dt><dd>{row.reserved.toLocaleString('fa-IR')}</dd></div>
            <div><dt>تعداد آزاد</dt><dd>{row.available.toLocaleString('fa-IR')}</dd></div>
          </dl>
          <Field label="تعداد فیزیکی" htmlFor={`stock-quantity-${row.id}`}>
            <Input
              ltr
              className={css.inventoryQuantity}
              id={`stock-quantity-${row.id}`}
              inputMode="numeric"
              value={quantity}
              onChange={event => model.change(row, 'quantity', event.target.value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) % 16)))}
            />
          </Field>
          {Number(quantity) !== row.onHand && <Field label="توضیح تغییر موجودی" htmlFor={`stock-comment-${row.id}`} required>
            <Textarea id={`stock-comment-${row.id}`} maxLength={500} value={comment} onChange={event => model.change(row, 'comment', event.target.value)} />
          </Field>}
        </Fieldset>;
      })}
    </div>
  </>;
}

export function InventoryHistory({ inventory }: { inventory: ProductInventory }) {
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyPage, setHistoryPage] = useState(1);
  const historyState = readTableState({ q: historyQuery, page: String(historyPage) });
  const [result, setResult] = useState(inventory);
  const [error, setError] = useState('');
  useEffect(() => {
    setError('');
    if (!inventory.productId || (!historyQuery && historyPage === 1)) {
      setResult(inventory);
      return;
    }
    let current = true;
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ page: String(historyPage), q: historyQuery });
      const response = await adminSend<ProductInventory>('GET', `/catalog/inventory/${inventory.productId}?${params}`);
      if (!current) return;
      if (response.ok) setResult(response.data);
      else setError(response.error);
    }, 150);
    return () => { current = false; clearTimeout(timer); };
  }, [inventory, historyPage, historyQuery]);

  return (
    <Card title="تاریخچه تغییر تعداد" className={css.inventoryHistory} flush>
      <div className={ui.tableSearch}>
        <Input
          type="search"
          value={historyQuery}
          placeholder="انبار یا توضیح تغییر"
          aria-label="جست‌وجوی تاریخچه بر اساس انبار یا توضیح تغییر"
          onChange={event => {
            setHistoryQuery(event.target.value);
            setHistoryPage(1);
          }}
          onKeyDown={event => {
            if (event.key === 'Enter') event.preventDefault();
          }}
        />
      </div>
      <FormError>{error}</FormError>
      <DataTable rows={result.history} total={result.historyTotal} state={{ ...historyState, page: result.historyPage }} onPage={setHistoryPage} rowKey={r => r.id} empty="تغییری ثبت نشده است." columns={[
        { key: 'createdAt', title: 'زمان', render: r => dateFormat.format(new Date(r.createdAt)) },
        { key: 'warehouse', title: 'انبار' },
        { key: 'previousOnHand', title: 'تعداد قبلی', render: r => r.previousOnHand.toLocaleString('fa-IR') },
        { key: 'onHand', title: 'تعداد جدید', render: r => r.onHand.toLocaleString('fa-IR') },
        { key: 'delta', title: 'تغییر', render: r => <bdi dir="ltr">{r.delta.toLocaleString('fa-IR', { signDisplay: 'exceptZero' })}</bdi> },
        { key: 'comment', title: 'توضیح', wrap: true },
      ]} />
    </Card>
  );
}

export function InventoryForm({ id, inventory }: { id: number; inventory: ProductInventory }) {
  const form = useAdminForm();
  const model = useInventoryAdjustments(inventory);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = model.read();
    if (result.error) return form.setError(result.error);
    if (!result.data) return form.setError('تعداد یا وضعیت موجودی را تغییر دهید.');
    await form.send('PUT', `/catalog/inventory/${id}`, result.data, 'موجودی ذخیره شد.');
  }
  return (
    <Card title="مدیریت موجودی">
      <Form className={css.inventoryForm} onSubmit={submit}>
        <FormError>{form.error}</FormError>
        <InventoryFields inventory={inventory} model={model} />
        <FormActions>
          <Button type="submit" variant="primary" disabled={Boolean(form.busy)}>ذخیره موجودی</Button>
          <Button href={INVENTORY_LIST}>انصراف</Button>
        </FormActions>
      </Form>
    </Card>
  );
}
