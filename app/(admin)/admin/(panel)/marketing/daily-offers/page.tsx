import Forbidden from '@admin/components/Forbidden';
import { Button, PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { navLabel, DAILY_OFFERS_HREF } from '@admin/lib/nav';
import type { SearchParams } from '@admin/components/ui/DataTable';
import DailyOffersTable from '@admin/components/marketing/DailyOffersTable';

export const metadata = { title: navLabel(DAILY_OFFERS_HREF) };

export default async function DailyOffersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(DAILY_OFFERS_HREF);
  if (!panel) return <Forbidden />;
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} actions={<Button variant="primary" href={DAILY_OFFERS_HREF + '/new'}>افزودن پیشنهاد</Button>} />
    <DailyOffersTable params={await searchParams} />
  </>;
}