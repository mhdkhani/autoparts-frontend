'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { products } from '../home/catalog';
import { AccountShell } from './AccountShell';
import { AccountGlyph as Icon, type Glyph } from './AccountGlyph';
import { mountAccount } from './accountDetails';
import './account.css';
import './account-theme.css';

type Section =
  | 'dashboard'
  | 'orders'
  | 'track'
  | 'addresses'
  | 'wishlist'
  | 'vehicles'
  | 'reviews'
  | 'profile';
type Counts = Record<
  'orders' | 'done' | 'ret' | 'wishlist' | 'vehicles' | 'reviews' | 'addresses',
  number
>;
type Snapshot = {
  key: Section;
  title: string;
  crumbs: { t: string; href?: string }[];
  name: string;
  initial: string;
  mobile: string;
  pct: number;
  counts: Counts;
  vehicle: string;
  joined: string;
  last: string;
  pending: string[];
  reviews: { name: string; date: string }[];
  recent: {
    code: string;
    tone: string;
    status: string;
    date: string;
    count: string;
    total: string;
    items: { name: string; qty: number }[];
  }[];
};
const navigation: [Section, string, Glyph, (keyof Counts)?][] = [
  ['dashboard', 'داشبورد', 'grid'],
  ['orders', 'سفارش‌های من', 'box', 'orders'],
  ['track', 'پیگیری سفارش', 'truck'],
  ['addresses', 'نشانی‌های من', 'pin'],
  ['wishlist', 'علاقه‌مندی‌ها', 'heart', 'wishlist'],
  ['vehicles', 'خودروهای من', 'car', 'vehicles'],
  ['reviews', 'نظرات من', 'chat', 'reviews'],
  ['profile', 'اطلاعات حساب', 'idcard'],
];
const fa = (n: number) => n.toLocaleString('fa-IR');
const href = (section: Section) => (section === 'dashboard' ? '#account' : '#account/' + section);

function Sidebar({ data, logout }: { data: Snapshot; logout: () => void }) {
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
        <a
          className="edit"
          href={href('profile')}
          aria-label="ویرایش اطلاعات حساب"
          title="ویرایش اطلاعات"
        >
          <Icon name="edit" />
        </a>
      </div>
      <nav aria-label="بخش‌های حساب کاربری">
        <ul className="cpa-nav">
          {navigation.map(([section, label, icon, key]) => (
            <li key={section}>
              <a href={href(section)} aria-current={data.key === section ? 'page' : undefined}>
                <Icon name={icon} />
                {label}
                {!!key && !!data.counts[key] && (
                  <span className="n" aria-label={'(' + fa(data.counts[key]) + ')'}>
                    {fa(data.counts[key])}
                  </span>
                )}
              </a>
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

function Thumb({ name, qty = 1 }: { name: string; qty?: number }) {
  const image = products.find((item) => item.name === name)?.image;
  return (
    <span className="cpa-thumb">
      {image ? <img src={image} alt={name} loading="lazy" /> : <Icon name="box" />}
      {qty > 1 && <em aria-label={fa(qty) + ' عدد'}>×{fa(qty)}</em>}
    </span>
  );
}
function Box({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="cpa-box">
      <div className="cpa-box-h">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
const stats: [keyof Counts, string, Glyph, string][] = [
  ['orders', 'cur', 'box', 'سفارش جاری'],
  ['done', 'done', 'check', 'تحویل‌شده'],
  ['ret', 'ret', 'ret', 'مرجوعی'],
  ['wishlist', 'fav', 'heart', 'علاقه‌مندی'],
];
type Controls = ReturnType<typeof mountAccount>;
function Overview({ data, controls }: { data: Snapshot; controls: Controls }) {
  const quick: [string, Glyph, string, string][] = [
    [href('track'), 'truck', 'پیگیری سفارش', 'با کد سفارش'],
    ['/#request', 'wrench', 'درخواست قطعه', 'استعلام از کارشناس'],
    [href('addresses'), 'pin', 'نشانی‌های من', fa(data.counts.addresses) + ' نشانی ذخیره‌شده'],
    ['/#contact', 'headset', 'پشتیبانی', '۹ تا ۲۱ همه‌روزه'],
  ];
  return (
    <>
      <section className="cpa-box">
        <div className="cpa-hello">
          <span className="cpa-ava" aria-hidden="true">
            {data.initial}
          </span>
          <div className="cpa-hello-t">
            <h1 tabIndex={-1}>{'سلام، ' + data.name}</h1>
            <p>
              عضو کارتو پارت از {data.joined} · آخرین ورود: {data.last}
            </p>
          </div>
          <div className="cpa-complete">
            <div>
              <span>تکمیل اطلاعات حساب</span>
              <b>{fa(data.pct)}٪</b>
            </div>
            <div
              className={'cpa-meter' + (data.pct === 100 ? ' full' : '')}
              role="progressbar"
              aria-valuenow={data.pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="درصد تکمیل اطلاعات حساب"
            >
              <i style={{ width: data.pct + '%' }} />
            </div>
            {data.pct < 100 ? (
              <a href={href('profile')}>تکمیل اطلاعات برای فاکتور و ارسال سریع‌تر ←</a>
            ) : (
              <span className="cpa-help">اطلاعات حساب شما کامل است.</span>
            )}
          </div>
        </div>
      </section>
      {data.pending.map((code) => (
        <div className="cpa-alert warn" key={code}>
          <Icon name="clock" />
          <div>
            <b>سفارش {code} در انتظار پرداخت است</b>برای جلوگیری از لغو خودکار، پرداخت را تا یک ساعت پس
            از ثبت انجام دهید.
          </div>
          <div className="acts">
            <button type="button" className="cpa-btn sm" onClick={() => controls.pay(code)}>
              <Icon name="card" />
              پرداخت
            </button>
            <a className="cpa-btn ghost sm" href={href('orders') + '/' + code}>
              جزئیات
            </a>
          </div>
        </div>
      ))}
      <div className="cpa-stats">
        {stats.map(([key, cls, icon, text]) => (
          <a
            key={key}
            className={'cpa-stat ' + cls}
            href={href(key === 'wishlist' ? 'wishlist' : 'orders')}
            onClick={() => controls.tab(cls)}
          >
            <i>
              <Icon name={icon} />
            </i>
            <div>
              <b>{fa(data.counts[key])}</b>
              <span>{text}</span>
            </div>
          </a>
        ))}
      </div>
      <div className="cpa-dash">
        <div>
          <Box
            title="آخرین سفارش‌ها"
            action={
              data.recent.length > 0 && (
                <a className="more" href={href('orders')}>
                  همه سفارش‌ها
                  <Icon name="chevL" />
                </a>
              )
            }
          >
            {data.recent.length ? (
              <div>
                {data.recent.map((order) => (
                  <a
                    key={order.code}
                    className="cpa-mini"
                    href={href('orders') + '/' + order.code}
                    aria-label={'سفارش ' + order.code + '، ' + order.status}
                  >
                    <div className="thumbs">
                      {order.items.map((item) => (
                        <Thumb key={item.name} {...item} />
                      ))}
                    </div>
                    <span className="code">
                      <span className="ltr" dir="ltr">
                        {order.code}
                      </span>
                    </span>
                    <span className={'cpa-chip ' + order.tone}>{order.status}</span>
                    <span className="meta">
                      {order.date} · {order.count} کالا
                    </span>
                    <span className="sum">
                      {order.total}
                      <span className="cpa-unit">تومان</span>
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <div className="cpa-empty">
                <i>
                  <Icon name="box" />
                </i>
                <b>هنوز سفارشی ثبت نکرده‌اید</b>
                <p>قطعه مورد نیازتان را پیدا کنید یا از کارشناسان ما استعلام بگیرید.</p>
                <a className="cpa-btn" href="/">
                  شروع خرید
                </a>
              </div>
            )}
          </Box>
          {data.reviews.length > 0 && (
            <Box title="منتظر نظر شما">
              <div>
                {data.reviews.map((item) => (
                  <div className="cpa-wrow" key={item.name}>
                    <Thumb name={item.name} />
                    <div>
                      <b>{item.name}</b>
                      <small>تحویل‌شده در {item.date}</small>
                    </div>
                    <button
                      type="button"
                      className="cpa-btn soft sm"
                      onClick={() => controls.review(item.name)}
                    >
                      <Icon name="star" />
                      ثبت نظر
                    </button>
                  </div>
                ))}
              </div>
            </Box>
          )}
        </div>
        <div>
          <Box title="خودروی فعال">
            <div className="cpa-box-b">
              {data.vehicle ? (
                <>
                  <div className="cpa-veh">
                    <i>
                      <Icon name="car" />
                    </i>
                    <div>
                      <b>{data.vehicle}</b>
                      <small>قطعات سازگار با این خودرو در همه صفحات مشخص می‌شود.</small>
                    </div>
                  </div>
                  <div className="cpa-form-acts" style={{ marginTop: 14 }}>
                    <a className="cpa-btn sm" href="/#categories">
                      <Icon name="search" />
                      قطعات سازگار
                    </a>
                    <a className="cpa-btn ghost sm" href={href('vehicles')}>
                      مدیریت خودروها
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <p>هنوز خودرویی ثبت نکرده‌اید. با ثبت خودرو فقط قطعات سازگار را می‌بینید.</p>
                  <a className="cpa-btn sm" href={href('vehicles')}>
                    <Icon name="plus" />
                    افزودن خودرو
                  </a>
                </>
              )}
            </div>
          </Box>
          <Box title="دسترسی سریع">
            <div className="cpa-box-b cpa-quick">
              {quick.map(([url, icon, text, hint]) => (
                <a key={url} href={url}>
                  <Icon name={icon} />
                  {text}
                  <small>{hint}</small>
                </a>
              ))}
            </div>
          </Box>
        </div>
      </div>
    </>
  );
}

export function Dashboard() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [notice, setNotice] = useState('');
  const panel = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    controls = useRef<Controls | null>(null);
  useEffect(() => {
    let timer: number;
    controls.current = mountAccount(panel.current, dialog.current, setData, (message: string) => {
      setNotice(message);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setNotice(''), 2600);
    });
    return () => {
      controls.current?.dispose();
      window.clearTimeout(timer);
    };
  }, []);
  const crumbs = data?.crumbs.slice(0, -1).map((item) => (
    <Fragment key={item.t}>
      <a href={item.href}>{item.t}</a>
      <span aria-hidden="true">‹</span>
    </Fragment>
  ));
  return (
    <AccountShell
      signedIn
      title={data?.crumbs.at(-1)?.t || 'حساب کاربری'}
      vehicleLabel={data?.vehicle}
      vehicleCount={data?.counts.vehicles}
      breadcrumbs={crumbs}
    >
      <main className="cpa" data-page={data?.key || 'dashboard'} aria-busy={!data}>
        <div className="wrap">
          <div className="cpa-layout">
            {data && <Sidebar data={data} logout={() => controls.current?.logout()} />}
            <div className="cpa-main">
              {data?.key === 'dashboard' && controls.current && (
                <Overview data={data} controls={controls.current} />
              )}
              <div className="cpa-detail-view" ref={panel} hidden={!data || data.key === 'dashboard'} />
            </div>
          </div>
        </div>
        <dialog
          ref={dialog}
          className="cpa-dlg"
          aria-labelledby="cpa-dlg-t"
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        />
        <div role="status" className="cpa-notice" hidden={!notice}>
          {notice}
        </div>
      </main>
    </AccountShell>
  );
}
