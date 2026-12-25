import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { adminGet } from '@admin/lib/api';
import { navLabel, DAILY_OFFERS_HREF } from '@admin/lib/nav';
import type { DailyOfferDetail } from '@admin/components/marketing/dailyOffers';
import DailyOfferForm from '@admin/components/marketing/DailyOfferForm';

export const metadata = { title: navLabel(DAILY_OFFERS_HREF) };

export default async function EditDailyOfferPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const page = await adminPage(DAILY_OFFERS_HREF, await searchParams);
  if (!page) return <Forbidden />;
  const detail = await adminGet<DailyOfferDetail>(`/marketing/daily-offers/${id}`);
  const offer = { ...detail.offer, items: detail.items };
  return <>
    <PageHeader title={`ویرایش پیشنهاد روزانه ${offer.name}`} crumbs={page.crumbs} />
    <DailyOfferForm offer={offer} backHref={page.detailHeader.backHref} />
  </>;
}