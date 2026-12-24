'use client';

import { useState } from 'react';
import { adminSend } from '@admin/lib/client-api';
import { Button, useToast } from '../ui';

export default function CategoryExcel({ selectedIds }: { selectedIds: number[] }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    try {
      const params = new URLSearchParams();
      if (selectedIds.length) params.set('ids', selectedIds.join(','));
      const path = params.toString()
        ? `/catalog/categories/excel?${params.toString()}`
        : '/catalog/categories/excel';
      const result = await adminSend<{ file: string }>('GET', path);
      if (!result.ok) { toast.error(result.error); return; }
      const bytes = Uint8Array.from(atob(result.data.file), (c) => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'categories.xlsx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setBusy(false);
    }
  }

  return <Button disabled={busy} onClick={download}>خروجی اکسل</Button>;
}