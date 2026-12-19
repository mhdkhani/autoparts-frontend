import OrdersTable from '@admin/components/OrdersTable';
import TicketsTable from '@admin/components/TicketsTable';
import type { SearchParams } from '@admin/components/ui/DataTable';
import Forbidden from '@admin/components/Forbidden';
import CustomerForm from '@admin/components/customers/CustomerForm';
import { PageHeader } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import { CUSTOMERS_HREF } from '@admin/lib/nav';
import type { CustomerDetail } from '@admin/lib/types';

export const metadata = { title: 'ویرایش مشتری' };

export default async function EditCustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage(CUSTOMERS_HREF);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const { customer } = await adminGet<{ customer: CustomerDetail }>('/customers/' + id);
  const query = await searchParams;
  const showOrders = can(page.session, 'sales.orders.view');
  const showTickets = can(page.session, 'support.tickets');
  const active = query.tab === 'orders' && showOrders ? 'orders'
    : query.tab === 'tickets' && showTickets ? 'tickets'
    : query.tab === 'addresses' || query.tab === 'operations' ? query.tab : 'profile';
  return <>
    <PageHeader title={'ویرایش مشتری شمارهٔ ' + id.toLocaleString('fa-IR')} {...page.detailHeader} />
    <CustomerForm key={customer.id} customer={customer} active={active} showOrders={showOrders} showTickets={showTickets}>
      {active === 'orders' && <OrdersTable params={query} customerId={id} />}
      {active === 'tickets' && <TicketsTable params={query} customerId={id} />}
    </CustomerForm>
  </>;
}
