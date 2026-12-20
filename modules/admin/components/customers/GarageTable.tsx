import css from './customers.module.css';
import { adminGet } from '@admin/lib/api';
import { faDate } from '@admin/lib/format';
import { vehicleSummary } from '@shared/vehicle-summary';
import { Button, Card, DataTable, queryHref, readTableState, type Column, type SearchParams } from '../ui';
import GarageActions, { type GarageRow } from './GarageActions';
type Item = { row: GarageRow; firstName: string | null; lastName: string | null; mobile: string | null };

export default async function GarageTable({
  params,
  owner,
  canCreateCatalog,
  canOpenCustomer = false,
}: {
  params: SearchParams;
  owner?: number;
  canCreateCatalog: boolean;
  canOpenCustomer?: boolean;
}) {
  const requests = params.kind === 'requests',
    state = readTableState(params);
  const path = owner ? '/garage/customers/' + owner : '/garage';
  const query = new URLSearchParams({
    kind: requests ? 'requests' : 'vehicles',
    page: String(state.page),
    q: state.q,
  });
  const result = await adminGet<{ rows: Item[]; total: number }>(path + '/page?' + query);
  const columns: Column<Item>[] = [
    {
      key: 'owner',
      title: 'حساب مشتری',
      render: (r) => [r.firstName, r.lastName, r.mobile, '#' + r.row.customerId].filter(Boolean).join(' '),
      link: !owner && canOpenCustomer ? (r) => '/admin/customers/' + r.row.customerId + '?tab=garage' : undefined,
    },
    {
      key: 'car',
      title: requests ? 'خودروی درخواستی' : 'خودرو',
      wrap: true,
      render: ({ row: r }) =>
        typeof r.details === 'object' && r.details
          ? vehicleSummary({ ...r.details, year: r.year })
          : [r.make, r.model, r.year, r.details as string].filter(Boolean).join(' · '),
    },
    {
      key: 'status',
      title: 'وضعیت',
      render: ({ row: r }) =>
        r.status
          ? { pending: 'در انتظار بررسی', approved: 'تأیید شده', rejected: 'رد شده' }[r.status]
          : r.active
          ? 'فعال'
          : 'ذخیره‌شده',
    },
    { key: 'date', title: 'تاریخ ثبت', render: (r) => faDate(r.row.createdAt) },
    {
      key: 'actions',
      title: 'عملیات',
      render: (r) => <GarageActions owner={r.row.customerId} row={r.row} canCreateCatalog={canCreateCatalog} />,
    },
  ];
  return (
    <Card>
      <div className={css.garageToolbar}>
      <Button
        href={queryHref(params, { kind: undefined, page: undefined, q: undefined })}
        variant={!requests ? 'primary' : 'default'}
      >
        خودروها
      </Button>
      <Button
        href={queryHref(params, { kind: 'requests', page: undefined, q: undefined })}
        variant={requests ? 'primary' : 'default'}
      >
        درخواست‌های خودرو
      </Button>
      {!requests && <GarageActions owner={owner} />}
      </div>
      <DataTable
        params={params}
        state={state}
        total={result.total}
        rows={result.rows}
        columns={columns}
        rowKey={(r) => r.row.id}
        search="نام یا موبایل مشتری، خودرو یا سال مدل"
        empty={requests ? 'درخواستی ثبت نشده است.' : 'خودرویی ثبت نشده است.'}
      />
    </Card>
  );
}
