'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './base';
import css from './image-preview.module.css';

// All admin previews use one of the two product image sizes, including empty form fields.
const previewSize = { list: 40, detail: 128 } as const;

type Props = {
  images: string | readonly string[] | null;
  alt: string;
  index?: number;
  variant?: keyof typeof previewSize;
};

const fa = (n: number) => n.toLocaleString('fa-IR');

// Only the selected thumbnail mounts a dialog. Keep it outside forms and scrolling tables.
export function ImagePreview({ images, alt, index = 0, variant = 'list' }: Props) {
  const [open, setOpen] = useState(false);
  const paths = typeof images === 'string' ? [images] : images ?? [];
  const src = paths[index];
  // Reserve space before styles load and keep flex/grid parents from resizing the frame.
  const size = previewSize[variant];
  const frame = { width: size, height: size, flexShrink: 0, overflow: 'hidden' };
  if (!src) return variant === 'detail'
    ? <span className={css.placeholder} style={frame}>بدون تصویر</span>
    : <span className={css.empty} aria-label="بدون تصویر">—</span>;

  // Object URLs for unsaved files and browser-only formats stay inside the same fixed frame.
  const preview = src.startsWith('/') && /\.(avif|webp|png|jpe?g|gif|apng)$/i.test(src)
    ? '/admin/api/media/thumbnail?' + new URLSearchParams({ src, size: variant })
    : src;
  const label = paths.length > 1 ? `${alt}، تصویر ${fa(index + 1)} از ${fa(paths.length)}` : alt;
  return <>
    <button type="button" className={css.trigger} aria-haspopup="dialog"
      style={{ ...frame, padding: 0 }}
      aria-label={`نمایش بزرگ‌تر ${label}`} title="نمایش تصویر بزرگ‌تر" onClick={() => setOpen(true)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- panel thumbnails and local form previews */}
      <img src={preview} alt={label} loading="lazy" decoding="async" draggable={false}
        width={size} height={size}
        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
    </button>
    {open && createPortal(
      <PreviewDialog paths={paths} initial={index} alt={alt} onClose={() => setOpen(false)} />,
      document.body,
    )}
  </>;
}

function PreviewDialog({ paths, initial, alt, onClose }: {
  paths: readonly string[]; initial: number; alt: string; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initial);
  const [failed, setFailed] = useState(false);
  const count = paths.length;
  const current = Math.min(index, count - 1);

  useLayoutEffect(() => {
    const element = dialog.current!;
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const { scrollX, scrollY } = window;
    // Reserve the scrollbar's space so wrapping and scroll position stay unchanged.
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    if (scrollbarWidth > 0) root.style.paddingRight = `calc(${getComputedStyle(root).paddingRight} + ${scrollbarWidth}px)`;
    root.style.overflow = 'hidden';
    if (!element.open) element.showModal();
    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
      window.scrollTo(scrollX, scrollY);
    };
  }, []);

  function move(step: number) {
    setFailed(false);
    setIndex((current + step + count) % count);
  }

  return <dialog ref={dialog} className={css.dialog} aria-label={alt} onClose={onClose}
    onClick={event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}
    onKeyDown={event => {
      if (count < 2 || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? 1 : -1);
    }}>
    <div className={css.viewer}>
      <div className={css.header}>
        <strong dir="auto">{alt}</strong>
        <button type="button" className={css.close} onClick={() => dialog.current?.close()}
          aria-label="بستن پیش‌نمایش" title="بستن پیش‌نمایش">×</button>
      </div>
      <div className={css.stage}>
        {failed ? <span role="alert">تصویر بارگذاری نشد.</span> : (
          // eslint-disable-next-line @next/next/no-img-element -- display the saved file at its original resolution
          <img key={paths[current]} src={paths[current]} alt={alt} onError={() => setFailed(true)} />
        )}
      </div>
      {count > 1 && <div className={css.controls}>
        <Button size="sm" onClick={() => move(-1)}>قبلی</Button>
        <span aria-live="polite">{fa(current + 1)} از {fa(count)}</span>
        <Button size="sm" onClick={() => move(1)}>بعدی</Button>
      </div>}
    </div>
  </dialog>;
}
