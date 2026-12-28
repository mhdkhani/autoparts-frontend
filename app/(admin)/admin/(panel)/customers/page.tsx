import Forbidden from '@admin/components/Forbidden';
import { Card, PageHeader, StatusBadge } from '@admin/components/ui/base';
import { DataTable, filterTableValue, readTableState, tableFilterValue, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { faDate } from '@admin/lib/format';
import { adminPage, can } from '@admin/lib/auth';
import { CUSTOMERS_HREF, CUSTOMER_SECTION, navLabel } from '@admin/lib/nav';
import { customerTagSuggestions, type CustomerAssignee, type CustomerListItem } from '@admin/lib/types';

export const metadata = { title: navLabel(CUSTOMERS_HREF) };

const statuses = [{ value: 'active', label: 'فعال' }, { value: 'inactive', label: 'غیرفعال' }];
type FilterOptions = { assignees: Pick<CustomerAssignee, 'id' | 'fullName'>[]; tags: string[] };

const columns: Column<CustomerListItem>[] = [
  { key: 'id', title: 'شناسه', sortable: true },
  { key: 'firstName', title: 'نام', sortable: true, render: customer => customer.firstName ?? '—' },
  { key: 'lastName', title: 'نام خانوادگی', sortable: true, render: customer => customer.lastName ?? '—' },
  { key: 'mobile', title: 'شماره موبایل', render: customer => <bdi dir="ltr">{customer.mobile}</bdi> },
  { key: 'createdAt', title: 'زمان ثبت‌نام', sortable: true, render: c => faDate(c.createdAt) },
  { key: 'orderCount', title: 'تعداد سفارش‌ها', sortable: true, render: c => c.orderCount.toLocaleString('fa-IR') },
  { key: 'ticketCount', title: 'تعداد تیکت‌ها', sortable: true, render: c => c.ticketCount.toLocaleString('fa-IR') },
  { key: 'isActive', title: 'وضعیت', render: c => <StatusBadge tone={c.isActive ? 'success' : 'neutral'}>{c.isActive ? 'فعال' : 'غیرفعال'}</StatusBadge> },
  { key: 'assigneeName', title: 'کارشناس پیگیری', render: c => c.assigneeName ?? '—' },
  { key: 'customerTag', title: 'برچسب مشتری', wrap: true, render: c => c.customerTag ?? '—' },
];

const ordersColumn: Column<CustomerListItem> = { key: 'orders', title: 'سفارش‌ها', render: () => 'سفارش‌ها', link: customer => '/admin/orders?customer_id=' + customer.id };
const editColumn: Column<CustomerListItem> = { key: 'edit', title: 'عملیات', render: () => 'ویرایش', link: customer => CUSTOMERS_HREF + '/' + customer.id };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(CUSTOMERS_HREF);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params, { sortable: columns.filter(column => column.sortable).map(column => column.key), sort: 'id' });
  const query = new URLSearchParams({
    page: String(Math.min(state.page, 2147483647)), q: state.q.slice(0, 180),
    sort: state.sort ?? 'id', dir: state.dir,
  });
  if (state.pageSize !== 20) query.set('size', String(state.pageSize));
  const assignee = tableFilterValue(params, 'assigneeId');
  const tag = tableFilterValue(params, 'customerTag');
  const status = filterTableValue(params, 'status', statuses);
  const adminId = Number(assignee);
  const hasAdminId = Number.isInteger(adminId) && adminId > 0 && adminId <= 2147483647 && String(adminId) === assignee;
  if (assignee === 'unassigned' || hasAdminId) query.set('assigneeId', assignee);
  // Prefix tag values so even a custom tag named "untagged" is distinct from the empty-tag filter.
  const selectedTag = tag.startsWith('tag:') ? tag.slice(4) : '';
  if (tag === 'untagged') query.set('customerTag', '');
  if (selectedTag && Array.from(selectedTag).length <= 60) query.set('customerTag', selectedTag);
  if (status) query.set('status', status);

  const [result, options] = await Promise.all([
    adminGet<{ customers: CustomerListItem[]; total: number; page: number; pageSize: number }>('/customers?' + query),
    adminGet<FilterOptions>('/customers/filter-options'),
  ]);
  const assignees = options.assignees.map(a => ({ value: String(a.id), label: a.fullName + ' (شماره ' + a.id.toLocaleString('fa-IR') + ')' }));
  if (hasAdminId && !assignees.some(a => a.value === assignee)) assignees.push({ value: assignee, label: 'کارشناس شماره ' + adminId.toLocaleString('fa-IR') });
  const tags = new Set<string>([...customerTagSuggestions, ...options.tags]);
  if (selectedTag && query.has('customerTag')) tags.add(selectedTag);
  const filters = {
    assigneeId: { label: 'همه‌ی کارشناسان پیگیری', options: [{ value: 'unassigned', label: 'بدون کارشناس' }, ...assignees] },
    customerTag: { label: 'همه‌ی برچسب‌های مشتری', options: [{ value: 'untagged', label: 'بدون برچسب' }, ...Array.from(tags, label => ({ value: 'tag:' + label, label }))] },
    status: { label: 'همه‌ی وضعیت‌ها', options: statuses },
  };

  return <>
    <PageHeader title={page.title} crumbs={page.crumbs} />
    <Card flush>
      <DataTable columns={[
        ...columns,
        ...(can(page.session, 'sales.orders.view') ? [ordersColumn] : []),
        ...(can(page.session, CUSTOMER_SECTION.editAcl) ? [editColumn] : []),
      ]} rows={result.customers} rowKey={customer => customer.id} empty="مشتری‌ای ثبت نشده است."
        state={{ ...state, page: result.page, pageSize: result.pageSize }} total={result.total} params={params} filters={filters} search="شناسه، نام، نام خانوادگی یا موبایل" />
    </Card>
  </>;
}
