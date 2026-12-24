import type { Metadata } from 'next';
import Forbidden from '@admin/components/Forbidden';
import ShippingMethodForm from '@admin/components/shipping/ShippingMethodForm';
import { PageHeader, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { SHIPPING_METHODS_HREF } from '@admin/lib/nav';
import type { ShippingMethod } from '@admin/lib/types';

export const metadata: Metadata = { title: 'ویرایش روش ارسال' };

export default async function EditShippingMethodPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage(SHIPPING_METHODS_HREF, await searchParams);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const { method } = await adminGet<{ method: ShippingMethod }>(`/shipping/methods/${id}`);

  return (
    <>
      <PageHeader title={`ویرایش روش ارسال: ${method.name}`} {...page.detailHeader} />
      <ShippingMethodForm method={method} />
    </>
  );
}
