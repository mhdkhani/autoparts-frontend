'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Field, Form, FormActions, FormError, Input, PersianDatePicker } from '@admin/components/ui';
import { useToast } from '@admin/components/ui/UiProvider';
import { DISCOUNTS_HREF } from '@admin/lib/nav';
import { isoToJalali } from '@admin/lib/jalali';
import type { Category } from '@admin/lib/types';
import type { DiscountRule } from './discounts';
import CategorySelectTree from './CategorySelectTree';

function categoryName(c: Category): string {
  const v = c.values as { name?: string };
  return v?.name ? String(v.name) : `دسته #${c.id}`;
}

export default function DiscountRuleForm({ rule, categories, backHref }: {
  rule?: DiscountRule;
  categories: Category[];
  backHref?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState<'' | 'continue' | 'list'>('');
  const [error, setError] = useState('');
  const busy = !!saving;
  const [selected, setSelected] = useState<Set<number>>(new Set(rule?.categoryIds ?? []));
  const isEdit = !!rule;

  function toggle(id: number) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === 'continue' ? 'continue' : 'list';
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const code = String(data.get('code') ?? '').trim();
    const startDate = String(data.get('startDate') ?? '').trim();
    const endDate = String(data.get('endDate') ?? '').trim();
    if (!name || !code || !startDate || !endDate) { setError('نام، کد، تاریخ شروع و پایان الزامی است.'); return; }
    const body: Record<string, unknown> = { name, code, startDate, endDate, categoryIds: [...selected] };
    if (isEdit && rule) body.version = rule.version;
    const method = isEdit && rule ? 'PATCH' : 'POST';
    const path = isEdit && rule ? `/marketing/discounts/${rule.id}` : '/marketing/discounts';
    const msg = isEdit && rule ? 'قانون کد تخفیف ذخیره شد.' : 'قانون کد تخفیف افزوده شد.';
    setError('');
    setSaving(action);
    const res = await adminSend<{ id?: number }>(method, path, body);
    if (!res.ok) { setError(res.error); setSaving(''); return; }
    toast.success(msg);
    if (action === 'list') {
      router.push(backHref ?? DISCOUNTS_HREF);
      router.refresh();
      return;
    }
    if (!isEdit && res.data?.id) {
      router.replace(`${DISCOUNTS_HREF}/${res.data.id}`);
      router.refresh();
      return;
    }
    router.refresh();
    setSaving('');
  }

  return <Form id="discount-form" onSubmit={save}>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 12 }}>
      <Button type="submit" name="action" value="continue" variant="primary" loading={saving === 'continue'} disabled={busy}>ذخیره و ادامه</Button>
      <Button type="submit" name="action" value="list" loading={saving === 'list'} disabled={busy}>ذخیره و بازگشت به لیست</Button>
      {backHref && <Link href={backHref}><Button>بازگشت</Button></Link>}
    </div>
    <FormError>{error}</FormError>
    <Field label="نام" htmlFor="name" required>
      <Input id="name" name="name" defaultValue={rule?.name} maxLength={180} required />
    </Field>
    <Field label="کد تخفیف" htmlFor="code" required>
      <Input id="code" name="code" defaultValue={rule?.code} maxLength={60} required />
    </Field>
    <Field label="تاریخ شروع" htmlFor="startDate" required>
      <PersianDatePicker name="startDate" defaultValue={rule ? isoToJalali(rule.startDate) : ''} />
    </Field>
    <Field label="تاریخ پایان" htmlFor="endDate" required>
      <PersianDatePicker name="endDate" defaultValue={rule ? isoToJalali(rule.endDate) : ''} />
    </Field>
    <Field label="دسته‌های مشمول" htmlFor="categories">
      <CategorySelectTree categories={categories} selected={selected} onChange={setSelected} />
    </Field>
  </Form>;
}