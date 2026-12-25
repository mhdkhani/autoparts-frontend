'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AccountSidebar, type AccountSidebarData } from './AccountSidebar';
import { accountPath, matchAccountRoute, type AccountRoute } from './accountRoutes';
import { products } from '../home/catalog';
import { AccountShell } from './AccountShell';
import { AccountGlyph as Icon, type Glyph } from './AccountGlyph';
import type { AccountCustomer } from './session';
import { watchCustomerSession } from './useCustomerSession';
import { mountAccount } from './accountDetails';
import './account.css';
import './account-theme.css';

type Counts = Record<
  'orders' | 'done' | 'ret' | 'wishlist' | 'vehicles' | 'reviews' | 'addresses',
  number
>;
type Snapshot = AccountSidebarData & {
  title: string;
  crumbs: { t: string; href?: string }[];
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
const fa = (n: number) => n.toLocaleString('fa-IR');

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
function CustomerProfile({ customer }: { customer: AccountCustomer }) {
  const unknown = 'ثبت نشده';
  const date = (value: string | null | undefined, dateOnly = false) => {
    if (!value) return unknown;
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'long',
      timeStyle: dateOnly ? undefined : 'short',
      timeZone: dateOnly ? 'UTC' : 'Asia/Tehran',
    }).format(new Date(value));
  };
  const method = { password: 'رمز عبور', otp: 'کد یک‌بارمصرف' };
  const row = (label: string, value: string | null, dir?: 'ltr') => (
    <div className="cpa-prow">
      <div className="k"><small>{label}</small><b><bdi dir={value ? dir : undefined}>{value || unknown}</bdi></b></div>
    </div>
  );
  return <>
    <Link className="cpa-back" href={accountPath('dashboard')}><span aria-hidden="true">‹</span> حساب کاربری</Link>
    <div className="cpa-head"><h1 tabIndex={-1}>اطلاعات حساب</h1></div>
    <Box title="اطلاعات شخصی">
      <div className="cpa-box-b">
        {row('نام', customer.firstName)}
        {row('نام خانوادگی', customer.lastName)}
        {row('تاریخ تولد', date(customer.birthDate, true))}
      </div>
    </Box>
    <Box title="اطلاعات تماس">
      <div className="cpa-box-b">
        {row('شماره موبایل', customer.mobile, 'ltr')}
        {row('ایمیل', customer.email, 'ltr')}
      </div>
    </Box>
    <Box title="امنیت و ورود">
      <div className="cpa-box-b">
        {row('روش ورود', customer.methodLogin ? method[customer.methodLogin] : null)}
        {row('تأیید شماره موبایل', customer.mobileVerifiedAt ? date(customer.mobileVerifiedAt) : 'تأیید نشده')}
        {row('تاریخ عضویت', date(customer.createdAt))}
        {row('آخرین ورود', date(customer.lastLoginAt))}
      </div>
    </Box>
  </>;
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
    [accountPath('track'), 'truck', 'پیگیری سفارش', 'با کد سفارش'],
    ['/#request', 'wrench', 'درخواست قطعه', 'استعلام از کارشناس'],
    [accountPath('addresses'), 'pin', 'نشانی‌های من', fa(data.counts.addresses) + ' نشانی ذخیره‌شده'],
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
              <Link href={accountPath('profile')}>مشاهده‌ی اطلاعات حساب ←</Link>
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
            <Link className="cpa-btn ghost sm" href={accountPath('orders', code)}>
              جزئیات
            </Link>
          </div>
        </div>
      ))}
      <div className="cpa-stats">
        {stats.map(([key, cls, icon, text]) => (
          <Link
            key={key}
            className={'cpa-stat ' + cls}
            href={key === 'wishlist' ? accountPath('wishlist') : accountPath('orders') + '?tab=' + cls}
          >
            <i>
              <Icon name={icon} />
            </i>
            <div>
              <b>{fa(data.counts[key])}</b>
              <span>{text}</span>
            </div>
          </Link>
        ))}
      </div>
      <div className="cpa-dash">
        <div>
          <Box
            title="آخرین سفارش‌ها"
            action={
              data.recent.length > 0 && (
                <Link className="more" href={accountPath('orders')}>
                  همه سفارش‌ها
                  <Icon name="chevL" />
                </Link>
              )
            }
          >
            {data.recent.length ? (
              <div>
                {data.recent.map((order) => (
                  <Link
                    key={order.code}
                    className="cpa-mini"
                    href={accountPath('orders', order.code)}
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
                  </Link>
                ))}
              </div>
            ) : (
              <div className="cpa-empty">
                <i>
                  <Icon name="box" />
                </i>
                <b>هنوز سفارشی ثبت نکرده‌اید</b>
                <p>قطعه مورد نیازتان را پیدا کنید یا از کارشناسان ما استعلام بگیرید.</p>
                <Link className="cpa-btn" href="/">
                  شروع خرید
                </Link>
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
                    <Link className="cpa-btn sm" href="/#categories">
                      <Icon name="search" />
                      قطعات سازگار
                    </Link>
                    <Link className="cpa-btn ghost sm" href={accountPath('vehicles')}>
                      مدیریت خودروها
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <p>هنوز خودرویی ثبت نکرده‌اید. با ثبت خودرو فقط قطعات سازگار را می‌بینید.</p>
                  <Link className="cpa-btn sm" href={accountPath('vehicles')}>
                    <Icon name="plus" />
                    افزودن خودرو
                  </Link>
                </>
              )}
            </div>
          </Box>
          <Box title="دسترسی سریع">
            <div className="cpa-box-b cpa-quick">
              {quick.map(([url, icon, text, hint]) => (
                <Link key={url} href={url}>
                  <Icon name={icon} />
                  {text}
                  <small>{hint}</small>
                </Link>
              ))}
            </div>
          </Box>
        </div>
      </div>
    </>
  );
}

export function Dashboard({ section, code = '', customer }: AccountRoute & { customer: AccountCustomer }) {
  const router = useRouter();
  const [data, setData] = useState<Snapshot | null>(null);
  const [notice, setNotice] = useState('');
  const panel = useRef<HTMLDivElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    controls = useRef<Controls | null>(null);
  useEffect(() => watchCustomerSession(id => {
    if (id === null) window.location.replace('/');
    else if (id !== customer.id) window.location.reload();
  }, false), [customer.id]);

  useEffect(() => {
    if (section === 'dashboard' && /^#account(?:\/|$)/.test(window.location.hash)) {
      const fragment = window.location.hash.slice('#account'.length).replace(/^\/|\/$/g, '');
      let segments: string[] = [];
      try {
        segments = fragment ? fragment.split('/').map(decodeURIComponent) : [];
      } catch {
        segments = [];
      }
      const legacy = matchAccountRoute(segments);
      if (legacy && legacy.section !== 'dashboard') {
        router.replace(accountPath(legacy.section, legacy.code));
        return;
      }
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
    let timer: number;
    controls.current = mountAccount(customer, section, code, router.push, panel.current, dialog.current, setData, (message: string) => {
      setNotice(message);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setNotice(''), 2600);
    });
    return () => {
      controls.current?.dispose();
      window.clearTimeout(timer);
    };
  }, [customer, section, code, router]);
  const crumbs = data?.crumbs.slice(0, -1).map((item) => (
    <Fragment key={item.t}>
      {item.href ? <Link href={item.href}>{item.t}</Link> : item.t}
      <span aria-hidden="true">‹</span>
    </Fragment>
  ));
  return (
    <AccountShell
      signedIn
      title={data?.crumbs.at(-1)?.t || (section === 'profile' ? 'اطلاعات حساب' : 'حساب کاربری')}
      vehicleLabel={data?.vehicle}
      vehicleCount={data?.counts.vehicles}
      breadcrumbs={crumbs}
    >
      <main className="cpa" data-page={section} aria-busy={!data}>
        <div className="wrap">
          <div className="cpa-layout">
            {data && <AccountSidebar data={data} logout={() => controls.current?.logout()} />}
            <div className="cpa-main">
              {data?.key === 'dashboard' && controls.current && (
                <Overview data={data} controls={controls.current} />
              )}
              {section === 'profile' && <CustomerProfile customer={customer} />}
              <div className="cpa-detail-view" ref={panel} hidden={!data || section === 'dashboard' || section === 'profile'} />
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
