export type DiscountRule = {
  id: number; name: string; code: string; version: number;
  startDate: string; endDate: string; categoryIds: number[];
  createdAt: string; updatedAt: string;
};
export type DiscountRuleList = { rows: DiscountRule[]; total: number; page: number; pageSize: number };