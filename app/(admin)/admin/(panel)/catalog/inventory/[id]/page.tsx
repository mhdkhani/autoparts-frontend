import Forbidden from '@admin/components/Forbidden';
import { InventoryForm, InventoryHistory } from '@admin/components/catalog/ProductInventory';
import css from '@admin/components/catalog/catalog.module.css';
import { Button, PageHeader, queryHref, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage, can } from '@admin/lib/auth';
import { INVENTORY_LIST } from '@admin/lib/nav';
import type { ProductInventory } from '@admin/lib/types';

export default async function InventoryDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const page = await adminPage(INVENTORY_LIST, query);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const inventory = await adminGet<ProductInventory>(`/catalog/inventory/${id}`);
  const inventoryHref = `${INVENTORY_LIST}/${id}${query.back ? queryHref(query, {}) : ''}`;
  return <>
    <PageHeader
      {...page.detailHeader}
      title={<>موجودی {inventory.title} · <bdi dir="ltr" className={css.inventorySku}>{inventory.sku}</bdi></>}
      actions={can(page.session, 'catalog.products') && (
        <Button href={`/admin/catalog/products/${id}?back=${encodeURIComponent(inventoryHref)}`}>جزئیات محصول</Button>
      )}
    />
    <InventoryForm key={`${id}:${inventory.history[0]?.id ?? 0}:${inventory.forceOutOfStock}`} id={id} inventory={inventory} />
    <InventoryHistory inventory={inventory} />
  </>;
}
