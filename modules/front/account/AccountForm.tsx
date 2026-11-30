'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { BrandLink } from '../home/BrandLink';
import { AccountIcon } from './AccountShell';
import './account.css';

const CODE = '123456';
const RESEND_MS = 120_000;

function digits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) % 16));
}

function mobileNumber(value: string) {
  return digits(value).replace(/[\s()-]/g, '').replace(/^(?:\+98|0098|98)(?=9\d{9}$)/, '0')
    .replace(/^9(?=\d{9}$)/, '09');
}

function Field({ label, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="account-field">
      <span>{label}</span>
      <input {...input} />
    </label>
  );
}

export function AccountForm({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
  const [mobile, setMobile] = useState('');
  const [step, setStep] = useState<'details' | 'code' | 'done'>('details');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(120);
  const codeInput = useRef<HTMLInputElement>(null);
  const mobileInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (step === 'done') heading.current?.focus();
    if (step !== 'code') return;
    codeInput.current?.focus();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, deadline]);

  function sendCode() {
    setError('');
    setCode('');
    setSeconds(120);
    setDeadline(Date.now() + RESEND_MS);
    setStep('code');
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const number = mobileNumber(mobile);
    if (!/^09\d{9}$/.test(number)) {
      setError('شماره موبایل معتبر نیست. مثال: ۰۹۱۲۳۴۵۶۷۸۹');
      mobileInput.current?.focus();
      return;
    }
    setMobile(number);
    sendCode();
  }

  function verify(value: string) {
    if (value === CODE) {
      setError('');
      setStep('done');
    } else {
      setError('کد تأیید درست نیست.');
      codeInput.current?.select();
    }
  }

  const detailsTitle = register ? 'ساخت حساب کاربری' : 'ورود با رمز یکبار مصرف';
  const countdown = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');

  return (
    <div className={register ? 'customer-auth customer-register' : 'customer-auth customer-login'}>
      <main className="account-form-wrap">
        <div className="account-card">
          {!register && <BrandLink href="/" alt="کارتو پارت" />}
          {register && <div className="account-steps" aria-hidden="true"><i /><i data-active={step !== 'details'} /></div>}
          <h1 ref={heading} tabIndex={-1}>
            {step === 'details' ? detailsTitle : step === 'code' ? 'کد تأیید را وارد کنید' : register ? 'ثبت‌نام آزمایشی کامل شد' : 'ورود آزمایشی موفق'}
          </h1>
          <div hidden={step !== 'details'}>
            {register && <p className="account-lead">در کمتر از یک دقیقه حساب بسازید و سفارش‌هایتان را دنبال کنید.</p>}
            <form onSubmit={submitDetails}>
              {register && <div className="account-fields">
                <Field label="نام" name="firstName" autoComplete="given-name" minLength={2} maxLength={40} required />
                <Field label="نام خانوادگی" name="lastName" autoComplete="family-name" minLength={2} maxLength={40} required />
              </div>}
              <label className="account-field">
                <span className={register ? undefined : 'account-sr'}>شماره موبایل</span>
                <input ref={mobileInput} required type="tel" inputMode="numeric" autoComplete="tel-national" dir="ltr"
                  maxLength={18} placeholder="شماره موبایل" value={mobile}
                  aria-invalid={step === 'details' && !!error}
                  aria-describedby={step === 'details' && error ? 'account-error' : undefined}
                  onChange={event => { setMobile(event.target.value); setError(''); }} />
              </label>
              {register && <>
                <small>برای تأیید شماره، کد یک‌بار مصرف وارد کنید.</small>
                <Field label="ایمیل (اختیاری)" name="email" type="email" autoComplete="email" dir="ltr" placeholder="name@example.com" />
                <small>برای دریافت فاکتور و اطلاعیه‌های سفارش.</small>
                <label className="account-check"><input type="checkbox" required /> قوانین و مقررات و سیاست حریم خصوصی کارتو پارت را می‌پذیرم.</label>
              </>}
              {step === 'details' && error && <p className="account-error" id="account-error" role="alert">{error}</p>}
              <button className="account-button" type="submit">{register ? 'ثبت‌نام و دریافت کد تأیید' : 'ورود'}</button>
            </form>
          </div>
          {step === 'code' && (
            <form onSubmit={event => { event.preventDefault(); verify(code); }}>
              <p className="account-lead">پیش‌نمایش رابط کاربری · کد نمونه <bdi>{CODE}</bdi></p>
              <div className="account-code-target">
                <span>شماره موبایل <bdi>{mobile}</bdi></span>
                <button className="account-link" type="button" onClick={() => {
                  setError('');
                  setStep('details');
                  requestAnimationFrame(() => mobileInput.current?.focus());
                }}>ویرایش شماره</button>
              </div>
              <label className="account-otp">
                <span className="account-sr">کد تأیید ۶ رقمی</span>
                <input ref={codeInput} value={code} inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                  aria-invalid={!!error} aria-describedby={error ? 'account-error' : undefined}
                  onChange={event => {
                    const value = digits(event.target.value).replace(/\D/g, '').slice(0, 6);
                    setCode(value);
                    setError('');
                    if (value.length === 6) verify(value);
                  }} />
                <span className="account-otp-cells" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, index) => <span key={index}>{code[index]}</span>)}
                </span>
              </label>
              {error && <p className="account-error" id="account-error" role="alert">{error}</p>}
              <div className="account-resend">
                {seconds > 0 ? <>ارسال مجدد کد تا <bdi>{countdown}</bdi></> :
                  <button className="account-link" type="button" onClick={sendCode}>ارسال مجدد کد</button>}
              </div>
              <button className="account-button" disabled={code.length !== 6}>تأیید و ادامه</button>
            </form>
          )}
          {step === 'done' && <Link href="/account" className="account-button">مشاهده داشبورد نمونه</Link>}
          <nav className="account-auth-links" aria-label="پیوندهای حساب کاربری">
            {!register && <Link href="/">بازگشت به وبسایت</Link>}
            <span>{register ? 'قبلاً ثبت‌نام کرده‌اید؟' : 'حساب کاربری ندارید؟'}{' '}
              <Link href={register ? '/login' : '/register'}>{register ? 'وارد شوید' : 'ثبت‌نام کنید'}</Link>
            </span>
          </nav>
        </div>
        {register && <RegistrationBenefits />}
      </main>
      {!register && <aside className="account-photo" aria-hidden="true" />}
    </div>
  );
}

function RegistrationBenefits() {
  const benefits = [
    ['car', 'فقط قطعات سازگار با خودروی شما', 'خودروهایتان را ذخیره کنید تا قطعات مناسب جدا شوند.'],
    ['truck', 'پیگیری لحظه‌ای سفارش', 'مراحل آماده‌سازی و کد رهگیری مرسوله همیشه در دسترس است.'],
    ['pin', 'خرید سریع با نشانی‌های ذخیره‌شده', 'خانه، محل کار یا تعمیرگاه را یک بار ثبت کنید.'],
    ['print', 'سابقه فاکتورها برای گارانتی', 'فاکتور هر سفارش را هر زمان ببینید و چاپ کنید.'],
  ] as const;

  return (
    <aside className="account-benefits">
      <h2>قطعه درست را سریع‌تر و مطمئن‌تر بخرید</h2>
      <p>یک حساب برای همه سفارش‌ها، خودروها و فاکتورهایتان.</p>
      <ul>
        {benefits.map(([icon, title, text]) => <li key={icon}>
          <i><AccountIcon name={icon} /></i>
          <div><strong>{title}</strong><small>{text}</small></div>
        </li>)}
      </ul>
      <div className="account-trust">
        {['ضمانت اصالت کالا', '۷ روز ضمانت بازگشت', 'پرداخت امن شاپرک'].map(text => <span key={text}><AccountIcon name="check" />{text}</span>)}
      </div>
    </aside>
  );
}
