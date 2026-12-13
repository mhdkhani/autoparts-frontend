import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, StatusBadge, filterTableValue, readTableState, type SearchParams } from '@admin/components/ui';
import { adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { INVENTORY_LIST, navLabel } from '@admin/lib/nav';
import type { InventoryListItem } from '@admin/lib/types';

export const metadata = { title: navLabel(INVENTORY_LIST) };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(INVENTORY_LIST);
  if (!page) return <Forbidden />;
  const statuses = [{ value: 'in-stock', label: 'موجود' }, { value: 'out-of-stock', label: 'ناموجود' }];
  const params = await searchParams;
  const state = readTableState(params, { sortable: ['sku', 'available'], sort: 'sku' });
  const { rows, total } = await adminList<InventoryListItem>('/catalog/inventory', state, { stock: filterTableValue(params, 'stock', statuses) });

  return <><PageHeader title={page.title} crumbs={page.crumbs} />
    <Card flush><DataTable rows={rows} total={total} state={state} params={params} filters={{ stock: { label: 'همهٔ وضعیت‌های موجودی', options: statuses } }} rowKey={row => row.id} search="جست‌وجوی شناسه فروش" empty="محصولی ثبت نشده است." columns={[
      { key: 'sku', title: 'شناسه فروش (SKU)', ltr: true, sortable: true, link: row => `${INVENTORY_LIST}/${row.id}` },
      { key: 'onHand', title: 'فیزیکی' },
      { key: 'reserved', title: 'رزروشده' },
      { key: 'available', title: 'قابل فروش', sortable: true },
      { key: 'isInStock', title: 'وضعیت', render: row => <StatusBadge tone={row.isInStock ? 'success' : 'neutral'}>{row.isInStock ? 'موجود' : 'ناموجود'}</StatusBadge> },
    ]} /></Card>
  </>;
}
