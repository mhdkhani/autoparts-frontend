import { labelOptions, tones, type Ticket, type TicketOptions } from '@admin/components/tickets/tickets';
import { Card, StatusBadge } from '@admin/components/ui/base';
import { DataTable, filterTableValue, readTableState, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { faDate } from '@admin/lib/format';
import { TICKETS_HREF } from '@admin/lib/nav';

export default async function TicketsTable({ params, customerId }: { params: SearchParams; customerId?: number }) {
  const options = await adminGet<TicketOptions>('/tickets/options');
  const filters = {
    status: { label: 'همه‌ی وضعیت‌ها', options: labelOptions(options.statuses) },
    priority: { label: 'همه‌ی اولویت‌ها', options: labelOptions(options.priorities) },
    assignee: {
      label: 'همه‌ی مسئول‌ها',
      options: [
        { value: 'mine', label: 'ارجاع‌شده به من' },
        { value: 'unassigned', label: 'بدون مسئول' },
        ...options.assignees.map(a => ({ value: String(a.id), label: `${a.name}${a.username ? ` (${a.username})` : ''}` })),
      ],
    },
  };
  const state = readTableState(params, {});
  const query = new URLSearchParams({ page: String(Math.min(state.page, 2147483647)), q: state.q.slice(0, 180) });
  if (state.pageSize !== 20) query.set('size', String(state.pageSize));
  if (customerId !== undefined) query.set('customerId', String(customerId));
  for (const [name, filter] of Object.entries(filters)) {
    const value = filterTableValue(params, name, filter.options);
    if (value) query.set(name, value);
  }
  const { rows, total, page, pageSize } = await adminGet<{ rows: Ticket[]; total: number; page: number; pageSize: number }>(`/tickets?${query}`);
  const columns: Column<Ticket>[] = [
    { key: 'trackingNo', title: 'شماره پیگیری', ltr: true },
    { key: 'subject', title: 'موضوع', wrap: true, link: t => `${TICKETS_HREF}/${t.id}` },
    { key: 'status', title: 'وضعیت', render: t => <StatusBadge tone={tones[t.status]}>{options.statuses[t.status]}</StatusBadge> },
    { key: 'priority', title: 'اولویت', render: t => <StatusBadge tone={tones[t.priority]}>{options.priorities[t.priority]}</StatusBadge> },
    { key: 'assigneeName', title: 'مسئول', render: t => t.assigneeName ?? 'بدون مسئول' },
    { key: 'updatedAt', title: 'آخرین فعالیت', render: t => faDate(t.updatedAt) },
  ];
  return <Card flush>
    <DataTable columns={columns} rows={rows} rowKey={t => t.id} total={total}
      state={{ ...state, page, pageSize }} params={params} filters={filters} search="موضوع یا شماره‌ی تیکت" empty="تیکتی ثبت نشده است." />
  </Card>;
}
