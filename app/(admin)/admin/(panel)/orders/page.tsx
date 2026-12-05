import Forbidden from '@admin/components/Forbidden';
import { Card, PageHeader } from '@admin/components/ui/base';
import { DataTable, readTableState, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { navLabel, ORDERS_HREF } from '@admin/lib/nav';
import { buyerName, orderStatus, rial, type OrderRow } from '@admin/lib/orders';

export const metadata = { title: navLabel(ORDERS_HREF) };

const columns: Column<OrderRow>[] = [
  { key: 'id', title: 'شماره سفارش', render: row => row.id.toLocaleString('fa-IR'), link: row => ORDERS_HREF + '/' + row.id },
  { key: 'customer', title: 'مشتری', render: row => buyerName(row.customer) },
  { key: 'items', title: 'اقلام نهایی سبد', wrap: true, render: row => row.items.map(item =>
    <div key={item.id}>{item.title} × {item.quantity.toLocaleString('fa-IR')}</div>) },
  { key: 'totalAmount', title: 'مبلغ کل', render: row => rial(row.totalAmount) },
  { key: 'status', title: 'وضعیت', render: row => orderStatus(row.status) },
  { key: 'createdAt', title: 'زمان ثبت', render: row => faDate(row.createdAt) },
  { key: 'detail', title: 'جزئیات', render: () => 'مشاهدهٔ سفارش', link: row => ORDERS_HREF + '/' + row.id },
];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(ORDERS_HREF);
  if (!panel) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params);
  const result = await adminGet<{ orders: OrderRow[]; page: number; pageSize: number; total: number }>(
    '/orders?page=' + Math.min(state.page, 2147483647),
  );
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} />
    <Card flush>
      <DataTable columns={columns} rows={result.orders} rowKey={row => row.id} empty="سفارشی ثبت نشده است."
        state={{ ...state, page: result.page, pageSize: result.pageSize }} total={result.total} params={params} />
    </Card>
  </>;
}
