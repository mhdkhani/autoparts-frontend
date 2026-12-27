import type { Tone } from '@admin/components/ui';

export type Ticket = {
  id: number; trackingNo: string; subject: string; status: string; priority: string; version: number;
  customerId: number; orderId: number | null;
  creatorName: string; assigneeId: number | null; assigneeName: string | null;
  createdAt: string; updatedAt: string;
};
export type TicketRole = { id: number; name: string };
export type TicketOptions = {
  statuses: Record<string, string>; priorities: Record<string, string>;
  roles: TicketRole[];
  /** the role saved under «نقش پیش‌فرض مسئول پیگیری» in the tickets settings, or null */
  defaultRole: TicketRole | null;
};
export type NewTicketOptions = TicketOptions & {
  customers: { id: number; firstName: string | null; lastName: string | null; mobile: string }[];
  /** subjects saved in the tickets settings, for the customer to pick from later */
  subjects: string[];
};
export type TicketCustomer = { id: number; firstName: string | null; lastName: string | null; mobile: string };
export type ReplyTarget = { id: number; actorName: string; body: string; canSeeInFront: boolean };
export type TicketEntry = {
  replyToId: number | null; replyTo: ReplyTarget | null;
  id: number; adminId: number | null; customerId: number | null; actorName: string; canSeeInFront: boolean;
  createdAt: string; body: string | null;
  changes: Partial<Record<'status' | 'priority' | 'assignee', [string | null, string | null]>>;
};
export const tones: Record<string, Tone> = {
  open: 'info', in_progress: 'warning', closed: 'neutral', low: 'neutral', normal: 'neutral', high: 'warning', urgent: 'danger',
};

export function labelOptions(labels: Record<string, string>) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}
