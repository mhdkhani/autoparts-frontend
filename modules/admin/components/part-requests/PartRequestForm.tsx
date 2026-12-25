'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Field, Form, FormActions, FormError, Select, Textarea, useToast } from '@admin/components/ui';
import { labelOptions } from '@admin/components/tickets/tickets';
import css from '@admin/components/tickets/tickets.module.css';
import type { PartRequest, PartRequestOptions } from './partRequests';

/** Follow-up form of one «درخواست قطعه»: change status / assignee and save a note into the history. */
export default function PartRequestForm({ request, options }: { request: PartRequest; options: PartRequestOptions }) {
  const router = useRouter();
  const toast = useToast();
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [pending, transition] = useTransition();
  const busy = useRef(false);
  const disabled = sending || pending;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || pending) return;
    const data = new FormData(event.currentTarget);
    const status = String(data.get('status') ?? '');
    const assignee = String(data.get('assignee') ?? '');
    const assigneeId = assignee === '' ? null : Number(assignee);
    const text = note.trim();
    const update: Record<string, unknown> = {};
    if (status !== request.status) update.status = status;
    if (assigneeId !== request.assigneeId) update.assigneeId = assigneeId;
    if (text) update.note = text;
    if (!Object.keys(update).length) {
      setError('توضیحی بنویسید یا وضعیت یا مسئول رسیدگی را تغییر دهید.');
      return;
    }
    busy.current = true;
    setSending(true);
    setError('');
    try {
      const result = await adminSend<{ id: number }>('PATCH', '/part-requests/' + request.id, { ...update, version: request.version });
      if (!result.ok) {
        setError(result.error);
        if (result.status === 409) transition(() => router.refresh());
        return;
      }
      setNote('');
      toast.success('تغییرات ثبت شد.');
      transition(() => router.refresh());
    } finally { busy.current = false; setSending(false); }
  }

  return <Form onSubmit={submit}>
    <h2 className={css.formTitle}>پیگیری درخواست</h2>
    <FormError>{error}</FormError>
    <Field label="توضیح پیگیری" htmlFor="note">
      <Textarea id="note" rows={4} maxLength={4000} value={note} disabled={disabled}
        placeholder="نتیجه‌ی تماس یا اقدام انجام‌شده را بنویسید"
        onChange={e => setNote(e.target.value)} />
    </Field>
    <div className={css.fields} key={request.version}>
      <Field label="وضعیت" htmlFor="status">
        <Select id="status" name="status" defaultValue={request.status} disabled={disabled}>
          {labelOptions(options.statuses).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </Field>
      <Field label="مسئول رسیدگی" htmlFor="assignee">
        <Select id="assignee" name="assignee" defaultValue={request.assigneeId ?? ''} disabled={disabled}>
          <option value="">{!request && options.defaultRole ? `پیش‌فرض: ${options.defaultRole.name}` : 'بدون مسئول'}</option>
          {request.assigneeId && !options.roles.some(r => r.id === request.assigneeId) &&
            <option value={request.assigneeId}>{request.assigneeName} (مسئول قبلی)</option>}
          {options.roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </Select>
      </Field>
    </div>
    <FormActions>
      <Button type="submit" variant="primary" loading={disabled} disabled={disabled}>ثبت تغییرات</Button>
    </FormActions>
  </Form>;
}
