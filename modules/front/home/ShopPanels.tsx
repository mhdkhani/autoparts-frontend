import { useRef } from "react";
import { products, type ThemeProduct } from "./catalog";
export function ProductRows({
  items,
  mode,
  favorites,
  toggleFavorite,
  add,
}: {
  items: ThemeProduct[];
  mode: "results" | "favorites";
  favorites: string[];
  toggleFavorite: (name: string) => void;
  add: (name: string) => void;
}) {
  return (
    <div className="dialog-list">
      {items.map((p) => (
        <div key={p.name} className="dialog-row">
          <span>{mode === "results" ? p.name + " — " + p.brand : p.name}</span>
          {mode === "results" && (
            <button onClick={() => toggleFavorite(p.name)}>
              {favorites.includes(p.name) ? "♥" : "♡"}
            </button>
          )}
          <button onClick={() => add(p.name)}>افزودن به سبد</button>
          {mode === "favorites" && (
            <button onClick={() => toggleFavorite(p.name)}>حذف</button>
          )}
        </div>
      ))}
    </div>
  );
}

export function CartPanel({
  cart,
  saveCart,
  add,
}: {
  cart: Record<string, number>;
  saveCart: (cart: Record<string, number>) => void;
  add: (name: string) => void;
}) {
  const selected = useRef<HTMLSelectElement>(null);
  return (
    <>
      <p className="muted">
        سبد در همین مرورگر ذخیره می‌شود؛ قیمت، پرداخت و ثبت سفارش واقعی به
        سامانه فروش نیاز دارد.
      </p>
      {!Object.keys(cart).length && <p className="muted">سبد خرید خالی است.</p>}
      <div className="dialog-list">
        {Object.entries(cart).map(([name, qty]) => (
          <div className="dialog-row" key={name}>
            <span>{name}</span>
            <input
              type="number"
              min="1"
              max="999"
              aria-label={"تعداد " + name}
              value={qty}
              onChange={(e) =>
                saveCart({
                  ...cart,
                  [name]: Math.max(
                    1,
                    Math.min(999, Math.trunc(Number(e.target.value) || 1)),
                  ),
                })
              }
            />
            <button
              onClick={() => {
                const next = { ...cart };
                delete next[name];
                saveCart(next);
              }}
            >
              حذف
            </button>
          </div>
        ))}
      </div>
      <select aria-label="انتخاب قطعه" ref={selected}>
        {products.map((p) => (
          <option key={p.name}>{p.name}</option>
        ))}
      </select>
      <button className="btn" onClick={() => add(selected.current!.value)}>
        افزودن قطعه
      </button>
    </>
  );
}
export function ProfilePanel({
  profile,
  onSave,
}: {
  profile: { name: string; phone: string };
  onSave: (profile: { name: string; phone: string }) => void;
}) {
  return (
    <>
      <p className="muted">
        پروفایل محلی است و ورود یا احراز هویت واقعی انجام نمی‌شود.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          onSave({
            name: String(data.get("name")),
            phone: String(data.get("phone")),
          });
        }}
      >
        <label>
          نام
          <input name="name" defaultValue={profile.name} />
        </label>
        <label>
          شماره تماس
          <input name="phone" type="tel" defaultValue={profile.phone} />
        </label>
        <button className="btn" type="submit">
          ذخیره پروفایل
        </button>
      </form>
    </>
  );
}
