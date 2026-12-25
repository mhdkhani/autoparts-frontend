'use client';

import { useState } from 'react';
import type { Category } from '@admin/lib/types';

function nameOf(c: Category): string {
  const v = c.values as { name?: string };
  return v?.name ? String(v.name) : `دسته #${c.id}`;
}

export default function CategorySelectTree({
  categories, selected, onChange,
}: {
  categories: Category[];
  selected: Set<number>;
  onChange: (next: Set<number>) => void;
}) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [q, setQ] = useState('');

  const childrenOf = (parentId: number | null) =>
    categories.filter(c => c.parentId === parentId).sort((a, b) => a.position - b.position || a.id - b.id);

  const ql = q.trim().toLowerCase();
  const matches = (c: Category) => !ql || nameOf(c).toLowerCase().includes(ql);

  function toggleOpen(id: number) {
    setOpen(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function toggleSelect(id: number) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    onChange(next);
  }

  function render(parentId: number | null, depth: number) {
    return childrenOf(parentId).map(c => {
      const kids = childrenOf(c.id);
      const isOpen = open.has(c.id);
      return (
        <li key={c.id} style={{ listStyle: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingInlineStart: `${depth * 1.2}rem` }}>
            {kids.length > 0 ? (
              <button type="button" onClick={() => toggleOpen(c.id)} style={{ width: 18, border: 'none', background: 'transparent', cursor: 'pointer' }}>
                {isOpen ? '▾' : '▸'}
              </button>
            ) : (
              <span style={{ width: 18, display: 'inline-block' }} />
            )}
            <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)} />
            <span>{nameOf(c)}</span>
          </div>
          {kids.length > 0 && isOpen && <ul style={{ margin: 0, padding: 0 }}>{render(c.id, depth + 1)}</ul>}
        </li>
      );
    });
  }

  const flatMatches = ql ? categories.filter(matches) : [];

  return (
    <div style={{ border: '1px solid var(--border, #ddd)', padding: 8, borderRadius: 6 }}>
      <input type="text" placeholder="جستجو در دسته‌ها..." value={q} onChange={e => setQ(e.target.value)}
        style={{ width: '100%', marginBottom: 8, padding: 6, border: '1px solid var(--border, #ddd)', borderRadius: 4 }} />
      <div style={{ maxHeight: 260, overflow: 'auto' }}>
        {ql ? (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {flatMatches.map(c => (
              <li key={c.id} style={{ padding: '4px 0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)} />
                  <span>{nameOf(c)}</span>
                </label>
              </li>
            ))}
            {flatMatches.length === 0 && <li style={{ color: '#888', padding: 4 }}>موردی یافت نشد</li>}
          </ul>
        ) : (
          <ul style={{ margin: 0, padding: 0 }}>{render(null, 0)}</ul>
        )}
      </div>
    </div>
  );
}