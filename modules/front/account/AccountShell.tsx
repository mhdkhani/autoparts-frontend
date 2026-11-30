import Link from 'next/link';
import type { ReactNode } from 'react';
import { AccountHeader } from './AccountHeader';

const icons = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  box: 'M21 8 12 3 3 8v8l9 5 9-5ZM3 8l9 5 9-5m-9 5v8',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M8 18a2 2 0 1 0-4 0 2 2 0 0 0 4 0m12 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0',
  pin: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Zm2-11a2 2 0 1 0-4 0 2 2 0 0 0 4 0',
  car: 'M3 16v-3l2-5h14l2 5v3H3Zm0-3h18M6 16v3m12-3v3',
  chat: 'M4 5h16v11H9l-5 4ZM8 9h8m-8 4h5',
  profile: 'M3 5h18v14H3zM8 15a3 3 0 0 1 5 0m-1-5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0m4-1h2m-2 4h2',
  heart: 'M21 9c0 4-9 10-9 10S3 13 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3Z',
  print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2',
  return: 'm9 14-5-5 5-5M4 9h11a5 5 0 0 1 0 10h-4',
  search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 5 6 6',
  logout: 'M14 4h6v16h-6M9 8l-4 4 4 4m-4-4h11',
  headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h4v6H4zm12 0h4v6h-4z',
};

export function AccountIcon({ name }: { name: keyof typeof icons }) {
  return <svg className="account-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
}

export function AccountShell({ title, children, signedIn = false }: { title: string; children: ReactNode; signedIn?: boolean }) {
  return (
    <div className="customer-shell">
      <AccountHeader signedIn={signedIn} />
      <div className="account-band">
        <nav className="account-wrap" aria-label="مسیر صفحه">
          <Link href="/">صفحه اصلی</Link> <span aria-hidden="true">‹</span> <strong aria-current="page">{title}</strong>
        </nav>
      </div>
      {children}
    </div>
  );
}
