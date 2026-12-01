import Link from 'next/link';
import { AccountGlyph } from '../account/AccountGlyph';
import { StoreNavigation, type StoreNavigationProps } from './StoreNavigation';
import './store-header.css';

type HeaderProps = StoreNavigationProps & { variant?: 'store' | 'login' | 'error' };

export function StoreHeader({ variant = 'store', ...navigation }: HeaderProps) {
  const headerClass = { store: 'account-header', login: 'top', error: 'rq-header' }[variant];
  return (
    <header className={headerClass}>
      {variant === 'login' ? (
        <>
          <Link className="mini" href="/" aria-label="کارتو پارت، صفحه اصلی">
            <svg viewBox="0 0 289 120" aria-hidden="true">
              <use href="#login-cpS" fill="#6e747c" /><use href="#login-cpR" fill="#c8293c" />
            </svg>
          </Link>
          <Link href="/">بازگشت به فروشگاه <AccountGlyph name="chevL" /></Link>
        </>
      ) : variant === 'error' ? (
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
