import type { Metadata } from 'next';
import Forbidden from '@admin/components/Forbidden';
import ShippingMethodForm from '@admin/components/shipping/ShippingMethodForm';
import { PageHeader } from '@admin/components/ui';
import { adminPage } from '@admin/lib/auth';
import { SHIPPING_METHODS_HREF } from '@admin/lib/nav';

export const metadata: Metadata = { title: 'افزودن روش ارسال' };

export default async function NewShippingMethodPage() {
  const page = await adminPage(SHIPPING_METHODS_HREF);
  if (!page) return <Forbidden />;

  return (
    <>
      <PageHeader title="افزودن روش ارسال" crumbs={page.subCrumbs} />
      <ShippingMethodForm method={null} />
    </>
  );
}
