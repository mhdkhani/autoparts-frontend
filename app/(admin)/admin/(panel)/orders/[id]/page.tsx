import Forbidden from '@admin/components/Forbidden';
import { Card, PageHeader } from '@admin/components/ui/base';
import { DataTable, type Column } from '@admin/components/ui/DataTable';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { ORDERS_HREF } from '@admin/lib/nav';
import { buyerName, orderStatus, rial, type OrderDetail, type OrderItem } from '@admin/lib/orders';
import css from './order.module.css';

export const metadata = { title: 'جزئیات سفارش' };

const columns: Column<OrderItem>[] = [
  { key: 'title', title: 'محصول', wrap: true },
  { key: 'sku', title: 'SKU', ltr: true },
  { key: 'brand', title: 'برند' },
  { key: 'vehicle', title: 'خودروی انتخابی', wrap: true, render: ({ vehicle }) => vehicle
    ? [vehicle.make, vehicle.model, vehicle.generation, vehicle.trim, vehicle.engine, vehicle.transmission].filter(Boolean).join(' · ') : '—' },
  { key: 'quantity', title: 'تعداد', render: item => item.quantity.toLocaleString('fa-IR') },
  { key: 'unitPrice', title: 'قیمت واحد', render: item => rial(item.unitPrice) },
  { key: 'lineTotal', title: 'مبلغ ردیف', render: item => rial(item.lineTotal) },
];

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const panel = await adminPage(ORDERS_HREF);
  if (!panel) return <Forbidden />;
  const order = await adminGet<OrderDetail>('/orders/' + idParam((await params).id));
  const { customer, shippingAddress } = order;
  return <>
    <PageHeader title={'سفارش ' + order.id.toLocaleString('fa-IR')} crumbs={panel.subCrumbs}
      subtitle={[orderStatus(order.status), faDate(order.createdAt)].join(' · ')} />
    <div className={css.parties}>
      <Card title="مشخصات مشتری">
        <dl className={css.fields}>
          <dt>شناسهٔ مشتری</dt><dd>{customer.id.toLocaleString('fa-IR')}</dd>
          <dt>نام مشتری</dt><dd>{buyerName(customer)}</dd>
          <dt>موبایل</dt><dd><bdi>{customer.mobile ?? '—'}</bdi></dd>
          <dt>ایمیل</dt><dd><bdi>{customer.email ?? '—'}</bdi></dd>
        </dl>
      </Card>
      <Card title="گیرنده و آدرس سفارش">
        <dl className={css.fields}>
          <dt>گیرنده</dt><dd>{order.recipientName}</dd>
          <dt>موبایل گیرنده</dt><dd><bdi>{order.recipientMobile}</bdi></dd>
          <dt>آدرس</dt><dd>{shippingAddress ? <>
            <strong>{shippingAddress.title}</strong><br />
            {[shippingAddress.region, shippingAddress.city, shippingAddress.street].join('، ')}
          </> : 'آدرسی ثبت نشده است.'}</dd>
          {shippingAddress && <><dt>کد پستی</dt><dd><bdi>{shippingAddress.postalCode}</bdi></dd></>}
        </dl>
      </Card>
    </div>
    <Card flush title={'اقلام نهایی سبد ' + order.cartId.toLocaleString('fa-IR')}>
      <DataTable columns={columns} rows={order.items} rowKey={item => item.id} empty="این سفارش کالایی ندارد." />
      <p className={css.total}>مبلغ کل سفارش <strong>{rial(order.totalAmount)}</strong></p>
    </Card>
  </>;
}
