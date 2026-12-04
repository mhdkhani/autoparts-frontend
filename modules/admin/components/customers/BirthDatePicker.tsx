'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Input, Select } from '../ui';
import styles from './customers.module.css';

// A day number counts whole UTC days. Only today's initial viewport depends on Tehran time.
const DAY = 86_400_000;
const dayNumber = (iso: string) => Date.parse(iso + 'T00:00:00Z') / DAY;
const isoDate = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
const min = dayNumber('0001-01-01');
const max = dayNumber('9999-12-31');
const numeric = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
});
const label = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'UTC', dateStyle: 'long' });
const todayInTehran = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit',
});
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false });

function persian(day: number) {
  const values = { year: 0, month: 0, day: 0 };
  for (const part of numeric.formatToParts(day * DAY)) {
    if (part.type === 'year' || part.type === 'month' || part.type === 'day') values[part.type] = Number(part.value);
  }
  return values;
}

// Use the same calendar as the display to locate a Persian month, including leap Esfand.
function firstDayOfMonth(year: number, month: number) {
  let low = min, high = max + 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const date = persian(mid);
    if (date.year < year || (date.year === year && date.month < month)) low = mid + 1;
    else high = mid;
  }
  return low;
}

const weekColumn = (day: number) => (new Date(day * DAY).getUTCDay() + 1) % 7;

export default function BirthDatePicker({ initialValue }: { initialValue: string | null }) {
  const [value, setValue] = useState(initialValue ?? '');
  const [cursor, setCursor] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const moveFocus = useRef(false);

  useLayoutEffect(() => {
    if (cursor === null) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    if (moveFocus.current) {
      dialog.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
      moveFocus.current = false;
    }
  }, [cursor]);

  function move(day: number, focus = false) {
    moveFocus.current = focus;
    setCursor(Math.max(min, Math.min(day, max)));
  }

  function choose(iso: string) {
    setValue(iso);
    dialog.current?.close();
  }

  const date = cursor === null ? null : persian(cursor);
  const start = date && cursor !== null ? Math.max(min, cursor - date.day + 1) : 0;
  const end = date ? firstDayOfMonth(date.year, date.month + 1) : 0;
  const days = Array.from({ length: end - start }, (_, i) => start + i);

  function jump(year: number, month: number, focus = false) {
    const first = firstDayOfMonth(year, month);
    if (first > max || !date) return;
    const target = persian(first);
    if (target.year !== year || target.month !== month) return;
    const last = firstDayOfMonth(year, month + 1) - 1;
    move(Math.min(last, first + Math.max(0, date.day - target.day)), focus);
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const offsets: Record<string, number> = {
      ArrowRight: -1, ArrowLeft: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -weekColumn(day), End: 6 - weekColumn(day),
    };
    if (event.key in offsets) {
      event.preventDefault();
      move(day + offsets[event.key], true);
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      move(event.key === 'PageUp' ? start - 1 : end, true);
    }
  }

  return <>
    <input type="hidden" name="birthDate" value={value} />
    <div className={styles.dateActions}>
      <Button id="birthDate" className={styles.dateTrigger} aria-haspopup="dialog" aria-expanded={cursor !== null}
        onClick={() => move(dayNumber(value || todayInTehran.format(new Date())), true)}>
        {value ? label.format(dayNumber(value) * DAY) : 'انتخاب تاریخ تولد'}
      </Button>
      {value && <Button variant="ghost" aria-label="پاک کردن تاریخ تولد" onClick={() => setValue('')}>پاک کردن</Button>}
    </div>
    <dialog ref={dialog} className={styles.calendar} aria-label="انتخاب تاریخ تولد" onClose={() => setCursor(null)}>
      {date && <>
        <div className={styles.monthControls}>
          <Button size="sm" aria-label="ماه قبل" disabled={start <= min} onClick={() => move(start - 1)}>→</Button>
          <Select id="birthDate-month" aria-label="ماه شمسی" value={date.month} onChange={e => jump(date.year, Number(e.target.value))}>
            {months.map((month, i) => <option key={month} value={i + 1}>{month}</option>)}
          </Select>
          <Input key={date.year} id="birthDate-year" aria-label="سال شمسی" inputMode="numeric" ltr
            defaultValue={fa(date.year)} onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); }
            }} onBlur={e => {
              const input = e.currentTarget;
              const text = input.value.trim().replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) % 16))
                .replace(/[‎‏]/g, '').replace('−', '-');
              input.value = fa(date.year);
              if (/^-?\d{1,4}$/.test(text)) jump(Number(text), date.month);
            }} />
          <Button size="sm" aria-label="ماه بعد" disabled={end > max} onClick={() => move(end)}>←</Button>
        </div>
        <table className={styles.days} aria-label="روزهای ماه">
          <caption aria-live="polite">{months[date.month - 1]} {fa(date.year)}</caption>
          <thead><tr>{weekdays.map(name => <th key={name} scope="col" aria-label={name}>{name[0]}</th>)}</tr></thead>
          <tbody>{Array.from({ length: Math.ceil((weekColumn(start) + days.length) / 7) }, (_, week) => (
            <tr key={week}>{weekdays.map((name, col) => {
              const day = days[week * 7 + col - weekColumn(start)];
              if (day === undefined) return <td key={name} />;
              const iso = isoDate(day);
              return <td key={name}>
                <button type="button" className={styles.day} data-date={iso} tabIndex={day === cursor ? 0 : -1}
                  aria-label={label.format(day * DAY)} aria-pressed={iso === value}
                  onKeyDown={e => keyDown(e, day)} onClick={() => choose(iso)}>
                  {fa(persian(day).day)}
                </button>
              </td>;
            })}</tr>
          ))}</tbody>
        </table>
        <Button size="sm" onClick={() => dialog.current?.close()}>انصراف</Button>
      </>}
    </dialog>
  </>;
}
