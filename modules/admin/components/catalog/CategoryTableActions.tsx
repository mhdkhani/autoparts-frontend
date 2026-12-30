'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '../ui';
import CategoryBulkBar from './CategoryBulkBar';
import type { MoveCategory } from './useConfirmCategoryMove';
import CategoryExcel from './CategoryExcel';
import css from './catalog.module.css';

function selectedIds(sp: URLSearchParams): Set<number> {
  return new Set(
    (sp.get('sel') ?? '')
      .split(',')
      .map(Number)
      .filter((n) => Number.isSafeInteger(n) && n > 0),
  );
}

export default function CategoryTableActions({
  parents,
  pageIds,
}: {
  parents: MoveCategory[];
  pageIds: number[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const ids = [...selectedIds(searchParams)];

  function replaceSel(next: Set<number>) {
    const sp = new URLSearchParams(searchParams.toString());
    if (next.size) sp.set('sel', [...next].join(','));
    else sp.delete('sel');
    router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
  }

  function selectAllPage() {
    const next = new Set(selectedIds(searchParams));
    for (const id of pageIds) next.add(id);
    replaceSel(next);
  }

  function clearSelection() {
    replaceSel(new Set());
  }

  return (
    <div className={css.treeToolbar}>
      <div className={css.treeToolbarActions}>
        <Button size="sm" onClick={selectAllPage}>انتخاب همه‌ی این صفحه</Button>
        <Button size="sm" onClick={clearSelection} disabled={ids.length === 0}>لغو انتخاب</Button>
        <CategoryExcel selectedIds={ids} />
        {ids.length > 0 && <span className={css.treeCount}>{ids.length.toLocaleString('fa-IR')} انتخاب شد</span>}
      </div>
      <CategoryBulkBar ids={ids} parents={parents} onClear={clearSelection} onAfterAction={() => { clearSelection(); router.refresh(); }} />
    </div>
  );
}