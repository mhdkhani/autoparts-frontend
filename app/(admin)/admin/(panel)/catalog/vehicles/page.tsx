import Forbidden from '@admin/components/Forbidden';
import { Button, Card, DataTable, PageHeader, filterTableValue, readTableState, sortAndPage, type SearchParams } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { vehicleName, vehicleStates, type Vehicle } from '@admin/lib/vehicles';
const href = '/admin/catalog/vehicles';
export default async function VehiclesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(href);
  if (!page) return <Forbidden />;
  const vehicles = await adminGet<Vehicle[]>('/catalog/vehicles');
  const query = await searchParams;
  const state = readTableState(query);
  const statuses = Object.entries(vehicleStates).map(([value, label]) => ({ value, label }));
  const status = filterTableValue(query, 'status', statuses);
  const matches = status ? vehicles.filter(row => row.status === status) : vehicles;
  const { rows, total } = sortAndPage(matches, state, {}, vehicle => [vehicleName(vehicle), vehicle.makeEn, vehicle.modelEn]);
  return (
    <>
      <PageHeader
        title={page.title}
        crumbs={page.crumbs}
        actions={
          <Button href={href + '/new'} variant="primary">
            افزودن نسخه خودرو
          </Button>
        }
      />
      <Card flush>
        <DataTable
          rows={rows}
          state={state}
          total={total}
          params={query}
          search="برند، مدل یا مشخصات نسخه"
          filters={{ status: { label: 'همهٔ وضعیت‌ها', options: statuses } }}
          rowKey={(v) => v.id}
          empty="نسخه خودرویی ثبت نشده است."
          columns={[
            { key: 'name', title: 'نسخه فنی', link: (v) => href + '/' + v.id, render: vehicleName },
            { key: 'status', title: 'وضعیت', render: (v) => vehicleStates[v.status] },
          ]}
        />
      </Card>
    </>
  );
}
