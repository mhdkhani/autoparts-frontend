import type { Metadata } from 'next';
import Forbidden from '@admin/components/Forbidden';
import { Card, DataTable, PageHeader, StatusBadge, filterTableValue, readTableState, sortAndPage, type Column, type SearchParams } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { SHIPPING_METHODS_HREF, navLabel } from '@admin/lib/nav';
import { rial } from '@admin/lib/orders';
import type { ShippingMethod } from '@admin/lib/types';

export const metadata: Metadata = { title: navLabel(SHIPPING_METHODS_HREF) };

const STATUS_OPTIONS = [
  { value: 'active', label: 'فعال' },
  { value: 'inactive', label: 'غیرفعال' },
];

/** Shipping methods offered at checkout; the admin sets each method's amount (IRR). */
export default async function ShippingMethodsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(SHIPPING_METHODS_HREF);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const { methods } = await adminGet<{ methods: ShippingMethod[] }>('/shipping/methods');

  const sort = {
    id: (m: ShippingMethod) => m.id,
    code: (m: ShippingMethod) => m.code,
    name: (m: ShippingMethod) => m.name,
    amount: (m: ShippingMethod) => Number(m.amount),
    isActive: (m: ShippingMethod) => Number(m.isActive),
  };
  const state = readTableState(params, { sortable: Object.keys(sort), sort: 'id' });
  const status = filterTableValue(params, 'status', STATUS_OPTIONS);
  const matches = status ? methods.filter((m) => (status === 'active') === m.isActive) : methods;
  const { rows, total } = sortAndPage(matches, state, sort, (m) => [m.code, m.name]);

  const columns: Column<ShippingMethod>[] = [
    { key: 'code', title: 'کد', sortable: true, ltr: true },
    { key: 'name', title: 'نام', sortable: true, link: (m) => `${SHIPPING_METHODS_HREF}/${m.id}` },
    { key: 'amount', title: 'مبلغ ارسال', sortable: true, render: (m) => rial(m.amount) },
    {
      key: 'isActive',
      title: 'وضعیت',
      sortable: true,
      render: (m) => (
        <StatusBadge tone={m.isActive ? 'success' : 'neutral'}>{m.isActive ? 'فعال' : 'غیرفعال'}</StatusBadge>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={page.title}
        crumbs={page.crumbs}
        subtitle="روش‌های ارسال فروشگاه و مبلغ ثابت هرکدام (ریال). فقط روش‌های فعال هنگام تسویه پیشنهاد می‌شوند."
      />
      <Card flush>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(m) => m.id}
          empty="روش ارسالی تعریف نشده است."
          state={state}
          total={total}
          params={params}
          filters={{ status: { label: 'همهٔ وضعیت‌ها', options: STATUS_OPTIONS } }}
          search="جستجو در کد یا نام روش ارسال…"
        />
      </Card>
    </>
  );
}
