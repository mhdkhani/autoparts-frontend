import Forbidden from '@admin/components/Forbidden';
import ProductForm from '@admin/components/catalog/ProductForm';
import { PageHeader, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import type { ProductInventory, ProductFormDefinition, ProductChoices, SimpleProduct } from '@admin/lib/types';

export default async function EditProduct({ params, searchParams }: { params: Promise<{id: string}>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage('/admin/catalog/products', await searchParams);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const [{ product, form }, choices, inventory] = await Promise.all([
    adminGet<{product: SimpleProduct; form: ProductFormDefinition}>(`/catalog/products/${id}`),
    adminGet<ProductChoices>('/catalog/products/choices'),
    can(page.session, 'catalog.inventory') ? adminGet<ProductInventory>(`/catalog/inventory/${id}`) : undefined,
  ]);
  return <><PageHeader title={`ویرایش محصول · ${product.sku}`} {...page.detailHeader} />
    <ProductForm product={product} choices={choices} inventory={inventory} eav={form} /></>;
}
