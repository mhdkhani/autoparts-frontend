import Forbidden from '@admin/components/Forbidden';
import { Button, PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { navLabel, DISCOUNTS_HREF } from '@admin/lib/nav';
import type { SearchParams } from '@admin/components/ui/DataTable';
import DiscountsTable from '@admin/components/marketing/DiscountsTable';

export const metadata = { title: navLabel(DISCOUNTS_HREF) };

export default async function DiscountsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(DISCOUNTS_HREF);
  if (!panel) return <Forbidden />;
  return <>
    <PageHeader title={panel.title} crumbs={panel.crumbs} actions={<Button variant="primary" href={DISCOUNTS_HREF + '/new'}>افزودن قانون</Button>} />
    <DiscountsTable params={await searchParams} />
  </>;
}