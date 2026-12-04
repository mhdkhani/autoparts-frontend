import Forbidden from '@admin/components/Forbidden';
import { labelOptions, tones, type Ticket, type TicketOptions } from '@admin/components/tickets/tickets';
import { Button, Card, PageHeader, StatusBadge } from '@admin/components/ui/base';
import { DataTable, filterTableValue, readTableState, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { navLabel, TICKETS_HREF } from '@admin/lib/nav';

export const metadata = { title: navLabel(TICKETS_HREF) };

export default async function TicketListPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(TICKETS_HREF);
  if (!panel) return <Forbidden />;
  const params = await searchParams;
  const options = await adminGet<TicketOptions>('/tickets/options');
  const filters = {
    status: { label: 'همهٔ وضعیت‌ها', options: labelOptions(options.statuses) },
    priority: { label: 'همهٔ اولویت‌ها', options: labelOptions(options.priorities) },
    assigned: { label: 'همهٔ مسئول‌ها', options: [{ value: 'mine', label: 'ارجاع‌شده به من' }, { value: 'unassigned', label: 'بدون مسئول' }] },
  };
  const state = readTableState(params, {});
  const query = new URLSearchParams({ page: String(Math.min(state.page, 2147483647)), q: state.q.slice(0, 180) });
  for (const [name, filter] of Object.entries(filters)) {
    const value = filterTableValue(params, name, filter.options);
    if (value) query.set(name, value);
  }
  const { rows, total, page, pageSize } = await adminGet<{ rows: Ticket[]; total: number; page: number; pageSize: number }>(`/tickets?${query}`);
  const columns: Column<Ticket>[] = [
    { key: 'id', title: 'شماره', render: t => t.id.toLocaleString('fa-IR', { useGrouping: false }) },
    { key: 'subject', title: 'موضوع', wrap: true, link: t => `${TICKETS_HREF}/${t.id}` },
    { key: 'status', title: 'وضعیت', render: t => <StatusBadge tone={tones[t.status]}>{options.statuses[t.status]}</StatusBadge> },
    { key: 'priority', title: 'اولویت', render: t => <StatusBadge tone={tones[t.priority]}>{options.priorities[t.priority]}</StatusBadge> },
    { key: 'assigneeName', title: 'مسئول', render: t => t.assigneeName ?? 'بدون مسئول' },
    { key: 'updatedAt', title: 'آخرین فعالیت', render: t => faDate(t.updatedAt) },
  ];
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} actions={<Button variant="primary" href={TICKETS_HREF + '/new'}>ثبت تیکت</Button>} />
    <Card flush><DataTable columns={columns} rows={rows} rowKey={t => t.id} total={total}
      state={{ ...state, page, pageSize }} params={params} filters={filters} search="موضوع یا شمارهٔ تیکت" empty="تیکتی ثبت نشده است." /></Card>
  </>;
}
