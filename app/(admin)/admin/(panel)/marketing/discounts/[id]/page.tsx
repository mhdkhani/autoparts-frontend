import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import { adminPage } from '@admin/lib/auth';
import { adminGet } from '@admin/lib/api';
import { navLabel, DISCOUNTS_HREF } from '@admin/lib/nav';
import type { Category } from '@admin/lib/types';
import type { DiscountRule } from '@admin/components/marketing/discounts';
import DiscountRuleForm from '@admin/components/marketing/DiscountRuleForm';

export const metadata = { title: navLabel(DISCOUNTS_HREF) };

export default async function EditDiscountPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const page = await adminPage(DISCOUNTS_HREF, await searchParams);
  if (!page) return <Forbidden />;
  const [rule, { categories }] = await Promise.all([
    adminGet<DiscountRule>(`/marketing/discounts/${id}`),
    adminGet<{ categories: Category[] }>('/catalog/categories'),
  ]);
  return <>
    <PageHeader title={`ویرایش قانون کد تخفیف ${rule.name}`} crumbs={page.crumbs} />
    <DiscountRuleForm rule={rule} categories={categories} backHref={page.detailHeader.backHref} />
  </>;
}