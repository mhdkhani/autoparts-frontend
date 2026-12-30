'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type DragEvent, type ReactNode } from 'react';
import { adminSend } from '@admin/lib/client-api';
import type { Category } from '@admin/lib/types';
import { Button, cx, ImagePreview, StatusBadge, useToast } from '../ui';
import CategoryBulkBar from './CategoryBulkBar';
import { useConfirmCategoryMove } from './useConfirmCategoryMove';
import CategoryExcel from './CategoryExcel';
import ui from '../ui/ui.module.css';
import css from './catalog.module.css';

type Place = 'before' | 'inside' | 'after';
type Item = {
  id: number;
  parentId: number | null;
  position: number;
  name: string;
  urlKey: string;
  image: string;
  active: boolean;
};

const fa = (n: number) => n.toLocaleString('fa-IR');

const toItem = (c: Category): Item => ({
  id: c.id,
  parentId: c.parentId,
  position: c.position,
  name: String(c.values.name ?? ''),
  urlKey: String(c.values.url_key ?? ''),
  image: c.values.image ? String(c.values.image) : '',
  active: Boolean(c.values.is_active),
});

const childrenOf = (list: Item[], parentId: number | null) =>
  list.filter(i => i.parentId === parentId).sort((a, b) => a.position - b.position || a.id - b.id);

/** Is `id` under `ancestorId` (any depth)? */
function isDescendant(list: Item[], ancestorId: number, id: number) {
  for (let p = list.find(i => i.id === id)?.parentId ?? null; p !== null; p = list.find(i => i.id === p)?.parentId ?? null) {
    if (p === ancestorId) return true;
  }
  return false;
}

/** All categories once, siblings in their displayed order (the API sets each sibling's position by this order). */
function reorderPayload(list: Item[]) {
  const out: { id: number; parentId: number | null }[] = [];
  const visit = (parentId: number | null) => {
    for (const item of childrenOf(list, parentId)) {
      out.push({ id: item.id, parentId: item.parentId });
      visit(item.id);
    }
  };
  visit(null);
  return out;
}

/** Where the pointer is on a row: top edge = before, bottom edge = after, middle = inside (child of that row). */
function placeFor(event: DragEvent<HTMLElement>): Place {
  const rect = event.currentTarget.getBoundingClientRect();
  const y = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
  return y < 0.28 ? 'before' : y > 0.72 ? 'after' : 'inside';
}

/**
 * Collapsible category tree (all levels, closed by default). Open categories live in the URL (`?open=1,2`) so they
 * survive the return from an edit page. Drag a category by its handle: drop on a row's top/bottom edge to place it
 * before/after that row (same level, parent = that row's parent), or in the middle to make it a child of that row.
 */
export default function CategoryTree({
  categories,
  initialOpen,
  listHref,
}: {
  /** every category, flat (parentId / position / values) */
  categories: Category[];
  /** open category ids from the URL (?open=) */
  initialOpen: number[];
  /** list base path, e.g. /admin/catalog/categories */
  listHref: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState<Item[]>(() => categories.map(toItem));
  const confirmMove = useConfirmCategoryMove(items);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [open, setOpen] = useState<Set<number>>(() => new Set(initialOpen));
  const [dragId, setDragId] = useState<number | null>(null);
  const [drop, setDrop] = useState<{ id: number; place: Place } | null>(null);
  const [saving, setSaving] = useState(false);

  // A bulk move refreshes the server data while the tree remains mounted.
  useEffect(() => setItems(categories.map(toItem)), [categories]);

  const hasChildren = (list: Item[], id: number) => list.some(i => i.parentId === id);

  function persistOpen(next: Set<number>) {
    const url = new URL(window.location.href);
    if (next.size) url.searchParams.set('open', [...next].sort((a, b) => a - b).join(','));
    else url.searchParams.delete('open');
    window.history.replaceState(null, '', url.toString());
  }

  function changeOpen(next: Set<number>) {
    setOpen(next);
    persistOpen(next);
  }

  function toggle(id: number) {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    changeOpen(next);
  }

  function expandAll() {
    changeOpen(new Set(items.filter(item => hasChildren(items, item.id)).map(item => item.id)));
  }

  function collapseAll() {
    changeOpen(new Set());
  }

  function toggleSelect(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(items.map((item) => item.id)));
  }

  function clearSelection() {
    setSelected(new Set());
  }

  function backQuery() {
    return `?view=tree${open.size ? `&open=${[...open].sort((a, b) => a - b).join(',')}` : ''}`;
  }

  const editHref = (id: number) => `${listHref}/${id}?back=${encodeURIComponent(backQuery())}`;
  const addChildHref = (id: number) => `${listHref}/new?parent=${id}&back=${encodeURIComponent(backQuery())}`;

  async function move(sourceId: number, targetId: number, place: Place) {
    if (saving || sourceId === targetId) return;
    if (isDescendant(items, sourceId, targetId)) {
      toast.error('یک دسته را نمی‌توان زیر خودش یا زیرشاخه‌های خودش برد');
      return;
    }
    const target = items.find(i => i.id === targetId);
    const source = items.find(i => i.id === sourceId);
    if (!target || !source) return;
    const newParent = place === 'inside' ? targetId : target.parentId;
    if (newParent !== source.parentId) {
      const placement = place === 'inside' ? undefined : { place, targetId };
      if (!(await confirmMove([sourceId], newParent, placement))) return;
    }
    const siblings = childrenOf(items, newParent).filter(i => i.id !== sourceId);
    if (place !== 'inside') {
      const index = siblings.findIndex(i => i.id === targetId);
      siblings.splice(place === 'before' ? index : index + 1, 0, source);
    } else {
      siblings.push(source);
    }
    const updated = new Map<number, Item>();
    siblings.forEach((item, index) => updated.set(item.id, { ...item, parentId: newParent, position: index }));
    const nextItems = items.map(item => updated.get(item.id) ?? item);
    const previous = items;
    setItems(nextItems);
    if (place === 'inside' && !open.has(targetId)) {
      const next = new Set(open);
      next.add(targetId);
      changeOpen(next);
    }
    setSaving(true);
    const res = await adminSend<{ ok: true }>('PUT', '/catalog/categories/reorder', { items: reorderPayload(nextItems) });
    setSaving(false);
    if (!res.ok) {
      setItems(previous);
      toast.error(res.error);
      return;
    }
    toast.success('جای دسته‌ها ذخیره شد.');
    router.refresh();
  }

  function onDragStart(event: DragEvent<HTMLElement>, id: number) {
    if (saving) {
      event.preventDefault();
      return;
    }
    setDragId(id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(id));
    const row = event.currentTarget.closest('[data-node]') as HTMLElement | null;
    if (row) event.dataTransfer.setDragImage(row, 28, 20);
  }

  function onDragOver(event: DragEvent<HTMLElement>, targetId: number) {
    if (dragId === null) return;
    if (dragId === targetId || isDescendant(items, dragId, targetId)) {
      if (drop) setDrop(null);
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const place = placeFor(event);
    if (drop?.id !== targetId || drop.place !== place) setDrop({ id: targetId, place });
  }

  function onDragLeave(event: DragEvent<HTMLElement>, targetId: number) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDrop(current => (current?.id === targetId ? null : current));
    }
  }

  function onDrop(event: DragEvent<HTMLElement>, targetId: number) {
    event.preventDefault();
    const place = placeFor(event);
    const sourceId = dragId ?? Number(event.dataTransfer.getData('text/plain'));
    setDragId(null);
    setDrop(null);
    if (!Number.isSafeInteger(sourceId) || sourceId < 1) return;
    void move(sourceId, targetId, place);
  }

  function moveButtonLabel(id: number, direction: -1 | 1) {
    const item = items.find(i => i.id === id);
    if (!item) return false;
    const siblings = childrenOf(items, item.parentId);
    const index = siblings.findIndex(i => i.id === id);
    const neighbour = siblings[index + direction];
    if (!neighbour) return false;
    void move(id, neighbour.id, direction < 0 ? 'before' : 'after');
    return true;
  }

  function renderNodes(parentId: number | null, depth: number): ReactNode {
    return childrenOf(items, parentId).map(item => {
      const kids = childrenOf(items, item.id);
      const isOpen = open.has(item.id);
      const siblings = childrenOf(items, item.parentId);
      const index = siblings.findIndex(i => i.id === item.id);
      const dropClass = drop?.id === item.id
        ? drop.place === 'before' ? css.dropBefore : drop.place === 'after' ? css.dropAfter : css.dropInside
        : '';
      return (
        <li key={item.id} data-node className={cx(css.treeItem, dragId === item.id && css.treeDragging, saving && css.treeSaving)}>
          <div
            className={cx(css.treeRow, dropClass)}
            style={{ paddingInlineStart: `${0.5 + depth * 1.6}rem` }}
            onDragOver={event => onDragOver(event, item.id)}
            onDragLeave={event => onDragLeave(event, item.id)}
            onDrop={event => onDrop(event, item.id)}
          >
            <input
              type="checkbox"
              className={css.treeCheckbox}
              checked={selected.has(item.id)}
              disabled={saving}
              onChange={() => toggleSelect(item.id)}
              aria-label={`انتخاب ${item.name || 'دسته'}`}
            />
            {kids.length ? (
              <button
                type="button"
                className={css.treeToggle}
                onClick={() => toggle(item.id)}
                aria-expanded={isOpen}
                aria-label={isOpen ? 'بستن زیرشاخه‌ها' : 'باز کردن زیرشاخه‌ها'}
              >
                {isOpen ? '▾' : '▸'}
              </button>
            ) : (
              <span className={css.treeTogglePlaceholder} aria-hidden />
            )}
            <span
              className={css.dragHandle}
              draggable={!saving}
              onDragStart={event => onDragStart(event, item.id)}
              onDragEnd={() => { setDragId(null); setDrop(null); }}
              title="برای جابه‌جایی بکشید"
              aria-label="دسته‌ی قابل جابه‌جایی"
              role="img"
            >
              ⠿
            </span>
            {item.image && <ImagePreview images={item.image} alt={`تصویر دسته ${item.name || item.id}`} />}
            <Link href={editHref(item.id)} prefetch={false} className={css.treeName}>
              {item.name || '—'}
            </Link>
            {item.active ? <StatusBadge tone="success">فعال</StatusBadge> : <StatusBadge>غیرفعال</StatusBadge>}
            {item.urlKey && <span className={css.treeUrl} dir="ltr">{item.urlKey}</span>}
            {kids.length > 0 && <span className={css.treeCount}>{fa(kids.length)} زیرشاخه</span>}
            <span className={css.treeActions}>
              <button
                type="button"
                className={css.treeMove}
                disabled={saving || index <= 0}
                onClick={() => moveButtonLabel(item.id, -1)}
                aria-label="یک ردیف بالاتر"
                title="یک ردیف بالاتر"
              >
                ↑
              </button>
              <button
                type="button"
                className={css.treeMove}
                disabled={saving || index >= siblings.length - 1}
                onClick={() => moveButtonLabel(item.id, 1)}
                aria-label="یک ردیف پایین‌تر"
                title="یک ردیف پایین‌تر"
              >
                ↓
              </button>
              <Button size="sm" href={addChildHref(item.id)}>+ زیرشاخه</Button>
            </span>
          </div>
          {kids.length > 0 && isOpen && <ul className={css.treeChildren}>{renderNodes(item.id, depth + 1)}</ul>}
        </li>
      );
    });
  }

  if (!items.length) return <p className={css.treeEmpty}>دسته‌ای تعریف نشده است.</p>;

  return (
    <div className={css.treeWrap}>
      <div className={css.treeToolbar}>
        <div className={css.treeToolbarActions}>
          <Button size="sm" onClick={expandAll} disabled={saving}>باز کردن همه</Button>
          <Button size="sm" onClick={collapseAll} disabled={saving}>بستن همه</Button>
          <Button size="sm" onClick={selectAll} disabled={saving}>انتخاب همه</Button>
          <Button size="sm" onClick={clearSelection} disabled={saving || selected.size === 0}>لغو انتخاب</Button>
          <CategoryExcel selectedIds={[...selected]} />
          {saving && <span className={ui.muted}>در حال ذخیره…</span>}
        </div>
        {selected.size > 0 && (
          <CategoryBulkBar
            ids={[...selected]}
            parents={items}
            onClear={clearSelection}
            onAfterAction={() => { clearSelection(); router.refresh(); }}
          />
        )}
        <p className={css.treeHint}>
          دسته‌ها به‌صورت پیش‌فرض بسته هستند. برای جابه‌جایی، دسته را با دستگیره‌ی ⠿ بکشید: رها کردن روی لبه‌ی بالا یا پایین
          یک ردیف، ترتیب و سطح را عوض می‌کند و رها کردن در وسط ردیف، آن را زیرشاخه‌ی آن دسته می‌کند. با دکمه‌های ↑ ↓ هم
          می‌توانید ترتیب را در همان سطح تغییر دهید.
        </p>
      </div>
      <ul className={css.treeRoot}>{renderNodes(null, 0)}</ul>
    </div>
  );
}
