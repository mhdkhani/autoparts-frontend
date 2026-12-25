'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui';
import css from './SessionExpiryNotice.module.css';

/** Warn this long before the token expires. */
const WARN_BEFORE_MS = 5 * 60_000;
const LOGIN_URL = '/admin/login';

const fa = (n: number) => n.toLocaleString('fa-IR');

/**
 * Token expiry notice: a warning bar in the last 5 minutes, and a blocking dialog when the session ends.
 * The token is never extended — the admin signs in again to get a new one.
 */
export default function SessionExpiryNotice({ expiresAt }: { expiresAt: string }) {
  const end = Date.parse(expiresAt);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(end)) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [end]);

  // null until mounted: the server has no clock to match, so the first client render skips the notice
  if (!Number.isFinite(end) || now === null) return null;
  const remaining = end - now;

  if (remaining <= 0) {
    return (
      <div className={css.overlay} role="alertdialog" aria-modal="true" aria-labelledby="session-expired-title">
        <div className={css.dialog}>
          <p id="session-expired-title" className={css.title}>نشست شما پایان یافت</p>
          <p className={css.text}>برای ادامه کار دوباره وارد شوید.</p>
          <Button variant="primary" onClick={() => window.location.assign(LOGIN_URL)}>ورود دوباره</Button>
        </div>
      </div>
    );
  }

  if (remaining > WARN_BEFORE_MS) return null;

  const minutes = Math.floor(remaining / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1000);
  const left = minutes > 0 ? `${fa(minutes)} دقیقه و ${fa(seconds)} ثانیه` : `${fa(seconds)} ثانیه`;
  return (
    <div className={css.bar} role="status">
      نشست شما تا {left} دیگر پایان می‌یابد. لطفاً کار خود را ذخیره کنید.
    </div>
  );
}
