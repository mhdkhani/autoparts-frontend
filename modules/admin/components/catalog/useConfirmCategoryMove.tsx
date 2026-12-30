'use client';

import { useConfirm, useToast } from '../ui';
import css from './catalog.module.css';

export type MoveCategory = { id: number; name: string; parentId: number | null };
type Placement = { place: 'before' | 'after'; targetId: number };

/** Only the categories whose parent will actually change are shown and submitted. */
export function useConfirmCategoryMove(categories: MoveCategory[]) {
  const confirm = useConfirm();
  const toast = useToast();

  return async function confirmMove(ids: number[], parentId: number | null, placement?: Placement) {
    const byId = new Map(categories.map(c => [c.id, c]));
    const selected = new Set(ids);
    if (ids.some(id => !byId.has(id)) || (parentId !== null && !byId.has(parentId))) {
      toast.error('دسته پیدا نشد. صفحه را دوباره بارگذاری کنید.');
      return null;
    }
    for (let id = parentId; id !== null; id = byId.get(id)?.parentId ?? null) {
      if (selected.has(id)) {
        toast.error('یک دسته را نمی‌توان زیر خودش یا زیرشاخه‌های خودش برد.');
        return null;
      }
    }

    const moving = ids.map(id => byId.get(id)!).filter(c => c.parentId !== parentId);
    if (!moving.length) {
      toast.error('دسته‌های انتخاب‌شده از قبل در همین مقصد هستند.');
      return null;
    }
    const label = (id: number | null) => id === null ? 'سطح اول (بدون والد)' : byId.get(id)?.name || `دسته #${id}`;
    const movingIds = new Set(moving.map(c => c.id));
    const withChildren = categories.some(c => c.parentId !== null && movingIds.has(c.parentId) && !movingIds.has(c.id));
    const ok = await confirm({
      title: moving.length === 1 ? 'تغییر والد دسته' : `تغییر والد ${moving.length.toLocaleString('fa-IR')} دسته`,
      message: (
        <div className={css.movePreview}>
          <div className={css.moveSources}>
            <table>
              <thead><tr><th>نام دسته</th><th>والد فعلی</th></tr></thead>
              <tbody>
                {moving.map(c => <tr key={c.id}><td>{label(c.id)}</td><td>{label(c.parentId)}</td></tr>)}
              </tbody>
            </table>
          </div>
          {parentId === null
            ? <div>مقصد انتقال <strong>{label(null)}</strong> است.</div>
            : <div>والد جدید <strong>«{label(parentId)}»</strong> خواهد بود.</div>}
          {placement && <div>جایگاه جدید {placement.place === 'before' ? 'قبل از' : 'بعد از'} «{label(placement.targetId)}» است.</div>}
          {moving.length > 1 && <div>این دسته‌ها در مقصد هم‌سطح می‌شوند.</div>}
          {withChildren && <div>{moving.length === 1
            ? 'زیرشاخه‌های این دسته هم همراه آن منتقل می‌شوند.'
            : 'زیرشاخه‌های انتخاب‌نشده همراه دستهٔ خود منتقل می‌شوند.'}</div>}
        </div>
      ),
      confirmLabel: 'تأیید انتقال',
    });
    return ok ? [...movingIds] : null;
  };
}
