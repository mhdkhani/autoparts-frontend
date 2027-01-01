import css from './customers.module.css';
import { adminGet } from '@admin/lib/api';
import { faDate } from '@admin/lib/format';
import { vehicleSummary } from '@shared/vehicle-summary';
import {
  Button, Card, DataTable, PersianDatePicker, filterTableValue, queryHref, readTableState,
  tableFilterValue, type Column, type SearchParams,
} from '../ui';
import type { TableFilter } from '../ui/DataTable';
import { dateFilterError } from '../ui/date-filter';
import GarageActions, { type GarageRow } from './GarageActions';
type Item = { row: GarageRow; firstName: string | null; lastName: string | null };

const vehicleStatuses = { active: 'فعال', saved: 'ذخیره‌شده' };
const requestStatuses = { pending: 'در انتظار بررسی', approved: 'تأیید شده', rejected: 'رد شده' };

function dateFilter(label: string): TableFilter {
  return {
    label,
    render: ({ name, params }) => (
      <PersianDatePicker name={name} defaultValue={tableFilterValue(params, name)} label={label} />
    ),
  };
}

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
  const statuses: Record<string, string> = requests ? requestStatuses : vehicleStatuses;
  const filters: Record<string, TableFilter> = owner === undefined ? {
    ...(requests
      ? { status: { label: 'همه‌ی وضعیت‌ها', options: Object.entries(statuses).map(([value, label]) => ({ value, label })) } }
      : {}),
    from: dateFilter('تاریخ از'),
    to: dateFilter('تاریخ تا'),
  } : {};
  const path = owner ? '/garage/customers/' + owner : '/garage';
  const query = new URLSearchParams({
    kind: requests ? 'requests' : 'vehicles',
    page: String(state.page),
    size: String(state.pageSize),
    q: state.q,
  });
  for (const [name, filter] of Object.entries(filters)) {
    const value = filter.options ? filterTableValue(params, name, filter.options) : tableFilterValue(params, name);
    if (value) query.set(name, value);
  }
  const filterError = dateFilterError(query.get('from') ?? '', query.get('to') ?? '');
  const result = filterError
    ? { rows: [], total: 0, page: 1 }
    : await adminGet<{ rows: Item[]; total: number; page: number }>(path + '/page?' + query);
  const tabHref = (kind?: string) =>
    queryHref(params, { kind, page: undefined, q: undefined, status: undefined, from: undefined, to: undefined });
  const columns: Column<Item>[] = [
    {
      key: 'owner',
      title: 'حساب مشتری',
      render: (r) => [r.firstName, r.lastName].filter(Boolean).join(' ').trim() || '—',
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
    ...(requests
      ? [{
          key: 'status',
          title: 'وضعیت',
          render: ({ row: r }: Item) => statuses[r.status ?? 'pending'],
        }]
      : []),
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
        href={tabHref()}
        variant={!requests ? 'primary' : 'default'}
      >
        خودروها
      </Button>
      <Button
        href={tabHref('requests')}
        variant={requests ? 'primary' : 'default'}
      >
        درخواست‌های خودرو
      </Button>
      {!requests && <GarageActions owner={owner} />}
      </div>
      <DataTable
        params={params}
        state={{ ...state, page: result.page }}
        filters={filters}
        filterError={filterError}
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
