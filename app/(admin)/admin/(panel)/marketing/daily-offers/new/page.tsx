import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { navLabel, DAILY_OFFERS_HREF } from '@admin/lib/nav';
import DailyOfferForm from '@admin/components/marketing/DailyOfferForm';

export const metadata = { title: navLabel(DAILY_OFFERS_HREF) };

export default async function NewDailyOfferPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = await adminPage(DAILY_OFFERS_HREF, await searchParams);
  if (!page) return <Forbidden />;
  return <>
    <PageHeader title="افزودن پیشنهاد روزانه" crumbs={page.crumbs} />
    <DailyOfferForm backHref={page.detailHeader.backHref} />
  </>;
}