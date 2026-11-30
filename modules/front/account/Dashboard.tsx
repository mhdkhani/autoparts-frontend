import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { products } from '../home/catalog';
import { AccountIcon, AccountShell } from './AccountShell';
import './account.css';

type IconName = ComponentProps<typeof AccountIcon>['name'];

const navigation: { id: string; title: string; icon: IconName; count?: string }[] = [
  { id: 'dashboard', title: 'داشبورد', icon: 'grid' },
  { id: 'orders', title: 'سفارش‌های من', icon: 'box', count: '۳' },
  { id: 'tracking', title: 'پیگیری سفارش', icon: 'truck' },
  { id: 'addresses', title: 'نشانی‌های من', icon: 'pin' },
  { id: 'wishlist', title: 'علاقه‌مندی‌ها', icon: 'heart', count: '۳' },
  { id: 'vehicles', title: 'خودروهای من', icon: 'car', count: '۲' },
  { id: 'reviews', title: 'نظرات من', icon: 'chat', count: '۲' },
  { id: 'profile', title: 'اطلاعات حساب', icon: 'profile' },
];

const orders = [
  { code: 'CP-1405-0930', status: 'در انتظار پرداخت', tone: 'warning', items: '۱ کالا', total: '۵٬۱۸۰٬۰۰۰', parts: ['پمپ بنزین'] },
  { code: 'CP-1405-0877', status: 'در حال پردازش', tone: 'info', items: '۱ کالا', total: '۹٬۵۸۰٬۰۰۰', parts: ['رادیاتور'] },
  { code: 'CP-1405-0921', status: 'ارسال شده', tone: 'success', items: '۳ کالا', total: '۱۲٬۶۴۰٬۰۰۰', parts: ['دیسک ترمز جلو', 'سنسور اکسیژن'] },
];

function PartThumbnail({ part, decorative = false }: { part: string; decorative?: boolean }) {
  const image = products.find(product => product.name === part)?.image;
  return <i className="account-part">{image ? <img src={image} alt={decorative ? '' : part} width={38} height={38} /> : <AccountIcon name="box" />}</i>;
}

function AccountBox({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return <section id={id} className="account-box"><h2>{title}</h2>{children}</section>;
}

function DashboardSidebar() {
  return (
    <aside className="account-box account-sidebar" aria-label="منوی حساب کاربری">
      <div className="account-customer">
        <span className="account-avatar" aria-hidden="true">ع</span>
        <div><strong>علی رضایی</strong><small><bdi>۰۹۳۵ ۱۲۳ ۴۵۶۷</bdi></small></div>
      </div>
      <nav aria-label="بخش‌های حساب کاربری">
        <ul>
          {navigation.map(({ id, icon, title, count }) => <li key={id}>
            {id === 'dashboard' || id === 'orders' || id === 'vehicles' ? (
              <a href={'#' + id} aria-current={id === 'dashboard' ? 'page' : undefined}>
                <AccountIcon name={icon} />{title}{count && <b>{count}</b>}
              </a>
            ) : <span><AccountIcon name={icon} />{title}{count && <b>{count}</b>}</span>}
          </li>)}
          <li className="account-signout"><Link href="/login"><AccountIcon name="logout" />خروج از پیش‌نمایش</Link></li>
        </ul>
      </nav>
    </aside>
  );
}

export function Dashboard() {
  const stats: { icon: IconName; count: string; text: string; tone: string }[] = [
    { icon: 'box', count: '۳', text: 'سفارش جاری', tone: 'info' },
    { icon: 'check', count: '۲', text: 'تحویل‌شده', tone: 'success' },
    { icon: 'return', count: '۱', text: 'مرجوعی', tone: 'neutral' },
    { icon: 'heart', count: '۳', text: 'علاقه‌مندی', tone: 'accent' },
  ];

  return (
    <AccountShell title="حساب کاربری" signedIn>
      <main id="dashboard" className="account-wrap account-dashboard">
        <DashboardSidebar />
        <div className="account-dashboard-main">
          <section className="account-box account-hello">
            <span className="account-avatar" aria-hidden="true">ع</span>
            <div><h1>سلام، علی رضایی</h1><p>پیش‌نمایش حساب کاربری با داده‌های نمونه</p></div>
            <div className="account-progress">
              <label htmlFor="account-progress">تکمیل اطلاعات حساب <b>۵۰٪</b></label>
              <progress id="account-progress" value={50} max={100} />
              <small>تکمیل اطلاعات برای فاکتور و ارسال سریع‌تر</small>
            </div>
          </section>
          <div className="account-payment">
            <AccountIcon name="clock" />
            <div><strong>سفارش <bdi>CP-1405-0930</bdi> در انتظار پرداخت است</strong><p>برای جلوگیری از لغو خودکار، پرداخت را تا یک ساعت پس از ثبت انجام دهید.</p></div>
            <a href="#orders" className="account-outline">مشاهده سفارش‌ها</a>
          </div>
          <div className="account-stats">
            {stats.map(({ icon, count, text, tone }) => <div key={icon} className={'account-box account-stat ' + tone}>
              <i><AccountIcon name={icon} /></i><div><strong>{count}</strong><small>{text}</small></div>
            </div>)}
          </div>
          <div className="account-dashboard-columns">
            <div>
              <AccountBox id="orders" title="آخرین سفارش‌ها">
                <ul className="account-order-list">
                  {orders.map(({ code, status, tone, items, total, parts }) => <li key={code}>
                    <div className="account-order-parts">{parts.map(part => <PartThumbnail key={part} part={part} />)}</div>
                    <bdi>{code}</bdi>
                    <span className={'account-chip ' + tone}>{status}</span>
                    <small>{items}</small>
                    <strong>{total} <small>تومان</small></strong>
                  </li>)}
                </ul>
              </AccountBox>
              <AccountBox title="منتظر نظر شما">
                <ul className="account-review-list">
                  {['پمپ بنزین', 'کمپرسور کولر'].map(part => <li key={part}><PartThumbnail part={part} decorative /><div><strong>{part}</strong><small>تحویل‌شده</small></div></li>)}
                </ul>
              </AccountBox>
            </div>
            <div>
              <AccountBox id="vehicles" title="خودروی فعال">
                <div className="account-vehicle">
                  <i><AccountIcon name="car" /></i>
                  <div><strong>هیوندای توسان <bdi>ix35</bdi></strong><small>قطعات سازگار با این خودرو در همه صفحات مشخص می‌شود.</small></div>
                </div>
                <div className="account-box-actions"><Link className="account-outline" href="/#categories"><AccountIcon name="search" />دسته‌بندی قطعات</Link></div>
              </AccountBox>
              <AccountBox title="دسترسی سریع">
                <ul className="account-quick">
                  <li><i><AccountIcon name="truck" /></i>پیگیری سفارش<small>با کد سفارش</small></li>
                  <li><Link href="/#request"><i><AccountIcon name="search" /></i>درخواست قطعه<small>استعلام از کارشناس</small></Link></li>
                  <li><i><AccountIcon name="pin" /></i>نشانی‌های من<small>۲ نشانی ذخیره‌شده</small></li>
                  <li><Link href="/#footer"><i><AccountIcon name="headset" /></i>پشتیبانی<small>۹ تا ۲۱ همه‌روزه</small></Link></li>
                </ul>
              </AccountBox>
            </div>
          </div>
        </div>
      </main>
    </AccountShell>
  );
}
