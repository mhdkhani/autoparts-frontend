import type { Metadata } from 'next';
import Forbidden from '@admin/components/Forbidden';
import { Button, Card, DataTable, PageHeader, filterTableValue, readTableState, type Column, type SearchParams } from '@admin/components/ui';
import ui from '@admin/components/ui/ui.module.css';
import css from '@admin/components/catalog/catalog.module.css';
import { adminList, adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { navLabel } from '@admin/lib/nav';
import type { BrandListItem, Country } from '@admin/lib/types';

const HREF = '/admin/catalog/brands';
export const metadata: Metadata = { title: navLabel(HREF) };

/** Part brands; search covers every name (Persian, English, aliases) and the URL key. */
export default async function BrandsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(HREF);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params, { sortable: ['id', 'nameFa', 'nameEn', 'country'], sort: 'nameFa' });
  const countries = await adminGet<Pick<Country, 'code' | 'nameFa'>[]>('/catalog/brands/origin-options');
  const origins = countries.map(c => ({ value: c.code, label: c.nameFa }));
  const { rows, total } = await adminList<BrandListItem>('/catalog/brands', state, { country: filterTableValue(params, 'country', origins) });
  const countryName = new Map(countries.map(c => [c.code, c.nameFa]));
  const country = (b: BrandListItem) => b.originCountryCode && countryName.get(b.originCountryCode);

  const none = <span className={ui.muted}>—</span>;

  const columns: Column<BrandListItem>[] = [
    {
      key: 'logo',
      title: 'لوگو',
      width: 72,
      render: (b) =>
        b.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- served by nginx from the media volume
          <img src={b.logo} alt="" className={css.thumb} />
        ) : (
          none
        ),
    },
    { key: 'nameFa', title: 'نام', sortable: true, link: (b) => `${HREF}/${b.id}` },
    { key: 'nameEn', title: 'نام انگلیسی', sortable: true, ltr: true, render: (b) => b.nameEn ?? none },
    { key: 'country', title: 'کشور مبدأ', sortable: true, render: (b) => country(b) || none },
    { key: 'aliases', title: 'نام‌های دیگر', wrap: true, render: (b) => b.aliases.join('، ') || none },
    { key: 'urlKey', title: 'آدرس', ltr: true },
  ];

  return (
    <>
      <PageHeader
        title={page.title}
        crumbs={page.crumbs}
        subtitle="برندهای سازنده‌ی قطعه (Bosch، Brembo، RIDEX …)، جدا از برندهای خودرو. هر محصول به یک برند وصل می‌شود."
        actions={
          <Button href={`${HREF}/new`} variant="primary">
            + افزودن برند
          </Button>
        }
      />
      <Card flush>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(b) => b.id}
          empty="برندی تعریف نشده است."
          state={state}
          total={total}
          params={params}
          filters={{ country: { label: 'همه‌ی کشورهای مبدأ', options: origins } }}
          search="جستجو در نام‌ها یا آدرس برند…"
        />
      </Card>
    </>
  );
}
