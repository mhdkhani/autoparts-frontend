import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Forbidden from '@admin/components/Forbidden';
import CategoryForm from '@admin/components/catalog/CategoryForm';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import type { CategoriesResponse } from '@admin/lib/types';
import type { SearchParams } from '@admin/components/ui';

export const metadata: Metadata = { title: 'ویرایش دسته' };

/** The form needs the whole tree anyway (parent dropdown), so the category is taken from the list. */
export default async function EditCategoryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage('/admin/catalog/categories', await searchParams);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const { categories, form } = await adminGet<CategoriesResponse>('/catalog/categories');
  const category = categories.find((c) => c.id === id);
  if (!category) notFound();

  return <CategoryForm categories={categories} form={form} category={category} detailHeader={page.detailHeader} title="ویرایش دسته:" />;
}
