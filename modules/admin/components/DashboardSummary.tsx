import Link from 'next/link';
import { adminGet } from '@admin/lib/api';
import { CUSTOMERS_HREF, ORDERS_HREF, TICKETS_HREF, PART_REQUESTS_HREF, REVIEWS_HREF } from '@admin/lib/nav';
import { Card } from './ui/base';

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

type Summary = {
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

function money(v: number) { return v.toLocaleString('fa-IR'); }
const grid: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 };

export default async function DashboardSummary() {
  const data = await adminGet<Summary>('/dashboard');
  const cName = (r: { firstName: string | null; lastName: string | null; mobile: string | null }) =>
    [r.firstName, r.lastName].filter(Boolean).join(' ') || r.mobile || '—';

  const card = (title: string, count: number | null, href: string, children: React.ReactNode) => (
    <Card key={title}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href={href}><strong>{title}</strong></Link>
        {count !== null && <span>{count}</span>}
      </div>
      {children}
    </Card>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sales row */}
      <section>
        <h2>فروش</h2>
        <div style={grid}>
          <Card><strong>فروش امروز</strong><div>{money(data.sales.today)}</div></Card>
          <Card><strong>فروش این ماه</strong><div>{money(data.sales.month)}</div></Card>
          <Card><strong>فروش کل</strong><div>{money(data.sales.total)}</div></Card>
        </div>
      </section>

      {/* Orders row */}
      <section>
        <h2>سفارش‌ها</h2>
        <div style={grid}>
          {card('در انتظار پرداخت', data.orders.pendingPayment.count, ORDERS_HREF,
            <ul>{data.orders.pendingPayment.rows.map(r => <li key={r.id}><Link href={`${ORDERS_HREF}/${r.id}`}>#{r.id}</Link> · {cName(r)} · {money(Number(r.totalAmount))}</li>)}</ul>)}
          {card('آماده ارسال', data.orders.readyToShip.count, ORDERS_HREF,
            <ul>{data.orders.readyToShip.rows.map(r => <li key={r.id}><Link href={`${ORDERS_HREF}/${r.id}`}>#{r.id}</Link> · {cName(r)} · {money(Number(r.totalAmount))}</li>)}</ul>)}
          {card('ارسال‌نشده', data.orders.notShipped.count, ORDERS_HREF,
            <ul>{data.orders.notShipped.rows.map(r => <li key={r.id}><Link href={`${ORDERS_HREF}/${r.id}`}>#{r.id}</Link> · {cName(r)} · {money(Number(r.totalAmount))}</li>)}</ul>)}
          {card('لغوشده', data.orders.cancelled.count, ORDERS_HREF,
            <ul>{data.orders.cancelled.rows.map(r => <li key={r.id}><Link href={`${ORDERS_HREF}/${r.id}`}>#{r.id}</Link> · {cName(r)} · {money(Number(r.totalAmount))}</li>)}</ul>)}
        </div>
      </section>

      {/* Customers & follow-ups row */}
      <section>
        <h2>مشتریان و پیگیری</h2>
        <div style={grid}>
          {card('مشتریان جدید', data.customers.new.count, CUSTOMERS_HREF,
            <ul>{data.customers.new.rows.map(r => <li key={r.id}><Link href={`${CUSTOMERS_HREF}/${r.id}`}>{cName(r)}</Link> · {r.mobile}</li>)}</ul>)}
          {card('تیکت‌های پاسخ‌داده‌نشده', data.customers.ticketsUnanswered.count, TICKETS_HREF,
            <ul>{data.customers.ticketsUnanswered.rows.map(r => <li key={r.id}><Link href={`${TICKETS_HREF}/${r.id}`}>{r.trackingNo}</Link> · {r.subject}</li>)}</ul>)}
          {card('درخواست‌های مشتریان', data.customers.partRequests.count, PART_REQUESTS_HREF,
            <ul>{data.customers.partRequests.rows.map(r => <li key={r.id}><Link href={`${PART_REQUESTS_HREF}/${r.id}`}>{r.trackingNo}</Link> · {r.title}</li>)}</ul>)}
          {card('نظرات تاییدنشده', data.customers.reviewsPending.count, '/admin/catalog/reviews',
            <ul>{data.customers.reviewsPending.rows.map(r => <li key={r.id}>{r.sku} · {r.title}</li>)}</ul>)}
        </div>
        <div style={grid}>
          {card('سفارش‌های معطل', data.customers.staleOrders.count, ORDERS_HREF,
            <ul>{data.customers.staleOrders.rows.map(r => <li key={r.id}><Link href={`${ORDERS_HREF}/${r.id}`}>#{r.id}</Link> · {money(Number(r.totalAmount))}</li>)}</ul>)}
        </div>
      </section>

      {/* Products row */}
      <section>
        <h2>محصولات</h2>
        <div style={grid}>
          {card('پرفروش', null, '/admin/catalog/products',
            <ul>{data.products.topSelling.rows.map(r => <li key={r.productId}><Link href={`/admin/catalog/products/${r.productId}`}>{r.sku}</Link> · {r.title} · {r.quantity}</li>)}</ul>)}
          {card('کم‌موجود', null, '/admin/catalog/products',
            <ul>{data.products.lowStock.rows.map(r => <li key={r.id}><Link href={`/admin/catalog/products/${r.id}`}>{r.sku}</Link> · {r.title} · {r.available}</li>)}</ul>)}
          {card('ناموجود', null, '/admin/catalog/products',
            <ul>{data.products.outOfStock.rows.map(r => <li key={r.id}><Link href={`/admin/catalog/products/${r.id}`}>{r.sku}</Link> · {r.title}</li>)}</ul>)}
        </div>
      </section>
    </div>
  );
}