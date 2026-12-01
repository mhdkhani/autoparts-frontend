'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LoginBrand } from './LoginBrand';
import { AccountGlyph } from './AccountGlyph';
import { signInPreview } from './previewStore';
import { useRouter } from 'next/navigation';
import { digits, mobileNumber, persianDigits, formatMobile } from './phone';
import './account.css';
import './login.css';
// This local preview uses the same six-cell flow as the storefront login screen.
const CODE = '123456';
const RESEND_MS = 120_000;
export function LoginForm() {
  const router = useRouter();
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
    if (step === 'details') mobileInput.current?.focus({ preventScroll: true });
    if (step === 'done') {
      heading.current?.focus();
      const redirect = window.setTimeout(() => router.push('/account'), 1400);
      return () => clearTimeout(redirect);
    }
    if (step !== 'code') return;
    codeInput.current?.focus();
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, deadline, router]);
  const number = mobileNumber(mobile);
  const validMobile = /^09\d{9}$/.test(number);
  const displayCode = persianDigits(code);
  function sendCode() {
    setError('');
    setCode('');
    setSeconds(120);
    setDeadline(Date.now() + RESEND_MS);
    setStep('code');
  }
  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validMobile) {
      setError(
        number ? 'شماره موبایل معتبر نیست؛ ۱۱ رقم و با ۰۹ شروع شود.' : 'شماره موبایل را وارد کنید.',
      );
      mobileInput.current?.focus();
      return;
    }
    setMobile(formatMobile(number));
    sendCode();
  }
  function verify(value: string) {
    if (value === CODE) {
      signInPreview(number);
      setError('');
      setStep('done');
    } else {
      setError('کد تأیید درست نیست.');
      setCode('');
      codeInput.current?.select();
    }
  }
  const countdown = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <main>
      <div className="card">
        <section className="form-side" id="login-form" aria-labelledby="login-title" tabIndex={-1}>
          {step !== 'done' && (
            <div className="pane" key={step}>
              <div className="steps" aria-hidden="true"><i className="on" /><i className={step === 'code' ? 'on' : ''} /></div>
              {step === 'details' ? <>
                <span className="hello">سلام! 👋</span>
                <h1 id="login-title">ورود یا <Link href="/register">ثبت‌نام</Link></h1>
                <p className="lead">شماره موبایل خود را وارد کنید؛ کد تأیید برایتان پیامک می‌شود.</p>
                <form noValidate onSubmit={submitDetails}>
                  <div className="field">
                    <label htmlFor="login-mobile">شماره موبایل</label>
                    <div className={error ? 'phone bad' : 'phone'}>
                      <span className="ic"><AccountGlyph name="phone" /></span>
                      <input id="login-mobile" ref={mobileInput} name="mobile" type="tel" inputMode="numeric"
                        dir="ltr" autoComplete="tel-national" maxLength={16} required placeholder="09xx xxx xxxx"
                        value={mobile} aria-invalid={error ? true : undefined}
                        aria-describedby={error ? 'mobile-help mobile-error' : 'mobile-help'}
                        onChange={event => {
                          setMobile(formatMobile(mobileNumber(event.target.value).replace(/[^+\d]/g, '')));
                          setError('');
                        }}
                        onBlur={() => {
                          if (mobile && !validMobile) setError('شماره موبایل معتبر نیست؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹');
                        }} />
                    </div>
                    <small className="help" id="mobile-help">مثال: ۰۹۱۲۳۴۵۶۷۸۹</small>
                    {error && <span className="err" role="alert" id="mobile-error">{error}</span>}
                  </div>
                  <button className="btn" type="submit">دریافت کد تأیید <AccountGlyph name="arrow" /></button>
                </form>
                <p className="terms">ورود شما به معنای پذیرش <Link href="/#footer">قوانین و حریم خصوصی</Link> کارتو پارت است.</p>
              </> : <>
                <h1 id="login-title">کد تأیید را وارد کنید</h1>
                <p className="lead">کد ۶ رقمی پیامک‌شده را وارد کنید؛ پس از رقم آخر، خودکار بررسی می‌شود.</p>
                <div className="to">ارسال‌شده به <bdi dir="ltr">{persianDigits(mobile)}</bdi>
                  <button className="link" type="button" onClick={() => { setError(''); setStep('details'); }}>
                    <AccountGlyph name="edit" /> ویرایش شماره
                  </button>
                </div>
                <div className="sms" role="status">
                  <AccountGlyph name="sms" />
                  <div><small>پیامک نمایشی · کارتو پارت</small>کد ورود شما: <b>{CODE}</b>
                    <small>این کد را در اختیار هیچ‌کس قرار ندهید.</small>
                  </div>
                </div>
                <form onSubmit={event => { event.preventDefault(); if (code.length === CODE.length) verify(code); }}>
                  <label className={error ? 'otp bad' : 'otp'}>
                    <span className="sr">کد تأیید ۶ رقمی</span>
                    <input ref={codeInput} name="code" value={code} type="text" inputMode="numeric"
                      dir="ltr" autoComplete="one-time-code" maxLength={CODE.length}
                      aria-invalid={error ? true : undefined} aria-describedby={error ? 'code-error' : undefined}
                      onChange={event => {
                        const value = digits(event.target.value).replace(/\D/g, '').slice(0, CODE.length);
                        setCode(value);
                        setError('');
                        if (value.length === CODE.length) verify(value);
                      }} />
                    {Array.from({ length: CODE.length }, (_, i) => (
                      <span aria-hidden="true" key={i} className="digit" data-filled={!!code[i]}
                        data-cursor={i === Math.min(code.length, CODE.length - 1)}>{displayCode[i]}</span>
                    ))}
                  </label>
                  {error && <p className="err code-error" role="alert" id="code-error">{error}</p>}
                  <div className="timer">
                    {seconds > 0 ? <><AccountGlyph name="clock" /> ارسال مجدد کد تا <bdi dir="ltr">{persianDigits(countdown)}</bdi></> :
                      <button className="link" type="button" onClick={sendCode}><AccountGlyph name="refresh" /> ارسال مجدد کد</button>}
                  </div>
                  <button className="btn" disabled={code.length !== CODE.length}>تأیید و ورود <AccountGlyph name="check" /></button>
                </form>
              </>}
            </div>
          )}
          {step === 'done' && (
            <div className="pane done">
              <span className="tick"><AccountGlyph name="check" /></span>
              <h1 id="login-title" ref={heading} tabIndex={-1}>ورود موفق</h1>
              <p>در حال بازگشت به حساب کاربری…</p>
              <Link href="/account" className="btn">ورود به حساب کاربری <AccountGlyph name="arrow" /></Link>
              <Link href="/" className="link">ادامه خرید در فروشگاه</Link>
            </div>
          )}
          <div className="foot">
            <span><AccountGlyph name="shield" />ضمانت اصالت کالا</span>
            <span><AccountGlyph name="lock" />اطلاعات شما محفوظ است</span>
          </div>
        </section>
        <LoginBrand />
      </div>
    </main>
  );
}
