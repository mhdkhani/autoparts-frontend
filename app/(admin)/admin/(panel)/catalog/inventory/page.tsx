import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, StatusBadge, readTableState, sortAndPage } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { INVENTORY_LIST, navLabel } from '@admin/lib/nav';
import type { InventoryListItem } from '@admin/lib/types';

export const metadata = { title: navLabel(INVENTORY_LIST) };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = await adminPage(INVENTORY_LIST);
  if (!page) return <Forbidden />;
  const items = await adminGet<InventoryListItem[]>('/catalog/inventory');
  const sort = { sku: (row: InventoryListItem) => row.sku, available: (row: InventoryListItem) => row.available };
  const state = readTableState(await searchParams, { sortable: Object.keys(sort), sort: 'sku' });
  const { rows, total } = sortAndPage(items, state, sort, row => [row.sku]);
  return <><PageHeader title={page.title} crumbs={page.crumbs} />
    <Card flush><DataTable rows={rows} total={total} state={state} rowKey={row => row.id} search="جست‌وجوی شناسه فروش" empty="محصولی ثبت نشده است." columns={[
      { key: 'sku', title: 'شناسه فروش (SKU)', ltr: true, sortable: true, link: row => `${INVENTORY_LIST}/${row.id}` },
      { key: 'onHand', title: 'فیزیکی' },
      { key: 'reserved', title: 'رزروشده' },
      { key: 'available', title: 'قابل فروش', sortable: true },
      { key: 'isInStock', title: 'وضعیت', render: row => <StatusBadge tone={row.isInStock ? 'success' : 'neutral'}>{row.isInStock ? 'موجود' : 'ناموجود'}</StatusBadge> },
    ]} /></Card>
  </>;
}
