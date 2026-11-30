'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { AccountGlyph } from './AccountGlyph';
import { signInPreview } from './previewStore';
import { useRouter } from 'next/navigation';
import { digits, mobileNumber, persianDigits, formatMobile } from './phone';
import './account.css';
import './login.css';
// This local preview uses the same six-cell flow as the storefront login screen.
const CODE = '123456';
const RESEND_MS = 120_000;
type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  optional?: boolean;
  hideLabel?: boolean;
  error?: string;
  ref?: React.Ref<HTMLInputElement>;
};
function Field({ label, hint, optional, hideLabel, error, name, ...input }: FieldProps) {
  const id = `account-${name}`;
  const description = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className="account-field">
      <label htmlFor={id} className={hideLabel ? 'account-sr' : undefined}>
        {label}
        {optional && <em> (اختیاری)</em>}
      </label>
      <input
        {...input}
        name={name}
        id={id}
        aria-describedby={description || undefined}
        aria-invalid={error ? true : undefined}
      />
      {hint && <small id={`${id}-hint`}>{hint}</small>}
      {error && (
        <p className="account-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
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
  const detailsTitle = 'ورود با رمز یکبار مصرف';
  const countdown = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <div className="customer-auth customer-login">
      <a className="login-skip" href="#login-form">
        رفتن به فرم ورود
      </a>
      <main className="account-form-wrap" id="login-form">
        <div className="account-card" data-step={step}>
          <Link className="brand" href="/" aria-label="کارتو پارت — صفحه اصلی">
            <img src="/account/header-logo.webp" alt="کارتو پارت" width={186} height={40} />
          </Link>
          {step === 'done' && (
            <div className="login-success-mark">
              <AccountGlyph name="check" />
            </div>
          )}

          <h1 ref={heading} tabIndex={-1}>
            {step === 'details' ? detailsTitle : step === 'code' ? 'کد تأیید را وارد کنید' : 'ورود موفق'}
          </h1>
          <div hidden={step !== 'details'}>
            <form noValidate onSubmit={submitDetails}>
              <Field
                label="شماره موبایل"
                name="mobile"
                ref={mobileInput}
                hideLabel
                required
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                dir="ltr"
                maxLength={16}
                value={mobile}
                data-valid={validMobile || undefined}
                onBlur={() => {
                  if (mobile && !validMobile) setError('شماره موبایل معتبر نیست؛ مثال: ۰۹۱۲۳۴۵۶۷۸۹');
                }}
                placeholder="شماره موبایل"
                error={step === 'details' ? error : undefined}
                onChange={(event) => {
                  const value = event.target.value;
                  setMobile(formatMobile(mobileNumber(value).replace(/[^+\d]/g, '')));
                  setError('');
                }}
              />

              <button className="account-button" type="submit">
                ورود
              </button>
            </form>
          </div>
          {step === 'code' && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                verify(code);
              }}
            >
              <p className="account-lead" title="در پیش‌نمایش، کد آزمایشی 123456 است.">
                کد ۶ رقمی پیامک‌شده را وارد کنید؛ پس از رقم آخر خودکار بررسی می‌شود.
              </p>
              <div className="account-code-target">
                <span>
                  ارسال‌شده به <bdi>{persianDigits(mobile)}</bdi>
                </span>
                <button
                  className="account-link"
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('details');
                    requestAnimationFrame(() => mobileInput.current?.focus());
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4" />
                  </svg>
                  ویرایش شماره
                </button>
              </div>
              <label className="account-otp">
                <span className="account-sr">کد تأیید ۶ رقمی</span>
                <input
                  ref={codeInput}
                  value={code}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'account-error' : undefined}
                  onChange={(event) => {
                    const value = digits(event.target.value).replace(/\D/g, '').slice(0, 6);
                    setCode(value);
                    setError('');
                    if (value.length === 6) verify(value);
                  }}
                />
                <span className="account-otp-cells" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, index) => (
                    <span key={index} data-cursor={index === Math.min(5, code.length) || undefined}>
                      {displayCode[index]}
                    </span>
                  ))}
                </span>
              </label>
              {error && (
                <p className="account-error" id="account-error" role="alert">
                  {error}
                </p>
              )}
              <div className="account-resend">
                {seconds > 0 ? (
                  <span>
                    ارسال مجدد کد تا <bdi>{countdown}</bdi>
                  </span>
                ) : (
                  <button className="account-link" type="button" onClick={sendCode}>
                    ارسال مجدد کد
                  </button>
                )}
              </div>
              <button className="account-button" disabled={code.length !== 6}>
                تأیید و ورود
              </button>
            </form>
          )}
          {step === 'done' && (
            <>
              <p className="account-lead">در حال بازگشت به حساب کاربری…</p>
              <div className="login-return-bar" aria-hidden="true">
                <i />
              </div>
              <Link href="/account" className="account-button">
                ادامه
              </Link>
            </>
          )}
          {step !== 'done' && (
            <nav className="account-auth-links" aria-label="پیوندهای ورود">
              <Link href="/">بازگشت به وبسایت</Link>
              {step === 'details' && (
                <span>
                  <span>حساب کاربری ندارید؟</span> <Link href="/register">ثبت‌نام کنید</Link>
                </span>
              )}
            </nav>
          )}
        </div>
      </main>
      <aside className="account-photo" aria-hidden="true" />
    </div>
  );
}
