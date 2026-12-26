const labels = {
  pending: 'در انتظار', applied: 'اعمال شده', failed: 'ناموفق',
  completed: 'تکمیل شده', completed_with_errors: 'تکمیل با خطا',
};
export type PricingStatus = keyof typeof labels;
export function BadgeStatus({value}:{value:PricingStatus}) { return <span>{labels[value]}</span>; }
export function number(value:string|null) {
  return value === null ? '—' : Number(value).toLocaleString('fa-IR', { maximumFractionDigits: 6 });
}
const dates = new Intl.DateTimeFormat('fa-IR',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Tehran'});
export function date(value:string|null) { return value ? dates.format(new Date(value)) : '—'; }
