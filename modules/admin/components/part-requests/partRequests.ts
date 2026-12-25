import type { Tone } from '@admin/components/ui';

/** One «درخواست قطعه» as the admin API returns it (list row and detail header). */
export type PartRequest = {
  id: number; trackingNo: string; title: string; kind: string; status: string; version: number;
  customerId: number; vehicle: string | null; partNumber: string | null; description: string;
  assigneeId: number | null; assigneeName: string | null;
  customerFirstName: string | null; customerLastName: string | null; customerMobile: string | null; customerEmail: string | null;
  createdAt: string; updatedAt: string;
};
export type PartRequestRole = { id: number; name: string };
export type PartRequestOptions = {
  statuses: Record<string, string>;
  kinds: Record<string, string>;
  roles: PartRequestRole[];
  /** the role saved under «نقش پیش‌فرض مسئول پیگیری» in the part-requests settings, or null */
  defaultRole: PartRequestRole | null;
};
export type PartRequestEntry = {
  id: number; adminId: number | null; actorName: string; body: string | null;
  changes: { status?: [string | null, string]; assignee?: [string | null, string | null] };
  createdAt: string;
};
export const requestTones: Record<string, Tone> = {
  registered: 'info', reviewing: 'warning', referred: 'info', awaiting_call: 'warning',
  awaiting_reply: 'warning', completed: 'success', cancelled: 'neutral',
};

export function customerName(row: Pick<PartRequest, 'customerFirstName' | 'customerLastName'>): string {
  return [row.customerFirstName?.trim(), row.customerLastName?.trim()].filter(Boolean).join(' ');
}
