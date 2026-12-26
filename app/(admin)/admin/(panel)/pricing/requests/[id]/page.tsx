import Forbidden from '@admin/components/Forbidden';
import { BadgeStatus, date, number, PricingStatus } from '@admin/components/pricing/request-display';
import { Card, DataTable, PageHeader, readTableState, type SearchParams } from '@admin/components/ui';
import { adminList, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { PRICING_REQUESTS_HREF } from '@admin/lib/nav';

type Item = { id:number; productId:number; sku:string; status:PricingStatus; comment:string | null;
  priceBefore:string|null; priceAfter:string|null; specialBefore:string|null; specialAfter:string|null; processedAt:string|null };

export default async function RequestItems({ params, searchParams }: { params:Promise<{id:string}>; searchParams:Promise<SearchParams> }) {
  const query = await searchParams;
  const page = await adminPage(PRICING_REQUESTS_HREF,query);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const state = readTableState(query);
  const {rows,total} = await adminList<Item>('/pricing/requests/'+id+'/items',state);
  return <>
    <PageHeader title={'اقلام درخواست قیمت‌گذاری '+id} {...page.detailHeader} />
    <Card flush><DataTable rows={rows} total={total} state={state} params={query} rowKey={i=>i.id}
      columns={[
        {key:'productId',title:'شناسهٔ محصول'}, {key:'sku',title:'SKU',ltr:true},
        {key:'priceBefore',title:'پایه قبل (ریال)',render:i=>number(i.priceBefore)},
        {key:'priceAfter',title:'پایه بعد (ریال)',render:i=>number(i.priceAfter)},
        {key:'specialBefore',title:'ویژه قبل (ریال)',render:i=>number(i.specialBefore)},
        {key:'specialAfter',title:'ویژه بعد (ریال)',render:i=>number(i.specialAfter)},
        {key:'status',title:'وضعیت',render:i=><BadgeStatus value={i.status}/>},
        {key:'comment',title:'توضیح',render:i=>i.comment ?? '—'},
        {key:'processedAt',title:'زمان پردازش',render:i=>date(i.processedAt)},
      ]}/></Card>
  </>;
}
