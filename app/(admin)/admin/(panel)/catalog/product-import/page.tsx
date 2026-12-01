import Forbidden from '@admin/components/Forbidden';
import ProductImport from '@admin/components/catalog/ProductImport';
import { PageHeader } from '@admin/components/ui';
import { adminPage } from '@admin/lib/auth';
import { navLabel } from '@admin/lib/nav';

const href = '/admin/catalog/product-import';
export const metadata = { title: navLabel(href) };

export default async function ProductImportPage() {
  const page = await adminPage(href);
  if (!page) return <Forbidden />;
  return <><PageHeader title={page.title} crumbs={page.crumbs} /><ProductImport /></>;
}
