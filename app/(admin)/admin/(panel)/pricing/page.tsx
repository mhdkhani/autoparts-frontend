import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { adminGet } from '@admin/lib/api';
import { navLabel, PRICING_HREF } from '@admin/lib/nav';
import type { Category } from '@admin/lib/types';
import type { BrandOption } from '@admin/components/pricing/BrandMultiSelect';
import PricingForm from '@admin/components/pricing/PricingForm';

export const metadata = { title: navLabel(PRICING_HREF) };

export default async function Page() {
  const page = await adminPage(PRICING_HREF);
  if (!page) return <Forbidden />;
  const { brands, categories } = await adminGet<{ brands: BrandOption[]; categories: Category[] }>('/pricing/options');
  return <>
    <PageHeader title="قیمت‌گذاری گروهی" crumbs={page.crumbs} />
    <PricingForm brands={brands} categories={categories} backHref={page.detailHeader.backHref} />
  </>;
}