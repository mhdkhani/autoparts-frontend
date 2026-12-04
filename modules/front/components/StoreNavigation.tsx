'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type Ref } from 'react';
import { categories, products, vehicles } from '../home/catalog';
import { useOptionalShop } from '../home/Shop';
import { accountPath } from '../account/accountRoutes';
import { LoginButton } from '../account/AccountForm';
import { useCustomerSession } from '../account/useCustomerSession';
import { garage } from '../account/previewStore';

const icons = {
  car: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 17v-4.5l1.7-3.6c.2-.5.7-.8 1.3-.8h8.7c.4 0 .8.2 1.1.5l2.6 3.2c.9.2 1.6 1 1.6 2V17" />
      <path d="M3 17h1.2M7.8 17h6.4M17.8 17H19" />
      <circle cx="6" cy="17" r="1.8" />
      <circle cx="16" cy="17" r="1.8" />
    </svg>
  ),
  chevron: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  search: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  ),
  user: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="12" cy="8.2" r="3.7" />
      <path d="M4.8 20.2c.9-3.6 3.7-5.7 7.2-5.7s6.3 2.1 7.2 5.7" />
    </svg>
  ),
  garage: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4.2 15.6v-2.9l1.8-4.5a2 2 0 0 1 1.9-1.3h8.2a2 2 0 0 1 1.9 1.3l1.8 4.5v2.9M4.2 12.7h15.6M3.6 15.6h16.8v2a1.2 1.2 0 0 1-1.2 1.2H4.8a1.2 1.2 0 0 1-1.2-1.2zM7.6 15.6h.01M16.4 15.6h.01" />
    </svg>
  ),
  cart: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3.2 4.6h2.2l2.2 10a1.6 1.6 0 0 0 1.6 1.3h8a1.6 1.6 0 0 0 1.5-1.1L20.6 8H6.3" />
      <circle cx="9.6" cy="19.4" r="1.3" /><circle cx="17" cy="19.4" r="1.3" />
    </svg>
  ),
  favorites: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 19.6s-7.6-4.5-7.6-10.1A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.6 2.7c0 5.6-7.6 10.1-7.6 10.1z" />
    </svg>
  ),
  menu: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  home: <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 11.2 12 4.6l8 6.6M6.2 9.8v9.6h11.6V9.8M10 19.4v-5h4v5" /></svg>,
  contact: <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4.6 13.6V12a7.4 7.4 0 0 1 14.8 0v1.6M18.6 18.8c0 1.3-1.5 2-3.4 2h-2.4" /><rect x="3.6" y="13.2" width="3.6" height="5.6" rx="1.4" /><rect x="16.8" y="13.2" width="3.6" height="5.6" rx="1.4" /></svg>,
  dockMenu: <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  dockCar: <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3.5 16.5v-3.2l2-5A2 2 0 0 1 7.4 7h9.2a2 2 0 0 1 1.9 1.3l2 5v3.2M3.5 13.5h17M5 16.5h14" /><circle cx="7.5" cy="16.8" r="1.7" /><circle cx="16.5" cy="16.8" r="1.7" /></svg>,
  dockHome: <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5" /></svg>,
  dockUser: <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6" /><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" /></svg>,
  dockCart: <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h3l2.5 11h10L21 7H7" /><circle cx="10" cy="19" r="1.2" /><circle cx="18" cy="19" r="1.2" /></svg>,
};

const makerFamilies: Record<string, Array<[string, string, number]>> = {
  'کرمان موتور': [
    ['JAC', 'جک', 7],
    ['KMC', 'کی‌ام‌سی', 0],
    ['BAC', 'بک', 0],
  ],
  'مدیران خودرو': [
    ['MVM', 'ام‌وی‌ام', Object.keys(vehicles.MVM || {}).length],
    ['FOWNIX', 'فونیکس', 12],
    ['XTRIM', 'اکستریم', 0],
  ],
};

type Panel = 'vehicle' | 'vehicleParts' | 'menu' | 'search';

export type StoreNavigationProps = {
  signedIn?: boolean;
  homePage?: boolean;
  vehicleLabel?: string;
  vehicleCount?: number;
  vehicleTrigger?: Ref<HTMLButtonElement>;
  cartCount?: number;
  onVehicleChange?: (value: { brand: string; model: string; trim: string } | null) => void;
};

export function StoreNavigation({
  signedIn: suppliedSession,
  homePage = false,
  vehicleLabel,
  vehicleCount: suppliedVehicleCount,
  vehicleTrigger,
  cartCount: suppliedCartCount,
  onVehicleChange,
}: StoreNavigationProps) {
  const shop = useOptionalShop();
  const pathname = usePathname();
  const top = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [menuTab, setMenuTab] = useState<'parts' | 'makers'>('parts');
  const [maker, setMaker] = useState('');
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [trim, setTrim] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [storedCount, setStoredCount] = useState(0);
  const activeVehicle = vehicleLabel ?? vehicle;
  const signedIn = useCustomerSession(suppliedSession);
  const vehicleCount = suppliedVehicleCount ?? storedCount;
  const cartCount = suppliedCartCount ?? shop?.cartCount ?? 0;

  useEffect(() => {
    function sync() {
      const active = garage.active();
      setVehicle(active ? garage.label(active) : '');
      setStoredCount(garage.list().length);
    }
    sync();
    window.addEventListener('cartopart:garage', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('cartopart:garage', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    const header = top.current?.closest('header');
    const outside = (event: PointerEvent) => {
      if (!header?.contains(event.target as Node)) setPanel(null);
    };
    const followLink = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a')) setPanel(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && panel) {
        setPanel(null);
        trigger.current?.focus();
      }
    };
    header?.addEventListener('click', followLink);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      header?.removeEventListener('click', followLink);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [panel]);

  function toggle(next: Panel, button: HTMLElement) {
    trigger.current = button;
    if (next === 'menu' && panel !== 'menu') {
      setMenuTab('parts');
      setMaker('');
      if (matchMedia('(max-width: 900px)').matches) {
        requestAnimationFrame(() => top.current?.closest('header')?.querySelector<HTMLButtonElement>('.ah-menu-heading button')?.focus());
      }
    }
    if (next === 'vehicle' && panel !== 'vehicle') {
      const active = garage.active();
      setBrand(active?.brand ?? '');
      setModel(active?.model ?? '');
      setTrim(active?.trim ?? '');
    }
    setPanel((current) => (current === next ? null : next));
  }

  function profile(mobile = false) {
    const content = mobile ? <>{icons.dockUser}<span>حساب من</span></> : icons.user;
    const action = mobile ? undefined : 'profile';
    return signedIn ? (
      <Link href="/account" className={mobile ? undefined : 'ah-signed'} data-header-action={action}
        aria-label={mobile ? undefined : 'حساب کاربری'} aria-current={pathname === '/account' ? 'page' : undefined}>
        {content}
      </Link>
    ) : (
      <LoginButton data-header-action={action}
        aria-label={mobile ? 'حساب من، ورود یا ثبت‌نام' : 'ورود یا ثبت‌نام'}
        onClick={() => setPanel(null)}>
        {content}
      </LoginButton>
    );
  }

  const menu = (mobile = false) => (
    <button
      type="button"
      className={mobile ? undefined : 'ah-menu'}
      aria-label={mobile ? 'منوی سایت' : 'باز کردن زیرمجموعه‌های قطعات'}
      aria-controls="ah-categories"
      aria-expanded={panel === 'menu'}
      onClick={(event) => toggle('menu', event.currentTarget)}
    >
      {mobile ? icons.dockMenu : icons.menu}
      {mobile && <span>منو</span>}
    </button>
  );
  const links = (
    <>
      <Link className={homePage ? 'ah-active' : undefined} aria-current={homePage ? 'page' : undefined} href={homePage ? '#hero' : '/'}>
        {icons.home}صفحه اصلی
      </Link>
      <Link href="/#contact">{icons.contact}ارتباط با ما</Link>
    </>
  );
  const matches = products
    .filter((product) =>
      panel === 'vehicleParts'
        ? product.vehicleBrand === brand && product.model === model
        : (product.name + ' ' + product.brand).includes(query.trim()),
    )
    .slice(0, 6);

  return (
    <>
      <div className="ah-wrap ah-top" ref={top}>
        <Link href="/" className="ah-logo">
          <picture>
            <source media="(max-width:900px)" srcSet="/account/header-logo-compact.webp" />
            <img src="/account/header-logo.webp" alt="کارتو پارت" width={559} height={120} />
          </picture>
        </Link>
        <div className="ah-search" data-vehicle-open={panel === 'vehicle'}>
          <button
            ref={vehicleTrigger}
            className="ah-vehicle"
            data-active={!!activeVehicle}
            type="button"
            aria-expanded={panel === 'vehicle'}
            aria-controls="ah-vehicles"
            onClick={(event) => toggle('vehicle', event.currentTarget)}
          >
            {icons.car}
            <span>
              <small>{activeVehicle ? 'خودروی فعال' : 'خودروی شما'}</small>
              <b>{activeVehicle || 'انتخاب خودرو'}</b>
            </span>
            {icons.chevron}
          </button>
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              if (query.trim()) {
                trigger.current = event.currentTarget.querySelector('input');
                setPanel('search');
              }
            }}
          >
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="جستجوی نام قطعه یا شماره فنی"
              placeholder="نام قطعه یا شماره فنی را وارد کنید"
            />
            <button type="submit" aria-label="جستجو">
              {icons.search}
            </button>
          </form>
          <div
            className="ah-popover ah-vehicle-panel"
            id="ah-vehicles"
            hidden={panel !== 'vehicle'}
            role="region"
            aria-labelledby="ah-vehicle-title"
          >
            <div className="ah-vehicle-heading">
              <strong id="ah-vehicle-title">انتخاب خودرو</strong>
              <small>قطعات سازگار با خودروی شما</small>
            </div>
            {activeVehicle && (
              <div className="ah-current">
                <span>خودروی فعال</span>
                <b>{activeVehicle}</b>
                <div>
                  <Link href="/#categories">مشاهده قطعات</Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (onVehicleChange) onVehicleChange(null);
                      else garage.clear();
                      setVehicle('');
                    }}
                  >
                    حذف انتخاب
                  </button>
                </div>
              </div>
            )}
            <div className="ah-selects">
              <label data-complete={!!brand}>
                <i aria-hidden="true">۱</i>
                <span>کمپانی</span>
                <select
                  value={brand}
                  onChange={(event) => {
                    setBrand(event.target.value);
                    setModel('');
                    setTrim('');
                  }}
                >
                  <option value="">انتخاب کمپانی</option>
                  {Object.keys(vehicles).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label data-complete={!!model}>
                <i aria-hidden="true">۲</i>
                <span>مدل</span>
                <select
                  disabled={!brand}
                  value={model}
                  onChange={(event) => {
                    setModel(event.target.value);
                    setTrim('');
                  }}
                >
                  <option value="">انتخاب مدل</option>
                  {Object.keys(vehicles[brand] ?? {}).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label data-complete={!!trim}>
                <i aria-hidden="true">۳</i>
                <span>نسل و تریم</span>
                <select disabled={!model} value={trim} onChange={(event) => setTrim(event.target.value)}>
                  <option value="">انتخاب نسل و تریم</option>
                  {(vehicles[brand]?.[model] ?? []).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="ah-vehicle-footer">
              <button
                type="button"
                className="ah-apply"
                disabled={!trim}
                onClick={() => {
                  if (onVehicleChange) onVehicleChange({ brand, model, trim });
                  else garage.add({ brand, model, trim });
                  setVehicle([brand, model, trim].join(' '));
                  setPanel('vehicleParts');
                  trigger.current?.focus();
                }}
              >
                اعمال خودرو و مشاهده قطعات
              </button>
              <Link href={accountPath('vehicles')}>خودروهای من</Link>
            </div>
          </div>
          {(panel === 'search' || panel === 'vehicleParts') && (
            <div className="ah-popover">
              <strong>{panel === 'vehicleParts' ? 'قطعات نمونه برای ' + vehicle : 'نتایج نمونه'}</strong>
              {matches.length ? (
                matches.map((product) => (
                  <Link key={product.name} href={'/#/search/' + encodeURIComponent(product.name)}>
                    {product.name}
                  </Link>
                ))
              ) : (
                <Link href="/#request">درخواست قطعه</Link>
              )}
            </div>
          )}
        </div>
        <div className="ah-tools" aria-label="ابزارهای کاربری">
          {profile()}
          <Link href={accountPath('vehicles')} aria-label="خودروهای من" className="ah-garage">
            {icons.garage}
            {vehicleCount > 0 && <span>{vehicleCount.toLocaleString('fa-IR')}</span>}
          </Link>
          {(
            [
              ['cart', 'سبد خرید'],
              ['favorites', 'علاقه‌مندی‌ها'],
            ] as const
          ).map(([name, label]) => !shop ? (
            <Link key={name} href={name === 'favorites' && signedIn ? accountPath('wishlist') : '/#' + name}
              className={'ah-' + name} aria-label={label}>
              {icons[name]}
            </Link>
          ) : (
            <button
              key={name}
              data-header-action={name}
              className={'ah-' + name}
              type="button"
              aria-label={name === 'cart' && cartCount ? label + ' (' + cartCount.toLocaleString('fa-IR') + ' کالا)' : label}
              onClick={() => {
                setPanel(null);
                shop.open({ kind: name });
              }}
            >
              {icons[name]}
              {name === 'cart' && cartCount > 0 && <span className="ah-cart-count" aria-hidden="true">{cartCount > 99 ? '۹۹+' : cartCount.toLocaleString('fa-IR')}</span>}
            </button>
          ))}
        </div>
      </div>
      <nav className="ah-wrap ah-nav" aria-label="منوی اصلی">
        {menu()}
        {links}
      </nav>
      <div className="ah-categories" id="ah-categories" data-section={menuTab} hidden={panel !== 'menu'}>
        <div className="ah-menu-heading">
          <strong>منوی کارتو پارت</strong>
          <button type="button" aria-label="بستن منو" onClick={() => { setPanel(null); trigger.current?.focus(); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="ah-menu-tabs" role="group" aria-label="نوع دسته‌بندی">
          <button type="button" aria-pressed={menuTab === 'parts'} onClick={() => setMenuTab('parts')}>
            انتخاب قطعات
          </button>
          <button type="button" aria-pressed={menuTab === 'makers'} onClick={() => setMenuTab('makers')}>
            خودروها و سازندگان
          </button>
        </div>
        {menuTab === 'parts' ? (
          <div aria-label="دسته‌بندی قطعات">
            {categories.map(({ name, anchor, items }) => (
              <details key={anchor} name="ah-part-category">
                <summary>
                  {name}
                  <span aria-hidden="true" />
                </summary>
                <div className="ah-subcategories">
                  <Link href={'/#' + anchor} onClick={() => setPanel(null)}>
                    مشاهده دسته‌بندی
                  </Link>
                  {items.map((item) => (
                    <Link
                      key={item.name}
                      href="/#new"
                      onClick={(event) => {
                        setPanel(null);
                        if (shop) {
                          event.preventDefault();
                          shop.open({ kind: 'results', title: item.name, items: [item] });
                        }
                      }}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </details>
            ))}
          </div>
        ) : (
          <div className="ah-makers" data-picked={!!maker}>
            <div className="ah-maker-list" aria-label="سازندگان خودرو">
              <h4>سازندگان</h4>
              {Object.entries(makerFamilies).map(([name, families]) => (
                <button
                  key={name}
                  type="button"
                  className="ah-maker"
                  aria-pressed={maker === name}
                  onClick={() => setMaker(name)}
                >
                  <span>
                    {name}
                    <small>{families.map((f) => f[0]).join(' · ')}</small>
                  </span>
                  <span aria-hidden="true">›</span>
                </button>
              ))}
            </div>
            <div className="ah-family-list" aria-label="خانواده‌ها">
              <h4>خانواده‌ها</h4>
              {maker ? (
                <>
                  <div className="ah-maker-back">
                    <button type="button" aria-label="بازگشت به سازندگان" onClick={() => setMaker('')}>
                      ›
                    </button>
                    <strong>{maker}</strong>
                  </div>
                  <div className="ah-family-grid">
                    {makerFamilies[maker].map(([name, fa, count]) => (
                      <Link
                        className="ah-family"
                        key={name}
                        href={'/#/search/' + encodeURIComponent(fa)}
                        onClick={() => setPanel(null)}
                      >
                        <span>
                          <b>{name}</b>
                          <small>
                            {fa} · {count ? count.toLocaleString('fa-IR') + ' مدل' : 'مدلی ثبت نشده'}
                          </small>
                        </span>
                        <span aria-hidden="true">←</span>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <p>یک سازنده را انتخاب کنید تا خانواده‌های خودرویی آن نمایش داده شود.</p>
              )}
            </div>
          </div>
        )}
        <nav className="ah-mobile-links" hidden={menuTab === 'makers'} aria-label="منوی اصلی موبایل">
          {links}
        </nav>
      </div>
      <nav className="ah-dock" aria-label="دسترسی سریع">
        {menu(true)}
        <Link href={accountPath('vehicles')} aria-current={pathname === accountPath('vehicles') ? 'page' : undefined}>
          {icons.dockCar}<span>خودروی من</span>
          {vehicleCount > 0 && <b>{vehicleCount.toLocaleString('fa-IR')}</b>}
        </Link>
        <Link className="ah-dock-home" href={homePage ? '#hero' : '/'} aria-current={homePage ? 'page' : undefined}>
          <i>{icons.dockHome}</i><span>خانه</span>
        </Link>
        {profile(true)}
        {shop ? (
          <button type="button" onClick={() => { setPanel(null); shop.open({ kind: 'cart' }); }}>
            {icons.dockCart}<span>سبد خرید</span>
            {cartCount > 0 && <b>{cartCount.toLocaleString('fa-IR')}</b>}
          </button>
        ) : <Link href="/#cart">{icons.dockCart}<span>سبد خرید</span></Link>}
      </nav>
    </>
  );
}
