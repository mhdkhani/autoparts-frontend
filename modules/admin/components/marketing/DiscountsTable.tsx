import { Card, PersianDatePicker } from '@admin/components/ui';
import { DataTable, filterTableValue, readTableState, tableFilterValue, type Column, type SearchParams, type TableFilter } from '@admin/components/ui/DataTable';
import { adminGet } from '@admin/lib/api';
import { faDateOnly } from '@admin/lib/format';
import { DISCOUNTS_HREF } from '@admin/lib/nav';
import { type DiscountRule, type DiscountRuleList } from './discounts';

export default async function DiscountsTable({ params }: { params: SearchParams }) {
  const filters: Record<string, TableFilter> = {
    from: { label: 'از تاریخ شروع', render: ({ name, params: p }) => <PersianDatePicker name={name} defaultValue={tableFilterValue(p, name)} label="از تاریخ شروع" /> },
    to: { label: 'تا تاریخ شروع', render: ({ name, params: p }) => <PersianDatePicker name={name} defaultValue={tableFilterValue(p, name)} label="تا تاریخ شروع" /> },
  };
  const state = readTableState(params, {});
  const query = new URLSearchParams({ page: String(state.page) });
  if (state.pageSize !== 20) query.set('size', String(state.pageSize));
  if (state.q) query.set('q', state.q);
  for (const [name, filter] of Object.entries(filters)) {
    const value = tableFilterValue(params, name);
    if (value) query.set(name, value);
  }
  const { rows, total, page, pageSize } = await adminGet<DiscountRuleList>(`/marketing/discounts?${query}`);
  const columns: Column<DiscountRule>[] = [
    { key: 'name', title: 'نام', link: r => `${DISCOUNTS_HREF}/${r.id}` },
    { key: 'code', title: 'کد تخفیف', ltr: true },
    { key: 'startDate', title: 'شروع', render: r => faDateOnly(r.startDate) },
    { key: 'endDate', title: 'پایان', render: r => faDateOnly(r.endDate) },
  ];
  return <Card flush>
    <DataTable columns={columns} rows={rows} rowKey={r => r.id} total={total}
      state={{ ...state, page, pageSize }} params={params} filters={filters} search="نام یا کد" empty="قانونی ثبت نشده است." />
  </Card>;
}