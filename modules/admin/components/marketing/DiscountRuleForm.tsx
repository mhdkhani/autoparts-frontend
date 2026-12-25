'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { useAdminForm } from '@admin/lib/client-api';
import { Button, Field, Form, FormActions, FormError, Input, PersianDatePicker } from '@admin/components/ui';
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
  const formList = useAdminForm(DISCOUNTS_HREF);
  const formContinue = useAdminForm();
  const busy = !!formList.busy || !!formContinue.busy;
  const [selected, setSelected] = useState<Set<number>>(new Set(rule?.categoryIds ?? []));
  const isEdit = !!rule;

  function toggle(id: number) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const code = String(data.get('code') ?? '').trim();
    const startDate = String(data.get('startDate') ?? '').trim();
    const endDate = String(data.get('endDate') ?? '').trim();
    if (!name || !code || !startDate || !endDate) return formList.setError('نام، کد، تاریخ شروع و پایان الزامی است.');
    const body: Record<string, unknown> = { name, code, startDate, endDate, categoryIds: [...selected] };
    if (isEdit && rule) body.version = rule.version;
    const action = String(data.get('action') ?? 'list');
    const instance = action === 'continue' ? formContinue : formList;
    const method = isEdit && rule ? 'PATCH' : 'POST';
    const path = isEdit && rule ? `/marketing/discounts/${rule.id}` : '/marketing/discounts';
    const msg = isEdit && rule ? 'قانون کد تخفیف ذخیره شد.' : 'قانون کد تخفیف افزوده شد.';
    return instance.send(method, path, body, msg);
  }

  return <Form id="discount-form" onSubmit={save}>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginBottom: 12 }}>
      <Button type="submit" name="action" value="continue" variant="primary" loading={busy} disabled={busy}>ذخیره و ادامه</Button>
      <Button type="submit" name="action" value="list" loading={busy} disabled={busy}>ذخیره و بازگشت به لیست</Button>
      {backHref && <Link href={backHref}><Button>بازگشت</Button></Link>}
    </div>
    <FormError>{formList.error || formContinue.error}</FormError>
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