import Forbidden from '@admin/components/Forbidden';
import { Card, PageHeader } from '@admin/components/ui/base';
import { DataTable, type Column, type SearchParams } from '@admin/components/ui/DataTable';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { ORDERS_HREF } from '@admin/lib/nav';
import { buyerName, orderStatus, rial, type OrderDetail, type OrderItem } from '@admin/lib/orders';
import css from './order.module.css';

export const metadata = { title: 'جزئیات سفارش' };

const columns: Column<OrderItem>[] = [
  { key: 'name', title: 'محصول', wrap: true },
  { key: 'sku', title: 'SKU', render: item => <bdi dir="ltr">{item.sku}</bdi> },
  { key: 'brand', title: 'برند' },
  { key: 'vehicle', title: 'خودروی انتخابی', wrap: true, render: ({ vehicle }) => vehicle
    ? [vehicle.make, vehicle.model, vehicle.generation, vehicle.trim, vehicle.engine, vehicle.transmission].filter(Boolean).join(' · ') : '—' },
  { key: 'quantity', title: 'تعداد', render: item => item.quantity.toLocaleString('fa-IR') },
  { key: 'listPrice', title: 'قیمت واحد قبل از تخفیف', render: item => rial(item.listPrice) },
  { key: 'discountAmount', title: 'تخفیف ردیف', render: item => rial(item.discountAmount) },
  { key: 'taxAmount', title: 'مالیات ردیف', render: item => rial(item.taxAmount) },
  { key: 'lineTotal', title: 'مبلغ نهایی ردیف', render: item => rial(item.lineTotal) },
];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(ORDERS_HREF, await searchParams);
  if (!panel) return <Forbidden />;
  const order = await adminGet<OrderDetail>('/orders/' + idParam((await params).id));
  const { customer, shippingAddress } = order;
  return <div className={css.orderDetail}>
    <PageHeader title={'سفارش ' + order.id.toLocaleString('fa-IR')} {...panel.detailHeader}
      subtitle={[orderStatus(order.status), faDate(order.createdAt)].join(' · ')} />
    <div className={css.parties}>
      <Card title="مشخصات مشتری">
        <dl className={css.fields}>
          <dt>شناسه‌ی مشتری</dt><dd>{customer.id.toLocaleString('fa-IR')}</dd>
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
    </Card>
    <Card title="خلاصه‌ی مالی سفارش">
      <dl className={css.amounts}>
        <dt>هزینه‌ی ارسال</dt><dd>{rial(order.shippingAmount)}</dd>
        <dt>مجموع تخفیف</dt><dd>{rial(order.discountAmount)}</dd>
        <dt>مبلغ مالیات</dt><dd>{rial(order.taxAmount)}</dd>
        <dt><strong>مبلغ نهایی سفارش</strong></dt><dd><strong>{rial(order.totalAmount)}</strong></dd>
        <dt>مبلغ پرداختی</dt><dd>{rial(order.paidAmount)}</dd>
        <dt>بدهی باقی‌مانده</dt><dd>{rial(order.dueAmount)}</dd>
      </dl>
    </Card>
  </div>;
}
