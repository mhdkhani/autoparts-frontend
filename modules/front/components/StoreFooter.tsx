'use client';

import { useState } from 'react';
import Link from 'next/link';
import { accountPath } from '../account/accountRoutes';
import { useOptionalShop } from '../home/Shop';
import './store-footer.css';

const companyLinks = ['درباره ما', 'تماس با ما', 'فروشگاه‌ها و محل فروشگاه', 'سؤالات متداول'];
const quickLinks = ['قوانین و مقررات', 'حریم خصوصی', 'علاقه‌مندی‌ها', 'مقایسه محصولات', 'پیگیری سفارش'];

export function StoreFooter({ homePage = false, compact = false }: { homePage?: boolean; compact?: boolean }) {
  const [notice, setNotice] = useState('');
  const shop = useOptionalShop();

  function announce(message: string) {
    if (shop) shop.notify(message);
    else setNotice(message);
  }

  function action(label: string, text = label, id?: string) {
    if (label === 'پیگیری سفارش' || (!homePage && label === 'علاقه‌مندی‌ها')) {
      const section = label === 'پیگیری سفارش' ? 'track' : 'wishlist';
      return <Link key={label} href={accountPath(section)}>{text}</Link>;
    }

    return (
      <button key={label} id={id} type="button" className="footer-action"
        onClick={() => label === 'علاقه‌مندی‌ها' && shop ? shop.open({ kind: 'favorites' }) : announce(label + ' — مسیر نمایشی')}>
        {text}
      </button>
    );
  }

  return (
    <footer id="footer" className={compact ? 'rq-footer' : 'store-footer'} dir="rtl">
      <div className="wrap">
        {compact ? '© کارتو پارت — تأمین تخصصی قطعات خودروهای وارداتی' : <>
        <div className="footgrid">
          <div>
            <a className="brand" href={homePage ? '#hero' : '/'}>
              <img src="/account/header-logo.webp" width={559} height={120} alt="کارتو پارت" />
            </a>
            <p>تأمین تخصصی قطعات خودروهای وارداتی</p>
            {action('تماس با ما', '☎ تماس با ما', 'contact')}
            {action('واتساپ', '◉ پیام در واتساپ', 'whatsapp-contact')}
            {action('ارسال پیام', '✉ ارسال پیام')}
          </div>
          <div id="about">
            <h3>شرکت ما</h3>
            {companyLinks.map(label => action(label === 'فروشگاه‌ها و محل فروشگاه' ? 'فروشگاه‌ها' : label, label))}
          </div>
          <div>
            <h3>پیوندهای سریع</h3>
            {quickLinks.map(label => action(label))}
          </div>
          <div>
            <h3>ثبت‌نام در خبرنامه</h3>
            <p>تازه‌ترین محصولات و مقالات تخصصی</p>
            <form className="newsletter" onSubmit={event => {
              event.preventDefault();
              announce('خبرنامه آزمایشی — بدون ارسال اطلاعات');
            }}>
              <input type="email" autoComplete="email" aria-label="ایمیل خبرنامه" placeholder="ایمیل خود را وارد کنید" required />
              <button type="submit" aria-label="ثبت‌نام در خبرنامه">←</button>
            </form>
            {action('شبکه‌های اجتماعی', 'اینستاگرام　تلگرام　یوتیوب')}
          </div>
        </div>
        <div className="trust-reserve" aria-labelledby="trust-reserve-title">
          <div>
            <h3 id="trust-reserve-title">نمادهای اعتماد و مجوزهای الکترونیکی</h3>
            <p>جایگاه اختصاصی نمایش نمادهای رسمی</p>
          </div>
          <div className="trust-slots" aria-hidden="true">
            <div className="trust-slot" />
            <div className="trust-slot" />
          </div>
        </div>
        <div className="bottom">
          <span>© کارتو پارت — تمامی حقوق محفوظ است.</span>
          <a href={homePage ? '#hero' : '#'}>بازگشت به بالا ↑</a>
        </div>
        {!shop && <div className="footer-notice" role="status">{notice}</div>}
        </>}
      </div>
    </footer>
  );
}
