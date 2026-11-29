"use client";
import { useRef, useState } from "react";
import { topProductTabs, type ThemeProduct } from "./catalog";
import { useShop } from "./Shop";
import { CatalogSection } from "./CatalogSection";
function ProductCard({ product }: { product: ThemeProduct }) {
  const { name, brand, image } = product;
  const { favorites, toggleFavorite } = useShop();
  const on = favorites.includes(name);
  return (
    <article className="product">
      <button
        className={on ? "heart on" : "heart"}
        aria-label="علاقه‌مندی"
        aria-pressed={on}
        onClick={() => toggleFavorite(name)}
      >
        {on ? "♥" : "♡"}
      </button>
      <img className="" src={image} alt={name} />
      <div className="product-info">
        <small>{brand}</small>
        <h3>{name}</h3>
        <button className="link" data-action={name}>
          مشاهده قطعه <span>←</span>
        </button>
      </div>
    </article>
  );
}
export function TopProducts() {
  const [tab, setTab] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  function move(dir: number) {
    const el = rail.current;
    if (el?.firstElementChild)
      el.scrollBy({
        left: -dir * ((el.firstElementChild as HTMLElement).offsetWidth + 16),
        behavior: "smooth",
      });
  }
  return (
    <CatalogSection
      id="tops"
      tone="dark"
      label="04 / TOP PICKS"
      title="ترین‌های کارتو پارت"
      description="کشف محصولات بر اساس نیاز و علاقه شما"
      action={
        <div className="rail-controls">
          <button data-rail="toprail" data-dir="1" onClick={() => move(1)}>
            ←
          </button>
          <button data-rail="toprail" data-dir="-1" onClick={() => move(-1)}>
            →
          </button>
        </div>
      }
    >
      <div className="chips" id="toptabs">
        {topProductTabs.map(({ label }, i) => (
          <button
            key={label}
            className={tab === i ? "chip active" : "chip"}
            onClick={() => {
              setTab(i);
              if (rail.current) rail.current.scrollLeft = 0;
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="rail" id="toprail" ref={rail}>
        {topProductTabs[tab].items.map((product) => (
          <ProductCard key={product.name} product={product} />
        ))}
      </div>
    </CatalogSection>
  );
}
