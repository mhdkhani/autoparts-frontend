'use client';

import { useEffect, useState } from 'react';

export function PartRequestForm({ vehicle, onComplete }: { vehicle?: string; onComplete?: (message: string) => void }) {
  const [notice, setNotice] = useState('');
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <form id="requestform" className="part-inquiry-form" onSubmit={event => {
      event.preventDefault();
      const message = 'پیش‌نمایش درخواست تکمیل شد. این فرم هنوز به کارشناسان فروش ارسال نمی‌شود.';
      if (onComplete) onComplete(message);
      else setNotice(message);
    }}>
      <label>نام یا شماره فنی قطعه<input name="part" placeholder="نام یا شماره فنی قطعه" required maxLength={120} /></label>
      <label>برند و مدل خودرو<input name="vehicle" placeholder="برند و مدل خودرو" defaultValue={vehicle} maxLength={120} /></label>
      <label>توضیحات<textarea name="description" rows={3} maxLength={2000} /></label>
      <label>عکس قطعه (اختیاری)<input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>
      <button className="btn" type="submit" disabled={!ready}>ثبت درخواست آزمایشی</button>
      <p role="status">{notice}</p>
    </form>
  );
}
