import Forbidden from '@admin/components/Forbidden';
import { Card, PageHeader } from '@admin/components/ui/base';
import { DataTable, readTableState, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { CUSTOMERS_HREF, navLabel } from '@admin/lib/nav';
import type { CustomerListItem } from '@admin/lib/types';

export const metadata = { title: navLabel(CUSTOMERS_HREF) };

const columns: Column<CustomerListItem>[] = [
  { key: 'id', title: 'شناسه', sortable: true },
  { key: 'firstName', title: 'نام', sortable: true, render: customer => customer.firstName ?? '—' },
  { key: 'lastName', title: 'نام خانوادگی', sortable: true, render: customer => customer.lastName ?? '—' },
  { key: 'mobile', title: 'شماره موبایل', render: customer => <bdi dir="ltr">{customer.mobile}</bdi> },
  { key: 'edit', title: 'عملیات', render: () => 'ویرایش', link: customer => CUSTOMERS_HREF + '/' + customer.id },
];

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
  const result = await adminGet<{ customers: CustomerListItem[]; total: number; page: number; pageSize: number }>(
    '/customers?' + query,
  );

  return <>
    <PageHeader title={page.title} crumbs={page.crumbs} />
    <Card flush>
      <DataTable columns={columns} rows={result.customers} rowKey={customer => customer.id} empty="مشتری‌ای ثبت نشده است."
        state={{ ...state, page: result.page, pageSize: result.pageSize }} total={result.total} params={params} search="شناسه، نام، نام خانوادگی یا موبایل" />
    </Card>
  </>;
}
