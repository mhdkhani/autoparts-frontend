import type { CustomerListItem } from './types';

const statusLabels = {
  pending_payment: 'در انتظار پرداخت',
  cancelled: 'لغوشده',
  expired: 'منقضی‌شده',
};

type Amount = `${number}`;
type Buyer = Omit<CustomerListItem, 'mobile'> & { mobile: string | null; email: string | null };
type ItemSummary = { id: number; title: string; quantity: number };

export type OrderRow = {
  id: number; cartId: number; createdAt: string; status: keyof typeof statusLabels;
  customer: Buyer; totalAmount: Amount; items: ItemSummary[];
};

export type OrderItem = ItemSummary & {
  sku: string; brand: string; unitPrice: Amount; lineTotal: Amount;
  vehicle: { make: string; model: string; generation: string; trim: string | null;
    engine: string | null; transmission: string | null } | null;
};

export type OrderDetail = Omit<OrderRow, 'items'> & {
  recipientName: string; recipientMobile: string; items: OrderItem[];
  shippingAddress: { title: string; street: string; city: string; region: string; postalCode: string } | null;
};

const amountFormat = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 6 });
export const rial = (amount: Amount) => amountFormat.format(amount) + ' ریال';
export const orderStatus = (status: OrderRow['status']) => statusLabels[status];
export const buyerName = (customer: Buyer) =>
  [customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'مشتری ' + customer.id.toLocaleString('fa-IR');
