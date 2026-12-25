'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatJalali,
  jalaliMonthDays,
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  parseJalali,
  todayJalali,
  toGregorian,
} from '../../lib/jalali';
import css from './PersianDatePicker.module.css';

export type PersianDatePickerProps = {
  name: string;
  defaultValue?: string;
  label?: string;
};

export function PersianDatePicker({ name, defaultValue, label }: PersianDatePickerProps) {
  const [value, setValue] = useState<string>(defaultValue ?? '');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initial = parseJalali(value) ?? todayJalali();
  const [viewYear, setViewYear] = useState(initial.jy);
  const [viewMonth, setViewMonth] = useState(initial.jm);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const days = useMemo(() => {
    const count = jalaliMonthDays(viewYear, viewMonth);
    const { gy, gm, gd } = toGregorian(viewYear, viewMonth, 1);
    const jsDay = new Date(gy, gm - 1, gd).getDay(); // 0 Sun .. 6 Sat
    const offset = (jsDay + 1) % 7; // Saturday-first
    return { count, offset };
  }, [viewYear, viewMonth]);

  function changeMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    while (m > 12) { m -= 12; y += 1; }
    while (m < 1) { m += 12; y -= 1; }
    setViewMonth(m);
    setViewYear(y);
  }

  function selectDay(d: number) {
    setValue(formatJalali(viewYear, viewMonth, d));
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={css.wrap}>
      <input
        type="text"
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="YYYY/MM/DD"
        aria-label={label}
        className={css.input}
        dir="ltr"
      />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={css.toggle}
        aria-label={label ?? 'انتخاب تاریخ'}
        aria-expanded={open}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      </button>
      {open && (
        <div className={css.pop}>
          <div className={css.bar}>
            <button type="button" className={css.navBtn} onClick={() => changeMonth(-1)} aria-label="ماه قبل">‹</button>
            <select
              value={viewMonth}
              onChange={(e) => setViewMonth(Number(e.target.value))}
              className={css.monthSel}
              aria-label="ماه"
            >
              {JALALI_MONTHS.map((mn, i) => (
                <option key={i} value={i + 1}>{mn}</option>
              ))}
            </select>
            <input
              type="number"
              value={viewYear}
              onChange={(e) => setViewYear(Number(e.target.value))}
              className={css.yearInput}
              aria-label="سال"
            />
            <button type="button" className={css.navBtn} onClick={() => changeMonth(1)} aria-label="ماه بعد">›</button>
          </div>
          <div className={css.grid}>
            {JALALI_WEEKDAYS.map((wd) => (
              <div key={wd} className={css.wd}>{wd}</div>
            ))}
            {Array.from({ length: days.offset }).map((_, i) => (
              <div key={`e${i}`} />
            ))}
            {Array.from({ length: days.count }).map((_, i) => {
              const d = i + 1;
              const selected = value === formatJalali(viewYear, viewMonth, d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => selectDay(d)}
                  className={`${css.day} ${selected ? css.daySel : ''}`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}