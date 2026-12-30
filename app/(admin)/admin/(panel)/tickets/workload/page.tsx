import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, filterTableValue, readTableState, type Column, type SearchParams } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import { navLabel, TICKETS_HREF, TICKETS_WORKLOAD_HREF } from '@admin/lib/nav';

type WorkloadRow = {
  assigneeId: number; assigneeName: string;
  open: number; inProgress: number; waitingExpert: number; waitingCustomer: number;
};

const count = (value: number) => value.toLocaleString('fa-IR');
const columns: Column<WorkloadRow>[] = [
  { key: 'assigneeName', title: 'کارشناس', sortable: true, render: r => r.assigneeName },
  { key: 'open', title: 'باز', sortable: true, render: r => count(r.open) },
  { key: 'inProgress', title: 'در حال پیگیری', sortable: true, render: r => count(r.inProgress) },
  { key: 'waitingExpert', title: 'منتظر پاسخ کارشناس', sortable: true, render: r => count(r.waitingExpert) },
  { key: 'waitingCustomer', title: 'منتظر پاسخ مشتری', sortable: true, render: r => count(r.waitingCustomer) },
];

const statusOptions = [
  { value: 'busy', label: 'دارای تیکت در جریان' },
  { value: 'idle', label: 'بدون تیکت در جریان' },
  { value: 'open', label: 'دارای تیکت باز' },
  { value: 'in_progress', label: 'دارای تیکت در حال پیگیری' },
  { value: 'waiting_expert', label: 'منتظر پاسخ کارشناس' },
  { value: 'waiting_customer', label: 'منتظر پاسخ مشتری' },
];

export const metadata = { title: navLabel(TICKETS_WORKLOAD_HREF) };

export default async function TicketsWorkloadPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(TICKETS_WORKLOAD_HREF);
  if (!panel) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params, { sortable: columns.map(c => c.key), sort: 'assigneeName' });
  const status = filterTableValue(params, 'status', statusOptions);
  const query = new URLSearchParams({ page: String(state.page), size: String(state.pageSize), dir: state.dir });
  if (state.sort) query.set('sort', state.sort);
  if (state.q) query.set('q', state.q);
  if (status) query.set('status', status);
  const { rows, total, page, pageSize } = await adminGet<{
    rows: WorkloadRow[]; total: number; page: number; pageSize: number;
  }>(`/tickets/workload?${query}`);
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs}
      backHref={can(panel.session, 'support.tickets') ? TICKETS_HREF : undefined} />
    <Card flush>
      <DataTable columns={columns} rows={rows} rowKey={r => r.assigneeId}
        state={{ ...state, page, pageSize }} params={params} total={total}
        search="جستجو در نام یا نام کاربری کارشناس…"
        filters={{ status: { label: 'همه‌ی وضعیت‌های بار کاری', options: statusOptions } }}
        empty="کارشناس دارای دسترسی تیکت ثبت نشده است." />
    </Card>
  </>;
}
