import Forbidden from '@admin/components/Forbidden';
import PartRequestsTable from '@admin/components/part-requests/PartRequestsTable';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage, can } from '@admin/lib/auth';
import { CUSTOMER_SECTION, navLabel, PART_REQUESTS_HREF } from '@admin/lib/nav';
import type { SearchParams } from '@admin/components/ui/DataTable';

export const metadata = { title: navLabel(PART_REQUESTS_HREF) };

export default async function PartRequestsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(PART_REQUESTS_HREF);
  if (!panel) return <Forbidden />;
  const canOpenCustomer = can(panel.session, CUSTOMER_SECTION.acl) && can(panel.session, CUSTOMER_SECTION.editAcl);
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} />
    <PartRequestsTable params={await searchParams} canOpenCustomer={canOpenCustomer} />
  </>;
}
