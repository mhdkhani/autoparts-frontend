'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type Ref } from 'react';
import { categories, products, vehicles } from '../home/catalog';
import { useOptionalShop } from '../home/Shop';
import { accountPath } from '../account/accountRoutes';
import { garage } from '../account/previewStore';

// Header icons from the supplied account template.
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
      <circle cx="12" cy="8" r="3.4" />
      <path d="M4.8 20v-2a7.2 7.2 0 0 1 14.4 0v2Z" />
    </svg>
  ),
  garage: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 19v-4.5l1.7-3.6c.2-.5.7-.8 1.3-.8h6.7c.4 0 .8.2 1.1.5l2.6 3.2c.9.2 1.6 1 1.6 2V19" />
      <path d="M3 19h1.2M7.8 19h6.4M17.8 19H19" />
      <circle cx="6" cy="19" r="1.8" />
      <circle cx="16" cy="19" r="1.8" />
      <path d="M18.5 3v6M15.5 6h6" />
    </svg>
  ),
  cart: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 4h3l2.5 11h10L21 7H7" />
      <circle cx="10" cy="19" r="1.2" />
      <circle cx="18" cy="19" r="1.2" />
    </svg>
  ),
  favorites: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M20.8 8.8c0 4.4-8.8 10-8.8 10S3.2 13.2 3.2 8.8a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" />
    </svg>
  ),
  menu: (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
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

type Panel = 'vehicle' | 'vehicleParts' | 'menu' | 'search' | 'cart' | 'favorites';

export type StoreNavigationProps = {
  signedIn?: boolean;
  homePage?: boolean;
  vehicleLabel?: string;
  vehicleCount?: number;
  vehicleTrigger?: Ref<HTMLButtonElement>;
  cartCount?: number;
  mobileMenuTrigger?: Ref<HTMLButtonElement>;
  onVehicleChange?: (value: { brand: string; model: string; trim: string } | null) => void;
};

export function StoreNavigation({
  signedIn = false,
  homePage = false,
  vehicleLabel = '',
  vehicleCount = 0,
  vehicleTrigger,
  cartCount = 0,
  mobileMenuTrigger,
  onVehicleChange,
}: StoreNavigationProps) {
  const shop = useOptionalShop();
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
  const activeVehicle = signedIn || onVehicleChange ? vehicleLabel : vehicle;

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
    }
    setPanel((current) => (current === next ? null : next));
  }

  const menu = (mobile = false) => (
    <button
      type="button"
      ref={mobile ? mobileMenuTrigger : undefined}
      className={'ah-menu' + (mobile ? ' ah-mobile' : '')}
      aria-label={mobile ? 'منوی سایت' : 'باز کردن زیرمجموعه‌های قطعات'}
      aria-controls="ah-categories"
      aria-expanded={panel === 'menu'}
      onClick={(event) => toggle('menu', event.currentTarget)}
    >
      {icons.menu}
    </button>
  );
  const links = (
    <>
      <Link className="ah-active" href="/">
        صفحه اصلی
      </Link>
      <Link href="/#contact">ارتباط با ما</Link>
      {homePage && (
        <>
          <Link className="category-jump" href="/#categories">
            دسته‌بندی قطعات
          </Link>
          <Link href="/#request">درخواست قطعه</Link>
          <Link href="/#hero">برندهای خودرو</Link>
          <Link href="/#request">راهنمای خرید</Link>
          <Link href="/#articles">مقالات و آموزش</Link>
        </>
      )}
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
                      else if (signedIn) garage.clear();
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
                  else if (signedIn) garage.add({ brand, model, trim });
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
                  <Link key={product.name} href="/#new">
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
          <Link
            className={signedIn ? 'ah-signed' : undefined}
            data-header-action="profile"
            href={signedIn ? '/account' : '/login'}
            aria-label={signedIn ? 'حساب کاربری' : 'ورود یا ثبت‌نام'}
          >
            {icons.user}
          </Link>
          <Link href={accountPath('vehicles')} aria-label="خودروهای من" className="ah-garage">
            {icons.garage}
            {vehicleCount > 0 && <span>{vehicleCount.toLocaleString('fa-IR')}</span>}
          </Link>
          {(
            [
              ['cart', 'سبد خرید'],
              ['favorites', 'علاقه‌مندی‌ها'],
            ] as const
          ).map(([name, label]) => signedIn && !shop && name === 'favorites' ? (
            <Link key={name} href={accountPath('wishlist')} className="ah-favorites" aria-label={label}>
              {icons.favorites}
            </Link>
          ) : (
            <button
              key={name}
              data-header-action={name}
              className={'ah-' + name}
              type="button"
              aria-label={name === 'cart' && cartCount ? label + ' (' + cartCount.toLocaleString('fa-IR') + ' کالا)' : label}
              aria-expanded={panel === name}
              onClick={(event) => {
                if (shop) shop.open({ kind: name });
                else toggle(name, event.currentTarget);
              }}
            >
              {icons[name]}
              {name === 'cart' && cartCount > 0 && <span className="ah-cart-count" aria-hidden="true">{cartCount > 99 ? '۹۹+' : cartCount.toLocaleString('fa-IR')}</span>}
            </button>
          ))}
          {(panel === 'cart' || panel === 'favorites') && (
            <div className="ah-popover">
              <strong>{panel === 'cart' ? 'سبد خرید' : 'علاقه‌مندی‌ها'}</strong>
              <Link href="/#new">مشاهده قطعات فروشگاه</Link>
            </div>
          )}
        </div>
        {menu(true)}
      </div>
      <nav className="ah-wrap ah-nav" aria-label="منوی اصلی">
        {menu()}
        {links}
      </nav>
      <div className="ah-categories" id="ah-categories" data-section={menuTab} hidden={panel !== 'menu'}>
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
                        href="/#categories"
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
    </>
  );
}
