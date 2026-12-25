'use client';

import type { FormEvent } from 'react';
import { Button, Field, Form, FormActions, FormError, Input, Select, Textarea } from '@admin/components/ui';
import { useAdminForm } from '@admin/lib/client-api';
import { REVIEWS_HREF } from '@admin/lib/nav';
import { reviewStatusOptions, type ProductReview } from '@admin/lib/types';

export default function ReviewForm({ review }: { review: ProductReview }) {
  const form = useAdminForm(REVIEWS_HREF);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') ?? '').trim();
    const body = String(data.get('body') ?? '').trim();
    if (!title || !body) return form.setError('عنوان و متن نظر را وارد کنید.');
    return form.send('PUT', `/catalog/reviews/${review.id}`, {
      title, body, status: data.get('status'), version: review.version,
    }, 'نظر محصول ذخیره شد.');
  }

  return <Form onSubmit={save}>
    <FormError>{form.error}</FormError>
    <Field label="عنوان نظر" htmlFor="review-title" required>
      <Input id="review-title" name="title" defaultValue={review.title} maxLength={180} required />
    </Field>
    <Field label="متن نظر" htmlFor="review-body" required>
      <Textarea id="review-body" name="body" defaultValue={review.body} rows={6} maxLength={8000} required />
    </Field>
    <Field label="وضعیت" htmlFor="review-status" required>
      <Select id="review-status" name="status" defaultValue={review.status}>
        {reviewStatusOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
      </Select>
    </Field>
    <FormActions>
      <Button type="submit" variant="primary" loading={!!form.busy} disabled={!!form.busy}>ذخیره‌ی تغییرات</Button>
      <Button href={REVIEWS_HREF}>انصراف</Button>
    </FormActions>
  </Form>;
}
