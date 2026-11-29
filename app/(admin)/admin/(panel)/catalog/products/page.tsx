import Forbidden from '@admin/components/Forbidden';
import { Button, Card, DataTable, PageHeader, readTableState, sortAndPage, tableFilterValue, type SearchParams } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';

const LIST = '/admin/catalog/products';
type ProductListItem = { id: number; sku: string; title: string | null; brand: string; set: string };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(LIST);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const partNumber = tableFilterValue(params, 'partNumber');
  const query = partNumber ? '?' + new URLSearchParams({ partNumber }) : '';
  const products = await adminGet<ProductListItem[]>('/catalog/products' + query);
  const sku = tableFilterValue(params, 'sku').toLowerCase();
  const matches = sku ? products.filter(product => product.sku.toLowerCase().includes(sku)) : products;
  const state = readTableState(params);
  const { rows, total } = sortAndPage(matches, state, {}, product => [product.title]);

  return (
    <>
      <PageHeader title={page.title} crumbs={page.crumbs} actions={<Button href={LIST + '/new'} variant="primary">+ افزودن محصول</Button>} />
      <Card flush>
        <DataTable
          rows={rows}
          rowKey={product => product.id}
          state={state}
          total={total}
          params={params}
          search="نام محصول"
          filters={{ sku: { label: 'شناسه فروش (SKU)' }, partNumber: { label: 'شماره فنی' } }}
          empty="محصولی ثبت نشده است."
          columns={[
            { key: 'sku', title: 'شناسه فروش', ltr: true, link: product => LIST + '/' + product.id },
            { key: 'title', title: 'عنوان محصول' },
            { key: 'brand', title: 'برند' },
            { key: 'set', title: 'مجموعه ویژگی' },
          ]}
        />
      </Card>
    </>
  );
}
