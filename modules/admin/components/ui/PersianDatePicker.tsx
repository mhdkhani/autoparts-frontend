'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatJalali,
  isoToJalali,
  jalaliMonthDays,
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  parseJalali,
  todayJalali,
  toGregorian,
} from '../../lib/jalali';
import css from './PersianDatePicker.module.css';

export type PersianDatePickerProps = {
  id?: string;
  name: string;
  /** Uncontrolled: Jalali text shown in the input and submitted with the form. */
  defaultValue?: string;
  /** Controlled: Gregorian ISO (YYYY-MM-DD); the component converts to/from Jalali. */
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
};

function datePlaceholder(name: string): string {
  if (name === 'from' || name.endsWith('From')) return 'تاریخ از';
  if (name === 'to' || name.endsWith('To')) return 'تاریخ تا';
  return 'YYYY/MM/DD';
}

function jalaliToIso(jalali: string): string {
  const p = parseJalali(jalali);
  if (!p) return '';
  const g = toGregorian(p.jy, p.jm, p.jd);
  return `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
}

export function PersianDatePicker({ id, name, defaultValue, value, onChange, label }: PersianDatePickerProps) {
  const controlled = value !== undefined || onChange !== undefined;
  const [inner, setInner] = useState<string>(() => (controlled ? isoToJalali(value ?? '') : (defaultValue ?? '')));
  const [open, setOpen] = useState(false);
  const lastChange = useRef<string | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (controlled && value !== lastChange.current) {
      setInner(isoToJalali(value ?? ''));
      inputRef.current?.setCustomValidity('');
      lastChange.current = value;
    }
  }, [value, controlled]);

  const initial = parseJalali(inner) ?? todayJalali();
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

  function emit(iso: string) {
    lastChange.current = iso;
    onChange?.(iso);
  }

  function selectDay(d: number) {
    if (viewYear < 1000 || viewYear > 9377) return;
    const j = formatJalali(viewYear, viewMonth, d);
    inputRef.current?.setCustomValidity('');
    setInner(j);
    setOpen(false);
    if (controlled) emit(jalaliToIso(j));
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setInner(v);
    if (controlled) {
      const trimmed = v.trim();
      e.target.setCustomValidity(trimmed && !parseJalali(trimmed) ? 'تاریخ شمسی معتبر وارد کنید.' : '');
      if (!trimmed) emit('');
      else {
        const iso = jalaliToIso(trimmed);
        if (iso) emit(iso);
      }
    }
  }

  return (
    <div ref={containerRef} className={css.wrap}>
      <input
        type="text"
        id={id}
        ref={inputRef}
        name={name}
        value={inner}
        onChange={handleInput}
        placeholder={datePlaceholder(name)}
        aria-label={label}
        className={css.input}
        dir="ltr"
      />
      <button
        type="button"
        onClick={() => {
          if (!open) {
            const selected = parseJalali(inner) ?? todayJalali();
            setViewYear(selected.jy);
            setViewMonth(selected.jm);
          }
          setOpen(!open);
        }}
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
              onChange={(e) => {
                const year = Number(e.target.value);
                if (Number.isInteger(year) && year >= 0 && year <= 9377) setViewYear(year);
              }}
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
              const selected = inner === formatJalali(viewYear, viewMonth, d);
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