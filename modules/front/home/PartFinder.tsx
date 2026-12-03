"use client";
import { useEffect, useState, useRef } from "react";
import { products, categories, vehicles, vehicleFamilies } from "./catalog";
import { ThemeDialog } from "./ThemeDialog";
import { useShop } from "./Shop";

const years = Array.from({ length: 17 }, (_, i) =>
  String(2026 - i).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]),
);
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();
export function PartFinder() {
  const { open, notify } = useShop();
  const [vehicle, setVehicle] = useState(false),
    [values, setValues] = useState(["", "", "", "", ""]);
  const [brand, model, trim, year, category] = values;
  const input = useRef<HTMLInputElement>(null),
    result = useRef<HTMLDialogElement>(null);
  const fields = [
    {
      id: "brand",
      label: "برند",
      prompt: "انتخاب برند خودرو",
      options: Object.keys(vehicles),
    },
    {
      id: "model",
      label: "مدل",
      prompt: "انتخاب مدل خودرو",
      options: Object.keys(vehicles[brand] ?? {}),
    },
    {
      id: "trim",
      label: "تیپ",
      prompt: "انتخاب تیپ خودرو",
      options: vehicles[brand]?.[model] ?? [],
    },
    {
      id: "year",
      label: "سال ساخت",
      prompt: "سال ساخت",
      options: trim ? years : [],
    },
    {
      id: "type",
      label: "نوع قطعه",
      prompt: "نوع قطعه",
      options: categories.map((c) => c.name),
    },
  ];
  const selectedCategory = categories.find((c) => c.name === category);
  const found = (selectedCategory?.items ?? []).filter(
    (product) =>
      product.vehicleBrand === brand &&
      (!product.model || product.model === model),
  );
  function tab(next: boolean) {
    setVehicle(next);
    requestAnimationFrame(() => {
      (next ? document.getElementById("vehicle-brand") : input.current)?.focus({
        preventScroll: true,
      });
    });
  }
  useEffect(() => {
    function followSearchLink() {
      const family = vehicleFamilies.find(item => location.hash === '#/family/' + item.code);
      if (family) {
        open({
          kind: 'results', title: 'قطعات ' + family.brand,
          items: products.filter(product => product.vehicleBrand === family.brand || product.brand === family.brand),
          footer: 'category',
        });
        return;
      }
      if (location.hash === '#cart' || location.hash === '#favorites') {
        open({ kind: location.hash === '#cart' ? 'cart' : 'favorites' });
        return;
      }
      if (location.hash === '#/vehicle') {
        if (matchMedia('(min-width: 901px)').matches) {
          const trigger = document.querySelector<HTMLButtonElement>('.ah-vehicle');
          if (trigger?.getAttribute('aria-expanded') === 'false') trigger.click();
          trigger?.focus();
          return;
        }
        tab(true);
        document.getElementById('cp-unified')?.scrollIntoView();
        return;
      }
      const match = /^#\/(?:oem|search)\/(.+)$/.exec(location.hash);
      if (!match || !input.current) return;
      try {
        input.current.value = decodeURIComponent(match[1]).slice(0, 80);
      } catch {
        return;
      }
      tab(false);
      input.current.form?.requestSubmit();
    }
    followSearchLink();
    window.addEventListener('hashchange', followSearchLink);
    return () => window.removeEventListener('hashchange', followSearchLink);
  }, []);
  return (
    <>
      <div id="cp-unified" aria-label="مسیرهای یافتن قطعه">
        <div className="cp-search-card">
          <div className="cp-search-tabs" role="group" aria-label="روش جستجو">
            <button
              className={!vehicle ? "cp-selected" : ""}
              type="button"
              id="cp-query-tab"
              aria-controls="search"
              aria-expanded={!vehicle}
              onClick={() => tab(false)}
            >
              جستجوی قطعه
            </button>
            <button
              className={vehicle ? "cp-selected" : ""}
              type="button"
              id="vehicle-tab"
              aria-controls="finder"
              aria-expanded={vehicle}
              onClick={() => {
                if (matchMedia('(max-width: 900px)').matches) setVehicle(value => !value);
                else tab(true);
              }}
            >
              جستجوی خودرو
            </button>
            <a className="category-jump" href="#categories">کشف قطعات ←</a>
          </div>
          <div className="cp-search-panels">
            <form
              id="finder"
              aria-label="جستجوی قطعه بر اساس خودرو"
              hidden={!vehicle}
              onSubmit={(e) => {
                e.preventDefault();
                result.current?.showModal();
              }}
            >
              <div className="finder-heading">
                <strong>خودروی شما</strong>
                <small>جستجوی تخصصی قطعه</small>
              </div>
              {fields.map((f, i) => (
                <select
                  key={f.id}
                  id={"vehicle-" + f.id}
                  aria-label={f.label}
                  required
                  disabled={i > 0 && !values[i - 1]}
                  value={values[i]}
                  onChange={(e) =>
                    setValues(
                      values.map((v, j) =>
                        j === i ? e.target.value : j > i ? "" : v,
                      ),
                    )
                  }
                >
                  <option value="">{f.prompt}</option>
                  {f.options.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              ))}
              <button className="btn" type="submit">
                جستجوی قطعه ⌕
              </button>
            </form>
            <form
              className="search"
              id="search"
              hidden={vehicle}
              onSubmit={(e) => {
                e.preventDefault();
                const q = normalize(input.current!.value);
                if (!q) {
                  input.current?.focus();
                  return;
                }
                open({
                  kind: "results",
                  title: "نتایج جستجو",
                  items: products.filter((p) =>
                    normalize(p.name + " " + p.brand).includes(q),
                  ),
                  footer: "search",
                });
              }}
            >
              <input
                ref={input}
                placeholder="نام قطعه یا شماره فنی وارد کنید"
                aria-label="جستجوی قطعه"
              />
              <button aria-label="جستجو">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="m16 16 5 5" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
      <ThemeDialog
        dialog={result}
        className="vehicle-results"
        id="vehicle-results"
        closeId="vehicle-close"
        title="نتایج جستجوی خودرو"
      >
        <p className="result-context" id="vehicle-result-context">
          {values.join(" / ")}
        </p>
        <p className="muted">
          نتایج نمایشی بر اساس برند و گروه قطعه هستند؛ تطابق با تیپ، سال و شماره
          فنی نیازمند اتصال به کاتالوگ واقعی است.
        </p>
        <div className="result-list" id="vehicle-result-list">
          {found.length ? (
            found.map((p) => (
              <button
                key={p.name}
                className="result-row"
                type="button"
                onClick={() =>
                  notify(p.name + " — تطابق دقیق نیازمند کاتالوگ واقعی است.")
                }
              >
                {p.name} — بررسی مشخصات ←
              </button>
            ))
          ) : (
            <p className="muted">
              در داده‌های نمونه نتیجه‌ای موجود نیست. درخواست قطعه ثبت کنید.
            </p>
          )}
        </div>
        <div className="result-actions">
          <a
            className="btn outline"
            id="vehicle-category"
            href="#categories"
            onClick={() => result.current?.close()}
          >
            مشاهده دسته‌بندی‌ها
          </a>
          <button
            className="btn"
            id="vehicle-request"
            onClick={() => {
              result.current?.close();
              open({
                kind: "request",
                vehicle: [brand, model, trim, year].join(" — "),
              });
            }}
          >
            درخواست قطعه
          </button>
        </div>
      </ThemeDialog>
    </>
  );
}
