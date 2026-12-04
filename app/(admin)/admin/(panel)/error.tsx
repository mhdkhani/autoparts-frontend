'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card } from '@admin/components/ui/base';

export default function PanelError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <Card>
      <p role="alert">بارگذاری این صفحه انجام نشد.</p>
      <Button onClick={retry} loading={pending}>تلاش دوباره</Button>
    </Card>
  );
}
