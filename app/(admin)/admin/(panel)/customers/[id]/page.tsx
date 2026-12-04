import Forbidden from '@admin/components/Forbidden';
import CustomerForm from '@admin/components/customers/CustomerForm';
import { PageHeader } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { CUSTOMERS_HREF } from '@admin/lib/nav';
import type { CustomerDetail } from '@admin/lib/types';

export const metadata = { title: 'ویرایش مشتری' };

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const page = await adminPage(CUSTOMERS_HREF);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const { customer } = await adminGet<{ customer: CustomerDetail }>('/customers/' + id);
  return <>
    <PageHeader title={'ویرایش مشتری شمارهٔ ' + id.toLocaleString('fa-IR')} crumbs={page.subCrumbs} />
    <CustomerForm key={customer.id} customer={customer} />
  </>;
}
