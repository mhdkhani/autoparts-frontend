import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { navLabel, ORDERS_HREF } from '@admin/lib/nav';
import type { SearchParams } from '@admin/components/ui/DataTable';
import OrdersTable from '@admin/components/OrdersTable';

export const metadata = { title: navLabel(ORDERS_HREF) };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(ORDERS_HREF);
  if (!panel) return <Forbidden />;
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} />
    <OrdersTable params={await searchParams} />
  </>;
}
