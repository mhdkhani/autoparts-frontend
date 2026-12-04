import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cx } from './base';
import css from './ui.module.css';

type Ltr = { ltr?: boolean };

export function Input({ ltr, className, ...props }: InputHTMLAttributes<HTMLInputElement> & Ltr) {
  return <input dir={ltr ? 'ltr' : undefined} {...props} className={cx(css.input, className)} />;
}

export function Textarea({ ltr, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & Ltr) {
  return <textarea dir={ltr ? 'ltr' : undefined} {...props} className={cx(css.input, className)} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(css.input, className)} />;
}
