'use client';

import { useEffect, useState } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, FormError, Input } from '@admin/components/ui';
import ProductPickerModal from '@admin/components/marketing/ProductPickerModal';

type Rel = { id: number; targetProductId: number; kind: string; position: number; targetSku: string };

export default function ProductRelationsTab({ productId }: { productId: number }) {
  const [kind, setKind] = useState<'related' | 'suggested'>('related');
  const [rows, setRows] = useState<Rel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    const res = await adminSend<{ id: number; targetProductId: number; kind: string; position: number; targetSku: string }[]>(
      'GET', `/catalog/product-relations?sourceProductId=${productId}&kind=${kind}`,
    );
    if (!res.ok) { setError(res.error); setLoading(false); return; }
    setRows(res.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, [productId, kind]);

  async function addTargets(ids: number[]) {
    for (const tid of ids) {
      await adminSend('POST', '/catalog/product-relations', { sourceProductId: productId, targetProductId: tid, kind });
    }
    load();
  }

  async function remove(id: number) {
    await adminSend('DELETE', `/catalog/product-relations/${id}`);
    load();
  }

  async function moveUp(idx: number) {
    if (idx <= 0) return;
    const ids = rows.map(r => r.id);
    [ids[idx - 1], ids[idx]] = [ids[idx], ids[idx - 1]];
    await adminSend('PUT', `/catalog/product-relations/reorder?sourceProductId=${productId}`, { kind, ids });
    load();
  }

  async function moveDown(idx: number) {
    if (idx >= rows.length - 1) return;
    const ids = rows.map(r => r.id);
    [ids[idx], ids[idx + 1]] = [ids[idx + 1], ids[idx]];
    await adminSend('PUT', `/catalog/product-relations/reorder?sourceProductId=${productId}`, { kind, ids });
    load();
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button type="button" onClick={() => setKind('related')} disabled={kind === 'related'}>مرتبط</button>
        <button type="button" onClick={() => setKind('suggested')} disabled={kind === 'suggested'}>پیشنهادی</button>
        <Button size="sm" onClick={() => setPickerOpen(true)}>+ افزودن محصول</Button>
      </div>
      {error && <FormError>{error}</FormError>}
      {loading && <p>در حال بارگذاری...</p>}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>شناسه فروش</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={r.id}>
              <td>{r.targetSku}</td>
              <td>
                <Button size="sm" onClick={() => moveUp(idx)} disabled={idx === 0}>↑</Button>
                <Button size="sm" onClick={() => moveDown(idx)} disabled={idx === rows.length - 1}>↓</Button>
                <Button size="sm" onClick={() => remove(r.id)}>حذف</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ProductPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={products => addTargets(products.map(p => p.id))} />
    </div>
  );
}