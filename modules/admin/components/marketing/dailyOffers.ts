export type DailyOfferItem = { id?: number; productId: number; productSku: string; productTitle?: string | null; quantity: number; discountPercent: number };
export type DailyOffer = {
  id: number; name: string; version: number; startDate: string; endDate: string;
  items: DailyOfferItem[];
  createdAt: string; updatedAt: string;
};
export type DailyOfferList = { rows: DailyOffer[]; total: number; page: number; pageSize: number };
export type DailyOfferDetail = { offer: DailyOffer; items: DailyOfferItem[] };