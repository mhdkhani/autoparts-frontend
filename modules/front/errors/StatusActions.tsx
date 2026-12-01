'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { digits, persianDigits } from '../account/phone';

export function StatusSearch() {
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem('q') as HTMLInputElement;
    const query = input.value.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!query) {
      input.focus();
      return;
    }
    const key = digits(query)
      .toUpperCase()
      .replace(/[\s\-/.]/g, '');
    const oem = /^[A-Z0-9]{5,}$/.test(key) && /\d.*\d.*\d/.test(key);
    window.location.assign('/#/' + (oem ? 'oem/' : 'search/') + encodeURIComponent(query));
  }
  return (
    <form className="sp-search" id="sp-search" role="search" action="/" method="get" onSubmit={search}>
      <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <label className="sr" htmlFor="sp-q">
        جستجوی نام قطعه یا شماره فنی
      </label>
      <input
        type="search"
        id="sp-q"
        name="q"
        maxLength={80}
        autoComplete="off"
        placeholder="نام قطعه یا شماره فنی (OEM) را وارد کنید"
        required
      />
      <button className="btn" type="submit">
        جستجو
      </button>
    </form>
  );
}

const delays = [0, 10, 30, 60];
const retryKey = 'cartopart-retry-500';
const expiryMs = 15 * 60_000;
const initial = { n: 0, t: 0 };

function readRetry() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(retryKey) || 'null');
    if (
      saved &&
      Number.isInteger(saved.n) &&
      saved.n >= 0 &&
      saved.n <= delays.length &&
      Number.isFinite(saved.t) &&
      Date.now() - saved.t < expiryMs
    ) {
      return { n: Number(saved.n), t: Number(saved.t) };
    }
  } catch {
    /* Storage is optional. */
  }
  return initial;
}

export function RetryActions({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(initial);
  const [now, setNow] = useState(0);
  const [reloading, setReloading] = useState(false);
  useEffect(() => {
    setAttempt(readRetry());
    setNow(Date.now());
  }, []);
  const exhausted = attempt.n >= delays.length;
  const seconds = Math.max(0, Math.ceil((attempt.t + (delays[attempt.n] || 0) * 1000 - now) / 1000));
  useEffect(() => {
    if (!seconds) return;
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);
  function retry() {
    if (reloading || seconds || exhausted) return;
    const next = { n: attempt.n + 1, t: Date.now() };
    try {
      sessionStorage.setItem(retryKey, JSON.stringify(next));
    } catch {
      /* Reload still works. */
    }
    setReloading(true);
    window.location.reload();
  }
  return (
    <>
      <div className="sp-actions">
        <button
          className="btn"
          type="button"
          id="sp-retry"
          onClick={retry}
          disabled={reloading || exhausted || seconds > 0}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 12a8 8 0 1 1-2.3-5.7L20 8.5" />
            <path d="M20 3.5v5h-5" />
          </svg>
          <span>{seconds ? 'تلاش مجدد (' + persianDigits(String(seconds)) + ' ثانیه)' : 'تلاش مجدد'}</span>
        </button>
        {children}
      </div>
      <p className="sp-status" id="sp-status" role="status" aria-live="polite">
        {exhausted
          ? 'چند بار تلاش شد و مشکل برطرف نشد. چند دقیقه دیگر مراجعه کنید یا با پشتیبانی تماس بگیرید.'
          : reloading
            ? 'در حال تلاش مجدد…'
            : ''}
      </p>
    </>
  );
}
