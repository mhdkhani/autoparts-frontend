import { StoreHeader } from '../components/StoreHeader';
import { StoreFooter } from '../components/StoreFooter';
import { categories } from '../home/catalog';
import { RetryActions, StatusSearch } from './StatusActions';
import './status.css';

const pages = {
  404: {
    heading: 'صفحه موردنظر پیدا نشد!',
    lead: 'ممکن است آدرس اشتباه باشد یا این صفحه دیگر در دسترس نباشد.',
  },
  500: {
    heading: 'مشکلی در پردازش درخواست شما پیش آمده است.',
    lead: 'در حال حاضر امکان انجام درخواست وجود ندارد. لطفاً کمی بعد دوباره تلاش کنید.',
  },
};

function HomeLink({ secondary = false }: { secondary?: boolean }) {
  return (
    <a className={secondary ? 'btn outline' : 'btn'} href="/">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
      </svg>
      بازگشت به صفحه اصلی
    </a>
  );
}

function NotFoundContent() {
  return (
    <div className="wrap sp-layout">
      <div>
        <section className="sp-block" aria-labelledby="h-cats">
          <div className="sp-h2">
            <h2 id="h-cats">دسته‌بندی قطعات</h2>
            <a href="/#categories">همه دسته‌بندی‌ها ←</a>
          </div>
          <div className="sp-cats">
            {categories.map(({ anchor, name }, index) => (
              <a key={anchor} className="sp-cat" href={'/#' + anchor}>
                <span>
                  <small>{`CATEGORY / ${String(index + 1).padStart(2, '0')}`}</small>
                  <b>{name}</b>
                </span>
                <span className="go" aria-hidden="true">
                  ←
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="sp-block" aria-labelledby="h-quick">
          <div className="sp-h2">
            <h2 id="h-quick">دسترسی سریع</h2>
          </div>
          <div className="sp-quick">
            <a href="/guide">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
                <path d="M5 17a3 3 0 0 1 3-3h9" />
              </svg>
              <span>
                <b>راهنمای خرید</b>
                <span>انتخاب قطعه درست قبل از خرید</span>
              </span>
            </a>
            <a href="/Estelam.html?src=404#trackCode">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span>
                <b>پیگیری درخواست</b>
                <span>با کد پیگیری و شماره تماس</span>
              </span>
            </a>
            <a href="/#articles">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="3" />
                <path d="M17 5a9 9 0 0 1 3 5" />
              </svg>
              <span>
                <b>کارتو مگ</b>
                <span>مقالات آموزش و نگهداری</span>
              </span>
            </a>
          </div>
        </section>
      </div>
      <aside className="sp-side" aria-label="درخواست قطعه و پشتیبانی">
        <section className="rq-card" aria-labelledby="side-req">
          <div className="label">PART REQUEST</div>
          <h2 id="side-req">قطعه را پیدا نمی‌کنید؟</h2>
          <p>
            نام، شماره فنی یا عکس قطعه را بفرستید؛ کارشناسان کارتو پارت قطعه سازگار با خودروی شما را پیدا
            می‌کنند و قیمت را اعلام می‌کنند.
          </p>
          <a className="btn" href="/#request">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.2-1.8h5.4L15.9 6h1.6A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z" />
              <circle cx="12" cy="12.4" r="3.3" />
            </svg>
            ثبت درخواست استعلام
          </a>
          <div className="sp-phone">
            <span>
              <svg
                style={{ width: '18px', height: '18px', color: 'var(--red)' }}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" />
              </svg>{' '}
              پشتیبانی
            </span>
            <a href="tel:+982112345678">
              <b>۰۲۱-۱۲۳۴ ۵۶۷۸</b>
            </a>
          </div>
        </section>
      </aside>
    </div>
  );
}

function ServerErrorContent({ requestId }: { requestId?: string }) {
  return (
    <div className="wrap sp-layout" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
      <section className="rq-card" aria-labelledby="h-what">
        <h2 id="h-what" style={{ fontSize: '17px', fontWeight: '800', marginBottom: '8px' }}>
          چه کاری می‌توانید انجام دهید؟
        </h2>
        <ul className="rq-tips">
          <li>
            <b>چند ثانیه صبر کنید</b> و دکمه «تلاش مجدد» را بزنید؛ این خطا معمولاً موقت است.
          </li>
          <li>
            اطلاعات فرمی که ارسال کرده‌اید ممکن است ثبت نشده باشد؛ پیش از ارسال دوباره، <b>کد پیگیری</b> را
            بررسی کنید.
          </li>
          <li>
            اگر مشکل ادامه داشت، با پشتیبانی تماس بگیرید و <b>کد خطا</b> را اعلام کنید.
          </li>
        </ul>
      </section>
      <section className="rq-card" aria-labelledby="h-sup">
        <h2 id="h-sup" style={{ fontSize: '17px', fontWeight: '800', marginBottom: '8px' }}>
          ارتباط با پشتیبانی
        </h2>
        <p style={{ fontSize: '13.5px', color: 'var(--muted)' }}>
          کارشناسان پشتیبانی در ساعات کاری پاسخگو هستند.
        </p>
        <div className="sp-phone">
          <span>تلفن پشتیبانی</span>
          <a href="tel:+982112345678">
            <b>۰۲۱-۱۲۳۴ ۵۶۷۸</b>
          </a>
        </div>
        {requestId && /^[A-Z0-9]{6,20}$/.test(requestId) && (
          <p className="sp-ref" id="sp-ref">
            کد خطا: <code dir="ltr">{requestId}</code>
          </p>
        )}
      </section>
    </div>
  );
}

export function StatusPage({ code, requestId }: { code: 404 | 500; requestId?: string }) {
  const missing = code === 404;
  const page = pages[code];
  return (
    <div className="store-status" lang="fa" dir="rtl">
      <a className="skip" href="#main">
        رفتن به محتوای اصلی
      </a>
      <StoreHeader variant="error" />
      <main id="main">
        <section className="rq-intro sp-intro">
          <div className="wrap">
            <div>
              {missing && (
                <nav className="rq-crumb" aria-label="مسیر صفحه">
                  <a href="/">خانه</a>
                  <span aria-hidden="true">‹</span>
                  <b aria-current="page">صفحه پیدا نشد</b>
                </nav>
              )}
              <div className="label">ERROR {code}</div>
              <p className="rq-eyebrow">{missing ? 'خطای ۴۰۴' : 'خطای ۵۰۰'}</p>
              <h1>{page.heading}</h1>
              <p className="rq-lead">{page.lead}</p>
              {missing ? (
                <>
                  <StatusSearch />
                  <p className="sp-hint">
                    مثال: لنت ترمز جلو — یا شماره فنی مانند <bdi>58101-2SA00</bdi>
                  </p>
                  <div className="sp-actions">
                    <HomeLink />
                    <a className="btn outline" href="/#categories">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="4" y="4" width="7" height="7" rx="1.5" />
                        <rect x="13" y="4" width="7" height="7" rx="1.5" />
                        <rect x="4" y="13" width="7" height="7" rx="1.5" />
                        <rect x="13" y="13" width="7" height="7" rx="1.5" />
                      </svg>
                      دسته‌بندی قطعات
                    </a>
                    <a className="btn outline" href="/#/vehicle">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 16V12l2-5h10l2 5v4" />
                        <path d="M3 16h18v3H3z" />
                        <circle cx="7.5" cy="16" r="1.5" />
                        <circle cx="16.5" cy="16" r="1.5" />
                      </svg>
                      انتخاب خودرو
                    </a>
                  </div>
                </>
              ) : (
                <RetryActions>
                  <HomeLink secondary />
                </RetryActions>
              )}
            </div>
            <div className="sp-code" aria-hidden="true">
              <b>
                {missing ? '4' : '5'}
                <i>0</i>
                {missing ? '4' : '0'}
              </b>
              <small>{missing ? 'PAGE NOT FOUND' : 'SERVER ERROR'}</small>
            </div>
          </div>
        </section>
        {missing ? <NotFoundContent /> : <ServerErrorContent requestId={requestId} />}
      </main>
      <StoreFooter compact />
    </div>
  );
}
