"use client";
import { useEffect, useRef, useState } from "react";
import { categories } from "./catalog";
import { useShop } from "./Shop";
export function useMenus() {
  const [menu, setMenu] = useState<"desktop" | "mobile" | null>(null),
    [mobileCategories, setMobileCategories] = useState(false);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const abort = new AbortController(),
      options = { signal: abort.signal };
    const close = () => setMenu(null);
    document.addEventListener(
      "click",
      (e) => {
        if (!header.current?.contains(e.target as Node)) close();
      },
      options,
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") {
          header.current
            ?.querySelector<HTMLButtonElement>(
              ".navmenu[aria-expanded=true],.mobile-menu[aria-expanded=true]",
            )
            ?.focus();
          close();
        }
      },
      options,
    );
    matchMedia("(max-width:900px)").addEventListener("change", close, options);
    return () => abort.abort();
  }, []);
  return {
    header,
    menu,
    mobileCategories,
    close: () => setMenu(null),
    toggle: (next: "desktop" | "mobile") =>
      setMenu(menu === next ? null : next),
    toggleCategories: () => setMobileCategories(!mobileCategories),
  };
}
export function CategoryMenu({
  group,
  close,
}: {
  group: string;
  close: () => void;
}) {
  const { open } = useShop();
  return categories.map(({ name, anchor, items }) => (
    <details key={name} name={group} className="cat-menu-group">
      <summary>{name}</summary>
      <div className="cat-menu-items">
        <a href={"#" + anchor}>مشاهده دسته‌بندی</a>
        {items.map((item) => {
          return (
            <a
              key={item.name}
              href="#new"
              onClick={(e) => {
                e.preventDefault();
                close();
                open({ kind: "results", title: item.name, items: [item] });
              }}
            >
              {item.name}
            </a>
          );
        })}
      </div>
    </details>
  ));
}
