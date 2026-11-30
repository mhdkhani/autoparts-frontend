'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { AccountGlyph as Icon, type Glyph } from './AccountGlyph';
import { hasPreviewAccount, registerPreview } from './previewStore';
import { digits, mobileNumber, persianDigits, formatMobile } from './phone';
import './account.css';
import './account-theme.css';

const perks: [Glyph, string, string][] = [
  ['car', 'فقط قطعات سازگار با خودروی شما', 'خودروهایتان را ذخیره کنید تا قطعات مناسب جدا شوند.'],
  ['truck', 'پیگیری لحظه‌ای سفارش', 'مراحل آماده‌سازی و کد رهگیری مرسوله همیشه در دسترس است.'],
  ['pin', 'خرید سریع با نشانی‌های ذخیره‌شده', 'خانه، محل کار یا تعمیرگاه را یک بار ثبت کنید.'],
  ['print', 'سابقه فاکتورها برای گارانتی', 'فاکتور هر سفارش را هر زمان ببینید و چاپ کنید.'],
];
function Benefits() {
  return (
    <aside className="cpa-auth-side" aria-label="مزایای حساب کاربری">
      <h2>قطعه درست را سریع‌تر و مطمئن‌تر بخرید</h2>
      <p>یک حساب برای همه سفارش‌ها، خودروها و فاکتورهایتان.</p>
      <ul className="cpa-perks">
        {perks.map(([icon, title, text]) => (
          <li key={icon}>
            <i>
              <Icon name={icon} />
            </i>
            <div>
              <b>{title}</b>
              <span>{text}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="cpa-trust">
        {['ضمانت اصالت کالا', '۷ روز ضمانت بازگشت', 'پرداخت امن شاپرک'].map((t) => (
          <span key={t}>
            <Icon name="check" />
            {t}
          </span>
        ))}
      </div>
    </aside>
  );
}
type FieldName = 'fname' | 'lname' | 'mobile' | 'email' | 'terms';
type Issues = Partial<Record<FieldName, string>>;
function Field({
  name,
  label,
  help,
  optional,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  name: FieldName;
  label: string;
  help?: string;
  optional?: boolean;
  error?: string;
}) {
  return (
    <div className="cpa-field">
      <label htmlFor={'reg-' + name}>
        {label}
        {optional && <em> (اختیاری)</em>}
      </label>
      <input
        {...props}
        name={name}
        id={'reg-' + name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[help && name + '-hint', name + '-error'].filter(Boolean).join(' ')}
      />
      {help && (
        <span className="cpa-help" id={name + '-hint'}>
          {help}
        </span>
      )}
      <span className="cpa-err" id={name + '-error'}>
        {error}
      </span>
    </div>
  );
}
function challenge() {
  return {
    code: String(10000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000)),
    sent: Date.now(),
  };
}
function Verification({
  mobile,
  edit,
  complete,
}: {
  mobile: string;
  edit: () => void;
  complete: () => void;
}) {
  const [sms, setSms] = useState(challenge);
  const [values, setValues] = useState(['', '', '', '', '']);
  const [error, setError] = useState(''),
    [tries, setTries] = useState(0),
    [remaining, setRemaining] = useState(120);
  const fields = useRef<Array<HTMLInputElement | null>>([]);
  const verified = useRef(false);
  useEffect(() => {
    fields.current[0]?.focus({ preventScroll: true });
    function tick() {
      setRemaining(Math.max(0, 120 - Math.floor((Date.now() - sms.sent) / 1000)));
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [sms]);
  function verify(code: string) {
    if (verified.current) return;
    if (tries >= 5 || Date.now() - sms.sent > 300000) {
      setError('کد جدید دریافت کنید.');
      return;
    }
    if (code === sms.code) {
      verified.current = true;
      complete();
      return;
    }
    setTries(tries + 1);
    setValues(['', '', '', '', '']);
    setError(
      'کد واردشده درست نیست.' +
        (tries < 4
          ? ' ' + persianDigits(String(4 - tries)) + ' بار دیگر می‌توانید تلاش کنید.'
          : ' کد جدید دریافت کنید.'),
    );
    fields.current[0]?.focus();
  }
  function fill(raw: string, index: number, paste = false) {
    const text = digits(raw).replace(/\D/g, '');
    const next = [...values];
    setError('');
    if (!text) next[index] = '';
    else for (let j = 0; j < text.length && index + j < 5; j++) next[index + j] = text[j];
    setValues(next);
    if (text) fields.current[Math.min(4, index + text.length)]?.focus();
    if (next.every(Boolean) && (text || paste)) verify(next.join(''));
  }
  const clock = [Math.floor(remaining / 60), remaining % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <>
      <h1>کد تأیید را وارد کنید</h1>
      <p className="lead">
        کد ۵ رقمی پیامک‌شده را وارد کنید؛ پس از وارد کردن رقم آخر، خودکار بررسی می‌شود.
      </p>
      <div className="cpa-otp-to">
        ارسال‌شده به{' '}
        <b>
          <span className="ltr" dir="ltr">
            {persianDigits(formatMobile(mobile))}
          </span>
        </b>
        <button type="button" className="cpa-link" onClick={edit}>
          <Icon name="edit" />
          ویرایش شماره
        </button>
      </div>
      <div className="cpa-otpw">
        <div className="cpa-sms" role="status">
          <Icon name="sms" />
          <div>
            <small>پیامک نمایشی · کارتو پارت</small>کد ثبت‌نام شما: <b>{sms.code}</b>
            <small>این کد را در اختیار هیچ‌کس قرار ندهید.</small>
          </div>
        </div>
        <div className={'cpa-otp' + (error ? ' bad' : '')} role="group" aria-label="کد تأیید ۵ رقمی">
          {values.map((v, i) => (
            <input
              key={i}
              ref={(el) => {
                fields.current[i] = el;
              }}
              value={v}
              type="text"
              inputMode="numeric"
              maxLength={1}
              autoComplete={i ? 'off' : 'one-time-code'}
              aria-label={'رقم ' + persianDigits(String(i + 1)) + ' از ۵'}
              className={v ? 'filled' : ''}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => fill(e.target.value, i)}
              onPaste={(e) => {
                e.preventDefault();
                fill(e.clipboardData.getData('text'), 0, true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !v && i > 0) {
                  e.preventDefault();
                  fill('', i - 1);
                  fields.current[i - 1]?.focus();
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  fields.current[i + (e.key === 'ArrowLeft' ? -1 : 1)]?.focus();
                }
              }}
            />
          ))}
        </div>
        <p className="cpa-err" role="alert">
          {error}
        </p>
        <div className="cpa-otp-timer">
          {remaining > 0 ? (
            <>
              <Icon name="clock" />
              ارسال مجدد کد تا{' '}
              <b>
                <span className="ltr" dir="ltr">
                  {persianDigits(clock)}
                </span>
              </b>
            </>
          ) : (
            <button
              type="button"
              className="cpa-link"
              onClick={() => {
                setSms(challenge());
                setValues(['', '', '', '', '']);
                setError('');
                setTries(0);
              }}
            >
              <Icon name="refresh" />
              ارسال مجدد کد
            </button>
          )}
        </div>
        <button
          type="button"
          className="cpa-btn block"
          disabled={!values.every(Boolean)}
          onClick={() => verify(values.join(''))}
        >
          تأیید و ساخت حساب
        </button>
      </div>
    </>
  );
}

export function RegisterForm() {
  const router = useRouter(),
    [issues, setIssues] = useState<Issues>({}),
    [verify, setVerify] = useState(false);
  const [person, setPerson] = useState({ fname: '', lname: '', mobile: '', email: '' });
  function details(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const inputs = new FormData(event.currentTarget),
      value = (k: FieldName) => String(inputs.get(k) || '').trim();
    const user = {
        fname: value('fname'),
        lname: value('lname'),
        mobile: mobileNumber(value('mobile')),
        email: digits(value('email')),
      },
      errors: Issues = {};
    for (const [key, label] of [
      ['fname', 'نام'],
      ['lname', 'نام خانوادگی'],
    ] as const) {
      if (!user[key]) errors[key] = label + ' را وارد کنید.';
      else if (!/^[\p{L}‌\s'-]{2,40}$/u.test(user[key]))
        errors[key] = label + ' باید حداقل ۲ حرف و فقط شامل حروف باشد.';
    }
    if (!user.mobile) errors.mobile = 'شماره موبایل را وارد کنید.';
    else if (!/^09\d{9}$/.test(user.mobile))
      errors.mobile = 'شماره موبایل معتبر نیست؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹';
    else if (hasPreviewAccount(user.mobile))
      errors.mobile = 'این شماره قبلاً ثبت‌نام کرده است؛ از صفحه ورود وارد شوید.';
    if (user.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(user.email))
      errors.email = 'ایمیل معتبر نیست؛ مثال: name@example.com';
    if (!inputs.has('terms')) errors.terms = 'برای ثبت‌نام، پذیرش قوانین لازم است.';
    setIssues(errors);
    const first = Object.keys(errors)[0];
    if (first) {
      (event.currentTarget.elements.namedItem(first) as HTMLInputElement)?.focus();
      return;
    }
    setPerson(user);
    setVerify(true);
  }
  return (
    <main className="cpa" data-page="register">
      <div className="wrap">
        <div className="cpa-auth">
          <div className="cpa-auth-card">
            <div className="cpa-auth-steps" aria-hidden="true">
              <i className="on" />
              <i className={verify ? 'on' : ''} />
            </div>
            {verify && (
              <Verification
                mobile={person.mobile}
                edit={() => setVerify(false)}
                complete={() => {
                  if (registerPreview(person)) {
                    router.push('/account');
                    return;
                  }
                  setVerify(false);
                  setIssues({ mobile: 'این شماره قبلاً ثبت‌نام کرده است؛ از صفحه ورود وارد شوید.' });
                }}
              />
            )}
            <div hidden={verify}>
              <h1>ساخت حساب کاربری</h1>
              <p className="lead">در کمتر از یک دقیقه حساب بسازید و سفارش‌هایتان را دنبال کنید.</p>
              <form
                className="cpa-form"
                noValidate
                onSubmit={details}
                onChange={(e) => {
                  if (!(e.target instanceof HTMLInputElement)) return;
                  const key = e.target.name as FieldName;
                  setIssues((v) => ({ ...v, [key]: undefined }));
                }}
              >
                <div className="cpa-grid2">
                  <Field
                    type="text"
                    name="fname"
                    label="نام"
                    autoComplete="given-name"
                    maxLength={40}
                    error={issues.fname}
                  />
                  <Field
                    type="text"
                    name="lname"
                    label="نام خانوادگی"
                    autoComplete="family-name"
                    maxLength={40}
                    error={issues.lname}
                  />
                </div>
                <Field
                  type="tel"
                  name="mobile"
                  label="شماره موبایل"
                  inputMode="numeric"
                  autoComplete="tel"
                  className="ltr"
                  dir="ltr"
                  maxLength={18}
                  placeholder="09xx xxx xxxx"
                  help="برای تأیید شماره، کد یک‌بار مصرف پیامک می‌شود."
                  error={issues.mobile}
                />
                <Field
                  type="email"
                  name="email"
                  label="ایمیل"
                  optional
                  autoComplete="email"
                  className="ltr"
                  dir="ltr"
                  placeholder="name@example.com"
                  help="برای دریافت فاکتور و اطلاعیه‌های سفارش."
                  error={issues.email}
                />
                <div>
                  <label className="cpa-check">
                    <input
                      type="checkbox"
                      name="terms"
                      aria-describedby="terms-error"
                      aria-invalid={issues.terms ? true : undefined}
                    />
                    <span>قوانین و مقررات و سیاست حریم خصوصی کارتو پارت را می‌پذیرم.</span>
                  </label>
                  <span className="cpa-err" id="terms-error">
                    {issues.terms}
                  </span>
                </div>
                <button type="submit" className="cpa-btn block">
                  ثبت‌نام و دریافت کد تأیید
                </button>
              </form>
              <p className="cpa-auth-alt">
                قبلاً ثبت‌نام کرده‌اید؟ <Link href="/login">وارد شوید</Link>
              </p>
            </div>
          </div>
          <Benefits />
        </div>
      </div>
    </main>
  );
}
