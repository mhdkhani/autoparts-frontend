import Forbidden from '@admin/components/Forbidden';
import PricingForm from '@admin/components/pricing/PricingForm';
import type { BrandOption } from '@admin/components/pricing/BrandMultiSelect';
import { PageHeader, type SearchParams } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { PRICING_REQUESTS_HREF } from '@admin/lib/nav';
import type { Category } from '@admin/lib/types';

export default async function NewPricingRequest({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(PRICING_REQUESTS_HREF, await searchParams);
  if (!page) return <Forbidden />;
  const { brands, categories } = await adminGet<{ brands: BrandOption[]; categories: Category[] }>('/pricing/options');
  return <>
    <PageHeader title="ثبت درخواست قیمت‌گذاری" {...page.detailHeader} />
    <PricingForm brands={brands} categories={categories} />
  </>;
}
