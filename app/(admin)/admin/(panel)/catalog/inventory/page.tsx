import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, StatusBadge, tableFilterValue, readTableState, type SearchParams } from '@admin/components/ui';
import { faDate } from '@admin/lib/format';
import { adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { INVENTORY_LIST, navLabel } from '@admin/lib/nav';
import type { InventoryListItem } from '@admin/lib/types';

export const metadata = { title: navLabel(INVENTORY_LIST) };

export default async function InventoryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(INVENTORY_LIST);
  if (!page) return <Forbidden />;
  const filters = {
    sku: { label: 'شناسه فروش (SKU)' }, brand: { label: 'برند' }, partNumber: { label: 'شماره فنی' },
    lowStock: { label: 'همه‌ی سطح‌های موجودی', options: [
      { value: 'yes', label: 'رو به اتمام' }, { value: 'no', label: 'رو به اتمام نیست' },
    ] },
    reservation: { label: 'همه‌ی وضعیت‌های رزرو', options: [
      { value: 'yes', label: 'دارای رزرو سفارش' }, { value: 'no', label: 'بدون رزرو سفارش' },
    ] },
  };
  const params = await searchParams;
  const state = readTableState(params, { sortable: ['sku', 'available'], sort: 'sku' });
  const { rows, total } = await adminList<InventoryListItem>('/catalog/inventory', state, Object.fromEntries(
    Object.keys(filters).map(key => [key, tableFilterValue(params, key)]),
  ));

  return <><PageHeader title={page.title} crumbs={page.crumbs} />
    <Card flush><DataTable rows={rows} total={total} state={state} params={params} filters={filters} rowKey={row => row.id} search="نام کالا" empty="محصولی ثبت نشده است." columns={[
      { key: 'sku', title: 'شناسه فروش (SKU)', ltr: true, sortable: true, link: row => `${INVENTORY_LIST}/${row.id}` },
      { key: 'title', title: 'نام کالا', wrap: true, link: row => `${INVENTORY_LIST}/${row.id}` },
      { key: 'partNumber', title: filters.partNumber.label, ltr: true, render: row => row.partNumber || '—' },
      { key: 'brand', title: 'برند' },
      { key: 'onHand', title: 'فیزیکی' },
      { key: 'reserved', title: 'رزروشده' },
      { key: 'available', title: 'قابل فروش در سایت', sortable: true },
      { key: 'lowStock', title: 'هشدار موجودی', render: row => row.lowStock ? <StatusBadge tone="warning">رو به اتمام</StatusBadge> : '—' },
      { key: 'lastChangedAt', title: 'آخرین تغییر موجودی فیزیکی', render: row => faDate(row.lastChangedAt) },
      { key: 'isInStock', title: 'وضعیت', render: row => <StatusBadge tone={row.isInStock ? 'success' : 'neutral'}>{row.isInStock ? 'موجود' : 'ناموجود'}</StatusBadge> },
    ]} /></Card>
  </>;
}
