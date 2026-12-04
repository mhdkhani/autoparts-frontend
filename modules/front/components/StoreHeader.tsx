import Link from 'next/link';
import { StoreNavigation, type StoreNavigationProps } from './StoreNavigation';
import './store-header.css';

type HeaderProps = StoreNavigationProps & { variant?: 'store' | 'error' };

export function StoreHeader({ variant = 'store', ...navigation }: HeaderProps) {
  const headerClass = variant === 'error' ? 'rq-header' : 'account-header';
  return (
    <header className={headerClass}>
      {variant === 'error' ? (
        <div className="wrap rq-header-in">
          <Link className="rq-logo" href="/" aria-label="کارتو پارت — صفحه اصلی">
            <img src="/account/header-logo.webp" alt="کارتو پارت" width={186} height={40} />
          </Link>
          <Link className="rq-back" href="/">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            بازگشت به فروشگاه
          </Link>
        </div>
      ) : <StoreNavigation {...navigation} />}
    </header>
  );
}
