'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { AccountGlyph } from './AccountGlyph';
import { digits, mobileNumber, persianDigits, formatMobile } from './phone';
import './account.css';
import './login.css';
const codeLength = 6;

function LoginForm() {
  const [mobile, setMobile] = useState('');
  const [step, setStep] = useState<'details' | 'code' | 'password' | 'done'>('details');
  const [password, setPassword] = useState('');
  const [newAccount, setNewAccount] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(120);
  const codeInput = useRef<HTMLInputElement>(null);
  const mobileInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (step === 'details') mobileInput.current?.focus({ preventScroll: true });
    if (step === 'password') codeInput.current?.focus();
    if (step === 'done') {
      heading.current?.focus();
      const redirect = window.setTimeout(() => window.location.assign('/account'), 900);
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
  }, [step, deadline]);
  const number = mobileNumber(mobile);
  const validMobile = /^09\d{9}$/.test(number);
  const displayCode = persianDigits(code);
  async function submit(action: 'start' | 'verify-otp' | 'login', value?: string) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    const fields = action === 'verify-otp' ? { code: value } : action === 'login' ? { password: value } : {};
    try {
      const response = await fetch('/account/auth/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: number, ...fields }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const message = Array.isArray(result?.message) ? result.message.join(' ') : result?.message;
        const fallback = response.status === 429 ? 'تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.' : 'انجام درخواست ممکن نشد. دوباره تلاش کنید.';
        setError(typeof message === 'string' && /[\u0600-\u06ff]/.test(message) ? message : fallback);
        if (action === 'verify-otp') setCode('');
        return;
      }
      if (action !== 'start' && result?.user) {
        setPassword('');
        setCode('');
        setStep('done');
      } else if (action === 'start' && result?.method === 'password') {
        setStep('password');
      } else if (action === 'start' && result?.method === 'otp') {
        setNewAccount(result.newAccount === true);
        setCode('');
        setSeconds(result.resendAfter);
        setDeadline(Date.now() + result.resendAfter * 1000);
        setStep('code');
      } else {
        setError('پاسخ سرویس ورود معتبر نیست. دوباره تلاش کنید.');
      }
    } catch {
      if (!controller.signal.aborted) setError('ارتباط با سرویس ورود برقرار نشد. دوباره تلاش کنید.');
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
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
    void submit('start');
  }
  const countdown = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <section className="form-side" id="login-form" aria-labelledby="login-title" tabIndex={-1}>
      {step !== 'done' && (
        <div className="pane" key={step}>
          <div className="steps" aria-hidden="true"><i className="on" /><i className={step !== 'details' ? 'on' : ''} /></div>
          {step === 'details' ? <>
            <span className="hello">سلام! 👋</span>
            <h1 id="login-title">ورود یا ثبت‌نام</h1>
            <p className="lead">شماره موبایل خود را وارد کنید.</p>
            <form noValidate onSubmit={submitDetails}>
              <div className="field">
                <label htmlFor="login-mobile">شماره موبایل</label>
                <div className={error ? 'phone bad' : 'phone'}>
                  <span className="ic"><AccountGlyph name="phone" /></span>
                  <input id="login-mobile" ref={mobileInput} name="mobile" type="tel" inputMode="numeric"
                    dir="ltr" autoComplete="tel-national" maxLength={16} required placeholder="09xx xxx xxxx"
                    value={mobile} readOnly={busy} aria-invalid={error ? true : undefined}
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
              <button className="btn" type="submit" disabled={busy}>{busy ? 'در حال بررسی…' : 'ادامه'} <AccountGlyph name="arrow" /></button>
            </form>
            <p className="terms">ورود شما به معنای پذیرش <Link href="/#footer">قوانین و حریم خصوصی</Link> کارتو پارت است.</p>
          </> : <>
            <h1 id="login-title">{step === 'password' ? 'ورود با رمز عبور' : 'تأیید شماره موبایل'}</h1>
            <p className="lead">{step === 'password' ? 'کلمه عبور خود را وارد کنید' : newAccount
              ? <>حساب کاربری با شماره <bdi dir="ltr">{number}</bdi> وجود ندارد. برای ساخت حساب جدید، کد تایید برای این شماره ارسال گردید.</>
              : 'کد ارسال شده را وارد کنید'}</p>
            <div className="to"><bdi dir="ltr">{persianDigits(mobile)}</bdi>
              <button className="link" type="button" disabled={busy} onClick={() => {
                setError(''); setPassword(''); setCode(''); setStep('details');
              }}>
                <AccountGlyph name="edit" /> ویرایش شماره
              </button>
            </div>
            <form aria-busy={busy} onSubmit={event => {
              event.preventDefault();
              if (step === 'password' && password) void submit('login', password);
              if (step === 'code' && code.length === codeLength) void submit('verify-otp', code);
            }}>
              {step === 'password' ? <div className="field">
                <label htmlFor="login-password">رمز عبور</label>
                <div className={error ? 'phone bad' : 'phone'}>
                  <span className="ic"><AccountGlyph name="lock" /></span>
                  <input id="login-password" name="password" type="password" autoComplete="current-password"
                    dir="auto" ref={codeInput} value={password} readOnly={busy} maxLength={128}
                    aria-invalid={!!error} aria-describedby={error ? 'code-error' : undefined}
                    onChange={event => { setPassword(event.target.value); setError(''); }} />
                </div>
              </div> : <label className={error ? 'otp bad' : 'otp'}>
                <span className="sr">کد تأیید ۶ رقمی</span>
                <input ref={codeInput} name="code" value={code} type="text" inputMode="numeric"
                  dir="ltr" autoComplete="one-time-code" maxLength={codeLength} readOnly={busy}
                  aria-invalid={error ? true : undefined} aria-describedby={error ? 'code-error' : undefined}
                  onChange={event => {
                    const value = digits(event.target.value).replace(/\D/g, '').slice(0, codeLength);
                    setCode(value);
                    setError('');
                    if (value.length === codeLength) void submit('verify-otp', value);
                  }} />
                {Array.from({ length: codeLength }, (_, i) => (
                  <span aria-hidden="true" key={i} className="digit" data-filled={!!code[i]}
                    data-cursor={i === Math.min(code.length, codeLength - 1)}>{displayCode[i]}</span>
                ))}
              </label>}
              {error && <p className="err code-error" role="alert" id="code-error">{error}</p>}
              {step === 'code' && <div className="timer">
                {seconds > 0 ? <><AccountGlyph name="clock" /> ارسال مجدد کد تا <bdi dir="ltr">{persianDigits(countdown)}</bdi></> :
                  <button className="link" type="button" disabled={busy} onClick={() => void submit('start')}><AccountGlyph name="refresh" /> ارسال مجدد کد</button>}
              </div>}
              <button className="btn" disabled={busy || (step === 'code' ? code.length !== codeLength : !password)}>
                {busy ? 'در حال بررسی…' : 'تأیید و ورود'} <AccountGlyph name="check" />
              </button>
            </form>
          </>}
        </div>
      )}
      {step === 'done' && (
        <div className="pane done">
          <span className="tick"><AccountGlyph name="check" /></span>
          <h1 id="login-title" ref={heading} tabIndex={-1}>ورود موفق</h1>
          <p>در حال بازگشت به حساب کاربری…</p>
          <a href="/account" className="btn">ورود به حساب کاربری <AccountGlyph name="arrow" /></a>
          <Link href="/" className="link">ادامه خرید در فروشگاه</Link>
        </div>
      )}
      <div className="foot">
        <span><AccountGlyph name="shield" />ضمانت اصالت کالا</span>
        <span><AccountGlyph name="lock" />اطلاعات شما محفوظ است</span>
      </div>
    </section>
  );
}

function LoginDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      className="customer-login login-dialog"
      aria-labelledby="login-title"
      onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget || (event.target instanceof Element && event.target.closest('a'))) {
          event.currentTarget.close();
        }
      }}
    >
      <button type="button" className="login-dismiss" aria-label="بستن" onClick={() => dialog.current?.close()}>
        <AccountGlyph name="close" />
      </button>
      <LoginForm />
    </dialog>,
    document.body,
  );
}

export function LoginButton({ children, onClick, onDismiss, ...props }: ComponentProps<'button'> & { onDismiss?: () => void }) {
  const [open, setOpen] = useState(false);
  return <>
    <button {...props} type="button" aria-haspopup="dialog" onClick={event => {
      onClick?.(event);
      setOpen(true);
    }}>{children}</button>
    {open && <LoginDialog onClose={() => {
      setOpen(false);
      onDismiss?.();
    }} />}
  </>;
}
