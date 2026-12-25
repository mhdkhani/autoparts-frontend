import type { Metadata } from 'next';
import AttributeExcel from '@admin/components/catalog/AttributeExcel';
import Forbidden from '@admin/components/Forbidden';
import {
  Button,
  Card,
  DataTable,
  PageHeader,
  filterTableValue,
  readTableState,
  StatusBadge,
  type Column,
  type SearchParams,
} from '@admin/components/ui';
import css from '@admin/components/ui/ui.module.css';
import { adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { navLabel } from '@admin/lib/nav';
import { ADMIN_ATTRIBUTE_TYPES, attributeTypeLabel, OPTION_TYPES, type AttributeListItem } from '@admin/lib/types';

const HREF = '/admin/catalog/attributes';
export const metadata: Metadata = { title: navLabel(HREF) };

export default async function AttributesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(HREF);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const state = readTableState(params, { sortable: ['id', 'labelFa', 'code', 'dataType', 'setCount'], sort: 'labelFa' });
  const type = filterTableValue(params, 'type', ADMIN_ATTRIBUTE_TYPES);
  const { rows, total } = await adminList<AttributeListItem>('/catalog/attributes', state, { type });

  const columns: Column<AttributeListItem>[] = [
    { key: 'id', title: 'شناسه', sortable: true, width: 80 },
    { key: 'labelFa', title: 'عنوان', sortable: true, link: (a) => `${HREF}/${a.id}` },
    { key: 'code', title: 'کد', sortable: true, ltr: true },
    {
      key: 'dataType',
      title: 'نوع',
      sortable: true,
      render: (a) => (
        <>
          {attributeTypeLabel(a.dataType)}
          {a.unit && <span className={css.muted}> ({a.unit})</span>}
          {OPTION_TYPES.includes(a.dataType) && <span className={css.muted}> · {a.optionCount} گزینه</span>}
        </>
      ),
    },
    {
      key: 'usage',
      title: 'کاربرد',
      wrap: true,
      render: (a) => (
        <>
          {a.isFilterable && <StatusBadge tone="info">فیلتر</StatusBadge>} {a.isSearchable && <StatusBadge>جستجو</StatusBadge>}
        </>
      ),
    },
    {
      key: 'setCount',
      title: 'مجموعه‌ها',
      sortable: true,
      render: (a) => (a.setCount ? a.setCount : <span className={css.muted}>—</span>),
    },
  ];

  return (
    <>
      <PageHeader
        title={page.title}
        crumbs={page.crumbs}
        subtitle="ویژگی‌های فنی محصولات (ضخامت، ولتاژ، گرانروی …). هر ویژگی در یک یا چند «مجموعه‌ی ویژگی» قرار می‌گیرد."
        actions={
          <><AttributeExcel /><Button href={`${HREF}/new`} variant="primary">
            + افزودن ویژگی جدید
          </Button></>
        }
      />
      <Card flush>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(a) => a.id}
          empty="ویژگی‌ای تعریف نشده است."
          state={state}
          total={total}
          params={params}
          filters={{ type: { label: 'همه‌ی انواع ویژگی', options: ADMIN_ATTRIBUTE_TYPES } }}
          search="جستجو در عنوان یا کد ویژگی…"
        />
      </Card>
    </>
  );
}
