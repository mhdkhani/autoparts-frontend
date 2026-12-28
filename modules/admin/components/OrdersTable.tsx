import { Card } from '@admin/components/ui/base';
import { DataTable, readTableState, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { faDate } from '@admin/lib/format';
import { ORDERS_HREF } from '@admin/lib/nav';
import { buyerName, orderStatus, rial, type OrderRow } from '@admin/lib/orders';

const columns: Column<OrderRow>[] = [
  { key: 'id', title: 'شماره سفارش', render: row => row.id.toLocaleString('fa-IR'), link: row => ORDERS_HREF + '/' + row.id },
  { key: 'customer', title: 'مشتری', render: row => buyerName(row.customer) },
  { key: 'totalAmount', title: 'مبلغ کل', render: row => rial(row.totalAmount) },
  { key: 'status', title: 'وضعیت', render: row => orderStatus(row.status) },
  { key: 'createdAt', title: 'زمان ثبت', render: row => faDate(row.createdAt) },
  { key: 'detail', title: 'جزئیات', render: () => 'مشاهده‌ی سفارش', link: row => ORDERS_HREF + '/' + row.id },
];

function customerIdParam(params: SearchParams) {
  const raw = Array.isArray(params.customer_id) ? params.customer_id[0] : params.customer_id;
  if (!raw || !/^[1-9]\d*$/.test(raw)) return undefined;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id <= 2147483647 ? id : undefined;
}

export default async function OrdersTable({ params, customerId }: { params: SearchParams; customerId?: number }) {
  const state = readTableState(params);
  const query = new URLSearchParams({ page: String(Math.min(state.page, 2147483647)) });
  if (state.pageSize !== 20) query.set('size', String(state.pageSize));
  const filteredCustomerId = customerId ?? customerIdParam(params);
  if (filteredCustomerId !== undefined) query.set('customerId', String(filteredCustomerId));
  const result = await adminGet<{ orders: OrderRow[]; page: number; pageSize: number; total: number }>(
    `/orders?${query}`,
  );
  return <Card flush>
    <DataTable columns={columns} rows={result.orders} rowKey={row => row.id} empty="سفارشی ثبت نشده است."
      state={{ ...state, page: result.page, pageSize: result.pageSize }} total={result.total} params={params} />
  </Card>;
}
