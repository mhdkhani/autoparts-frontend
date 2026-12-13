import Forbidden from '@admin/components/Forbidden';
import VehicleForm from '@admin/components/catalog/VehicleForm';
import { Card, DataTable, PageHeader, filterTableValue, readTableState, type SearchParams } from '@admin/components/ui';
import { listPath, adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { fitmentStates, vehicleName, type Vehicle } from '@admin/lib/vehicles';
export default async function EditVehicle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage('/admin/catalog/vehicles');
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const query = await searchParams;
  const state = readTableState(query);
  const statuses = Object.entries(fitmentStates).map(([value, label]) => ({ value, label }));
  const status = filterTableValue(query, 'status', statuses);
  const [{ vehicle, rows, total }, makes] = await Promise.all([
    adminGet<{ vehicle: Vehicle; rows: { id: number; sku: string; status: string }[]; total: number }>(
      listPath('/catalog/vehicles/' + id, state, { status })),
    adminGet<string[]>('/catalog/vehicles/makes'),
  ]);

  return (
    <>
      <PageHeader title={vehicleName(vehicle)} crumbs={page.subCrumbs} />
      <VehicleForm vehicle={vehicle} makes={makes} />
      <Card title="تطابق‌های ثبت‌شده برای این نسخه">
        <DataTable
          rows={rows}
          state={state}
          total={total}
          params={query}
          search="شناسه فروش (SKU)"
          filters={{ status: { label: 'همهٔ وضعیت‌ها', options: statuses } }}
          rowKey={(r) => r.id}
          empty="تطابقی ثبت نشده است."
          columns={[
            { key: 'sku', title: 'شناسه فروش', link: (r) => '/admin/catalog/products/' + r.id },
            { key: 'status', title: 'تطابق', render: (r) => fitmentStates[r.status] },
          ]}
        />
      </Card>
    </>
  );
}
