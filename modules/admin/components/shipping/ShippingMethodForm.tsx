'use client';

import type { FormEvent } from 'react';
import { useAdminForm } from '@admin/lib/client-api';
import { SHIPPING_METHODS_HREF } from '@admin/lib/nav';
import type { ShippingMethod } from '@admin/lib/types';
import { Button, Checkbox, Field, Form, FormActions, FormError, Input } from '../ui';

/** Same checks as the backend dto (shipping-method.dto.ts). */
const CODE_PATTERN = /^[a-z][a-z0-9_]*$/;
const AMOUNT_PATTERN = /^\d{1,32}(\.\d{1,6})?$/;

/** «افزودن / ویرایش روش ارسال»; the code is fixed after creation (like attribute codes). */
export default function ShippingMethodForm({ method }: { method: ShippingMethod | null }) {
  const form = useAdminForm(SHIPPING_METHODS_HREF);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const amount = String(data.get('amount') ?? '').trim();
    const isActive = data.get('isActive') === 'on';
    if (!method) {
      const code = String(data.get('code') ?? '').trim().toLowerCase();
      if (!CODE_PATTERN.test(code))
        return form.setError('کد نامعتبر است: با حرف کوچک انگلیسی شروع شود و فقط حروف کوچک، رقم و _ داشته باشد.');
      if (!name) return form.setError('نام روش ارسال را وارد کنید.');
      if (!AMOUNT_PATTERN.test(amount)) return form.setError('مبلغ ارسال معتبر نیست (عدد، حداکثر ۶ رقم اعشار).');
      const body = { code, name, amount, isActive };
      await form.send('POST', '/shipping/methods', body, 'روش ارسال جدید ساخته شد.');
      return;
    }
    if (!name) return form.setError('نام روش ارسال را وارد کنید.');
    if (!AMOUNT_PATTERN.test(amount)) return form.setError('مبلغ ارسال معتبر نیست (عدد، حداکثر ۶ رقم اعشار).');
    await form.send('PUT', `/shipping/methods/${method.id}`, { name, amount, isActive }, 'تغییرات روش ارسال ذخیره شد.');
  }

  return (
    <Form onSubmit={onSubmit}>
      <FormError>{form.error}</FormError>

      <Field
        label="کد"
        htmlFor="sm-code"
        required={!method}
        hint={
          method
            ? 'کد روش ارسال بعد از ساخت قابل تغییر نیست.'
            : 'کلید ثابت روش، مثل tipax: با حرف کوچک انگلیسی شروع شود و فقط حروف کوچک، رقم و _ داشته باشد.'
        }
      >
        <Input id="sm-code" name="code" defaultValue={method?.code ?? ''} disabled={!!method} ltr required={!method} />
      </Field>

      <Field label="نام" htmlFor="sm-name" required hint="نامی که مشتری هنگام انتخاب روش ارسال می‌بیند.">
        <Input id="sm-name" name="name" defaultValue={method?.name ?? ''} maxLength={120} required />
      </Field>

      <Field
        label="مبلغ ارسال"
        htmlFor="sm-amount"
        required
        hint="مبلغ ثابت این روش به ریال؛ بدون جداکنندهٔ هزارگان، مثلاً 850000."
      >
        <Input id="sm-amount" name="amount" defaultValue={method?.amount ?? ''} ltr inputMode="decimal" required />
      </Field>

      <Checkbox
        label="فعال"
        name="isActive"
        defaultChecked={method ? method.isActive : true}
        hint="فقط روش‌های فعال هنگام تسویه به مشتری پیشنهاد می‌شوند."
      />

      <FormActions>
        <Button type="submit" variant="primary" loading={form.busy === 'save'} disabled={form.busy !== ''}>
          {form.busy === 'save' ? 'در حال ذخیره…' : method ? 'ذخیره‌ی تغییرات' : 'ساخت روش ارسال'}
        </Button>
        <Button href={SHIPPING_METHODS_HREF}>انصراف</Button>
      </FormActions>
    </Form>
  );
}
