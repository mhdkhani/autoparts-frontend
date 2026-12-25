import Link from 'next/link';
import { AccountGlyph as Icon } from './AccountGlyph';
import { accountNavigation, accountPath, type AccountSection } from './accountRoutes';

export type AccountSidebarData = {
  key: AccountSection;
  name: string;
  mobile: string;
  initial: string;
  counts: Record<'orders' | 'wishlist' | 'vehicles' | 'reviews', number>;
};

const fa = (n: number) => n.toLocaleString('fa-IR');

export function AccountSidebar({ data, logout }: { data: AccountSidebarData; logout: () => void }) {
  return (
    <aside className="cpa-side" aria-label="منوی حساب کاربری">
      <div className="cpa-user">
        <span className="cpa-ava" aria-hidden="true">
          {data.initial}
        </span>
        <div className="cpa-user-t">
          <b>{data.name}</b>
          <span>
            <span className="ltr" dir="ltr">
              {data.mobile}
            </span>
          </span>
        </div>
        <Link
          className="edit"
          href={accountPath('profile')}
          aria-label="مشاهده‌ی اطلاعات حساب"
          title="اطلاعات حساب"
        >
          <Icon name="idcard" />
        </Link>
      </div>
      <nav aria-label="بخش‌های حساب کاربری">
        <ul className="cpa-nav">
          {accountNavigation.map(([section, label, icon, key]) => (
            <li key={section}>
              <Link href={accountPath(section)} aria-current={data.key === section ? 'page' : undefined}>
                <Icon name={icon} />
                {label}
                {!!key && !!data.counts[key] && (
                  <span className="n" aria-label={'(' + fa(data.counts[key]) + ')'}>
                    {fa(data.counts[key])}
                  </span>
                )}
              </Link>
            </li>
          ))}
          <li className="sep" role="presentation" />
          <li>
            <button type="button" className="out" onClick={logout}>
              <Icon name="logout" />
              خروج از حساب
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
