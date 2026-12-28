import GarageTable from '@admin/components/customers/GarageTable';
import OrdersTable from '@admin/components/OrdersTable';
import TicketsTable from '@admin/components/TicketsTable';
import PartRequestsTable from '@admin/components/part-requests/PartRequestsTable';
import type { SearchParams } from '@admin/components/ui/DataTable';
import Forbidden from '@admin/components/Forbidden';
import CustomerForm from '@admin/components/customers/CustomerForm';
import { PageHeader } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import { CUSTOMERS_HREF, CUSTOMER_SECTION } from '@admin/lib/nav';
import type { CustomerAssignee, CustomerDetail } from '@admin/lib/types';

export const metadata = { title: 'ویرایش مشتری' };

export default async function EditCustomerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const page = await adminPage(CUSTOMERS_HREF, query);
  if (!page || !can(page.session, CUSTOMER_SECTION.editAcl)) return <Forbidden />;
  const id = idParam((await params).id);
  const { customer } = await adminGet<{ customer: CustomerDetail }>('/customers/' + id);
  const showOrders = can(page.session, 'sales.orders.view');
  const showTickets = can(page.session, 'support.tickets');
  const showGarage = can(page.session, 'customers.garage');
  const showPartRequests = can(page.session, 'support.part_requests');
  const active = query.tab === 'garage' && showGarage ? 'garage' : query.tab === 'orders' && showOrders ? 'orders'
    : query.tab === 'tickets' && showTickets ? 'tickets'
    : query.tab === 'part-requests' && showPartRequests ? 'part-requests'
    : query.tab === 'addresses' || query.tab === 'operations' ? query.tab : 'profile';
  const assignees = active === 'operations' ? await adminGet<CustomerAssignee[]>('/customers/assignees') : [];
  return <>
    <PageHeader title={'ویرایش مشتری شماره‌ی ' + id.toLocaleString('fa-IR')} {...page.detailHeader} />
    <CustomerForm key={customer.id} customer={customer} assignees={assignees} active={active} showGarage={showGarage} showOrders={showOrders} showTickets={showTickets} showPartRequests={showPartRequests}>
      {active === 'garage' && <GarageTable owner={id} params={query} canCreateCatalog={can(page.session,'catalog.vehicles')}/>}
      {active === 'orders' && <OrdersTable params={query} customerId={id} />}
      {active === 'tickets' && <TicketsTable params={query} customerId={id} />}
      {active === 'part-requests' && <PartRequestsTable params={query} customerId={id} />}
    </CustomerForm>
  </>;
}
