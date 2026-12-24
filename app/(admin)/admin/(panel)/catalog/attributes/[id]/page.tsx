import type { Metadata } from 'next';
import Forbidden from '@admin/components/Forbidden';
import AttributeForm from '@admin/components/catalog/AttributeForm';
import type { SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import type { AttributeDetail } from '@admin/lib/types';

export const metadata: Metadata = { title: 'ویرایش ویژگی' };

export default async function EditAttributePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage('/admin/catalog/attributes', await searchParams);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const { attribute, sets } = await adminGet<{ attribute: AttributeDetail; sets: { id: number; name: string }[] }>(
    `/catalog/attributes/${id}`,
  );

  return <AttributeForm detailHeader={page.detailHeader} attribute={attribute} sets={sets} />;
}
