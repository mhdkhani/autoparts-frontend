import Forbidden from '@admin/components/Forbidden';
import { BadgeStatus, date, number, PricingStatus } from '@admin/components/pricing/request-display';
import { Button, Card, DataTable, PageHeader, readTableState, withBack, type SearchParams } from '@admin/components/ui';
import { adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { PRICING_REQUESTS_HREF } from '@admin/lib/nav';

type Request = {
  id: number; admin: string; requestedAt: string; finishedAt: string | null;
  brands: { name: string }[]; categories: { name: string }[];
  percent: string; specialPercent: string | null; startsAt: string | null; endsAt: string | null;
  reason: string; status: PricingStatus;
};

export default async function Requests({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(PRICING_REQUESTS_HREF);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params);
  const {rows,total} = await adminList<Request>('/pricing/requests',state);
  return <>
    <PageHeader title="درخواست‌های قیمت‌گذاری" crumbs={page.crumbs} actions={
      <Button href={withBack(PRICING_REQUESTS_HREF + '/new', params)} variant="primary">ثبت درخواست</Button>
    } />
    <Card flush><DataTable rows={rows} total={total} state={state} params={params} rowKey={r=>r.id}
      empty="هنوز درخواست قیمت‌گذاری ثبت نشده است." columns={[
        { key:'id', title:'درخواست' }, { key:'admin', title:'درخواست‌کننده' },
        { key:'requestedAt', title:'تاریخ ثبت', render:r=>date(r.requestedAt) },
        { key:'brands', title:'برندها', render:r=>r.brands.map(b=>b.name).join('، ') || 'همه' },
        { key:'categories', title:'دسته‌ها', render:r=>r.categories.map(c=>c.name).join('، ') || 'همه' },
        { key:'percent', title:'تغییر پایه', render:r=>number(r.percent)+'٪' },
        { key:'specialPercent', title:'قیمت ویژه', render:r=>r.specialPercent === null ? 'غیرفعال' : number(r.specialPercent)+'٪' },
        { key:'dates', title:'بازه ی قیمت ویژه', render:r=>r.specialPercent === null ? '—' : date(r.startsAt)+' تا '+date(r.endsAt) },
        { key:'reason', title:'دلیل' }, { key:'status', title:'وضعیت', render:r=><BadgeStatus value={r.status}/> },
        { key:'items', title:'عملیات', render:()=>'مشاهدهٔ اقلام', link:r=>PRICING_REQUESTS_HREF+'/'+r.id },
      ]} /></Card>
  </>;
}
