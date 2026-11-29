import Forbidden from '@admin/components/Forbidden';
import { InventoryForm } from '@admin/components/catalog/ProductInventory';
import { Card, PageHeader } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { INVENTORY_LIST } from '@admin/lib/nav';
import type { ProductInventory } from '@admin/lib/types';

export default async function InventoryDetail({ params }: { params: Promise<{ id: string }> }) {
  const page = await adminPage(INVENTORY_LIST);
  if (!page) return <Forbidden />;
  const id = idParam((await params).id);
  const inventory = await adminGet<ProductInventory>(`/catalog/inventory/${id}`);
  return <><PageHeader title={`موجودی · ${inventory.sku}`} crumbs={page.subCrumbs} />
    <Card><InventoryForm id={id} inventory={inventory} /></Card>
  </>;
}
