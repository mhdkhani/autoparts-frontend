"use client";
import { useRef, useState } from "react";
import { PartFinder } from "./PartFinder";
import { vehicleFamilies } from "./catalog";
export function Hero() {
  const [slide, setSlide] = useState(0);
  const start = useRef<[number, number] | null>(null);
  function selectNext(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const next = 1 - slide;
    setSlide(next);
    e.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
  }
  return (
    <section
      className="hero snap"
      id="hero"
      onTouchStart={(e) => {
        if (!(e.target as Element).closest("button,a,input,select,form"))
          start.current = [
            e.changedTouches[0].clientX,
            e.changedTouches[0].clientY,
          ];
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current[0],
          dy = e.changedTouches[0].clientY - start.current[1];
        start.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4)
          setSlide(1 - slide);
      }}
    >
      <PartFinder />
      <img
        className="hero-image"
        src="/home/60b78cf1e180.webp"
        alt="خودروهای وارداتی"
      />
      <img
        className="hero-image headlight-image"
        src="/home/2f70df6ad415.webp"
        alt=""
        aria-hidden="true"
      />
      <div className="hero-index">
        {slide ? "02 / 02 — CARTOPART" : "01 / 02 — CARTOPART"}
      </div>
      <div className="wrap">
        <div className="hero-content">
          <div className="label">ENGINEERED FOR THE ROAD</div>
          <h1 id="hero-title">
            {slide ? "مهندسی دقیق." : "قطعه درست."}
            <span>{slide ? "عملکرد ماندگار." : "انتخاب مطمئن."}</span>
          </h1>
          <p id="hero-desc">
            {slide
              ? "انتخاب قطعات بر اساس نیاز خودرو و مشخصات فنی."
              : "مرجع تخصصی قطعات خودروهای وارداتی؛ از شماره فنی تا انتخاب متناسب با خودروی شما."}
          </p>
          <div id="cp-old-search-space" aria-hidden="true"></div>
        </div>
      </div>
      <div className="dots">
        <button
          type="button"
          className={slide === 0 ? "active" : undefined}
          aria-pressed={slide === 0}
          onClick={() => setSlide(0)}
          onKeyDown={selectNext}
          aria-label="اسلاید یک"
        ></button>
        <button
          type="button"
          className={slide === 1 ? "active" : undefined}
          aria-pressed={slide === 1}
          onClick={() => setSlide(1)}
          onKeyDown={selectNext}
          aria-label="اسلاید دو"
        ></button>
      </div>
      <div
        id="brands"
        className="cp-hero-brands"
        role="region"
        aria-label="برندهای خودرو"
      >
        <button
          type="button"
          className="brand-step"
          data-brand-dir="-1"
          aria-label="برند قبلی"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7"></path>
          </svg>
        </button>
        <div
          className="brands"
          tabIndex={0}
          aria-label="فهرست برندها؛ برای حرکت از کلیدهای جهت استفاده کنید"
        >
          {vehicleFamilies.map(({ code, name, brand }) => (
            <a key={code} className="brand-family" href={'#/family/' + code} aria-label={'قطعات ' + brand} dir="ltr">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1.8 20.8 6.9v10.2L12 22.2 3.2 17.1V6.9z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M12 4.6 18.4 8.3v7.4L12 19.4 5.6 15.7V8.3z" fill="currentColor" opacity=".14" />
                <text x="12" y="16.6" textAnchor="middle" fill="currentColor" fontSize="10.5">{name[0]}</text>
              </svg>
              <span>{name}</span>
            </a>
          ))}
        </div>
        <button
          type="button"
          className="brand-step"
          data-brand-dir="1"
          aria-label="برند بعدی"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7"></path>
          </svg>
        </button>
      </div>
    </section>
  );
}
