'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { Button } from '@admin/components/ui';
import type { ReplyTarget } from './tickets';
import css from './tickets.module.css';

type ReplyState = {
  target: ReplyTarget | null;
  select: (target: ReplyTarget | null) => void;
};

const ReplyContext = createContext<ReplyState | null>(null);
export const useTicketReply = () => useContext(ReplyContext);

export function TicketReplies({ children }: { children: ReactNode }) {
  const [target, select] = useState<ReplyTarget | null>(null);
  return <ReplyContext.Provider value={{ target, select }}>
    <div className={css.detail}>{children}</div>
  </ReplyContext.Provider>;
}

export function ReplyButton({ message }: { message: ReplyTarget }) {
  const reply = useTicketReply();
  function choose() {
    const input = document.getElementById('message') as HTMLTextAreaElement | null;
    if (!input || input.disabled) return;
    reply?.select(message);
    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: 'center', inline: 'nearest' });
  }
  return <Button size="sm" onClick={choose} aria-controls="message" aria-pressed={reply?.target?.id === message.id}
    className={css.replyButton} title={`پاسخ به پیام ${message.actorName}`}>
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m14 4 7 6-7 6v-4c-6 0-9 2-11 7 0-8 4-12 11-12z" />
    </svg>
    پاسخ
  </Button>;
}

export function ReplyQuote({ message, onCancel }: { message: ReplyTarget; onCancel?: () => void }) {
  return <blockquote className={css.quote}>
    <div className={css.byline}>
      <strong>در پاسخ به {message.actorName}</strong>
      {onCancel && <Button size="sm" variant="ghost" onClick={onCancel}>لغو پاسخ</Button>}
    </div>
    <p dir="auto">{message.body}</p>
  </blockquote>;
}
