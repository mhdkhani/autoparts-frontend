'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

export type BrandOption = { id: number; nameFa: string; nameEn: string | null };

export default function BrandMultiSelect({
  brands, selected, onChange,
}: {
  brands: BrandOption[];
  selected: Set<number>;
  onChange: (next: Set<number>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    if (!ql) return brands;
    return brands.filter(b => {
      const name = (b.nameFa || b.nameEn || '').toLowerCase();
      return name.includes(ql);
    });
  }, [brands, q]);

  function toggle(id: number) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    onChange(next);
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" onClick={() => setOpen(o => !o)}
        style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--border, #ddd)', borderRadius: 6, background: '#fff', cursor: 'pointer', textAlign: 'right' }}>
        {selected.size ? `${selected.size} برند انتخاب شده` : 'انتخاب برندها'}
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid var(--border, #ddd)', borderRadius: 6, zIndex: 20, padding: 8, maxHeight: 300, overflow: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,.08)' }}>
          <input type="text" placeholder="جستجو در برندها..." value={q} onChange={e => setQ(e.target.value)}
            style={{ width: '100%', marginBottom: 8, padding: 6, border: '1px solid var(--border, #ddd)', borderRadius: 4 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {filtered.map(b => (
              <label key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', padding: '2px 0' }}>
                <input type="checkbox" checked={selected.has(b.id)} onChange={() => toggle(b.id)} />
                <span>{b.nameFa || b.nameEn}</span>
              </label>
            ))}
            {filtered.length === 0 && <span style={{ color: '#888', padding: 4 }}>موردی یافت نشد</span>}
          </div>
        </div>
      )}
    </div>
  );
}