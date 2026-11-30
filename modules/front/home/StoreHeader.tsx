"use client";
import Link from "next/link";
import { CategoryMenu, useMenus } from "./menus";
import { useShop } from "./Shop";
import type { ReactNode } from "react";
import { BrandLink } from "./BrandLink";
function HeaderAction({
  action,
  label,
  children,
}: {
  action: "cart" | "favorites";
  label: string;
  children: ReactNode;
}) {
  const { open } = useShop();
  return (
    <button
      type="button"
      data-header-action={action}
      aria-label={label}
      title={label}
      onClick={() => open({ kind: action })}
    >
      {children}
    </button>
  );
}
function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16M4 18h16"></path>
    </svg>
  );
}
function NavigationLinks() {
  return (
    <>
      <a className="active" href="#hero">
        صفحه اصلی
      </a>
      <a href="#request">درخواست قطعه</a>
      <a href="#hero">برندهای خودرو</a>
      <a href="#request">راهنمای خرید</a>
      <a href="#articles">مقالات و آموزش</a>
    </>
  );
}
export function StoreHeader() {
  const { menu, mobileCategories, toggle, toggleCategories, close, header } =
    useMenus();
  return (
    <header
      ref={header}
      onClick={(event) => {
        if ((event.target as Element).closest("a")) close();
      }}
    >
      <div className="contactbar">
        <div className="wrap contact-inner">
          <div className="contact-links">
            <a href="#about">درباره ما</a>
            <a href="#contact">تماس با ما</a>
          </div>
          <div className="contact-tools">
            <a href="#contact" aria-label="تماس تلفنی" title="تماس تلفنی">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.7 3a2 2 0 0 1-.5 2.1l-1.3 1.3a15 15 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.5l3 .7a2 2 0 0 1 2.6 1.9Z"></path>
              </svg>
            </a>
            <a href="#whatsapp-contact" aria-label="واتس‌اپ" title="واتس‌اپ">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M20.5 11.7a8.5 8.5 0 0 1-12.7 7.5L4 20l.9-3.8a8.5 8.5 0 1 1 15.6-4.5Z"></path>
                <path d="M9 8c.5 3.5 2 5 5.5 6l1-1.8-2-1-1 1c-1.4-.5-2.2-1.4-2.7-2.7l.8-1-1-2Z"></path>
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="wrap top">
        <BrandLink alt="کارتو پارت" />
        <div className="tools" aria-label="ابزارهای کاربری">
          <Link href="/login" data-header-action="profile" aria-label="ورود به حساب کاربری" title="ورود به حساب کاربری">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="3.4"></circle>
              <path d="M4.8 20v-2a7.2 7.2 0 0 1 14.4 0v2Z"></path>
            </svg>
          </Link>
          <HeaderAction action="cart" label="سبد خرید">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 4h3l2.5 11h10L21 7H7"></path>
              <circle cx="10" cy="19" r="1.2"></circle>
              <circle cx="18" cy="19" r="1.2"></circle>
            </svg>
          </HeaderAction>
          <HeaderAction action="favorites" label="علاقه‌مندی‌ها">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M20.8 8.8c0 4.4-8.8 10-8.8 10S3.2 13.2 3.2 8.8a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"></path>
            </svg>
          </HeaderAction>
        </div>
        <button
          type="button"
          onClick={() => toggle("mobile")}
          className="mobile-menu"
          aria-controls="mobile-nav"
          aria-expanded={menu === "mobile"}
          aria-label="منوی سایت"
        >
          <MenuIcon />
        </button>
      </div>
      <nav className="wrap" aria-label="منوی اصلی">
        <div className="category-entry">
          <button
            type="button"
            onClick={() => toggle("desktop")}
            className="navmenu"
            aria-label="باز کردن زیرمجموعه‌های قطعات"
            title="باز کردن زیرمجموعه‌های قطعات"
            aria-controls="desktop-categories"
            aria-expanded={menu === "desktop"}
          >
            <MenuIcon />
          </button>
          <a className="category-jump" href="#categories">
            دسته‌بندی قطعات
          </a>
        </div>
        <NavigationLinks />
      </nav>
      <div
        className={menu === "desktop" ? "mega open" : "mega"}
        id="desktop-categories"
        aria-label="دسته‌بندی قطعات"
      >
        <CategoryMenu close={close} group="desktop" />
      </div>
      <div
        className={menu === "mobile" ? "mobile-nav open" : "mobile-nav"}
        id="mobile-nav"
      >
        <div className="category-entry">
          <a className="category-jump" href="#categories">
            دسته‌بندی قطعات
          </a>
          <button
            onClick={toggleCategories}
            aria-expanded={mobileCategories}
            id="mobile-cat-toggle"
            aria-controls="mobile-categories"
            type="button"
            aria-label="باز و بسته کردن زیرمجموعه‌های قطعات"
          >
            <span>{mobileCategories ? "−" : "＋"}</span>
          </button>
        </div>
        <div
          className="mobile-cats"
          id="mobile-categories"
          hidden={!mobileCategories}
        >
          <CategoryMenu close={close} group="mobile" />
        </div>
        <NavigationLinks />
      </div>
    </header>
  );
}
