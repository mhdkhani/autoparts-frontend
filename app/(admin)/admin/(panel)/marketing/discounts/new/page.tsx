import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { adminGet } from '@admin/lib/api';
import { navLabel, DISCOUNTS_HREF } from '@admin/lib/nav';
import type { Category } from '@admin/lib/types';
import DiscountRuleForm from '@admin/components/marketing/DiscountRuleForm';

export const metadata = { title: navLabel(DISCOUNTS_HREF) };

export default async function NewDiscountPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const page = await adminPage(DISCOUNTS_HREF, await searchParams);
  if (!page) return <Forbidden />;
  const { categories } = await adminGet<{ categories: Category[] }>('/catalog/categories');
  return <>
    <PageHeader title="افزودن قانون کد تخفیف" crumbs={page.crumbs} />
    <DiscountRuleForm categories={categories} backHref={page.detailHeader.backHref} />
  </>;
}