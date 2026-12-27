'use client';

import Link from 'next/link';
import { useState } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, PageHeader } from './ui/base';
import { FormError } from './ui';
import { useToast } from './ui/UiProvider';
import { CUSTOMERS_HREF, ORDERS_HREF, TICKETS_HREF, PART_REQUESTS_HREF, REVIEWS_HREF } from '@admin/lib/nav';
import styles from './DashboardSummary.module.css';

type OrderRow = { id: number; totalAmount: string; createdAt: string; firstName: string | null; lastName: string | null; mobile: string | null };
type Bucket = { count: number; rows: OrderRow[] };
type CustomerRow = { id: number; firstName: string | null; lastName: string | null; mobile: string | null; createdAt: string };
type TicketRow = { id: number; trackingNo: string; subject: string; status: string; createdAt: string };
type PartRequestRow = { id: number; trackingNo: string; title: string; status: string; createdAt: string };
type ReviewRow = { id: number; productId: number; sku: string; title: string; createdAt: string };
type StaleRow = { id: number; totalAmount: string; createdAt: string };
type TopSellingRow = { productId: number; sku: string; title: string | null; quantity: number };
type LowStockRow = { id: number; sku: string; title: string | null; available: number };
type OutOfStockRow = { id: number; sku: string; title: string | null };

export type Summary = {
  sales: { today: number; month: number; total: number };
  orders: { pendingPayment: Bucket; readyToShip: Bucket; notShipped: Bucket; cancelled: Bucket };
  customers: {
    new: { count: number; rows: CustomerRow[] };
    ticketsUnanswered: { count: number; rows: TicketRow[] };
    partRequests: { count: number; rows: PartRequestRow[] };
    reviewsPending: { count: number; rows: ReviewRow[] };
    staleOrders: { count: number; rows: StaleRow[] };
  };
  products: { topSelling: { rows: TopSellingRow[] }; lowStock: { rows: LowStockRow[] }; outOfStock: { rows: OutOfStockRow[] } };
};

const number = new Intl.NumberFormat('fa-IR');
const rial = (value: string | number) => number.format(Number(value)) + ' ریال';
const productsHref = '/admin/catalog/products';

type Item = { id: number; label: string; detail?: string | null; href?: string };

function Panel({ title, href, count, rows }: { title: string; href: string; count?: number; rows: Item[] }) {
  return <article className={styles.panel}>
    <header className={styles.head}>
      <h3><Link href={href}>{title}</Link></h3>
      {count !== undefined && <span className={styles.count}>{number.format(count)}</span>}
    </header>
    {rows.length ? <ul className={styles.list}>{rows.map(row => {
      const content = <><bdi>{row.label}</bdi>{row.detail && <small><bdi>{row.detail}</bdi></small>}</>;
      return <li key={row.id}>{row.href
        ? <Link className={styles.row} href={row.href}>{content}</Link>
        : <div className={styles.row}>{content}</div>}</li>;
    })}</ul> : <p className={styles.empty}>موردی برای نمایش نیست.</p>}
  </article>;
}

export default function DashboardSummary({ title, initial }: { title: string; initial: Summary }) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  async function refresh() {
    setBusy(true);
    setError('');
    try {
      const result = await adminSend<Summary>('POST', '/dashboard');
      if (result.ok) {
        setData(result.data);
        toast.success('اطلاعات داشبورد به‌روز شد.');
      } else {
        setError(result.error);
      }
    } finally {
      setBusy(false);
    }
  }

  const { sales, orders, customers, products } = data;
  const customerName = (r: Pick<CustomerRow, 'firstName' | 'lastName'>) =>
    [r.firstName, r.lastName].filter(Boolean).join(' ');
  const buckets: [string, Bucket][] = [
    ['در انتظار پرداخت', orders.pendingPayment], ['رزرو فعال', orders.readyToShip],
    ['منقضی‌شده', orders.notShipped], ['لغوشده', orders.cancelled],
  ];
  const metrics: [string, number][] = [['امروز', sales.today], ['ماه جاری (میلادی)', sales.month], ['کل دوره', sales.total]];
  return <>
    <PageHeader title={title}
      /* actions={<Button variant="primary" loading={busy} onClick={refresh}>
      {busy ? 'در حال بروزرسانی…' : 'بروزرسانی'}
    </Button>} */
    />
    <FormError>{error}</FormError>
    <div className={styles.dashboard}>
    <section className={styles.section}>
      <h2>ارزش سفارش‌های لغونشده</h2>
      <div className={styles.metrics}>{metrics.map(([label, amount]) =>
        <div key={label} className={styles.metric}><strong>{label}</strong>
          <div className={styles.amount}><b>{number.format(amount)}</b><small>ریال</small></div>
        </div>)}</div>
    </section>
    <section className={styles.section}>
      <h2>سفارش‌ها</h2>
      <div className={[styles.cards, styles.orders].join(' ')}>{buckets.map(([label, bucket]) =>
        <Panel key={label} title={label} href={ORDERS_HREF} count={bucket.count}
          rows={bucket.rows.map(r => ({ id: r.id, label: 'سفارش ' + number.format(r.id) + ' · ' + (customerName(r) || r.mobile || 'بدون نام'),
            detail: rial(r.totalAmount), href: ORDERS_HREF + '/' + r.id }))}/>)}</div>
    </section>
    <section className={styles.section}>
      <h2>مشتریان و پیگیری</h2>
      <div className={styles.cards}>
        <Panel title="مشتریان جدید در ۳۰ روز اخیر" href={CUSTOMERS_HREF} count={customers.new.count}
          rows={customers.new.rows.map(r => ({ id:r.id, label:customerName(r) || 'مشتری ' + number.format(r.id), detail:r.mobile, href:CUSTOMERS_HREF + '/' + r.id }))}/>
        <Panel title="تیکت‌های باز و در حال بررسی" href={TICKETS_HREF} count={customers.ticketsUnanswered.count}
          rows={customers.ticketsUnanswered.rows.map(r => ({ id:r.id, label:r.subject, detail:r.trackingNo, href:TICKETS_HREF + '/' + r.id }))}/>
        <Panel title="درخواست‌های قطعه در جریان" href={PART_REQUESTS_HREF} count={customers.partRequests.count}
          rows={customers.partRequests.rows.map(r => ({ id:r.id, label:r.title, detail:r.trackingNo, href:PART_REQUESTS_HREF + '/' + r.id }))}/>
        <Panel title="نظرات در انتظار تأیید" href={REVIEWS_HREF} count={customers.reviewsPending.count}
          rows={customers.reviewsPending.rows.map(r => ({ id:r.id, label:r.title || 'نظر محصول', detail:r.sku }))}/>
        <Panel title="در انتظار پرداخت بیش از یک روز" href={ORDERS_HREF} count={customers.staleOrders.count}
          rows={customers.staleOrders.rows.map(r => ({ id:r.id, label:'سفارش ' + number.format(r.id), detail:rial(r.totalAmount), href:ORDERS_HREF + '/' + r.id }))}/>
      </div>
    </section>
    <section className={styles.section}>
      <h2>محصولات</h2>
      <div className={styles.cards}>
        <Panel title="بیشترین تعداد در سفارش‌ها" href={productsHref}
          rows={products.topSelling.rows.map(r => ({ id:r.productId, label:r.title || r.sku, detail:[r.sku, number.format(r.quantity) + ' عدد'].join(' · '), href:productsHref + '/' + r.productId }))}/>
        <Panel title="موجودی پنج عدد یا کمتر" href={productsHref}
          rows={products.lowStock.rows.map(r => ({ id:r.id, label:r.title || r.sku, detail:[r.sku, number.format(r.available) + ' عدد'].join(' · '), href:productsHref + '/' + r.id }))}/>
        <Panel title="ناموجود" href={productsHref}
          rows={products.outOfStock.rows.map(r => ({ id:r.id, label:r.title || r.sku, detail:r.title ? r.sku : null, href:productsHref + '/' + r.id }))}/>
      </div>
    </section>
  </div></>;
}
