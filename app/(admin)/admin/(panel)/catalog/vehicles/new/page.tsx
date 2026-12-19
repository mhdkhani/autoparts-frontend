import Forbidden from '@admin/components/Forbidden';
import VehicleForm from '@admin/components/catalog/VehicleForm';
import { PageHeader } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
export default async function NewVehicle() {
  const page = await adminPage('/admin/catalog/vehicles');
  if (!page) return <Forbidden />;
  const makes = await adminGet<string[]>('/catalog/vehicles/makes');
  return (
    <>
      <PageHeader title="افزودن مشخصات خودرو" {...page.detailHeader} />
      <VehicleForm makes={makes} />
    </>
  );
}
