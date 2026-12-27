import Forbidden from '@admin/components/Forbidden';
import { Button, Card, DataTable, ImagePreview, PageHeader, readTableState, tableFilterValue, type SearchParams } from '@admin/components/ui';
import { adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';

const LIST = '/admin/catalog/products';
type ProductListItem = { id: number; sku: string; title: string | null; brand: string; set: string; gallery: string[] };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(LIST);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const partNumber = tableFilterValue(params, 'partNumber');
  const state = readTableState(params);
  const { rows, total } = await adminList<ProductListItem>('/catalog/products', state, { partNumber, sku: tableFilterValue(params, 'sku') });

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
          search="عنوان محصول"
          filters={{ sku: { label: 'شناسه فروش (SKU)' }, partNumber: { label: 'شماره فنی' } }}
          empty="محصولی ثبت نشده است."
          columns={[
            { key: 'image', title: 'تصویر', width: 72,
              render: p => <ImagePreview images={p.gallery} alt={p.title || p.sku} /> },
            { key: 'title', title: 'عنوان محصول' },
            { key: 'sku', title: 'شناسه فروش', ltr: true, link: product => LIST + '/' + product.id },
            { key: 'brand', title: 'برند' },
            { key: 'set', title: 'مجموعه ویژگی' },
          ]}
        />
      </Card>
    </>
  );
}
