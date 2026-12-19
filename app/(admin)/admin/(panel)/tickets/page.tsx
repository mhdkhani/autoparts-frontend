import Forbidden from '@admin/components/Forbidden';
import { Button, PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { navLabel, TICKETS_HREF } from '@admin/lib/nav';
import type { SearchParams } from '@admin/components/ui/DataTable';
import TicketsTable from '@admin/components/TicketsTable';

export const metadata = { title: navLabel(TICKETS_HREF) };

export default async function TicketsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(TICKETS_HREF);
  if (!panel) return <Forbidden />;
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} actions={<Button variant="primary" href={TICKETS_HREF + '/new'}>ثبت تیکت</Button>} />
    <TicketsTable params={await searchParams} />
  </>;
}
