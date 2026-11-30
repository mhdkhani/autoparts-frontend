import Link from 'next/link';
import type { ReactNode } from 'react';
import { StoreFooter } from '../components/StoreFooter';
import { StoreHeader } from '../components/StoreHeader';

export function AccountShell({
  title,
  children,
  signedIn = false,
  vehicleLabel,
  vehicleCount,
  breadcrumbs,
}: {
  title: string;
  children: ReactNode;
  signedIn?: boolean;
  vehicleLabel?: string;
  vehicleCount?: number;
  breadcrumbs?: ReactNode;
}) {
  return (
    <div className="customer-shell">
      <StoreHeader signedIn={signedIn} vehicleLabel={vehicleLabel} vehicleCount={vehicleCount} />
      <div className="account-band">
        <nav className="account-wrap" aria-label="مسیر صفحه">
          <Link href="/">صفحه اصلی</Link> <span aria-hidden="true">‹</span> {breadcrumbs}
          <strong aria-current="page">{title}</strong>
        </nav>
      </div>
      {children}
      <StoreFooter />
    </div>
  );
}
