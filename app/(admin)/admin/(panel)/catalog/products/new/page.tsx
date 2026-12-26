import Forbidden from '@admin/components/Forbidden';
import ProductForm from '@admin/components/catalog/ProductForm';
import { Button, Field, PageHeader, Select } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import type { ProductInventory, ProductFormDefinition, ProductChoices } from '@admin/lib/types';

export default async function NewProduct({ searchParams }: { searchParams: Promise<{set?: string}> }) {
  const page = await adminPage('/admin/catalog/products');
  if (!page) return <Forbidden />;
  const choices = await adminGet<ProductChoices>('/catalog/products/choices');
  const { set } = await searchParams;
  const [eav, inventory] = set ? await Promise.all([
    adminGet<ProductFormDefinition>(`/catalog/products/sets/${idParam(set)}`),
    can(page.session, 'catalog.inventory') ? adminGet<ProductInventory>('/catalog/inventory/new') : undefined,
  ]) : [null, undefined];
  if (eav) {
    return <ProductForm key={eav.setId} choices={choices} inventory={inventory} eav={eav} detailHeader={page.detailHeader} title="افزودن محصول ساده" />;
  }
  return <><PageHeader title="افزودن محصول ساده" {...page.detailHeader} />
    <form>
      <Field label="مجموعه ویژگی" htmlFor="set"><Select id="set" name="set" required defaultValue="">
        <option value="">— انتخاب کنید —</option>{choices.sets.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </Select></Field><Button type="submit" variant="primary">باز کردن فرم محصول</Button>
    </form></>;
}
