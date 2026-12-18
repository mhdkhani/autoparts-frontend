'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminUpload } from '@admin/lib/client-api';
import { Button, FormError, useToast } from '@admin/components/ui';
import css from './tickets.module.css';

/** The images attached to a ticket (sent by the customer), with an upload for the staff to attach more. */
export default function TicketAttachments({ ticketId, attachments }: { ticketId: number; attachments: string[] }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pick(file: File | undefined) {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      const res = await adminUpload(`/tickets/${ticketId}/attachments`, file);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast.success('تصویر پیوست شد.');
      router.refresh();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return <div className={css.attachments}>
    <FormError>{error}</FormError>
    {attachments.length === 0 && <p className={css.attachmentEmpty}>تصویری پیوست نشده است.</p>}
    {attachments.length > 0 && <div className={css.attachmentGrid}>
      {attachments.map(path => (
        <a key={path} href={path} target="_blank" rel="noreferrer" className={css.attachmentLink}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={path} alt="تصویر پیوست تیکت" loading="lazy" />
        </a>
      ))}
    </div>}
    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden
      onChange={e => pick(e.target.files?.[0])} />
    <Button size="sm" loading={busy} disabled={busy} onClick={() => fileRef.current?.click()}>افزودن تصویر</Button>
  </div>;
}
