import Forbidden from '@admin/components/Forbidden';
import { InventoryForm, InventoryHistory } from '@admin/components/catalog/ProductInventory';
import css from '@admin/components/catalog/catalog.module.css';
import { PageHeader, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { INVENTORY_LIST } from '@admin/lib/nav';
import type { ProductInventory } from '@admin/lib/types';

export default async function InventoryDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const page = await adminPage(INVENTORY_LIST, await searchParams);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const inventory = await adminGet<ProductInventory>(`/catalog/inventory/${id}`);
  return <><PageHeader title={<>موجودی {inventory.title} · <bdi dir="ltr" className={css.inventorySku}>{inventory.sku}</bdi></>} {...page.detailHeader} />
    <InventoryForm key={`${id}:${inventory.history[0]?.id ?? 0}:${inventory.forceOutOfStock}`} id={id} inventory={inventory} />
    <InventoryHistory inventory={inventory} />
  </>;
}
