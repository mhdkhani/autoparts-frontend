import type { Tone } from '@admin/components/ui';

export type Ticket = {
  id: number; subject: string; status: string; priority: string; version: number;
  customerId: number; orderId: number | null;
  creatorName: string; assigneeId: number | null; assigneeName: string | null;
  createdAt: string; updatedAt: string;
};
export type TicketOptions = {
  statuses: Record<string, string>; priorities: Record<string, string>;
  agents: { id: number; name: string }[];
};
export type NewTicketOptions = TicketOptions & {
  customers: { id: number; firstName: string | null; lastName: string | null; mobile: string }[];
};
export type TicketEntry = {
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
