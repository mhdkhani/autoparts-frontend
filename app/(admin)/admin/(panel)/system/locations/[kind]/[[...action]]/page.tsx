import { notFound } from 'next/navigation';
import Forbidden from '@admin/components/Forbidden';
import LocationForm from '@admin/components/system/LocationForm';
import { Button, Card, DataTable, PageHeader, readTableState, sortAndPage, type Column, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { hasAccess, LOCATION_SECTIONS } from '@admin/lib/nav';
import type { City, Region } from '@admin/lib/types';

type Props = { params: Promise<{ kind: string; action?: string[] }>; searchParams: Promise<SearchParams> };
type LocationRow = Region & { regionName?: string };

export default async function LocationsPage({ params, searchParams }: Props) {
  const { kind, action = [] } = await params;
  if ((kind !== 'regions' && kind !== 'cities') || action.length > 1) notFound();
  const section = LOCATION_SECTIONS[kind];
  const page = await adminPage(section.href);
  if (!page) return <Forbidden />;
  const editable = hasAccess(section.editAcl, page.session);
  const api = '/locations/' + kind;

  if (action.length) {
    if (!editable) return <Forbidden />;
    const id = action[0] === 'new' ? null : idParam(action[0]);
    if (id !== null && id > 2147483647) notFound();
    const [item, regions] = await Promise.all([
      id === null ? null : adminGet<Region | City>(api + '/' + id),
      kind === 'cities' ? adminGet<Region[]>('/locations/region-options') : [],
    ]);
    return <>
      <PageHeader title={(id === null ? 'افزودن ' : 'ویرایش ') + section.singular} crumbs={page.subCrumbs} />
      <LocationForm key={kind + '/' + action[0]} kind={kind} item={item} regions={regions} />
    </>;
  }

  const [list, query] = await Promise.all([adminGet<LocationRow[]>(api), searchParams]);
  const columns: Column<LocationRow>[] = [
    { key: 'id', title: 'شناسه', sortable: true },
    { key: 'name', title: 'نام ' + section.singular, sortable: true },
  ];
  if (kind === 'cities') columns.push({ key: 'regionName', title: 'استان', sortable: true });
  if (editable) columns.push({ key: 'edit', title: 'عملیات', render: () => 'ویرایش', link: row => section.href + '/' + row.id });
  const state = readTableState(query, { sortable: columns.filter(c => c.sortable).map(c => c.key), sort: 'name' });
  const { rows, total } = sortAndPage(list, state, {
    id: row => row.id, name: row => row.name, regionName: row => row.regionName,
  }, row => [row.name, row.regionName, String(row.id)]);
  return <>
    <PageHeader title={page.title} crumbs={page.crumbs}
      actions={editable && <Button href={section.href + '/new'} variant="primary">افزودن {section.singular}</Button>} />
    <Card flush>
      <DataTable columns={columns} rows={rows} rowKey={row => row.id} state={state} total={total}
        params={query} search={kind === 'cities' ? 'نام شهر یا استان' : 'نام استان'} empty="موردی پیدا نشد." />
    </Card>
  </>;
}
