'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

function selectedIds(sp: URLSearchParams): Set<number> {
  return new Set(
    (sp.get('sel') ?? '')
      .split(',')
      .map(Number)
      .filter((n) => Number.isSafeInteger(n) && n > 0),
  );
}

export default function CategorySelectCheckbox({ id }: { id: number }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const checked = selectedIds(searchParams).has(id);

  function toggle() {
    const next = new Set(selectedIds(searchParams));
    if (next.has(id)) next.delete(id);
    else next.add(id);
    const sp = new URLSearchParams(searchParams.toString());
    if (next.size) sp.set('sel', [...next].join(','));
    else sp.delete('sel');
    router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
  }

  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={toggle}
      aria-label={`انتخاب دسته ${id}`}
    />
  );
}