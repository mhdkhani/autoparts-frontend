'use client';

import { useEffect, useState } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, Field, FormError, Input } from '@admin/components/ui';

type ProductRow = { id: number; sku: string; title: string | null; brand: string; set: string };

export default function ProductPickerModal({
  open, onClose, onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (products: { id: number; name: string }[]) => void;
}) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page) });
    if (q) params.set('q', q);
    adminSend<{ rows: ProductRow[]; total: number; page: number; pageSize: number }>(
      'GET', `/catalog/products/page?${params.toString()}`,
    ).then(res => {
      if (cancelled) return;
      if (!res.ok) { setError(res.error); setLoading(false); return; }
      setRows(res.data.rows);
      setTotal(res.data.total);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [open, page, q]);

  function toggle(id: number) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function confirm() {
    onPick(rows.filter(r => selected.has(r.id)).map(r => ({ id: r.id, name: r.title?.trim() || r.sku })));
    setSelected(new Set());
    onClose();
  }

  if (!open) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: '#fff', padding: 16, borderRadius: 8, width: '90%', maxWidth: 900, maxHeight: '80vh', overflow: 'auto' }}>
        <h3>انتخاب محصولات</h3>
        <Field label="جستجو" htmlFor="picker-q">
          <Input id="picker-q" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        </Field>
        {error && <FormError>{error}</FormError>}
        {loading && <p>در حال بارگذاری...</p>}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th></th>
              <th>شناسه فروش</th>
              <th>عنوان</th>
              <th>برند</th>
              <th>مجموعه</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>
                  <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                </td>
                <td>{r.sku}</td>
                <td>{r.title ?? '—'}</td>
                <td>{r.brand}</td>
                <td>{r.set}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'space-between' }}>
          <div>
            <Button size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>قبلی</Button>
            <span style={{ margin: '0 8px' }}>صفحه {page} از {Math.max(1, Math.ceil(total / 20))}</span>
            <Button size="sm" onClick={() => setPage(p => p + 1)} disabled={page * 20 >= total}>بعدی</Button>
          </div>
          <div>
            <Button onClick={onClose}>انصراف</Button>
            <Button variant="primary" onClick={confirm} disabled={selected.size === 0}>افزودن {selected.size} محصول</Button>
          </div>
        </div>
      </div>
    </div>
  );
}