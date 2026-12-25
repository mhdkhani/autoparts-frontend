import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, StatusBadge, filterTableValue, readTableState, type Column, type SearchParams } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { navLabel, REVIEWS_HREF } from '@admin/lib/nav';
import { REVIEW_STATUSES, reviewStatusOptions, type ProductReviewRow } from '@admin/lib/types';

export const metadata = { title: navLabel(REVIEWS_HREF) };

const filters = { status: { label: 'همه‌ی وضعیت‌ها', options: reviewStatusOptions } };
const columns: Column<ProductReviewRow>[] = [
  { key: 'title', title: 'عنوان نظر', wrap: true, link: row => REVIEWS_HREF + '/' + row.id },
  { key: 'sku', title: 'SKU محصول', ltr: true },
  { key: 'customerName', title: 'مشتری', render: row => row.customerName ?? 'مهمان' },
  { key: 'status', title: 'وضعیت', render: row => {
    const { label, tone } = REVIEW_STATUSES[row.status];
    return <StatusBadge tone={tone}>{label}</StatusBadge>;
  } },
  { key: 'createdAt', title: 'تاریخ ثبت', render: row => faDate(row.createdAt) },
];

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(REVIEWS_HREF);
  if (!panel) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params);
  const query = new URLSearchParams({ page: String(Math.min(state.page, 2147483647)), q: state.q.slice(0, 180) });
  if (state.pageSize !== 20) query.set('size', String(state.pageSize));
  const status = filterTableValue(params, 'status', reviewStatusOptions);
  if (status) query.set('status', status);
  const { rows, total, page, pageSize } = await adminGet<{
    rows: ProductReviewRow[]; total: number; page: number; pageSize: number;
  }>(`/catalog/reviews?${query}`);

  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} />
    <Card flush><DataTable columns={columns} rows={rows} rowKey={row => row.id} total={total}
      state={{ ...state, page, pageSize }} params={params} filters={filters}
      search="عنوان نظر یا SKU محصول" empty="نظری ثبت نشده است." /></Card>
  </>;
}
