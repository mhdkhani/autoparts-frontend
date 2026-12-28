'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type FormEvent } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { TICKETS_HREF } from '@admin/lib/nav';
import { Button, Checkbox, Field, Form, FormActions, FormError, Input, Select, Textarea, useToast } from '@admin/components/ui';
import { labelOptions, type NewTicketOptions, type Ticket, type TicketOptions } from './tickets';
import { ReplyQuote, useTicketReply } from './TicketReplies';
import css from './tickets.module.css';

function readId(value: FormDataEntryValue | null) {
  const digits = String(value ?? '').trim()
    .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660));
  if (!digits) return null;
  const id = Number(digits);
  return /^\d+$/.test(digits) && id > 0 && id <= 2147483647 ? id : NaN;
}

type TicketFormProps =
  | { options: NewTicketOptions; ticket?: undefined; requestId: string }
  | { options: TicketOptions; ticket: Ticket; requestId?: undefined };

export default function TicketForm({ options, ticket, requestId }: TicketFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [error, setError] = useState('');
  const [sending, setSending] = useState<'message' | 'ticket' | null>(null);
  const [pending, transition] = useTransition();
  const busy = useRef(false);
  const creationKey = useRef<string | undefined>(undefined);
  const [message, setMessage] = useState('');
  const reply = useTicketReply();
  const target = reply?.target;
  const internal = target?.canSeeInFront === false;
  const disabled = sending !== null || pending;
  const closed = ticket?.status === 'closed';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || pending) return;
    const data = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const sendMessage = ticket && !closed && submitter?.getAttribute('value') === 'message';
    const canSeeInFront = !internal && !data.has('internal');
    const waitingExpert = Boolean(ticket && !closed && data.has('waitingExpert'));
    const customerId = readId(data.get('customer_id'));
    const orderId = readId(data.get('order_id'));
    const subject = String(data.get('subject') ?? '').trim();
    const body = message.trim();
    const priority = String(data.get('priority') ?? '');
    const assigneeId = data.get('assignee') ? Number(data.get('assignee')) : null;
    const status = closed ? 'open' : String(data.get('status') ?? '');
    const update: Record<string, unknown> = {};
    if (sendMessage) {
      if (!body) { setError('متن پیام را وارد کنید.'); return; }
      update.body = body;
      update.canSeeInFront = canSeeInFront;
      if (waitingExpert) update.status = 'waiting_expert';
      if (target) update.replyToId = target.id;
    } else if (ticket) {
      if (status !== ticket.status) update.status = status;
      if (!closed && priority !== ticket.priority) update.priority = priority;
      if (!closed && assigneeId !== ticket.assigneeId) update.assigneeId = assigneeId;
      if (!Object.keys(update).length) { setError('وضعیت، اولویت یا مسئول پیگیری را تغییر دهید.'); return; }
    } else {
      if (!customerId) { setError('یک مشتری از فهرست انتخاب کنید.'); return; }
      if (Number.isNaN(orderId)) { setError('شناسه‌ی سفارش باید یک عدد صحیح مثبت باشد.'); return; }
      if (!subject || !body) { setError('موضوع و متن تیکت را وارد کنید.'); return; }
    }

    if (!ticket) creationKey.current ??= globalThis.crypto.randomUUID?.() ?? requestId;
    busy.current = true;
    setSending(sendMessage ? 'message' : 'ticket');
    setError('');
    try {
      const result = ticket
        ? await adminSend<{ id: number }>('PATCH', '/tickets/' + ticket.id, { ...update, version: ticket.version })
        : await adminSend<{ id: number }>('POST', '/tickets', { subject, body, customerId, orderId, priority, assigneeId, canSeeInFront, requestId: creationKey.current });
      if (!result.ok) {
        setError(result.error);
        if (result.status === 409) transition(() => router.refresh());
        return;
      }
      if (sendMessage || !ticket) {
        setMessage('');
        reply?.select(null);
      }
      if (sendMessage) document.getElementById('ticket-history')?.scrollIntoView({ block: 'start' });
      toast.success(!ticket ? 'تیکت ثبت شد.' : sendMessage ? 'پیام ارسال شد.' : closed ? 'تیکت بازگشایی شد.' : 'تغییرات ثبت شد.');
      transition(() => {
        router.replace(TICKETS_HREF + '/' + result.data.id);
        router.refresh();
      });
    } finally { busy.current = false; setSending(null); }
  }

  return <Form onSubmit={submit}>
    {ticket && <h2 className={css.formTitle}>{closed ? 'ادامه‌ی پیگیری' : 'پاسخ و پیگیری'}</h2>}
    <FormError>{error}</FormError>
    {!ticket && <div className={css.fields}>
      <Field label="مشتری" htmlFor="customer_id" required>
        <Select id="customer_id" name="customer_id" defaultValue="" required disabled={disabled || options.customers.length === 0}>
          <option value="" disabled>{options.customers.length ? 'انتخاب مشتری' : 'مشتری ثبت‌شده‌ای وجود ندارد'}</option>
          {options.customers.map(customer => {
            const name = [customer.firstName?.trim(), customer.lastName?.trim()].filter(Boolean).join(' ');
            return <option key={customer.id} value={customer.id}>{name ? `${name} — ${customer.mobile}` : customer.mobile}</option>;
          })}
        </Select>
      </Field>
      <Field label="شناسه‌ی سفارش (اختیاری)" htmlFor="order_id">
        <Input disabled={disabled} id="order_id" name="order_id" inputMode="numeric" ltr />
      </Field>
    </div>}
    {!ticket && <Field label="موضوع" htmlFor="subject" required>
      {options.subjects.length
        ? <Select disabled={disabled} id="subject" name="subject" required>
          <option value="" disabled>انتخاب موضوع</option>
          {options.subjects.map(subject => <option key={subject} value={subject}>{subject}</option>)}
        </Select>
        : <Input disabled={disabled} id="subject" name="subject" required maxLength={180} />}
    </Field>}
    {!closed && <>
      {target && <ReplyQuote message={target} onCancel={disabled ? undefined : () => reply.select(null)} />}
      <Field label={ticket ? 'متن پیام' : 'متن تیکت'} htmlFor="message" required={!ticket}>
        <Textarea disabled={disabled} id="message" rows={5} maxLength={8000} value={message}
          onChange={e => setMessage(e.target.value)} />
      </Field>
      <div className={ticket ? css.sendRow : undefined}>
        <div className={css.sendChecks} key={message.trim() ? target?.id ?? 'general' : 'empty'}>
          {internal ? <span className={css.privateHint}>پاسخ به پیام داخلی فقط برای ادمین‌ها نمایش داده می‌شود.</span>
            : <Checkbox name="internal"
                label="یادداشت داخلی" disabled={disabled || !message.trim()} />}
          {ticket && <Checkbox name="waitingExpert"
            label="منتظر پاسخ کارشناس" disabled={disabled || !message.trim()} />}
        </div>
        {ticket && <Button type="submit" value="message" variant="primary" loading={sending === 'message'}
          disabled={disabled || !message.trim()}>ارسال پیام</Button>}
      </div>
      <div className={css.fields} key={ticket ? `${ticket.status}-${ticket.priority}-${ticket.assigneeId}` : 'new'}>
        {ticket && <Field label="وضعیت" htmlFor="status"><Select disabled={disabled} id="status" name="status" defaultValue={ticket.status}>
          {labelOptions(options.statuses).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select></Field>}
        <Field label="اولویت" htmlFor="priority"><Select disabled={disabled} id="priority" name="priority" defaultValue={ticket?.priority ?? 'normal'}>
          {labelOptions(options.priorities).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select></Field>
        <Field label="مسئول پیگیری" htmlFor="assignee"><Select disabled={disabled} id="assignee" name="assignee" defaultValue={ticket?.assigneeId ?? ''}>
          <option value="">{!ticket && options.defaultAssignee ? `پیش‌فرض: ${options.defaultAssignee.name}` : 'بدون مسئول'}</option>
          {ticket?.assigneeId && !options.assignees.some(u => u.id === ticket.assigneeId) &&
            <option value={ticket.assigneeId}>{ticket.assigneeName} (مسئول قبلی)</option>}
          {options.assignees.map(u => <option key={u.id} value={u.id}>{u.name}{u.username ? ` (${u.username})` : ''}</option>)}
        </Select></Field>
      </div>
    </>}
    <FormActions>
      <Button type="submit" value="ticket" variant={ticket && !closed ? 'default' : 'primary'} loading={sending === 'ticket'}
        disabled={disabled || (!ticket && options.customers.length === 0)}>
        {ticket ? (closed ? 'بازگشایی تیکت' : 'ثبت تغییرات') : 'ثبت تیکت'}
      </Button>
      {!ticket && <Button href={TICKETS_HREF}>انصراف</Button>}
    </FormActions>
  </Form>;
}
