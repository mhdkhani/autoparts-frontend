'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminSend } from '@admin/lib/client-api';
import { Button, cx, useToast, useConfirm, useAlert } from '../ui';
import ui from '../ui/ui.module.css';
import css from './catalog.module.css';

export default function CategoryBulkBar({
  ids,
  parents,
  onClear,
  onAfterAction,
}: {
  ids: number[];
  parents: { id: number; name: string }[];
  onClear?: () => void;
  onAfterAction: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const alert = useAlert();
  const [moveParent, setMoveParent] = useState('');
  const [statusAction, setStatusAction] = useState('');
  const [saving, setSaving] = useState(false);

  if (!ids.length) return null;

  async function bulkAction(action: 'activate' | 'deactivate' | 'move' | 'delete', parentId?: number | null) {
    if (action === 'delete') {
      const ok = await confirm({ title: 'حذف گروهی', message: `${ids.length} دسته حذف شود؟ این کار برگشت‌پذیر نیست.`, danger: true, confirmLabel: 'حذف' });
      if (!ok) return;
    }
    setSaving(true);
    const res = await adminSend<{ affected: number }>('POST', '/catalog/categories/bulk', { action, ids, parentId: parentId ?? null });
    setSaving(false);
    if (!res.ok) {
      await alert({ title: 'خطا', message: res.error });
      return;
    }
    toast.success(`${res.data.affected} دسته به‌روزرسانی شد.`);
    onAfterAction();
    router.refresh();
  }

  return (
    <div className={css.bulkBar}>
      <span>{ids.length.toLocaleString('fa-IR')} دسته انتخاب شد</span>
      <select
        className={css.bulkSelect}
        value={statusAction}
        onChange={(e) => {
          const v = e.target.value;
          if (v === 'activate' || v === 'deactivate') {
            setStatusAction('');
            void bulkAction(v);
          }
        }}
        disabled={saving}
        aria-label="فعال یا غیرفعال‌سازی گروهی"
      >
        <option value="">فعال/غیرفعال…</option>
        <option value="activate">فعال‌سازی</option>
        <option value="deactivate">غیرفعال‌سازی</option>
      </select>
      <select className={css.bulkSelect} value={moveParent} onChange={(e) => setMoveParent(e.target.value)} disabled={saving}>
        <option value="">— بدون والد (اصلی) —</option>
        {parents.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <Button size="sm" onClick={() => bulkAction('move', moveParent ? Number(moveParent) : null)} disabled={saving}>انتقال</Button>
      <Button size="sm" variant="danger" onClick={() => bulkAction('delete')} disabled={saving}>حذف</Button>
      {onClear && <Button size="sm" onClick={onClear} disabled={saving}>لغو انتخاب</Button>}
      {saving && <span className={ui.muted}>در حال ذخیره…</span>}
    </div>
  );
}