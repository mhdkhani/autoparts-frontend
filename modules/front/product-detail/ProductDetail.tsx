'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AccountGlyph as Icon, type Glyph } from '../account/AccountGlyph';
import { garage, readStore, writeStore } from '../account/previewStore';
import { StoreHeader } from '../components/StoreHeader';
import { StoreFooter } from '../components/StoreFooter';
import { Shop, useShop } from '../home/Shop';
import { brakePads, fitLabel, partPath, questions, sections, specifications, titleOf, vehicle, type BrakePad } from './sample';
import '../account/account.css';
import '../account/account-theme.css';
import './product-detail.css';

const numberFormat = new Intl.NumberFormat('fa-IR');
const imageOf = (pad: BrakePad) => '/product/brake-pad-' + (pad.rear ? 'rear' : 'front') + '.svg';
const sampleCatalog = brakePads.map(pad => ({ name: titleOf(pad), brand: pad.brand, image: imageOf(pad) }));
type Vehicle = Pick<typeof vehicle, 'brand' | 'model' | 'trim'> & { year?: string };

function currentPart() {
  const number = new URLSearchParams(location.search).get('part');
  return brakePads.find(pad => pad.number === number) ?? brakePads[0];
}
function watchLocation(refresh: () => void) {
  window.addEventListener('popstate', refresh);
  return () => window.removeEventListener('popstate', refresh);
}

function Price({ pad }: { pad: BrakePad }) {
  return <>{numberFormat.format(pad.price)}<span className="cpa-unit">تومان</span></>;
}
function Media({ pad }: { pad: BrakePad }) {
  return <span className="cps-img"><img src={imageOf(pad)} width={200} height={150} alt={titleOf(pad)} /></span>;
}
function Box({ id, title, actions, children }: { id: string; title: string; actions?: ReactNode; children: ReactNode }) {
  return <section className="cpa-box" id={id} tabIndex={-1} aria-labelledby={id + '-t'}>
    <div className="cpa-box-h"><h2 id={id + '-t'}>{title}</h2>{actions}</div>
    {children}
  </section>;
}
function Favorite({ pad }: { pad: BrakePad }) {
  const { favorites, toggleFavorite, notify } = useShop();
  const title = titleOf(pad);
  const selected = favorites.includes(title);
  return <button type="button" className="cps-heart" aria-label={'علاقه‌مندی: ' + title} title="علاقه‌مندی" aria-pressed={selected}
    onClick={() => { toggleFavorite(title); notify(selected ? 'از علاقه‌مندی‌ها حذف شد' : 'به علاقه‌مندی‌ها اضافه شد'); }}>
    <Icon name="heart" />
  </button>;
}
function compatibility(car: Vehicle | null) {
  if (!car) return { style: 'unk', icon: 'car', title: 'آیا این قطعه با خودروی شما سازگار است؟', chip: '' } as const;
  const label = garage.label(car);
  if (car.brand !== vehicle.brand || car.model !== vehicle.model)
    return { style: 'no', icon: 'warn', title: 'با خودروی شما سازگار نیست', chip: 'با ' + label + ' سازگار نیست' } as const;
  if (car.trim && !vehicle.trim.toLowerCase().includes(car.trim.toLowerCase()))
    return { style: 'unk', icon: 'info', title: 'تیپ موتور خودروی شما را بررسی کنید', chip: 'تیپ موتور را بررسی کنید' } as const;
  return { style: 'yes', icon: 'check', title: 'با خودروی شما سازگار است', chip: 'سازگار با ' + label } as const;
}

type CardListProps = { pads: BrakePad[]; car: Vehicle | null };

function ProductCards({ pads, car }: CardListProps) {
  const { add } = useShop();
  const fit = compatibility(car);
  return pads.map(pad => <article className="cps-card" key={pad.number}>
    <a className="cps-card-media" href={partPath(pad)} tabIndex={-1} aria-hidden="true"><Media pad={pad} /></a>
    <Favorite pad={pad} />
    <small className="cps-brand">{pad.brand}</small>
    <h3><a href={partPath(pad)}>{titleOf(pad)}</a></h3>
    <small className="cps-art">شماره فنی: <bdi>{pad.number}</bdi></small>
    {fit.chip && <span className={'cpa-fitchip ' + fit.style}><Icon name={fit.icon} />{fit.chip}</span>}
    <div className="cps-price"><Price pad={pad} /></div>
    <button className="cpa-btn sm" onClick={() => add(titleOf(pad), 1, 20)} aria-label={'افزودن ' + titleOf(pad) + ' به سبد خرید'}><Icon name="cart" />افزودن به سبد</button>
  </article>);
}

function AlternativesCarousel({ pads, car }: CardListProps) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    function updateEdges() {
      if (!element) return;
      const offset = -element.scrollLeft;
      setAtStart(offset <= 1);
      setAtEnd(offset >= element.scrollWidth - element.clientWidth - 1);
    }
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(element);
    element.addEventListener('scroll', updateEdges, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('scroll', updateEdges);
    };
  }, [pads.length]);

  function move(direction: 1 | -1) {
    const element = track.current;
    const first = element?.firstElementChild;
    const second = first?.nextElementSibling;
    if (!element || !first || !second) return;
    const step = first.getBoundingClientRect().right - second.getBoundingClientRect().right;
    element.scrollBy({ left: -direction * step });
  }

  const controls = <div className="cps-carousel-controls">
    <button type="button" className="cpa-iconbtn" aria-label="قطعهٔ جایگزین قبلی" aria-controls="cps-alternatives"
      disabled={atStart} onClick={() => move(-1)}><Icon name="chevL" /></button>
    <button type="button" className="cpa-iconbtn" aria-label="قطعهٔ جایگزین بعدی" aria-controls="cps-alternatives"
      disabled={atEnd} onClick={() => move(1)}><Icon name="chevL" /></button>
  </div>;

  return <Box id="cps-similar" title="جایگزین‌ها برای همین خودرو" actions={controls}>
    <div className="cps-carousel" id="cps-alternatives" ref={track} role="group"
      aria-roledescription="کاروسل" aria-labelledby="cps-similar-t" tabIndex={0}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? 1 : -1);
      }}>
      <ProductCards pads={pads} car={car} />
    </div>
  </Box>;
}

function ProductView({ pad }: { pad: BrakePad }) {
  const title = titleOf(pad), specs = specifications(pad);
  const alternatives = brakePads.filter(other => other !== pad);
  const { open, notify, add, cartCount } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [car, setCar] = useState<Vehicle | null>(vehicle);
  const [signedIn, setSignedIn] = useState(false);
  const [recent, setRecent] = useState<BrakePad[]>([]);
  const [eta, setEta] = useState('');
  const [vehicleCount, setVehicleCount] = useState(0);
  const zoom = useRef<HTMLDialogElement>(null);
  const chooser = useRef<HTMLButtonElement>(null);
  const mobileMenu = useRef<HTMLButtonElement>(null);
  const fit = compatibility(car);

  useEffect(() => {
    document.title = title + ' | کارتو پارت';
    const db = readStore<{ session?: string }>('account', {});
    setSignedIn(Boolean(db.session));
    function syncGarage() {
      const current = garage.active();
      setCar(current ?? (readStore('product-preview-default-vehicle', true) ? vehicle : null));
      setVehicleCount(garage.list().length);
    }
    syncGarage();
    window.addEventListener('cartopart:garage', syncGarage);
    const history = readStore<string[]>('product-preview-history', []).filter(n => n !== pad.number);
    setRecent(history.map(n => brakePads.find(other => other.number === n)).filter((p): p is BrakePad => !!p).slice(0, 4));
    writeStore('product-preview-history', [pad.number, ...history].slice(0, 5));
    const format = new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', day: 'numeric', month: 'long' });
    const now = Date.now();
    setEta([2, 4].map(days => format.format(now + days * 86_400_000)).join(' تا '));
    return () => window.removeEventListener('cartopart:garage', syncGarage);
  }, [pad, title]);

  function selectVehicle(next: Vehicle | null) {
    writeStore('product-preview-default-vehicle', false);
    if (next) garage.add(next);
    else garage.clear();
  }
  function showChooser() {
    const trigger = chooser.current;
    if (!trigger) return;
    if (trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
    trigger.focus({ preventScroll: true });
  }
  async function copyNumber() {
    try { await navigator.clipboard.writeText(pad.number); notify('کپی شد: ' + pad.number); }
    catch { notify('کپی انجام نشد'); }
  }
  const addSelected = () => add(title, quantity, 20);
  const facts: [Glyph, string][] = [
    ['check', 'موجود در انبار کارتو پارت'], ['truck', 'تحویل تقریبی: ' + eta],
    ['tag', pad.freeShipping ? 'ارسال رایگان' : 'ارسال رایگان برای خرید بالای ۵ میلیون تومان'],
  ];
  return <>
    <StoreHeader signedIn={signedIn} vehicleLabel={car ? garage.label(car) : ''} vehicleCount={vehicleCount}
      cartCount={cartCount} mobileMenuTrigger={mobileMenu} vehicleTrigger={chooser} onVehicleChange={selectVehicle} />
    <main className="cpa cps" data-view="product" aria-labelledby="cps-h1">
      <div className="cpa-top"><div className="wrap"><nav className="cpa-crumb" id="cps-crumb" aria-label="مسیر صفحه">
        <Link href="/">صفحه اصلی</Link><span className="sep" aria-hidden="true">‹</span>
        <Link href={'/#/search/' + encodeURIComponent('سیستم ترمز')}>سیستم ترمز</Link><span className="sep" aria-hidden="true">‹</span>
        <a href="#cps-similar">لنت ترمز {fitLabel}</a><span className="sep" aria-hidden="true">‹</span>
        <b aria-current="page">{title}</b>
      </nav></div></div>
      <div className="wrap" id="cps-body"><div className="cps-pdp-wrap">
        <div className="cps-pdp">
          <div className="cps-gal">
            <button type="button" className="cps-gal-main" aria-label={'بزرگ‌نمایی تصویر ' + title} onClick={() => zoom.current?.showModal()}>
              <Media pad={pad} /><span className="cps-zoom"><Icon name="zoom" /></span>
            </button>
            <p className="cps-gal-note">تصویر جهت آشنایی است؛ ملاک خرید، شماره فنی و مشخصات کالاست.</p>
          </div>
          <div className="cps-info">
            <small className="cps-brand">{pad.brand}</small><h1 id="cps-h1">{title}</h1>
            <div className="cps-idline"><span>شماره فنی: <bdi>{pad.number}</bdi>
              <button type="button" className="cps-copy" aria-label={'کپی شماره فنی ' + pad.number} onClick={copyNumber}><Icon name="copy" /></button>
            </span><a className="cps-ratelink" href="#cps-reviews">بدون نظر</a></div>
            <div className={'cps-fitbox ' + fit.style}><Icon name={fit.icon} />
              <div><b>{fit.title}</b><span>{car ? garage.label(car) : 'خودروی خود را انتخاب کنید تا سازگاری را بررسی کنیم.'}</span></div>
              <button className={'cpa-btn sm' + (car ? ' ghost' : '')} onClick={showChooser}>{car ? 'تغییر خودرو' : 'انتخاب خودرو'}</button>
            </div>
            <h2 className="cps-subh">مشخصات اصلی</h2>
            <dl className="cps-keyspecs">{specs.slice(0, 6).map(([label, value, dir]) => <div key={label}><dt>{label}</dt><dd dir={dir}>{value}</dd></div>)}</dl>
            <a className="cpa-link" href="#cps-specs">همه مشخصات فنی <Icon name="chevL" /></a>
          </div>
          <aside className="cps-buy" aria-label="خرید">
            <div className="cps-price big"><Price pad={pad} /></div><small className="cps-vat">قیمت با احتساب مالیات بر ارزش افزوده</small>
            <ul className="cps-facts">{facts.map(([icon, text]) => <li key={icon} className={icon === 'check' ? 'ok' : undefined}><Icon name={icon} />{text}</li>)}</ul>
            <div className="cps-buyrow">
              <div className="cps-qty" role="group" aria-label="تعداد">
                <button aria-label="افزایش تعداد" onClick={() => setQuantity(q => Math.min(20, q + 1))}><Icon name="plus" /></button>
                <output aria-live="polite">{numberFormat.format(quantity)}</output>
                <button aria-label="کاهش تعداد" onClick={() => setQuantity(q => Math.max(1, q - 1))}><Icon name="minus" /></button>
              </div>
              <button className="cpa-btn" onClick={addSelected}><Icon name="cart" />افزودن به سبد خرید</button>
            </div>
            <button className="cpa-btn ghost" onClick={() => { addSelected(); open({ kind: 'cart' }); }}>خرید و تکمیل سفارش</button>
            <div className="cps-buy-sub"><Favorite pad={pad} /><span>فروشنده: کارتو پارت</span></div>
            <ul className="cps-trust"><li><Icon name="shield" />ضمانت اصالت کالا</li><li><Icon name="ret" />۷ روز ضمانت بازگشت</li><li><Icon name="lock" />پرداخت امن</li></ul>
          </aside>
        </div>
        <nav className="cps-secnav" aria-label="بخش‌های صفحه کالا">{sections.map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}</nav>
        <div className="cps-pdp-secs">
          <Box id="cps-specs" title="مشخصات فنی"><div className="cpa-box-b"><table className="cps-table">
            <tbody>{specs.map(([label, value, dir]) => <tr key={label}><th scope="row">{label}</th><td dir={dir}>{value}</td></tr>)}</tbody>
          </table></div></Box>
          <Box id="cps-equiv" title="شماره فنی و معادل‌ها"><div className="cpa-box-b">
            <p className="cps-note">شماره فنی این کالا و کالاهای هم‌کاربرد موجود در کارتو پارت. پیش از جایگزینی، مشخصات فنی را مقایسه کنید.</p>
            <div className="cps-tablewrap"><table className="cps-table cps-eq"><thead><tr>
              <th scope="col">برند</th><th scope="col">شماره فنی</th><th scope="col">قیمت</th><th scope="col"><span className="sr">مشاهده</span></th>
            </tr></thead><tbody>{[pad, ...alternatives].map(other => <tr key={other.number} className={other === pad ? 'cur' : undefined}>
              <td>{other.brand}</td><td><bdi>{other.number}</bdi></td><td><Price pad={other} /></td>
              <td>{other === pad ? <span className="cpa-tag">همین کالا</span> : <a className="cpa-link" href={partPath(other)}>مشاهده</a>}</td>
            </tr>)}</tbody></table></div>
          </div></Box>
          <Box id="cps-fit" title="خودروهای سازگار"><div className="cpa-box-b">
            <div className="cps-fitlist"><div className="cps-fitveh"><Icon name="car" /><div><b>{fitLabel}</b>
              <small>بنزینی · تزریق مستقیم GDI · کد موتور G4KJ · دیفرانسیل جلو · نسل TF</small></div></div>
              <a className="cpa-btn ghost sm" href="#cps-similar">همه لنت ترمز‌های این خودرو</a></div>
            <div className="cpa-alert info"><Icon name="info" /><div><b>برای اطمینان کامل، شماره شاسی (VIN) را ثبت کنید</b>کارشناسان ما پیش از ارسال، تطابق قطعه را با شماره شاسی خودروی شما بررسی می‌کنند.</div>
              <div className="acts"><Link className="cpa-btn ghost sm" href="/account/vehicles">انتخاب خودرو با VIN</Link></div></div>
          </div></Box>
          <Box id="cps-desc" title="توضیحات"><div className="cpa-box-b cps-prose">
            <p>«{title}» محصول برند {pad.brand} در دسته‌بندی سیستم ترمز است و برای {fitLabel} عرضه می‌شود. پیش از سفارش، شماره فنی قطعه فعلی خودرو یا مشخصات فنی بالا را با این کالا مقایسه کنید.</p>
            <p>نصب قطعات ایمنی مانند اجزای ترمز، تعلیق و قلاب یدک‌کش باید توسط تعمیرکار متخصص و مطابق دستورالعمل سازنده انجام شود.</p>
          </div></Box>
          <Box id="cps-reviews" title="نظرات خریداران"><div className="cpa-box-b"><div className="cpa-empty">
            <i><Icon name="star" /></i><b>هنوز نظری برای این کالا ثبت نشده است</b>
            <p>اگر این کالا را خریده‌اید، از بخش «نظرات من» در حساب کاربری تجربه‌تان را ثبت کنید.</p>
            <Link className="cpa-btn ghost sm" href={signedIn ? '/account/reviews' : '/login'}>ثبت نظر</Link>
          </div></div></Box>
          <Box id="cps-faq" title="پرسش‌های رایج"><div className="cpa-box-b cps-faq">
            {questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </div></Box>
          <AlternativesCarousel pads={alternatives} car={car} />
          {!!recent.length && <Box id="cps-recent" title="بازدیدهای اخیر شما"><div className="cps-cards"><ProductCards pads={recent} car={car} /></div></Box>}
        </div>
        <div className="cps-sticky"><div><small>{pad.brand} {pad.number}</small><b><Price pad={pad} /></b></div>
          <button className="cpa-btn" onClick={addSelected}><Icon name="cart" />افزودن به سبد</button></div>
      </div></div>
      <dialog className="cpa-dlg" ref={zoom} aria-labelledby="zoom-title" onClick={event => { if (event.target === zoom.current) zoom.current.close(); }}>
        <div className="cpa-dlg-h"><h2 id="zoom-title">{title}</h2><button className="cpa-iconbtn" aria-label="بستن" onClick={() => zoom.current?.close()}><Icon name="close" /></button></div>
        <div className="cpa-dlg-b"><div className="cps-zoomed"><Media pad={pad} /></div></div>
      </dialog>
    </main>
    <StoreFooter />
    <nav className="cps-dock" aria-label="ناوبری موبایل">
      <button aria-controls="ah-categories" onClick={() => mobileMenu.current?.click()}><Icon name="menu" />دسته‌بندی قطعات</button>
      <button onClick={showChooser}><Icon name="car" />انتخاب خودرو</button>
      <Link href="/"><Icon name="home" />خانه</Link><Link href={signedIn ? '/account' : '/login'}><Icon name="user" />پروفایل</Link>
      <Link href="/account/vehicles"><Icon name="car" />افزودن خودرو</Link>
    </nav>
  </>;
}

export function ProductDetail() {
  const pad = useSyncExternalStore(watchLocation, currentPart, () => brakePads[0]);
  return <div className="customer-shell sample-product"><Shop additionalProducts={sampleCatalog}><ProductView key={pad.number} pad={pad} /></Shop></div>;
}
