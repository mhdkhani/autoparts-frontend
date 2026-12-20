import { mountVehiclePicker } from '../components/vehicle-picker';
import { products } from '../home/catalog';
import { accountPath } from './accountRoutes';
import { garage, readStore, setGarageOwner, writeStore } from './previewStore';

// A successful tracking lookup survives client navigation within this preview session.
const verifiedTracking = new Set();

// Detail forms keep their native dialog, focus and print behavior inside this component's refs.
export function mountAccount(customer, key, code, navigate, body, dlg, publish, say) {
  const G = garage;
  let disposePicker;
  const siteHref = (href) =>
    ({
      '#hero': '/',
      '#contact-us': '/#contact',
      'Estelam.html': '/#request',
      '#/vehicle': '/#categories',
    })[href] || href;
  let cart = readStore('cart', {});
  function addCart(n) {
    cart = readStore('cart', {});
    cart[n] = (Number(cart[n]) || 0) + 1;
    writeStore('cart', cart);
    say('قطعه به سبد خرید اضافه شد');
  }
  function toggleFavorite(n) {
    const list = readStore('favorites', []);
    writeStore('favorites', list.includes(n) ? list.filter((x) => x !== n) : [...list, n]);
  }
  const FA = '۰۱۲۳۴۵۶۷۸۹',
    fa = (v) => String(v).replace(/\d/g, (d) => FA[d]);
  const en = (v) =>
    String(v == null ? '' : v)
      .replace(/[۰-۹]/g, (d) => FA.indexOf(d))
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const money = (n) => fa(Math.round(n).toLocaleString('en-US').replace(/,/g, '٬'));

  const MIN = 6e4,
    HOUR = 36e5,
    DAY = 864e5;
  const jd = (t, o) =>
    new Intl.DateTimeFormat(
      'fa-IR-u-ca-persian',
      o || { day: 'numeric', month: 'long', year: 'numeric' },
    ).format(new Date(t));
  const jdw = (t) => jd(t, { weekday: 'long', day: 'numeric', month: 'long' });
  const jt = (t) =>
    new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
      new Date(t),
    );
  const fmtM = (m) => fa(String(m).replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3'));
  const norm = (s) =>
    en(s)
      .toLowerCase()
      .replace(/[\s\-‌]/g, '')
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک');

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, a, ...kids) {
    const e = document.createElement(tag);
    if (a)
      for (const k in a) {
        const v = a[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, k === 'href' ? siteHref(v) : v === true ? '' : v);
      }
    for (const c of kids.flat(3)) {
      if (c == null || c === false || c === '') continue;
      e.append(c.nodeType ? c : document.createTextNode(c));
    }
    return e;
  }
  const P = {
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    truck:
      '<path d="M2.5 6h11v10h-11zM13.5 9.5h4l3 3.2V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
    heart:
      '<path d="M20.8 8.8c0 4.4-8.8 10-8.8 10S3.2 13.2 3.2 8.8a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/>',
    car: '<path d="M3.5 16.5v-3.2l2-5A2 2 0 0 1 7.4 7h9.2a2 2 0 0 1 1.9 1.3l2 5v3.2M3.5 13.5h17M5 16.5h14"/><circle cx="7.5" cy="16.8" r="1.7"/><circle cx="16.5" cy="16.8" r="1.7"/>',
    chat: '<path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8Z"/>',
    idcard:
      '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.3"/><path d="M5.8 16a3.4 3.4 0 0 1 6.4 0M14 10h4M14 13.5h4"/>',
    logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h9"/>',
    shield:
      '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6Z"/><path d="m8.8 12 2.3 2.3 4.3-4.6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    print:
      '<path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v6H7z"/>',
    refresh:
      '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
    ret: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 20.5h4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
    cart: '<path d="M3 4h3l2.5 11h10L21 7H7"/><circle cx="10" cy="19" r="1.2"/><circle cx="18" cy="19" r="1.2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    sms: '<path d="M4 5h16v11H9l-5 4Z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
    wrench:
      '<path d="M14.5 4.5a4.5 4.5 0 0 0-4.3 5.9L4 16.6 7.4 20l6.2-6.2a4.5 4.5 0 0 0 5.9-4.3l-2.7 2.7-2.9-.6-.6-2.9Z"/>',
    headset:
      '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5h4v5"/>',
    warn: '<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.5M12 17v.2"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
  };
  function ico(n) {
    const t = document.createElement('template');
    t.innerHTML =
      '<svg class="cpa-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (P[n] || '') +
      '</svg>';
    return t.content.firstChild;
  }
  const L = (t) => h('span', { class: 'ltr', dir: 'ltr' }, t);
  const toman = (n) => [money(n), h('span', { class: 'cpa-unit' }, 'تومان')];
  const btn = (t, cls, on, i, a) =>
    h(
      'button',
      Object.assign({ type: 'button', class: 'cpa-btn ' + (cls || ''), onclick: on }, a || {}),
      i ? ico(i) : null,
      t,
    );
  const abtn = (t, cls, href, i, a) =>
    h('a', Object.assign({ class: 'cpa-btn ' + (cls || ''), href }, a || {}), i ? ico(i) : null, t);
  const head = (t, sub, acts) =>
    h(
      'div',
      { class: 'cpa-head' },
      h('div', null, h('h1', { id: 'cpa-h1' }, t), sub ? h('p', null, sub) : null),
      acts && acts.length ? h('div', { class: 'cpa-head-acts' }, acts) : null,
    );
  const box = (title, content, more, cls) =>
    h(
      'section',
      { class: 'cpa-box' + (cls ? ' ' + cls : '') },
      title ? h('div', { class: 'cpa-box-h' }, h('h2', null, title), more || null) : null,
      content,
    );
  const more = (t, href) => h('a', { class: 'more', href }, t, ico('chevL'));
  const empty = (i, t, p, act) =>
    h(
      'div',
      { class: 'cpa-empty' },
      h('i', null, ico(i)),
      h('b', null, t),
      p ? h('p', null, p) : null,
      act || null,
    );
  const kv = (k, v) => h('div', { class: 'cpa-kv' }, h('small', null, k), h('b', null, v));
  const alertEl = (type, i, t, txt, acts) =>
    h(
      'div',
      { class: 'cpa-alert ' + type },
      ico(i),
      h('div', null, h('b', null, t), txt || null),
      acts ? h('div', { class: 'acts' }, acts) : null,
    );
  let fid = 0;
  function field(label, input, o) {
    o = o || {};
    const id = input.id || 'cpa-f' + ++fid;
    input.id = id;
    const err = h('span', { class: 'cpa-err', id: id + '-e' }),
      help = o.help ? h('span', { class: 'cpa-help', id: id + '-h' }, o.help) : null;
    input.setAttribute('aria-describedby', (help ? id + '-h ' : '') + id + '-e');
    return h(
      'div',
      { class: 'cpa-field' + (o.cls ? ' ' + o.cls : '') },
      h('label', { for: id }, label, o.opt ? h('em', null, ' (اختیاری)') : null),
      input,
      help,
      err,
    );
  }
  function setErr(i, m) {
    const e = document.getElementById(i.id + '-e');
    if (e) e.textContent = m || '';
    if (m) i.setAttribute('aria-invalid', 'true');
    else i.removeAttribute('aria-invalid');
  }
  function validator() {
    let first = null;
    const mark = (i, m) => {
      setErr(i, m);
      if (m && !first) first = i;
    };
    mark.first = () => first;
    return mark;
  }
  function copy(t) {
    const ok = () => say('کپی شد: ' + t);
    try {
      navigator.clipboard.writeText(t).then(ok, fb);
    } catch {
      fb();
    }
    function fb() {
      const a = h('textarea', { style: 'position:fixed;opacity:0' });
      a.value = t;
      document.body.append(a);
      a.select();
      try {
        document.execCommand('copy');
        ok();
      } catch {
        say('کپی انجام نشد');
      }
      a.remove();
    }
  }
  const copyable = (t) =>
    h(
      'span',
      { class: 'cpa-copy' },
      L(t),
      h(
        'button',
        { type: 'button', 'aria-label': 'کپی ' + t, title: 'کپی', onclick: () => copy(t) },
        ico('copy'),
      ),
    );

  /* ---------- validation ---------- */
  const normMobile = (v) => {
    let s = en(v).replace(/[^\d+]/g, '');
    if (s.startsWith('+98')) s = '0' + s.slice(3);
    else if (s.startsWith('0098')) s = '0' + s.slice(4);
    else if (s.startsWith('98') && s.length === 12) s = '0' + s.slice(2);
    else if (s.startsWith('9') && s.length === 10) s = '0' + s;
    return s;
  };
  const okMobile = (s) => /^09\d{9}$/.test(s);
  setGarageOwner(customer.id);
  // Only unfinished dashboard features (addresses, orders, preferences, etc.) use this local store.
  const storeKey = 'dashboard-' + customer.id;
  function load() {
    return {
      addresses: [], orders: [], reviews: [], vins: {}, notify: [],
      ...readStore(storeKey, {}),
      fname: customer.firstName ?? '', lname: customer.lastName ?? '', email: customer.email ?? '',
      mobile: customer.mobile,
      joined: customer.createdAt,
      lastLogin: customer.lastLoginAt,
    };
  }
  let profile = load();
  const me = () => profile;
  const save = () => writeStore(storeKey, profile);
  const fullName = (u) => ((u.fname || '') + ' ' + (u.lname || '')).trim() || 'کاربر کارتو پارت';
  const initial = (u) => (u.fname || 'ک').trim().charAt(0);

  /* ---------- catalogue bits used by orders / wishlist (SAMPLE prices in Toman) ---------- */
  const ITEMS = {
    'دیسک ترمز جلو': { maker: 'Brembo', art: 'CP-BD-2104', price: 4850000 },
    'طبق جلو راست': { maker: 'CTR', art: 'CP-CA-3310', price: 6750000 },
    'پمپ هیدرولیک': { maker: 'Mando', art: 'CP-PS-1187', price: 12300000 },
    سرسیلندر: { maker: 'Hyundai Mobis', art: 'CP-CH-0450', price: 58500000, stock: false },
    'کمپرسور کولر': { maker: 'Halla', art: 'CP-AC-7720', price: 21900000 },
    'سنسور اکسیژن': { maker: 'Bosch', art: 'CP-OS-0258', price: 3290000 },
    'پمپ بنزین': { maker: 'Bosch', art: 'CP-FP-0580', price: 5180000 },
    'رینگ و لاستیک': { maker: 'Kumho', art: 'CP-WT-1655', price: 7600000 },
    رادیاتور: { maker: 'Nissens', art: 'CP-RD-6701', price: 9400000 },
  };
  const IMG = {},
    BR = {};
  for (const item of products) {
    IMG[item.name] = item.image;
    BR[item.name] = item.brand;
  }
  function thumb(name, qty) {
    const d = h('span', { class: 'cpa-thumb' });
    if (IMG[name]) d.append(h('img', { src: IMG[name], alt: name, loading: 'lazy' }));
    else d.append(ico('box'));
    if (qty > 1) d.append(h('em', { 'aria-label': fa(qty) + ' عدد' }, '×' + fa(qty)));
    return d;
  }
  const favList = () => {
    try {
      return readStore('favorites', []);
    } catch {
      return [];
    }
  };
  const SHIP = {
    post: { t: 'پست پیشتاز', eta: 4, url: 'https://tracking.post.ir/' },
    tipax: { t: 'تیپاکس', eta: 3, url: 'https://tipaxco.com/' },
    courier: { t: 'پیک کارتو پارت (تهران)', eta: 1 },
  };
  const ST = {
    pending: { t: 'در انتظار پرداخت', c: 'warn', tab: 'cur', step: 1 },
    processing: { t: 'در حال پردازش', c: 'info', tab: 'cur', step: 2 },
    shipped: { t: 'ارسال شده', c: 'ship', tab: 'cur', step: 3 },
    delivered: { t: 'تحویل شده', c: 'ok', tab: 'done', step: 5 },
    returned: { t: 'مرجوع شده', c: 'muted', tab: 'ret', step: 5 },
    canceled: { t: 'لغو شده', c: 'red', tab: 'can', step: -1 },
  };
  const chip = (o) => h('span', { class: 'cpa-chip ' + ST[o.status].c }, ST[o.status].t);
  const subtotal = (o) => o.items.reduce((a, i) => a + i.p * i.q, 0);
  const total = (o) => subtotal(o) - (o.disc || 0) + (o.shipCost || 0);
  const qty = (o) => o.items.reduce((a, i) => a + i.q, 0);
  const eta = (o) => o.created + SHIP[o.ship.m].eta * DAY;
  const deliveredAt = (o) => o.created + 3 * DAY;
  const STEP_T = [0, 3 * MIN, 4 * HOUR, DAY, 3 * DAY],
    STEP_I = ['cart', 'card', 'box', 'truck', 'home'];
  const PROV = [
    'آذربایجان شرقی',
    'آذربایجان غربی',
    'اردبیل',
    'اصفهان',
    'البرز',
    'ایلام',
    'بوشهر',
    'تهران',
    'چهارمحال و بختیاری',
    'خراسان جنوبی',
    'خراسان رضوی',
    'خراسان شمالی',
    'خوزستان',
    'زنجان',
    'سمنان',
    'سیستان و بلوچستان',
    'فارس',
    'قزوین',
    'قم',
    'کردستان',
    'کرمان',
    'کرمانشاه',
    'کهگیلویه و بویراحمد',
    'گلستان',
    'گیلان',
    'لرستان',
    'مازندران',
    'مرکزی',
    'هرمزگان',
    'همدان',
    'یزد',
  ];

  /* ---------- dialog ---------- */
  function openDlg(title, content, foot) {
    dlg.replaceChildren(
      h(
        'div',
        { class: 'cpa-dlg-h' },
        h('h2', { id: 'cpa-dlg-t' }, title),
        h(
          'button',
          { type: 'button', class: 'cpa-iconbtn', 'aria-label': 'بستن', onclick: () => dlg.close() },
          ico('x'),
        ),
      ),
      h('div', { class: 'cpa-dlg-b' }, content),
      foot ? h('div', { class: 'cpa-dlg-f' }, foot) : null,
    );
    if (!dlg.open) dlg.showModal();
    const f =
      dlg.querySelector(
        '.cpa-dlg-b input:not([type=hidden]):not([type=checkbox]),.cpa-dlg-b select,.cpa-dlg-b textarea',
      ) || dlg.querySelector('.cpa-dlg-f .cpa-btn');
    if (f) f.focus();
  }

  function confirmDlg(t, msg, ok, danger) {
    return new Promise((res) => {
      let v = false;
      openDlg(t, h('p', { style: 'margin:0' }, msg), [
        btn(ok, danger ? '' : '', () => {
          v = true;
          dlg.close();
        }),
        btn('انصراف', 'ghost', () => dlg.close()),
      ]);
      dlg.addEventListener('close', () => res(v), { once: true });
    });
  }

  let title = '', crumbs = [];
  function crumb(items) {
    crumbs = items;
  }
  const acc = (x) => [{ t: 'حساب کاربری', href: accountPath('dashboard') }, ...x];
  function shell(key, content, back) {
    const node = document.createDocumentFragment();
    if (key !== 'dashboard')
      node.append(
        h(
          'a',
          { class: 'cpa-back', href: back ? back[0] : accountPath('dashboard') },
          ico('chevR'),
          back ? back[1] : 'حساب کاربری',
        ),
      );
    node.append(...content.filter(Boolean));
    return node;
  }
  const mobileInput = (v) =>
    h('input', {
      type: 'tel',
      inputmode: 'numeric',
      autocomplete: 'tel',
      class: 'ltr',
      dir: 'ltr',
      maxlength: '14',
      placeholder: '09xx xxx xxxx',
      value: v || '',
    });
  async function logout() {
    if (
      !(await confirmDlg(
        'خروج از حساب',
        'می‌خواهید از حساب کاربری خود خارج شوید؟',
        'خروج از حساب',
        true,
      ))
    )
      return;
    try {
      const response = await fetch('/account/auth/logout', { method: 'POST' });
      if (!response.ok && response.status !== 401) throw new Error();
    } catch {
      say('خروج از حساب انجام نشد. دوباره تلاش کنید.');
      return;
    }
    verifiedTracking.clear();
    setGarageOwner(null);
    writeStore('customer-signout', Date.now());
    location.replace('/');
  }
  /* ---------- order helpers ---------- */
  function waiting(u) {
    const done = new Set(u.reviews.map((r) => r.n)),
      seen = new Set(),
      out = [];
    u.orders
      .filter((o) => o.status === 'delivered')
      .sort((a, b) => b.created - a.created)
      .forEach((o) =>
        o.items.forEach((i) => {
          if (!done.has(i.n) && !seen.has(i.n)) {
            seen.add(i.n);
            out.push({ n: i.n, at: deliveredAt(o), code: o.code });
          }
        }),
      );
    return out;
  }
  function thumbs(o, max) {
    max = max || 4;
    const t = h('div', { class: 'thumbs' });
    o.items.slice(0, max).forEach((i) => t.append(thumb(i.n, i.q)));
    if (o.items.length > max)
      t.append(h('span', { class: 'cpa-thumb more' }, '+' + fa(o.items.length - max)));
    return t;
  }
  function pay(o) {
    o.status = 'processing';
    o.created = Date.now() - 4 * MIN;
    o.pay.ref = String(400000000 + Math.floor(Math.random() * 5e8));
    save();
    say('پرداخت نمایشی انجام شد؛ سفارش در حال پردازش است');
    rerender();
  }
  function reorder(o) {
    let n = 0;
    o.items.forEach((i) => {
      if (ITEMS[i.n] && ITEMS[i.n].stock === false) return;
      cart[i.n] = (Number(cart[i.n]) || 0) + i.q;
      n++;
    });
    try {
      writeStore('cart', cart);
    } catch {}
    say(n ? 'اقلام سفارش به سبد خرید اضافه شد' : 'اقلام این سفارش در حال حاضر موجود نیست');
  }
  async function cancelOrder(o) {
    if (
      !(await confirmDlg(
        'لغو سفارش',
        'سفارش ' +
          o.code +
          ' لغو شود؟' +
          (o.status === 'processing'
            ? ' مبلغ پرداختی ظرف ۷۲ ساعت کاری به حساب شما بازگردانده می‌شود.'
            : ''),
        'لغو سفارش',
        true,
      ))
    )
      return;
    o.status = 'canceled';
    o.cancel = 'لغو به درخواست مشتری' + (o.pay.ref ? '؛ مبلغ ظرف ۷۲ ساعت کاری بازگردانده می‌شود.' : '.');
    save();
    say('سفارش لغو شد');
    rerender();
  }
  const canReturn = (o) => o.status === 'delivered' && !o.ret && Date.now() - deliveredAt(o) <= 7 * DAY;
  function events(o) {
    const c = o.created,
      E = [],
      now = Date.now(),
      add = (dt, t, s) => {
        if (c + dt <= now) E.push({ at: c + dt, t, s });
      };
    add(0, 'سفارش ثبت شد', 'کد سفارش ' + o.code);
    if (o.status === 'canceled') {
      add(40 * MIN, 'سفارش لغو شد', o.cancel || '');
      return E.sort((a, b) => b.at - a.at);
    }
    if (o.status !== 'pending') {
      add(3 * MIN, 'پرداخت تأیید شد', 'شماره پیگیری بانک: ' + (o.pay.ref || '—'));
      add(40 * MIN, 'سفارش توسط کارشناس تأیید شد', 'تطابق قطعه با خودرو بررسی شد');
      add(4 * HOUR, 'آماده‌سازی و بسته‌بندی', 'انبار مرکزی کارتو پارت، تهران');
    }
    if (['shipped', 'delivered', 'returned'].includes(o.status)) {
      add(DAY, 'تحویل به ' + SHIP[o.ship.m].t, o.ship.track ? 'کد رهگیری: ' + o.ship.track : '');
      if (o.ship.m === 'post') {
        add(DAY + 5 * HOUR, 'دریافت در مرکز مبادلات پستی', 'تهران');
        add(DAY + 14 * HOUR, 'ارسال به شهر مقصد', 'در مسیر تحویل');
      }
    }
    if (['delivered', 'returned'].includes(o.status))
      add(3 * DAY, 'تحویل به گیرنده', 'تحویل‌گیرنده: ' + o.addr.rname);
    if (o.status === 'returned') {
      add(5 * DAY, 'درخواست مرجوعی ثبت شد', 'دلیل: ' + o.ret.reason);
      add(7 * DAY, 'کالا دریافت و بررسی شد', 'تأیید کارشناس فنی');
      add(8 * DAY, 'مبلغ به حساب شما بازگردانده شد', money(total(o)) + ' تومان');
    }
    return E.sort((a, b) => b.at - a.at);
  }
  function stepper(o) {
    const cur = ST[o.status].step;
    const lab = [
      'ثبت سفارش',
      'تأیید پرداخت',
      'آماده‌سازی',
      'تحویل به ' + (o.ship.m === 'courier' ? 'پیک' : 'شرکت حمل'),
      'تحویل به شما',
    ];
    return h(
      'ol',
      { class: 'cpa-steps' },
      lab.map((t, i) => {
        const s = i < cur ? 'done' : i === cur ? 'now' : '';
        return h(
          'li',
          { class: s, 'aria-current': s === 'now' ? 'step' : null },
          h('i', null, ico(s === 'done' ? 'check' : STEP_I[i])),
          h('b', null, t),
          h(
            'small',
            null,
            s === 'done'
              ? jd(o.created + STEP_T[i], { day: 'numeric', month: 'long' })
              : s === 'now'
                ? 'در حال انجام'
                : 'در انتظار',
          ),
        );
      }),
    );
  }
  function findOrder(code) {
    const k = norm(code);
    const u = me();
    const o = u.orders.find((item) => norm(item.code) === k);
    return o ? { o, u } : null;
  }
  const addrText = (a) =>
    [a.province, a.city, a.line, 'پلاک ' + fa(a.plaque), a.unit ? 'واحد ' + fa(a.unit) : '']
      .filter(Boolean)
      .join('، ');

  let requestDraft = {};
  const requestedTab = new URLSearchParams(location.search).get('tab');
  let oTab = ['cur', 'done', 'ret', 'can'].includes(requestedTab) ? requestedTab : 'cur',
    oQuery = '',
    rTab = null,
    vEdit = null;
  function completeness(u) {
    const f = [u.fname, u.lname, u.email, u.mobile];
    return Math.round((f.filter(Boolean).length / f.length) * 100);
  }
  /* ---------- orders ---------- */
  function orderCard(o) {
    const s = ST[o.status],
      acts = [];
    if (o.status === 'pending') acts.push(btn('پرداخت', 'sm', () => pay(o), 'card'));
    if (o.status === 'shipped')
      acts.push(abtn('پیگیری مرسوله', 'soft sm', accountPath('track', o.code), 'truck'));
    if (o.status === 'delivered') acts.push(btn('خرید مجدد', 'ghost sm', () => reorder(o), 'refresh'));
    return h(
      'article',
      { class: 'cpa-order', 'aria-label': 'سفارش ' + o.code },
      h(
        'div',
        { class: 'cpa-order-h' },
        kv('کد سفارش', L(o.code)),
        kv('تاریخ ثبت', jd(o.created)),
        kv('مبلغ کل', toman(total(o))),
        chip(o),
      ),
      h(
        'div',
        { class: 'cpa-order-mid' },
        thumbs(o),
        s.tab === 'cur'
          ? h(
              'p',
              { class: 'cpa-order-step' },
              ico(o.status === 'pending' ? 'clock' : 'truck'),
              o.status === 'pending'
                ? 'در صورت عدم پرداخت تا یک ساعت، سفارش لغو می‌شود.'
                : 'تحویل تقریبی: ' + jdw(eta(o)),
            )
          : null,
      ),
      h(
        'div',
        { class: 'cpa-order-f' },
        acts,
        h(
          'a',
          { class: 'cpa-btn ghost sm go', href: accountPath('orders', o.code) },
          'جزئیات سفارش',
          ico('chevL'),
        ),
      ),
    );
  }
  function tabs(list, cur, label, onPick, panelId) {
    const bs = list.map(([k, t, n]) =>
      h(
        'button',
        {
          type: 'button',
          role: 'tab',
          id: panelId + '-' + k,
          'aria-selected': String(k === cur),
          'aria-controls': panelId,
          tabindex: k === cur ? '0' : '-1',
          onclick: () => pick(k),
        },
        t,
        n != null ? h('span', { class: 'n' }, fa(n)) : null,
      ),
    );
    function pick(k) {
      bs.forEach((b, i) => {
        const on = list[i][0] === k;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      document.getElementById(panelId).setAttribute('aria-labelledby', panelId + '-' + k);
      onPick(k);
    }
    const tl = h('div', { class: 'cpa-tabs', role: 'tablist', 'aria-label': label }, bs);
    tl.addEventListener('keydown', (e) => {
      const i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowLeft') j = (i + 1) % bs.length;
      else if (e.key === 'ArrowRight') j = (i - 1 + bs.length) % bs.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = bs.length - 1;
      if (j != null) {
        e.preventDefault();
        bs[j].focus();
        pick(list[j][0]);
      }
    });
    return tl;
  }
  function vOrders(r) {
    if (r.a) return vOrder(r.a);
    const u = me();
    crumb(acc([{ t: 'سفارش‌های من' }]));
    title = 'سفارش‌های من';
    const T = [
      ['cur', 'جاری'],
      ['done', 'تحویل‌شده'],
      ['ret', 'مرجوعی'],
      ['can', 'لغوشده'],
    ].map(([k, t]) => [k, t, u.orders.filter((o) => ST[o.status].tab === k).length]);
    const list = h('div', {
      class: 'cpa-olist',
      role: 'tabpanel',
      id: 'cpa-otab',
      'aria-labelledby': 'cpa-otab-' + oTab,
    });
    const q = h('input', {
      type: 'search',
      placeholder: 'جست‌وجو با کد سفارش یا نام قطعه',
      'aria-label': 'جست‌وجو در سفارش‌ها',
      value: oQuery,
    });
    q.addEventListener('input', () => {
      oQuery = q.value;
      draw();
    });
    function draw() {
      const k = norm(oQuery);
      const items = u.orders
        .filter(
          (o) =>
            ST[o.status].tab === oTab &&
            (!k || norm(o.code).includes(k) || o.items.some((i) => norm(i.n).includes(k))),
        )
        .sort((a, b) => b.created - a.created);
      list.replaceChildren(
        ...(items.length
          ? items.map(orderCard)
          : [
              k
                ? empty(
                    'search',
                    'سفارشی با این مشخصات پیدا نشد',
                    'عبارت دیگری را امتحان کنید یا تب دیگری را ببینید.',
                  )
                : empty(
                    'box',
                    'سفارشی در این بخش ندارید',
                    'وقتی سفارشی ثبت کنید، وضعیت آن اینجا نمایش داده می‌شود.',
                    abtn('مشاهده قطعات', '', '#hero'),
                  ),
            ]),
      );
    }
    draw();
    return shell('orders', [
      head('سفارش‌های من', 'وضعیت، فاکتور و پیگیری همه سفارش‌ها'),
      box(null, [
        tabs(
          T,
          oTab,
          'وضعیت سفارش',
          (k) => {
            oTab = k;
            const url = new URL(location.href);
            url.searchParams.set('tab', k);
            window.history.replaceState(window.history.state, '', url);
            draw();
          },
          'cpa-otab',
        ),
        h('div', { class: 'cpa-toolbar' }, h('div', { class: 'cpa-search' }, ico('search'), q)),
        list,
      ]),
    ]);
  }
  function vOrder(code) {
    const u = me(),
      o = u.orders.find((x) => norm(x.code) === norm(code));
    crumb(
      acc([
        { t: 'سفارش‌های من', href: accountPath('orders') },
        { t: o ? 'سفارش ' + o.code : 'سفارش یافت نشد' },
      ]),
    );
    const back = [accountPath('orders'), 'سفارش‌های من'];
    if (!o) {
      title = 'سفارش یافت نشد';
      return shell(
        'orders',
        [
          head('سفارش یافت نشد'),
          box(
            null,
            empty(
              'search',
              'این سفارش در حساب شما پیدا نشد',
              'کد سفارش را بررسی کنید یا از فهرست سفارش‌ها انتخاب کنید.',
              abtn('سفارش‌های من', '', accountPath('orders')),
            ),
          ),
        ],
        back,
      );
    }
    title = 'جزئیات سفارش ' + o.code;
    const acts = [];
    if (o.status === 'pending') acts.push(btn('پرداخت', 'sm', () => pay(o), 'card'));
    if (o.status === 'shipped')
      acts.push(abtn('پیگیری مرسوله', 'soft sm', accountPath('track', o.code), 'truck'));
    if (canReturn(o)) acts.push(btn('درخواست مرجوعی', 'ghost sm', () => returnForm(o), 'ret'));
    if (['delivered', 'returned', 'canceled'].includes(o.status))
      acts.push(btn('خرید مجدد', 'ghost sm', () => reorder(o), 'refresh'));
    if (o.status === 'pending' || o.status === 'processing')
      acts.push(btn('لغو سفارش', 'danger sm', () => cancelOrder(o), 'x'));
    const notes = [];
    if (o.status === 'canceled') notes.push(alertEl('red', 'x', 'این سفارش لغو شده است', o.cancel));
    if (o.status === 'returned')
      notes.push(
        alertEl(
          'info',
          'ret',
          'کالا مرجوع و مبلغ بازگردانده شد',
          'کد مرجوعی ' +
            o.ret.code +
            ' · دلیل: ' +
            o.ret.reason +
            ' · مبلغ ' +
            money(total(o)) +
            ' تومان به حساب شما واریز شد.',
        ),
      );
    if (o.ret && o.status === 'delivered')
      notes.push(
        alertEl(
          'ok',
          'check',
          'درخواست مرجوعی ثبت شد',
          'کد پیگیری ' +
            o.ret.code +
            ' · کارشناس ما ظرف ۲۴ ساعت کاری برای هماهنگی ارسال با شما تماس می‌گیرد.',
        ),
      );
    if (o.status === 'delivered' && !o.ret && !canReturn(o))
      notes.push(
        alertEl(
          '',
          'info',
          'مهلت ۷ روزه مرجوعی این سفارش به پایان رسیده است.',
          'برای استفاده از گارانتی قطعه با پشتیبانی تماس بگیرید.',
        ),
      );
    const items = h(
      'ul',
      { class: 'cpa-items' },
      o.items.map((i) => {
        const it = ITEMS[i.n] || {},
          reviewed = u.reviews.some((r) => r.n === i.n);
        const ia = [];
        if (o.status === 'delivered' && !reviewed)
          ia.push(btn('ثبت نظر', 'soft sm', () => reviewForm(i.n), 'star'));
        if (it.stock !== false) ia.push(btn('افزودن به سبد', 'ghost sm', () => addCart(i.n), 'cart'));
        return h(
          'li',
          { class: 'cpa-item' },
          thumb(i.n),
          h(
            'div',
            null,
            h('h3', null, i.n),
            h(
              'div',
              { class: 'cpa-item-meta' },
              h('span', null, 'برند: ', L(it.maker || '—')),
              h('span', null, 'شماره فنی: ', L(it.art || '—')),
              h('span', null, 'تعداد: ', fa(i.q)),
            ),
            i.fit ? h('span', { class: 'cpa-fit' }, ico('check'), 'سازگار با ' + i.fit) : null,
          ),
          h(
            'div',
            { class: 'cpa-item-p' },
            h('small', null, i.q > 1 ? fa(i.q) + ' × ' + money(i.p) : 'قیمت واحد'),
            h('b', null, toman(i.p * i.q)),
          ),
          ia.length ? h('div', { class: 'cpa-item-acts cpa-noprint' }, ia) : null,
        );
      }),
    );
    const row = (k, v, cls) => h('div', { class: cls || null }, h('span', null, k), h('b', null, v));
    const sum = h(
      'div',
      { class: 'cpa-box-b cpa-sum' },
      row('مبلغ کالاها (' + fa(qty(o)) + ')', toman(subtotal(o))),
      o.disc ? row('سود شما از تخفیف', toman(o.disc), 'disc') : null,
      row('هزینه ارسال', o.shipCost ? toman(o.shipCost) : 'رایگان', o.shipCost ? null : 'free'),
      row(o.status === 'pending' ? 'مبلغ قابل پرداخت' : 'مبلغ پرداخت‌شده', toman(total(o)), 'total'),
    );
    const dl = (pairs) =>
      h(
        'dl',
        { class: 'cpa-box-b cpa-dl' },
        pairs.filter(Boolean).map(([k, v]) => h('div', null, h('dt', null, k), h('dd', null, v))),
      );
    const a = o.addr,
      sh = SHIP[o.ship.m];
    return shell(
      'orders',
      [
        head('جزئیات سفارش', 'ثبت‌شده در ' + jd(o.created) + ' ساعت ' + jt(o.created), [
          btn('چاپ فاکتور', 'ghost cpa-noprint', () => window.print(), 'print'),
        ]),
        box(
          null,
          h(
            'div',
            { class: 'cpa-od-head' },
            kv('کد سفارش', copyable(o.code)),
            kv('تاریخ ثبت', jd(o.created)),
            kv('مبلغ کل', toman(total(o))),
            chip(o),
            acts.length ? h('div', { class: 'acts cpa-noprint' }, acts) : null,
          ),
        ),
        notes,
        o.status !== 'canceled'
          ? box(
              'وضعیت سفارش',
              h('div', { class: 'cpa-box-b' }, stepper(o)),
              o.status === 'shipped' ? more('جزئیات مرسوله', accountPath('track', o.code)) : null,
            )
          : null,
        h(
          'div',
          { class: 'cpa-od' },
          h('div', null, box('اقلام سفارش (' + fa(qty(o)) + ' کالا)', items)),
          h(
            'div',
            null,
            box('خلاصه پرداخت', sum),
            box(
              'اطلاعات ارسال',
              dl([
                ['گیرنده', [a.rname, ' · ', L(fmtM(a.rmobile))]],
                ['نشانی', addrText(a)],
                ['کد پستی', L(fa(a.postal))],
                ['روش ارسال', sh.t],
                o.ship.track ? ['کد رهگیری مرسوله', copyable(o.ship.track)] : null,
                ['delivered', 'returned'].includes(o.status)
                  ? ['تحویل‌شده در', jdw(deliveredAt(o))]
                  : o.status !== 'canceled'
                    ? ['زمان تقریبی تحویل', jdw(eta(o))]
                    : null,
              ]),
            ),
            box(
              'پرداخت',
              dl([
                ['روش پرداخت', o.pay.m],
                o.pay.ref ? ['شماره پیگیری بانک', L(fa(o.pay.ref))] : ['وضعیت', 'پرداخت نشده'],
                o.pay.ref
                  ? ['زمان پرداخت', jd(o.created + 3 * MIN) + ' ساعت ' + jt(o.created + 3 * MIN)]
                  : null,
              ]),
            ),
          ),
        ),
      ],
      back,
    );
  }
  function returnForm(o) {
    const fidr = 'cpa-ret-f';
    const R = [
      'عدم تطابق با خودرو',
      'نقص فنی یا خرابی',
      'آسیب‌دیدگی در ارسال',
      'ارسال کالای اشتباه',
      'منصرف شدم (کالا پلمب و استفاده‌نشده)',
    ];
    const its = o.items.map((i, k) =>
      h(
        'label',
        { class: 'cpa-check' },
        h('input', { type: 'checkbox', name: 'it', value: String(k), checked: true }),
        h('span', null, i.n + ' (×' + fa(i.q) + ')'),
      ),
    );
    const rs = h(
      'select',
      null,
      h('option', { value: '' }, 'انتخاب دلیل'),
      R.map((x) => h('option', { value: x }, x)),
    );
    const ds = h('textarea', {
      maxlength: '500',
      placeholder: 'مثلاً: قطعه با سوکت خودروی من تفاوت دارد',
    });
    const ok = h('input', { type: 'checkbox', id: 'cpa-ret-ok', 'aria-describedby': 'cpa-ret-ok-e' }),
      okErr = h('span', { class: 'cpa-err', id: 'cpa-ret-ok-e' }),
      itErr = h('span', { class: 'cpa-err' });
    const f = h(
      'form',
      { id: fidr, class: 'cpa-form', novalidate: '' },
      h('div', null, h('div', { class: 'cpa-legend' }, 'کدام اقلام را مرجوع می‌کنید؟'), its, itErr),
      field('دلیل مرجوعی', rs),
      field('توضیحات', ds, { opt: 1 }),
      h(
        'div',
        null,
        h(
          'label',
          { class: 'cpa-check', for: 'cpa-ret-ok' },
          ok,
          h('span', null, 'قطعه نصب نشده و بسته‌بندی و برچسب اصالت آن سالم است.'),
        ),
        okErr,
      ),
      alertEl(
        'info',
        'info',
        'مهلت مرجوعی ۷ روز پس از تحویل است.',
        'هزینه ارسال مرجوعی در صورت ایراد کالا یا ارسال اشتباه با کارتو پارت است.',
      ),
    );
    rs.onchange = () => setErr(rs, '');
    f.onsubmit = (e) => {
      e.preventDefault();
      const sel = [...f.querySelectorAll('input[name=it]:checked')].map((x) => +x.value);
      let bad = null;
      itErr.textContent = sel.length ? '' : 'حداقل یک کالا را انتخاب کنید.';
      if (!sel.length) bad = f.querySelector('input[name=it]');
      setErr(rs, rs.value ? '' : 'دلیل مرجوعی را انتخاب کنید.');
      if (!rs.value && !bad) bad = rs;
      okErr.textContent = ok.checked ? '' : 'تأیید سالم بودن بسته‌بندی لازم است.';
      if (!ok.checked && !bad) bad = ok;
      if (bad) return bad.focus();
      o.ret = {
        code: 'R-' + (1000 + Math.floor(Math.random() * 9000)),
        reason: rs.value,
        items: sel,
        desc: ds.value.trim(),
        at: Date.now(),
      };
      save();
      dlg.close();
      say('درخواست مرجوعی ثبت شد');
      rerender();
    };
    openDlg('درخواست مرجوعی · ' + o.code, f, [
      h('button', { type: 'submit', form: fidr, class: 'cpa-btn' }, 'ثبت درخواست'),
      btn('انصراف', 'ghost', () => dlg.close()),
    ]);
  }

  /* ---------- tracking ---------- */
  const trackingKey = (orderCode) => customer.id + ':' + norm(orderCode);
  function vTrack(r) {
    const u = me();
    crumb(u ? acc([{ t: 'پیگیری سفارش' }]) : [{ t: 'پیگیری سفارش' }]);
    title = 'پیگیری سفارش';
    let res = null,
      miss = false;
    if (r.a) {
      const f = findOrder(r.a);
      if (f && ((u && f.u === u) || verifiedTracking.has(trackingKey(f.o.code)))) res = f.o;
      else miss = true;
    }
    const code = h('input', {
      type: 'text',
      class: 'ltr',
      dir: 'ltr',
      placeholder: 'CP-1405-0921',
      autocomplete: 'off',
      maxlength: '20',
      value: res ? '' : r.a || '',
    });
    const mob = mobileInput(u ? fmtM(u.mobile) : '');
    const formErr = h('p', { class: 'cpa-err', role: 'alert' });
    const f = h(
      'form',
      { class: 'cpa-track-form', novalidate: '' },
      field('کد سفارش', code),
      field('شماره موبایل ثبت‌شده', mob),
      h('button', { type: 'submit', class: 'cpa-btn' }, ico('search'), 'پیگیری'),
    );
    [code, mob].forEach((i) =>
      i.addEventListener('input', () => {
        setErr(i, '');
        formErr.textContent = '';
      }),
    );
    f.onsubmit = (e) => {
      e.preventDefault();
      const mark = validator(),
        c = code.value.trim(),
        mv = normMobile(mob.value);
      mark(code, c ? '' : 'کد سفارش را وارد کنید.');
      mark(mob, !mv ? 'شماره موبایل را وارد کنید.' : !okMobile(mv) ? 'شماره موبایل معتبر نیست.' : '');
      if (mark.first()) return mark.first().focus();
      const fo = findOrder(c);
      if (!fo || fo.u.mobile !== mv) {
        formErr.textContent = 'سفارشی با این کد و شماره موبایل پیدا نشد؛ اطلاعات را بررسی کنید.';
        return code.focus();
      }
      verifiedTracking.add(trackingKey(fo.o.code));
      go(accountPath('track', fo.o.code));
    };
    const cur = u
      ? u.orders.filter((o) => ['processing', 'shipped'].includes(o.status) && (!res || o !== res))
      : [];
    const formBox = box(
      res ? 'پیگیری سفارش دیگر' : 'مشخصات سفارش',
      h(
        'div',
        { class: 'cpa-box-b' },
        f,
        h(
          'p',
          { class: 'cpa-help', style: 'margin:8px 0 0' },
          'کد سفارش در پیامک تأیید سفارش و صفحه «سفارش‌های من» درج شده است.',
        ),
        formErr,
        cur.length
          ? h(
              'div',
              { class: 'cpa-picks' },
              'سفارش‌های در جریان شما:',
              cur.map((o) =>
                h('button', { type: 'button', onclick: () => go(accountPath('track', o.code)) }, o.code),
              ),
            )
          : null,
      ),
    );
    const parts = [
      head('پیگیری سفارش', 'مراحل آماده‌سازی و ارسال سفارش را لحظه‌به‌لحظه ببینید.'),
      miss
        ? alertEl(
            u ? 'warn' : 'info',
            u ? 'warn' : 'lock',
            u
              ? 'سفارشی با کد ' + r.a + ' در حساب شما پیدا نشد.'
              : 'برای مشاهده وضعیت، شماره موبایل ثبت‌شده در سفارش را وارد کنید.',
          )
        : null,
      ...(res ? trackResult(res) : []),
      formBox,
    ];
    return u ? shell('track', parts) : h('div', { class: 'cpa-main cpa-solo' }, parts);
  }
  function trackResult(o) {
    const sh = SHIP[o.ship.m],
      u = me();
    const sum = box(
      null,
      h(
        'div',
        { class: 'cpa-od-head' },
        kv('کد سفارش', copyable(o.code)),
        kv('وضعیت', chip(o)),
        kv('روش ارسال', sh.t),
        ['delivered', 'returned'].includes(o.status)
          ? kv('تحویل‌شده در', jdw(deliveredAt(o)))
          : o.status === 'canceled'
            ? null
            : kv('تحویل تقریبی', jdw(eta(o))),
        u && u.orders.includes(o)
          ? h('div', { class: 'acts' }, abtn('جزئیات سفارش', 'ghost sm', accountPath('orders', o.code)))
          : null,
      ),
    );
    const steps_ = box(
      'مراحل سفارش',
      h(
        'div',
        { class: 'cpa-box-b' },
        o.status === 'canceled' ? alertEl('red', 'x', 'این سفارش لغو شده است', o.cancel) : stepper(o),
      ),
    );
    const carrier =
      o.ship.track && ['shipped', 'delivered', 'returned'].includes(o.status)
        ? box(
            'اطلاعات مرسوله',
            h(
              'div',
              { class: 'cpa-box-b cpa-carrier' },
              kv('شرکت حمل', sh.t),
              kv('کد رهگیری مرسوله', copyable(o.ship.track)),
              sh.url
                ? h(
                    'div',
                    { class: 'acts' },
                    h(
                      'a',
                      { class: 'cpa-btn ghost sm', href: sh.url, target: '_blank', rel: 'noopener' },
                      'رهگیری در سایت ' + (o.ship.m === 'post' ? 'پست' : sh.t),
                      ico('chevL'),
                    ),
                  )
                : null,
            ),
          )
        : null;
    const courier =
      o.ship.m === 'courier' && ['processing', 'shipped'].includes(o.status)
        ? alertEl(
            'info',
            'truck',
            'ارسال با پیک کارتو پارت',
            'پیش از ارسال، همکار ما برای هماهنگی زمان تحویل با ' + 'شماره گیرنده تماس می‌گیرد.',
          )
        : null;
    const tl = box(
      'تاریخچه سفارش',
      h(
        'div',
        { class: 'cpa-box-b' },
        h(
          'ol',
          { class: 'cpa-tl' },
          events(o).map((e) =>
            h(
              'li',
              null,
              h(
                'time',
                { datetime: new Date(e.at).toISOString() },
                jd(e.at, { day: 'numeric', month: 'long' }),
                h('br'),
                'ساعت ' + jt(e.at),
              ),
              h('div', null, h('b', null, e.t), e.s ? h('small', null, e.s) : null),
            ),
          ),
        ),
      ),
    );
    const help = alertEl('', 'headset', 'سؤالی درباره ارسال دارید؟', [
      'پشتیبانی سفارش همه‌روزه ۹ تا ۲۱: ',
      h(
        'a',
        { href: 'tel:+982112345679', class: 'ltr', dir: 'ltr', style: 'font-weight:700' },
        '۰۲۱-۱۲۳۴ ۵۶۷۹',
      ),
    ]);
    return [sum, courier, steps_, carrier, tl, help];
  }

  /* ---------- addresses ---------- */
  function vAddr() {
    const u = me();
    crumb(acc([{ t: 'نشانی‌های من' }]));
    title = 'نشانی‌های من';
    const list = u.addresses.slice().sort((a, b) => (b.def ? 1 : 0) - (a.def ? 1 : 0));
    return shell('addresses', [
      head('نشانی‌های من', 'نشانی پیش‌فرض هنگام ثبت سفارش خودکار انتخاب می‌شود.', [
        btn('افزودن نشانی جدید', '', () => addrForm(), 'plus'),
      ]),
      box(
        null,
        list.length
          ? h('div', { class: 'cpa-cards' }, list.map(addrCard))
          : empty(
              'pin',
              'هنوز نشانی ثبت نکرده‌اید',
              'نشانی خانه، محل کار یا تعمیرگاه را ثبت کنید تا خرید بعدی سریع‌تر انجام شود.',
              btn('افزودن نشانی', '', () => addrForm(), 'plus'),
            ),
      ),
    ]);
  }
  function addrCard(a) {
    const u = me();
    return h(
      'article',
      { class: 'cpa-card' + (a.def ? ' def' : '') },
      h(
        'div',
        { class: 'cpa-card-h' },
        ico('pin'),
        h('b', null, a.title),
        a.def ? h('span', { class: 'cpa-chip ok' }, 'پیش‌فرض') : null,
      ),
      h('p', null, addrText(a)),
      h(
        'div',
        { class: 'rows' },
        h('span', null, 'گیرنده: ', h('b', null, a.rname)),
        h('span', null, 'موبایل: ', h('b', null, L(fmtM(a.rmobile)))),
        h('span', null, 'کد پستی: ', h('b', null, L(fa(a.postal)))),
      ),
      h(
        'div',
        { class: 'cpa-card-f' },
        a.def
          ? null
          : h(
              'button',
              {
                type: 'button',
                class: 'cpa-link',
                onclick: () => {
                  u.addresses.forEach((x) => (x.def = x === a));
                  save();
                  say('نشانی پیش‌فرض تغییر کرد');
                  rerender();
                },
              },
              'انتخاب به‌عنوان پیش‌فرض',
            ),
        h(
          'div',
          { class: 'r' },
          h(
            'button',
            {
              type: 'button',
              class: 'cpa-iconbtn',
              'aria-label': 'ویرایش نشانی ' + a.title,
              title: 'ویرایش',
              onclick: () => addrForm(a),
            },
            ico('edit'),
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'cpa-iconbtn',
              'aria-label': 'حذف نشانی ' + a.title,
              title: 'حذف',
              onclick: async () => {
                if (
                  !(await confirmDlg('حذف نشانی', 'نشانی «' + a.title + '» حذف شود؟', 'حذف نشانی', true))
                )
                  return;
                u.addresses = u.addresses.filter((x) => x !== a);
                if (a.def && u.addresses[0]) u.addresses[0].def = true;
                save();
                say('نشانی حذف شد');
                rerender();
              },
            },
            ico('trash'),
          ),
        ),
      ),
    );
  }
  function addrForm(a) {
    const u = me(),
      isNew = !a;
    a = a || {};
    const fida = 'cpa-addr-f';
    const tg = h(
      'div',
      { class: 'cpa-radios', role: 'radiogroup', 'aria-labelledby': 'cpa-at-l' },
      ['خانه', 'محل کار', 'تعمیرگاه', 'سایر'].map((t) =>
        h(
          'label',
          null,
          h('input', { type: 'radio', name: 'cpa-at', value: t, checked: (a.title || 'خانه') === t }),
          h('span', null, t),
        ),
      ),
    );
    const pv = h(
      'select',
      { autocomplete: 'address-level1' },
      h('option', { value: '' }, 'انتخاب استان'),
      PROV.map((p) => h('option', { value: p, selected: (a.province || '') === p }, p)),
    );
    const ct = h('input', {
      type: 'text',
      autocomplete: 'address-level2',
      maxlength: '40',
      value: a.city || '',
    });
    const ln = h('textarea', {
      autocomplete: 'street-address',
      maxlength: '250',
      rows: '3',
      placeholder: 'خیابان اصلی، خیابان فرعی، کوچه، نام ساختمان',
    });
    ln.value = a.line || '';
    const pl = h('input', {
        type: 'text',
        inputmode: 'numeric',
        maxlength: '6',
        value: a.plaque ? fa(a.plaque) : '',
      }),
      un = h('input', {
        type: 'text',
        inputmode: 'numeric',
        maxlength: '4',
        value: a.unit ? fa(a.unit) : '',
      });
    const pc = h('input', {
      type: 'text',
      inputmode: 'numeric',
      class: 'ltr',
      dir: 'ltr',
      maxlength: '12',
      autocomplete: 'postal-code',
      placeholder: '۱۰ رقم بدون خط تیره',
      value: a.postal ? fa(a.postal) : '',
    });
    const rn = h('input', { type: 'text', autocomplete: 'name', maxlength: '60', value: a.rname || '' }),
      rm = mobileInput(a.rmobile ? fmtM(a.rmobile) : '');
    const self = h('input', { type: 'checkbox', id: 'cpa-self' });
    self.checked = isNew || (a.rmobile === u.mobile && a.rname === fullName(u));
    const applySelf = () => {
      if (self.checked) {
        rn.value = fullName(u);
        rm.value = fmtM(u.mobile);
        setErr(rn, '');
        setErr(rm, '');
      }
      rn.readOnly = rm.readOnly = self.checked;
    };
    applySelf();
    self.onchange = applySelf;
    const df = h('input', { type: 'checkbox', id: 'cpa-def' });
    df.checked = isNew ? !u.addresses.length : !!a.def;
    const f = h(
      'form',
      { id: fida, class: 'cpa-form', novalidate: '' },
      h(
        'div',
        null,
        h('div', { class: 'cpa-legend', id: 'cpa-at-l', style: 'margin-bottom:8px' }, 'عنوان نشانی'),
        tg,
      ),
      h('div', { class: 'cpa-grid2' }, field('استان', pv), field('شهر', ct)),
      field('نشانی پستی', ln, { help: 'نام خیابان و کوچه را کامل بنویسید تا مرسوله بدون تأخیر برسد.' }),
      h(
        'div',
        { class: 'cpa-grid3 keep' },
        field('پلاک', pl),
        field('واحد', un, { opt: 1 }),
        field('کد پستی', pc),
      ),
      h(
        'label',
        { class: 'cpa-check', for: 'cpa-self' },
        self,
        h('span', null, 'گیرنده سفارش خودم هستم'),
      ),
      h(
        'div',
        { class: 'cpa-grid2' },
        field('نام و نام خانوادگی گیرنده', rn),
        field('موبایل گیرنده', rm),
      ),
      h('label', { class: 'cpa-check', for: 'cpa-def' }, df, h('span', null, 'این نشانی پیش‌فرض باشد')),
    );
    [pv, ct, ln, pl, pc, rn, rm].forEach((i) => i.addEventListener('input', () => setErr(i, '')));
    f.onsubmit = (e) => {
      e.preventDefault();
      const mark = validator();
      mark(pv, pv.value ? '' : 'استان را انتخاب کنید.');
      mark(ct, ct.value.trim().length >= 2 ? '' : 'نام شهر را وارد کنید.');
      mark(ln, ln.value.trim().length >= 10 ? '' : 'نشانی را کامل‌تر بنویسید (حداقل ۱۰ حرف).');
      const plv = en(pl.value).trim();
      mark(pl, plv ? '' : 'پلاک را وارد کنید.');
      const pcv = en(pc.value).replace(/[\s-]/g, '');
      mark(pc, /^\d{10}$/.test(pcv) ? '' : 'کد پستی باید ۱۰ رقم باشد.');
      mark(rn, rn.value.trim().length >= 3 ? '' : 'نام گیرنده را وارد کنید.');
      const rmv = normMobile(rm.value);
      mark(rm, okMobile(rmv) ? '' : 'شماره موبایل گیرنده معتبر نیست.');
      if (mark.first()) return mark.first().focus();
      const rec = {
        id: a.id || 'a' + Date.now().toString(36),
        title: (f.querySelector('input[name=cpa-at]:checked') || {}).value || 'خانه',
        province: pv.value,
        city: ct.value.trim(),
        line: ln.value.trim(),
        plaque: plv,
        unit: en(un.value).trim(),
        postal: pcv,
        rname: rn.value.trim(),
        rmobile: rmv,
        def: df.checked,
      };
      if (rec.def) u.addresses.forEach((x) => (x.def = false));
      if (isNew) u.addresses.push(rec);
      else
        Object.assign(
          u.addresses.find((x) => x.id === a.id),
          rec,
        );
      if (!u.addresses.some((x) => x.def)) u.addresses[0].def = true;
      save();
      dlg.close();
      say(isNew ? 'نشانی جدید ذخیره شد' : 'تغییرات نشانی ذخیره شد');
      rerender();
    };
    openDlg(isNew ? 'افزودن نشانی جدید' : 'ویرایش نشانی', f, [
      h('button', { type: 'submit', form: fida, class: 'cpa-btn' }, 'ذخیره نشانی'),
      btn('انصراف', 'ghost', () => dlg.close()),
    ]);
  }

  /* ---------- wishlist ---------- */
  function vWish() {
    const u = me();
    crumb(acc([{ t: 'علاقه‌مندی‌ها' }]));
    title = 'علاقه‌مندی‌ها';
    const names = favList(),
      v = G && G.active();
    const avail = names.filter((n) => ITEMS[n] && ITEMS[n].stock !== false);
    const card = (n) => {
      const it = ITEMS[n] || {},
        inStock = it.price && it.stock !== false,
        notify = u.notify.includes(n);
      let fit = null;
      if (v && BR[n]) {
        const c = G.compat({ brand: BR[n] }, v);
        fit =
          c === 'yes'
            ? h('span', { class: 'cpa-fitchip yes' }, ico('check'), 'سازگار با ' + G.label(v))
            : c === 'no'
              ? h('span', { class: 'cpa-fitchip no' }, ico('warn'), 'با ' + G.label(v) + ' سازگار نیست')
              : null;
      }
      return h(
        'article',
        { class: 'cpa-w' },
        h(
          'div',
          { class: 'img' },
          IMG[n] ? h('img', { src: IMG[n], alt: n, loading: 'lazy' }) : ico('box'),
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'rm',
            'aria-label': 'حذف ' + n + ' از علاقه‌مندی‌ها',
            title: 'حذف از علاقه‌مندی‌ها',
            onclick: () => {
              toggleFavorite(n);
              say('از علاقه‌مندی‌ها حذف شد');
              rerender();
            },
          },
          ico('heart'),
        ),
        h('small', null, [it.maker, BR[n]].filter(Boolean).join(' · ')),
        h('h3', null, n),
        it.art ? h('small', null, 'شماره فنی: ', L(it.art)) : null,
        fit,
        inStock
          ? h('div', { class: 'price' }, toman(it.price))
          : h('div', { class: 'price na' }, it.price ? 'ناموجود' : 'قیمت را استعلام کنید'),
        inStock
          ? btn('افزودن به سبد', 'sm', () => addCart(n), 'cart')
          : it.price
            ? btn(
                notify ? 'موجود شد خبرتان می‌کنیم' : 'موجود شد خبرم کن',
                notify ? 'soft sm' : 'ghost sm',
                () => {
                  u.notify = notify ? u.notify.filter((x) => x !== n) : [...u.notify, n];
                  save();
                  say(notify ? 'اطلاع‌رسانی لغو شد' : 'وقتی موجود شد پیامک می‌دهیم');
                  rerender();
                },
                'bell',
                { 'aria-pressed': String(notify) },
              )
            : abtn('استعلام قیمت', 'ghost sm', 'Estelam.html'),
      );
    };
    return shell('wishlist', [
      head(
        'علاقه‌مندی‌ها',
        names.length ? fa(names.length) + ' قطعه ذخیره‌شده' : 'قطعه‌هایی که بعداً می‌خواهید بخرید',
        avail.length > 1
          ? [
              btn(
                'افزودن موجودها به سبد',
                'ghost',
                () => {
                  avail.forEach((n) => {
                    cart[n] = (Number(cart[n]) || 0) + 1;
                  });
                  try {
                    writeStore('cart', cart);
                  } catch {}
                  say(fa(avail.length) + ' قطعه به سبد خرید اضافه شد');
                },
                'cart',
              ),
            ]
          : null,
      ),
      box(
        null,
        names.length
          ? h('div', { class: 'cpa-wgrid' }, names.map(card))
          : empty(
              'heart',
              'فهرست علاقه‌مندی‌های شما خالی است',
              'با زدن ♡ روی هر قطعه، آن را اینجا ذخیره کنید تا بعداً سریع پیدایش کنید.',
              abtn('مشاهده قطعات', '', '#hero'),
            ),
      ),
    ]);
  }

  /* ---------- vehicles ---------- */
  function vVeh() {
    const u = me();
    crumb(acc([{ t: 'خودروهای من' }]));
    title = 'خودروهای من';
    if (!G)
      return shell('vehicles', [head('خودروهای من'), box(null, empty('car', 'این بخش در دسترس نیست'))]);
    const act = G.active(),
      list = G.list()
        .slice()
        .sort(
          (a, b) =>
            (act && b.id === act.id ? 1 : 0) - (act && a.id === act.id ? 1 : 0) ||
            (b.usedAt || 0) - (a.usedAt || 0),
        );
    const card = (v) => {
      const on = act && act.id === v.id,
        vin = v.vin;
      return h(
        'article',
        { class: 'cpa-vcard' + (on ? ' on' : '') },
        h('i', null, ico('car')),
        h(
          'div',
          { class: 't' },
          h(
            'div',
            { class: 'cpa-card-h' },
            h('b', null, G.label(v)),
            on ? h('span', { class: 'cpa-chip ok' }, 'خودروی فعال') : null,
          ),
          h(
            'small',
            null,
            [v.brand, v.model, v.trim, v.year ? 'سال ' + v.year : ''].filter(Boolean).join(' · '),
          ),
          h(
            'small',
            null,
            'شماره شاسی (VIN): ',
            vin
              ? L(vin)
              : h(
                  'button',
                  {
                    type: 'button',
                    class: 'cpa-link',
                    onclick: () => {
                      vEdit = v.id;
                      rerender();
                      focusForm();
                    },
                  },
                  'افزودن',
                ),
          ),
          h(
            'div',
            { class: 'acts' },
            on
              ? abtn('قطعات سازگار', 'sm', '#/vehicle', 'search')
              : btn(
                  'انتخاب به‌عنوان فعال',
                  'soft sm',
                  async () => {
                    try { await G.activate(v.id); } catch (e) { say(e.message); return; }
                    say('خودروی فعال: ' + G.label(v));
                    rerender();
                  },
                  'check',
                ),
            btn(
              'ویرایش',
              'ghost sm',
              () => {
                vEdit = v.id;
                rerender();
                focusForm();
              },
              'edit',
            ),
            btn(
              'حذف',
              'ghost sm',
              async () => {
                if (
                  !(await confirmDlg(
                    'حذف خودرو',
                    '«' + G.label(v) + '» از خودروهای شما حذف شود؟',
                    'حذف خودرو',
                    true,
                  ))
                )
                  return;
                try { await G.remove(v.id); } catch (e) { say(e.message); return; }
                say('خودرو حذف شد');
                rerender();
              },
              'trash',
            ),
          ),
        ),
      );
    };
    const editV = vEdit && vEdit !== 'new' ? list.find((x) => x.id === vEdit) : null;
    return shell('vehicles', [
      head('خودروهای من', 'خودروی فعال در همه صفحات برای نمایش قطعات سازگار استفاده می‌شود.', [
        btn(
          'افزودن خودرو',
          '',
          () => {
            vEdit = 'new';
            rerender();
            focusForm();
          },
          'plus',
        ),
      ]),
      G.error() ? box('خطای دریافت گاراژ', h('p',null,G.error()), btn('تلاش دوباره','ghost',G.reload)) : null,
      vEdit === 'request' ? missingVehicleForm() : vEdit ? vehForm(editV) : null,
      btn('خودروی من در فهرست نیست','soft',() => { requestDraft={}; vEdit='request'; rerender(); }),
      G.legacy().length ? box('خودروهای قبلی این مرورگر', G.legacy().map(v =>
        h('p',null,G.label(v),btn('درخواست بررسی','soft',()=>{
          requestDraft={legacyId:v.id,make:v.brand,model:v.model,year:v.year,details:v.trim};
          vEdit='request';rerender();
        })))) : null,
      G.requests().length ? box('درخواست‌های خودرو', G.requests().map(r => h('p',null,
        [r.make,r.model,r.year,r.details].filter(Boolean).join(' · '), ' — ',
        {pending:'در انتظار بررسی',approved:'تأیید شد',rejected:'رد شد'}[r.status],
        r.reason ? ' · ' + r.reason : ''))) : null,
      box(
        null,
        list.length
          ? h('div', { class: 'cpa-vlist' }, list.map(card))
          : empty(
              'car',
              'هنوز خودرویی ثبت نکرده‌اید',
              'با ثبت خودرو، فقط قطعاتی را می‌بینید که با آن سازگار است.',
              btn(
                'افزودن خودرو',
                '',
                () => {
                  vEdit = 'new';
                  rerender();
                  focusForm();
                },
                'plus',
              ),
            ),
      ),
      alertEl(
        'info',
        'info',
        'چرا شماره شاسی (VIN)؟',
        'با ثبت شماره ۱۷ کاراکتری شاسی، کارشناسان ما پیش از ارسال، تطابق قطعه را با مشخصات کارخانه‌ای خودروی شما دقیق‌تر بررسی می‌کنند.',
      ),
    ]);
  }
  const focusForm = () =>
    requestAnimationFrame(() => {
      const s = body.querySelector('#cpa-veh-f select');
      if (s) {
        s.focus({ preventScroll: true });
        s.closest('.cpa-box').scrollIntoView({ block: 'start', behavior: 'auto' });
      }
    });
  function missingVehicleForm() {
    const form = h('form',{class:'cpa-form'});
    for (const [name,label,max] of [['make','برند',160],['model','مدل',160],['year','سال مدل',4],['details','نسل، تیپ، موتور یا گیربکس',1000]]) {
      const input = h('input',{name,maxlength:max,required:name==='make'||name==='model',value:requestDraft[name] || ''});
      form.append(field(label,input));
    }
    const submit = h('button',{type:'submit',class:'cpa-btn'},'ارسال درخواست');
    form.append(submit,btn('انصراف','ghost',()=>{vEdit=null;rerender();}));
    form.onsubmit = async e => {
      e.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      const year = en(values.year).trim();
      if (year && (!/^\d{4}$/.test(year) || Number(year)<1880 || Number(year)>2500)) {
        say('سال مدل باید یک سال چهاررقمی معتبر باشد'); return;
      }
      submit.disabled=true;
      try {
        await G.request({...values,year:year ? Number(year) : null},requestDraft.legacyId);
        vEdit=null; requestDraft={}; rerender(); say('درخواست برای بررسی مدیر ثبت شد');
      } catch(error) { say(error.message); } finally {submit.disabled=false;}
    };
    return box('درخواست ثبت نسخهٔ خودرو',form);
  }
  function vehForm(v) {
    const u = me();
    const picker = h('div', { class: 'vehicle-picker' });
    let selected = v;
    disposePicker = mountVehiclePicker(picker, v, value => { selected = value; });
    const vin = h('input', {
      type: 'text',
      class: 'ltr',
      dir: 'ltr',
      maxlength: '17',
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: 'KMHJU81VBCU123456',
      value: v?.vin || '',
    });
    vin.addEventListener('input', () => {
      vin.value = en(vin.value)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');
      setErr(vin, '');
    });
    const f = h(
      'form',
      { id: 'cpa-veh-f', class: 'cpa-form', novalidate: '' },
      picker,
      btn('درخواست نسخهٔ ناموجود','ghost',() => {
        const selectedNames = Array.from(picker.querySelectorAll('select')).map(el=>el.value ? el.selectedOptions[0]?.text : '');
        requestDraft={make:selectedNames[0],model:selectedNames[1],details:selectedNames.slice(2,4).filter(Boolean).join(' · '),year:selected?.year};
        vEdit='request';rerender();
      }),
      field('شماره شاسی (VIN)', vin, {
        opt: 1,
        help: '۱۷ کاراکتر؛ روی کارت خودرو و پایین شیشه جلو درج شده است.',
      }),
      h(
        'div',
        { class: 'cpa-form-acts' },
        h('button', { type: 'submit', class: 'cpa-btn' }, v ? 'ذخیره تغییرات' : 'افزودن و فعال‌سازی'),
        btn('انصراف', 'ghost', () => {
          vEdit = null;
          rerender();
        }),
      ),
    );
    f.onsubmit = async (e) => {
      e.preventDefault();
      const mark = validator();
      if (!selected) {
        say('مشخصات خودرو را انتخاب کنید.');
        picker.querySelector('select')?.focus();
        return;
      }
      const vv = vin.value.trim();
      mark(
        vin,
        !vv || /^[A-HJ-NPR-Z0-9]{17}$/.test(vv)
          ? ''
          : 'شماره شاسی باید ۱۷ کاراکتر باشد و حروف I، O و Q ندارد.',
      );
      if (mark.first()) return mark.first().focus();
      const data = selected;
      const submit = f.querySelector('[type=submit]');
      submit.disabled = true;
      try {
        if (v) {
          const r = await G.update(v.id, data, vv);
          if (!r.ok) {
            say(r.dup ? 'این خودرو قبلاً در فهرست شما ثبت شده است.' : 'ذخیره انجام نشد.');
            return picker.querySelector('select')?.focus();
          }

          say('مشخصات خودرو ذخیره شد');
        } else {
          const r = await G.add(data, vv);

          say(r.dup ? 'این خودرو قبلاً ثبت شده بود و اکنون فعال است' : 'خودرو اضافه و فعال شد');
        }
        vEdit = null;
        rerender();
      } catch (error) { say(error.message); } finally { submit.disabled=false; }
    };
    return box(v ? 'ویرایش خودرو' : 'افزودن خودرو', h('div', { class: 'cpa-box-b' }, f));
  }

  /* ---------- reviews ---------- */
  function stars(n) {
    return h(
      'span',
      { class: 'cpa-stars', role: 'img', 'aria-label': fa(n) + ' از ۵ ستاره' },
      [1, 2, 3, 4, 5].map((i) => {
        const s = ico('star');
        if (i <= n) s.classList.add('on');
        return s;
      }),
    );
  }
  function vRev() {
    const u = me();
    crumb(acc([{ t: 'نظرات من' }]));
    title = 'نظرات من';
    const w = waiting(u),
      mine = u.reviews.slice().sort((a, b) => b.at - a.at);
    if (!rTab) rTab = w.length ? 'wait' : 'mine';
    const panel = h('div', { role: 'tabpanel', id: 'cpa-rtab', 'aria-labelledby': 'cpa-rtab-' + rTab });
    const ST_R = {
      published: ['منتشر شده', 'ok'],
      pending: ['در انتظار تأیید', 'warn'],
      rejected: ['تأیید نشده', 'red'],
    };
    const draw = () =>
      panel.replaceChildren(
        ...(rTab === 'wait'
          ? w.length
            ? w.map((x) =>
                h(
                  'div',
                  { class: 'cpa-wrow' },
                  thumb(x.n),
                  h(
                    'div',
                    null,
                    h('b', null, x.n),
                    h('small', null, 'تحویل‌شده در ' + jd(x.at) + ' · سفارش ' + x.code),
                  ),
                  btn('ثبت نظر', 'soft sm', () => reviewForm(x.n), 'star'),
                ),
              )
            : [
                empty(
                  'star',
                  'نظری در انتظار ثبت نیست',
                  'پس از تحویل هر سفارش، می‌توانید درباره قطعه‌ها نظر بدهید.',
                ),
              ]
          : mine.length
            ? mine.map((r) => {
                const s = ST_R[r.status];
                return h(
                  'article',
                  { class: 'cpa-rv' },
                  thumb(r.n),
                  h(
                    'div',
                    null,
                    h(
                      'div',
                      { class: 'cpa-rv-h' },
                      h('b', null, r.n),
                      stars(r.rate),
                      h('span', { class: 'cpa-chip ' + s[1] }, s[0]),
                    ),
                    r.title ? h('h4', null, r.title) : null,
                    h('p', null, r.text),
                    r.pros.length || r.cons.length
                      ? h(
                          'div',
                          { class: 'cpa-pc' },
                          r.pros.map((p) => h('span', { class: 'pro' }, p)),
                          r.cons.map((c) => h('span', { class: 'con' }, c)),
                        )
                      : null,
                    h(
                      'div',
                      { class: 'cpa-rv-f' },
                      h('span', null, jd(r.at)),
                      h(
                        'span',
                        null,
                        r.status === 'published'
                          ? '· ' + fa(r.likes || 0) + ' نفر این نظر را مفید دانستند'
                          : '· پس از بررسی (حداکثر ۲۴ ساعت) منتشر می‌شود',
                      ),
                      h(
                        'div',
                        { class: 'r' },
                        r.status !== 'published'
                          ? h(
                              'button',
                              {
                                type: 'button',
                                class: 'cpa-iconbtn',
                                'aria-label': 'ویرایش نظر ' + r.n,
                                title: 'ویرایش',
                                onclick: () => reviewForm(r.n, r),
                              },
                              ico('edit'),
                            )
                          : null,
                        h(
                          'button',
                          {
                            type: 'button',
                            class: 'cpa-iconbtn',
                            'aria-label': 'حذف نظر ' + r.n,
                            title: 'حذف',
                            onclick: async () => {
                              if (
                                !(await confirmDlg(
                                  'حذف نظر',
                                  'نظر شما درباره «' + r.n + '» حذف شود؟',
                                  'حذف نظر',
                                  true,
                                ))
                              )
                                return;
                              u.reviews = u.reviews.filter((x) => x !== r);
                              save();
                              say('نظر حذف شد');
                              rerender();
                            },
                          },
                          ico('trash'),
                        ),
                      ),
                    ),
                  ),
                );
              })
            : [
                empty(
                  'chat',
                  'هنوز نظری ثبت نکرده‌اید',
                  'تجربه شما به دیگر رانندگان کمک می‌کند قطعه درست را انتخاب کنند.',
                ),
              ]),
      );
    draw();
    return shell('reviews', [
      head('نظرات من', 'نظر شما درباره کیفیت و تطابق قطعه، به خرید دیگران کمک می‌کند.'),
      box(null, [
        tabs(
          [
            ['wait', 'منتظر نظر شما', w.length],
            ['mine', 'نظرات ثبت‌شده', mine.length],
          ],
          rTab,
          'نظرات',
          (k) => {
            rTab = k;
            draw();
          },
          'cpa-rtab',
        ),
        panel,
      ]),
    ]);
  }
  function reviewForm(n, r) {
    const u = me(),
      LBL = ['', 'خیلی بد', 'بد', 'معمولی', 'خوب', 'عالی'],
      fidv = 'cpa-rv-f';
    const rl = h(
        'div',
        { class: 'cpa-rate-l', 'aria-live': 'polite' },
        r ? LBL[r.rate] : 'امتیاز را انتخاب کنید',
      ),
      rateErr = h('span', { class: 'cpa-err' });
    const rate = h('div', { class: 'cpa-rate', role: 'radiogroup', 'aria-labelledby': 'cpa-rate-t' });
    for (let i = 5; i >= 1; i--) {
      const inp = h('input', {
        type: 'radio',
        name: 'cpa-rate',
        id: 'cpa-star-' + i,
        value: String(i),
        checked: !!(r && r.rate === i),
      });
      inp.onchange = () => {
        rl.textContent = LBL[i];
        rateErr.textContent = '';
      };
      rate.append(
        inp,
        h(
          'label',
          { for: 'cpa-star-' + i, title: LBL[i] },
          ico('star'),
          h('span', { class: 'sr' }, fa(i) + ' ستاره، ' + LBL[i]),
        ),
      );
    }
    const tt = h('input', {
      type: 'text',
      maxlength: '80',
      value: r ? r.title : '',
      placeholder: 'خلاصه تجربه شما در یک جمله',
    });
    const tx = h('textarea', {
      maxlength: '1000',
      placeholder: 'کیفیت ساخت، تطابق با خودرو، نصب و عملکرد قطعه',
    });
    tx.value = r ? r.text : '';
    const pr = h('textarea', {
      rows: '2',
      maxlength: '300',
      style: 'min-height:72px',
      placeholder: 'هر مورد در یک خط',
    });
    pr.value = r ? r.pros.join('\n') : '';
    const cn = h('textarea', {
      rows: '2',
      maxlength: '300',
      style: 'min-height:72px',
      placeholder: 'هر مورد در یک خط',
    });
    cn.value = r ? r.cons.join('\n') : '';
    const rec = h(
      'div',
      { class: 'cpa-radios', role: 'radiogroup', 'aria-label': 'خرید این قطعه را پیشنهاد می‌کنید؟' },
      [
        ['yes', 'پیشنهاد می‌کنم'],
        ['no', 'پیشنهاد نمی‌کنم'],
        ['na', 'مطمئن نیستم'],
      ].map(([k, t]) =>
        h(
          'label',
          null,
          h('input', { type: 'radio', name: 'cpa-rec', value: k, checked: (r ? r.rec : 'yes') === k }),
          h('span', null, t),
        ),
      ),
    );
    const an = h('input', { type: 'checkbox', id: 'cpa-anon' });
    an.checked = !!(r && r.anon);
    const f = h(
      'form',
      { id: fidv, class: 'cpa-form', novalidate: '' },
      h('div', { style: 'display:flex;gap:12px;align-items:center' }, thumb(n), h('b', null, n)),
      h(
        'div',
        null,
        h('div', { class: 'cpa-legend', id: 'cpa-rate-t' }, 'امتیاز شما'),
        rate,
        rl,
        rateErr,
      ),
      field('عنوان نظر', tt, { opt: 1 }),
      field('متن نظر', tx, { help: 'حداقل ۲۰ حرف' }),
      h(
        'div',
        { class: 'cpa-grid2' },
        field('نقاط قوت', pr, { opt: 1 }),
        field('نقاط ضعف', cn, { opt: 1 }),
      ),
      h(
        'div',
        null,
        h(
          'div',
          { class: 'cpa-legend', style: 'margin-bottom:8px' },
          'خرید این قطعه را پیشنهاد می‌کنید؟',
        ),
        rec,
      ),
      h(
        'label',
        { class: 'cpa-check', for: 'cpa-anon' },
        an,
        h('span', null, 'نظرم بدون نام نمایش داده شود'),
      ),
    );
    tx.addEventListener('input', () => setErr(tx, ''));
    f.onsubmit = (e) => {
      e.preventDefault();
      const rv = f.querySelector('input[name=cpa-rate]:checked');
      let bad = null;
      rateErr.textContent = rv ? '' : 'امتیاز را انتخاب کنید.';
      if (!rv) bad = f.querySelector('#cpa-star-1');
      setErr(tx, tx.value.trim().length >= 20 ? '' : 'متن نظر باید حداقل ۲۰ حرف باشد.');
      if (tx.value.trim().length < 20 && !bad) bad = tx;
      if (bad) return bad.focus();
      const lines = (t) =>
        t.value
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 5);
      const data = {
        rate: +rv.value,
        title: tt.value.trim(),
        text: tx.value.trim(),
        pros: lines(pr),
        cons: lines(cn),
        rec: (f.querySelector('input[name=cpa-rec]:checked') || {}).value || 'yes',
        anon: an.checked,
        status: 'pending',
        at: Date.now(),
      };
      if (r) Object.assign(r, data);
      else u.reviews.push(Object.assign({ id: 'r' + Date.now().toString(36), n, likes: 0 }, data));
      save();
      dlg.close();
      rTab = 'mine';
      say('نظر شما ثبت شد و پس از بررسی منتشر می‌شود');
      rerender();
    };
    openDlg(r ? 'ویرایش نظر' : 'ثبت نظر', f, [
      h('button', { type: 'submit', form: fidv, class: 'cpa-btn' }, r ? 'ذخیره تغییرات' : 'ثبت نظر'),
      btn('انصراف', 'ghost', () => dlg.close()),
    ]);
  }

  const views = {
    orders: vOrders,
    track: vTrack,
    addresses: vAddr,
    wishlist: vWish,
    vehicles: vVeh,
    reviews: vRev,
  };
  function go(path) {
    if (path === location.pathname) rerender();
    else navigate(path);
  }
  function render(first) {
    disposePicker?.();
    disposePicker = undefined;
    if (first && dlg.open) dlg.close();
    if (key === 'dashboard') {
      title = 'حساب کاربری';
      crumb([{ t: title }]);
      body.replaceChildren();
    } else if (key === 'profile') {
      title = 'اطلاعات حساب';
      crumb(acc([{ t: title }]));
      body.replaceChildren();
    } else body.replaceChildren(views[key]({ p: key, a: code }));
    const u = me(),
      active = G.active(),
      pending = waiting(u);
    const counts = {
      orders: u.orders.filter((o) => ST[o.status].tab === 'cur').length,
      done: u.orders.filter((o) => ST[o.status].tab === 'done').length,
      ret: u.orders.filter((o) => ST[o.status].tab === 'ret').length,
      vehicles: G.list().length,
      wishlist: favList().length,
      reviews: pending.length,
      addresses: u.addresses.length,
    };
    publish({
      key,
      title,
      crumbs,
      name: fullName(u),
      initial: initial(u),
      mobile: fmtM(u.mobile),
      pct: completeness(u),
      counts,
      vehicle: active ? G.label(active) : '',
      joined: u.joined ? jd(u.joined) : '—',
      last: u.lastLogin ? jd(u.lastLogin, { day: 'numeric', month: 'long' }) + ' ساعت ' + jt(u.lastLogin) : '—',
      pending: u.orders.filter((o) => o.status === 'pending').map((o) => o.code),
      reviews: pending.slice(0, 2).map((x) => ({ name: x.n, date: jd(x.at) })),
      recent: u.orders
        .slice()
        .sort((a, b) => b.created - a.created)
        .slice(0, 3)
        .map((o) => ({
          code: o.code,
          tone: ST[o.status].c,
          status: ST[o.status].t,
          date: jd(o.created),
          count: fa(qty(o)),
          total: money(total(o)),
          items: o.items.map((i) => ({ name: i.n, qty: i.q })),
        })),
    });
    if (first)
      requestAnimationFrame(() => {
        if (!body.isConnected) return;
        window.scrollTo(0, 0);
        const h1 = body.parentElement.querySelector('h1');
        if (h1) {
          h1.tabIndex = -1;
          h1.focus({ preventScroll: true });
        }
      });
  }
  function rerender() {
    render(false);
  }
  function storage(e) {
    if (e.key === 'cartopart-customer-signout') {
      location.reload();
      return;
    }
    if (e.key === 'cartopart-' + storeKey) profile = load();
    if (!dlg.open) rerender();
  }
  function refreshGarage() {
    if (!vEdit && !dlg.open) G.reload();
  }
  render(true);
  window.addEventListener('focus', refreshGarage);
  window.addEventListener('storage', storage);
  window.addEventListener('cartopart:garage', rerender);
  return {
    pay(code) {
      const o = me().orders.find((x) => x.code === code && x.status === 'pending');
      if (o) pay(o);
    },
    review: reviewForm,
    logout,
    dispose() {
      disposePicker?.();
      window.removeEventListener('focus', refreshGarage);
      window.removeEventListener('storage', storage);
      window.removeEventListener('cartopart:garage', rerender);
    },
  };
}
