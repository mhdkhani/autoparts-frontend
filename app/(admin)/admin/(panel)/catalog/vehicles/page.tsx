import AttributeExcel from '@admin/components/catalog/AttributeExcel';
import Forbidden from '@admin/components/Forbidden';
import { Button, Card, DataTable, ImagePreview, PageHeader, filterTableValue, readTableState, type SearchParams } from '@admin/components/ui';
import { adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { vehicleGroups, vehicleName, vehicleStates, type Vehicle } from '@admin/lib/vehicles';
const href = '/admin/catalog/vehicles';
const vehicleLabels: Record<string, string> = {
  ...Object.fromEntries(vehicleGroups.flatMap(group => group.fields.map(([key, label]) => [key, label]))),
  imageUrl: 'عکس خودرو',
  status: 'وضعیت نسخه',
};

export default async function VehiclesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(href);
  if (!page) return <Forbidden />;
  const query = await searchParams;
  const state = readTableState(query);
  const statuses = Object.entries(vehicleStates).map(([value, label]) => ({ value, label }));
  const status = filterTableValue(query, 'status', statuses);
  const { rows, total } = await adminList<Vehicle>('/catalog/vehicles', state, { status });

  return (
    <>
      <PageHeader
        title={page.title}
        crumbs={page.crumbs}
        actions={
          <>
            <AttributeExcel vehicleLabels={vehicleLabels} />
            <Button href={href + '/new'} variant="primary">
              افزودن مشخصات خودرو
            </Button>
          </>
        }
      />
      <Card flush>
        <DataTable
          rows={rows}
          state={state}
          total={total}
          params={query}
          search="برند، مدل یا مشخصات نسخه"
          filters={{ status: { label: 'همه‌ی وضعیت‌ها', options: statuses } }}
          rowKey={(v) => v.id}
          empty="نسخه خودرویی ثبت نشده است."
          columns={[
            { key: 'image', title: 'تصویر', width: 72,
              render: v => <ImagePreview images={v.imageUrl} alt={vehicleName(v)} /> },
            { key: 'name', title: 'نسخه فنی', link: (v) => href + '/' + v.id, render: vehicleName },
            { key: 'status', title: 'وضعیت', render: (v) => vehicleStates[v.status] },
          ]}
        />
      </Card>
    </>
  );
}
