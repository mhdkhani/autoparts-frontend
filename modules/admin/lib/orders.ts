import type { CustomerListItem } from './types';

const statusLabels = {
  pending_payment: 'در انتظار پرداخت',
  cancelled: 'لغوشده',
  expired: 'منقضی‌شده',
};

type Amount = `${number}`;
type Buyer = Omit<CustomerListItem, 'mobile'> & { mobile: string | null; email: string | null };

export type OrderRow = {
  id: number; cartId: number; createdAt: string; status: keyof typeof statusLabels;
  customer: Buyer; totalAmount: Amount;
};

export type OrderItem = {
  id: number; name: string; quantity: number; sku: string; brand: string;
  listPrice: Amount; discountAmount: Amount; taxAmount: Amount | null; lineTotal: Amount;
  vehicle: { make: string; model: string; generation: string; trim: string | null;
    engine: string | null; transmission: string | null } | null;
};

export type OrderDetail = OrderRow & {
  taxAmount: Amount | null; shippingAmount: Amount | null; discountAmount: Amount | null;
  paidAmount: Amount | null; dueAmount: Amount | null;
  recipientName: string; recipientMobile: string; items: OrderItem[];
  shippingAddress: { title: string; street: string; city: string; region: string; postalCode: string } | null;
};

const amountFormat = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 6 });
export const rial = (amount: Amount | null) => amount === null ? '—' : amountFormat.format(amount) + ' ریال';
export const orderStatus = (status: OrderRow['status']) => statusLabels[status];
export const buyerName = (customer: Buyer) =>
  [customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'مشتری ' + customer.id.toLocaleString('fa-IR');
