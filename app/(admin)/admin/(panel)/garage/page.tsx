import Forbidden from '@admin/components/Forbidden';
import GarageTable from '@admin/components/customers/GarageTable';
import { PageHeader, type SearchParams } from '@admin/components/ui';
import { adminPage, can } from '@admin/lib/auth';
export default async function GaragePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage('/admin/garage');
  if (!page) return <Forbidden />;
  return (
    <>
      <PageHeader title={page.title} crumbs={page.crumbs} />
      <GarageTable
        params={await searchParams}
        canOpenCustomer={can(page.session, 'customers.manage')}
        canCreateCatalog={can(page.session, 'catalog.vehicles')}
      />
    </>
  );
}
