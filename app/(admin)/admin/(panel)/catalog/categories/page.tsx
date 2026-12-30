import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Forbidden from '@admin/components/Forbidden';
import CategoryTree from '@admin/components/catalog/CategoryTree';
import CategorySelectCheckbox from '@admin/components/catalog/CategorySelectCheckbox';
import CategoryTableActions from '@admin/components/catalog/CategoryTableActions';
import {
  Button,
  Card,
  cx,
  DataTable,
  ImagePreview,
  PageHeader,
  PersianDatePicker,
  tableFilterValue,
  queryHref,
  readTableState,
  StatusBadge,
  type Column,
  type SearchParams,
} from '@admin/components/ui';
import ui from '@admin/components/ui/ui.module.css';
import css from '@admin/components/catalog/catalog.module.css';
import { adminGet, adminList } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { navLabel } from '@admin/lib/nav';
import type { Category } from '@admin/lib/types';
import { dateFilterError } from '@admin/components/ui/date-filter';
import { faDate } from '@admin/lib/format';

const HREF = '/admin/catalog/categories';
export const metadata: Metadata = { title: navLabel(HREF) };

const statuses = [
  { value: 'active', label: 'فعال' },
  { value: 'inactive', label: 'غیرفعال' },
];

type Row = { category: Category; depth: number; childCount: number };

/**
 * The category tree. «نمایش جدولی» keeps the paged, filtered table (?q=&status=&page=&size=);
 * «نمایش درختی» (?view=tree&open=1,2) shows the whole tree as a collapsible tree with drag & drop.
 */
export default async function CategoriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const page = await adminPage(HREF);
  if (!page) return <Forbidden />;
  const params = await searchParams;
  const view = params.view === 'tree' ? 'tree' : 'table';
  const initialOpen = view === 'tree'
    ? (Array.isArray(params.open) ? params.open[0] : params.open ?? '')
      .split(',').map(Number).filter(n => Number.isSafeInteger(n) && n > 0)
    : [];

  let table: ReactNode = null;
  if (view === 'table') {
    const state = readTableState(params, { sortable: ['name', 'url_key', 'status', 'updatedAt', 'depth', 'position', 'image', 'children'] });
    const filters = {
      parent: tableFilterValue(params, 'parent'),
      depth: tableFilterValue(params, 'depth'),
      image: tableFilterValue(params, 'image'),
      status: tableFilterValue(params, 'status'),
      updatedFrom: tableFilterValue(params, 'updatedFrom'),
      updatedTo: tableFilterValue(params, 'updatedTo'),
    };
    const filterError = dateFilterError(filters.updatedFrom, filters.updatedTo);
    const [{ rows, total }, { categories: allCategories }] = await Promise.all([
      filterError ? { rows: [], total: 0 } : adminList<Row>('/catalog/categories', state, filters),
      adminGet<{ categories: Category[] }>('/catalog/categories'),
    ]);

    const parents = allCategories.map((c) => ({ id: c.id, parentId: c.parentId, name: String(c.values.name ?? '') || `دسته #${c.id}` }));
    const depthOf = new Map<number, number>();
    const depthFor = (id: number): number => {
      if (depthOf.has(id)) return depthOf.get(id)!;
      const c = allCategories.find((x) => x.id === id);
      const d = c?.parentId ? depthFor(c.parentId) + 1 : 0;
      depthOf.set(id, d);
      return d;
    };
    allCategories.forEach((c) => depthFor(c.id));
    const levelValues = [...new Set(depthOf.values())].sort((a, b) => a - b);

    const columns: Column<Row>[] = [
      {
        key: 'select',
        title: '',
        render: (r) => <CategorySelectCheckbox id={r.category.id} />,
      },
            { key: 'name', title: 'نام', sortable: true, link: (r) => `${HREF}/${r.category.id}`,
        render: (r) => (
          <span style={{ paddingInlineStart: `${r.depth * 1.5}rem` }}>
            {r.depth > 0 && <span className={ui.muted}>└ </span>}
            {String(r.category.values.name ?? '')}
          </span>
        ),
      },
      { key: 'url_key', title: 'کلید آدرس', sortable: true, ltr: true, render: (r) => String(r.category.values.url_key ?? '') },
      {
        key: 'image',
        title: 'تصویر',
        sortable: true,
        render: ({ category }) => (
          <ImagePreview images={String(category.values.image ?? '')} alt={`تصویر دسته ${category.values.name ?? category.id}`} />
        ),
      },
            { key: 'status', title: 'وضعیت', sortable: true, render: (r) =>
          r.category.values.is_active ? <StatusBadge tone="success">فعال</StatusBadge> : <StatusBadge>غیرفعال</StatusBadge>,
      },
      { key: 'children', title: 'زیرشاخه‌ها', sortable: true, render: (r) => r.childCount || <span className={ui.muted}>—</span> },
      { key: 'updatedAt', title: 'آخرین ذخیره', sortable: true, render: (r) => r.category.updatedAt ? faDate(r.category.updatedAt) : <span className={ui.muted}>—</span> },
      {
        key: 'actions',
        title: '',
        render: (r) => (
          <Button size="sm" href={`${HREF}/new?parent=${r.category.id}`}>
            + زیرشاخه
          </Button>
        ),
      },
    ];

    table = (
      <>
        <CategoryTableActions parents={parents} pageIds={rows.map((r) => r.category.id)} />
        <Card flush>
        <DataTable
          columns={columns}
          rows={rows}
          state={state}
          total={total}
          params={params}
          filterError={filterError}
          search="نام دسته یا کلید آدرس"
          filters={{
            parent: { label: 'همه‌ی دسته‌های مادر', options: [{ value: 'root', label: 'دسته‌های اصلی (بدون والد)' }, ...parents.map((p) => ({ value: String(p.id), label: p.name }))] },
            depth: { label: 'همه‌ی سطوح', options: levelValues.map((d) => ({ value: String(d), label: `سطح ${d + 1}` })) },
            image: { label: 'همه‌ی تصاویر', options: [{ value: 'has', label: 'دارای تصویر' }, { value: 'none', label: 'بدون تصویر' }] },
            status: { label: 'همه‌ی وضعیت‌ها', options: statuses },
            updatedFrom: { label: 'از تاریخ ویرایش', render: ({ name, params }) => <PersianDatePicker name={name} defaultValue={tableFilterValue(params, name)} label="از تاریخ ویرایش" /> },
            updatedTo: { label: 'تا تاریخ ویرایش', render: ({ name, params }) => <PersianDatePicker name={name} defaultValue={tableFilterValue(params, name)} label="تا تاریخ ویرایش" /> },
          }}
          rowKey={(r) => r.category.id}
          empty="دسته‌ای تعریف نشده است."
        />
      </Card>
      </>
    );
  } else {
    const { categories } = await adminGet<{ categories: Category[] }>('/catalog/categories');
    table = (
      <Card flush>
        <CategoryTree categories={categories} initialOpen={initialOpen} listHref={HREF} />
      </Card>
    );
  }

  return (
    <>
      <PageHeader
        title={page.title}
        crumbs={page.crumbs}
        subtitle="درخت دسته‌های قطعات. فرم هر دسته سه تب دارد: عمومی، محتوا و سئو."
        actions={
          <Button href={`${HREF}/new`} variant="primary">
            + افزودن دسته‌ی اصلی
          </Button>
        }
      />
      <div className={css.viewTabs} role="tablist" aria-label="نحوه‌ی نمایش دسته‌ها">
        <Link
          href={queryHref(params, { view: undefined, open: undefined })}
          className={cx(css.viewTab, view === 'table' && css.viewTabActive)}
          aria-current={view === 'table' ? 'page' : undefined}
        >
          نمایش جدولی
        </Link>
        <Link
          href={queryHref(params, { view: 'tree', open: undefined })}
          className={cx(css.viewTab, view === 'tree' && css.viewTabActive)}
          aria-current={view === 'tree' ? 'page' : undefined}
        >
          نمایش درختی
        </Link>
      </div>
      {table}
    </>
  );
}
