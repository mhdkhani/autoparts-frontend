import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, type Column } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import { navLabel, TICKETS_HREF, TICKETS_WORKLOAD_HREF } from '@admin/lib/nav';

type WorkloadRow = {
  assigneeId: number; assigneeName: string;
  open: number; inProgress: number; waitingExpert: number; waitingCustomer: number;
};

const count = (value: number) => value.toLocaleString('fa-IR');
const columns: Column<WorkloadRow>[] = [
  { key: 'assigneeName', title: 'کارشناس', render: r => r.assigneeName },
  { key: 'open', title: 'باز', render: r => count(r.open) },
  { key: 'inProgress', title: 'در حال پیگیری', render: r => count(r.inProgress) },
  { key: 'waitingExpert', title: 'منتظر پاسخ کارشناس', render: r => count(r.waitingExpert) },
  { key: 'waitingCustomer', title: 'منتظر پاسخ مشتری', render: r => count(r.waitingCustomer) },
];

export const metadata = { title: navLabel(TICKETS_WORKLOAD_HREF) };

export default async function TicketsWorkloadPage() {
  const panel = await adminPage(TICKETS_WORKLOAD_HREF);
  if (!panel) return <Forbidden />;
  const { rows } = await adminGet<{ rows: WorkloadRow[] }>('/tickets/workload');
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs}
      backHref={can(panel.session, 'support.tickets') ? TICKETS_HREF : undefined} />
    <Card flush>
      <DataTable columns={columns} rows={rows} rowKey={r => r.assigneeId}
        empty="کارشناس دارای دسترسی تیکت ثبت نشده است." />
    </Card>
  </>;
}
