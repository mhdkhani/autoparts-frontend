import Link from 'next/link';
import { labelOptions } from '@admin/components/tickets/tickets';
import { Card, PersianDatePicker, StatusBadge } from '@admin/components/ui';
import { DataTable, filterTableValue, queryHref, readTableState, tableFilterValue, type Column, type SearchParams, type TableFilter } from '@admin/components/ui/DataTable';
import { dateFilterError } from '@admin/components/ui/date-filter';
import { adminGet } from '@admin/lib/api';
import { faDate } from '@admin/lib/format';
import { CUSTOMERS_HREF, PART_REQUESTS_HREF } from '@admin/lib/nav';
import ui from '../ui/ui.module.css';
import { customerName, requestTones, type PartRequest, type PartRequestOptions } from './partRequests';

export default async function PartRequestsTable({ params, customerId, canOpenCustomer = false }: {
  params: SearchParams;
  customerId?: number;
  canOpenCustomer?: boolean;
}) {
  const options = await adminGet<PartRequestOptions>('/part-requests/options');
  // در تب جزئیات مشتری فیلترها نمایش داده نمی‌شوند (فقط لیست ساده).
  const filters: Record<string, TableFilter> = customerId === undefined ? {
    status: { label: 'همه‌ی وضعیت‌ها', options: labelOptions(options.statuses) },
    assignee: {
      label: 'همه‌ی مسئول‌ها',
      options: [{ value: 'unassigned', label: 'بدون مسئول' }, ...options.roles.map(r => ({ value: String(r.id), label: r.name }))],
    },
    customer: { label: 'نام یا موبایل مشتری' },
    from: { label: 'از تاریخ ثبت', render: ({ name, params: p }) => <PersianDatePicker name={name} defaultValue={tableFilterValue(p, name)} label="از تاریخ ثبت" /> },
    to: { label: 'تا تاریخ ثبت', render: ({ name, params: p }) => <PersianDatePicker name={name} defaultValue={tableFilterValue(p, name)} label="تا تاریخ ثبت" /> },
  } : {};
  const state = readTableState(params, {});
  const query = new URLSearchParams({ page: String(Math.min(state.page, 2147483647)), q: state.q.slice(0, 180) });
  if (state.pageSize !== 20) query.set('size', String(state.pageSize));
  if (customerId !== undefined) query.set('customerId', String(customerId));
  for (const [name, filter] of Object.entries(filters)) {
    const value = filter.options ? filterTableValue(params, name, filter.options) : tableFilterValue(params, name);
    if (value) query.set(name, value);
  }
  const filterError = dateFilterError(query.get('from') ?? '', query.get('to') ?? '');
  const { rows, total, page, pageSize } = filterError
    ? { rows: [], total: 0, page: 1, pageSize: state.pageSize }
    : await adminGet<{ rows: PartRequest[]; total: number; page: number; pageSize: number }>(`/part-requests?${query}`);
  // The customer detail page belongs to a different list, so pass the full return path.
  const back = PART_REQUESTS_HREF + queryHref(params, { back: undefined }).replace(/\?$/, '');
  const columns: Column<PartRequest>[] = [
    { key: 'trackingNo', title: 'شماره پیگیری', ltr: true },
    { key: 'title', title: 'عنوان', wrap: true, link: r => `${PART_REQUESTS_HREF}/${r.id}` },
    {
      key: 'customer',
      title: 'مشتری',
      wrap: true,
      render: r => {
        const name = customerName(r) || '—';
        if (!canOpenCustomer || customerId !== undefined) return name;
        return (
          <Link href={{ pathname: `${CUSTOMERS_HREF}/${r.customerId}`, query: { back } }} prefetch={false} className={ui.rowLink}>
            {name}
          </Link>
        );
      },
    },
    { key: 'createdAt', title: 'تاریخ ثبت', render: r => faDate(r.createdAt) },
    { key: 'status', title: 'وضعیت', render: r => <StatusBadge tone={requestTones[r.status]}>{options.statuses[r.status]}</StatusBadge> },
    { key: 'assigneeName', title: 'مسئول رسیدگی', render: r => r.assigneeName ?? 'بدون مسئول' },
  ];
  return <Card flush>
    <DataTable columns={columns} rows={rows} rowKey={r => r.id} total={total}
      state={{ ...state, page, pageSize }} params={params} filters={filters} filterError={filterError}
      search={customerId === undefined ? 'عنوان، شماره پیگیری، مشتری یا قطعه' : undefined} empty="درخواستی ثبت نشده است." />
  </Card>;
}
