'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Card, Field, Form, FormError, Input, Checkbox } from '@admin/components/ui';
import { PersianDatePicker } from '@admin/components/ui';
import type { Category } from '@admin/lib/types';
import BrandMultiSelect, { type BrandOption } from './BrandMultiSelect';
import CategorySelectTree from '@admin/components/marketing/CategorySelectTree';

export default function PricingForm({
  brands, categories, backHref,
}: {
  brands: BrandOption[];
  categories: Category[];
  backHref?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brandIds, setBrandIds] = useState<Set<number>>(new Set());
  const [categoryIds, setCategoryIds] = useState<Set<number>>(new Set());
  const [percent, setPercent] = useState('');
  const [reason, setReason] = useState('');
  const [applySpecial, setApplySpecial] = useState(false);
  const [specialPercent, setSpecialPercent] = useState('');
  const [result, setResult] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setResult(null);
    setError(null);
    if (brandIds.size === 0 && categoryIds.size === 0) {
      return setError('حداقل یک برند یا دسته‌بندی انتخاب کنید.');
    }
    if (!reason.trim()) {
      return setError('دلیل تغییر الزامی است.');
    }
    const p = Number(percent);
    if (!Number.isFinite(p) || p === 0) {
      return setError('درصد تغییر نمی‌تواند صفر یا خالی باشد.');
    }
    if (p < -100 || p > 1000) {
      return setError('درصد تغییر خارج از محدوده است.');
    }
    let sp: number | undefined;
    if (applySpecial) {
      const v = Number(specialPercent);
      if (!Number.isFinite(v)) {
        return setError('درصد قیمت ویژه نامعتبر است.');
      }
      if (v < -100 || v > 1000) {
        return setError('درصد قیمت ویژه خارج از محدوده است.');
      }
      sp = v;
    }
    setBusy(true);
    const res = await adminSend<{ updated: number }>('POST', '/pricing/bulk', {
      brandIds: [...brandIds],
      categoryIds: [...categoryIds],
      percent: p,
      reason: reason.trim(),
      specialPercent: sp,
      startDate: applySpecial ? String(data.get('startDate') ?? '').trim() || undefined : undefined,
      endDate: applySpecial ? String(data.get('endDate') ?? '').trim() || undefined : undefined,
    });
    setBusy(false);
    if (!res.ok) { setError(res.error); return; }
    setResult(`تعداد ${res.data.updated} محصول به‌روزرسانی شد.`);
  }

  return (
    <Card title="قیمت‌گذاری گروهی" description="تغییر درصدی قیمت محصولات بر اساس برند و/یا دسته‌بندی">
      <Form id="pricing-form" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <FormError>{error}</FormError>
        <Field label="برندها (اختیاری)" htmlFor="brands">
          <BrandMultiSelect brands={brands} selected={brandIds} onChange={setBrandIds} />
        </Field>
        <Field label="دسته‌بندی‌ها (اختیاری)" htmlFor="categories">
          <CategorySelectTree categories={categories} selected={categoryIds} onChange={setCategoryIds} />
        </Field>
        <Field label="درصد تغییر قیمت اصلی (مثلاً ۱۵ یا -۱۰)" htmlFor="percent" required hint="مثبت = افزایش، منفی = کاهش">
          <Input id="percent" type="number" value={percent} onChange={e => setPercent(e.target.value)} required />
        </Field>
        <Checkbox id="applySpecial" label="اعمال روی قیمت ویژه" checked={applySpecial} onChange={e => setApplySpecial(e.target.checked)} />
        {applySpecial && (
          <>
            <Field label="درصد تغییر قیمت ویژه (مثلاً -۲)" htmlFor="specialPercent" required hint="نسبت به قیمت اصلی به‌روزرسانی‌شده">
              <Input id="specialPercent" type="number" value={specialPercent} onChange={e => setSpecialPercent(e.target.value)} required />
            </Field>
            <Field label="تاریخ شروع (اختیاری)" htmlFor="startDate">
              <PersianDatePicker name="startDate" />
            </Field>
            <Field label="تاریخ پایان (اختیاری)" htmlFor="endDate">
              <PersianDatePicker name="endDate" />
            </Field>
          </>
        )}
        <Field label="دلیل تغییر" htmlFor="reason" required>
          <Input id="reason" value={reason} onChange={e => setReason(e.target.value)} required maxLength={255} />
        </Field>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button type="submit" variant="primary" loading={busy} disabled={busy}>اعمال تغییرات</Button>
          {backHref && <Link href={backHref}><Button>بازگشت</Button></Link>}
        </div>
        {result && <p style={{ color: 'green', margin: 0 }}>{result}</p>}
      </Form>
    </Card>
  );
}