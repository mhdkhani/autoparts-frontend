"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ThemeDialog } from "./ThemeDialog";
import { CartPanel, ProfilePanel, ProductRows } from "./ShopPanels";
import { categories, products } from "./catalog";

type Panel =
  | { kind: "request" | "video"; vehicle?: string }
  | { kind: "cart" | "profile" | "favorites" }
  | {
      kind: "results";
      title: string;
      items: typeof products;
      footer?: "search" | "category";
    };
type ShopActions = {
  favorites: string[];
  toggleFavorite: (name: string) => void;
  open: (panel: Panel) => void;
  notify: (text: string) => void;
};
const ShopContext = createContext<ShopActions | null>(null);
export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw Error("Missing shop context");
  return shop;
}

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const item = localStorage.getItem("cartopart-" + key);
      if (item) setValue(JSON.parse(item));
    } catch {}
  }, [key]);
  function save(next: T) {
    setValue(next);
    try {
      localStorage.setItem("cartopart-" + key, JSON.stringify(next));
    } catch {}
  }
  return [value, save] as const;
}
export function Shop({ children }: { children: ReactNode }) {
  const [favorites, saveFavorites] = useStored<string[]>("favorites", []);
  const [cart, saveCart] = useStored<Record<string, number>>("cart", {});
  const [profile, saveProfile] = useStored("profile", { name: "", phone: "" });
  const [panel, open] = useState<Panel | null>(null),
    [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const request = panel?.kind === "request" || panel?.kind === "video";
  function notify(text: string) {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 2600);
  }
  function toggleFavorite(name: string) {
    saveFavorites(
      favorites.includes(name)
        ? favorites.filter((n) => n !== name)
        : [...favorites, name],
    );
  }
  function add(name: string) {
    saveCart({ ...cart, [name]: (cart[name] || 0) + 1 });
    notify("قطعه به سبد محلی اضافه شد");
  }
  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
  }, [panel]);
  useEffect(() => {
    function activate(e: MouseEvent) {
      const el = (e.target as Element).closest<HTMLElement>(
        "[data-action],[data-request],[data-video]",
      );
      if (!el) return;
      const action = el.dataset.action;
      if (el.hasAttribute("data-request")) open({ kind: "request" });
      else if (el.hasAttribute("data-video")) open({ kind: "video" });
      else if (action === "همه دسته‌بندی‌ها" || action === "کارتو مگ")
        location.hash = action === "کارتو مگ" ? "articles" : "categories";
      else if (action === "علاقه‌مندی‌ها") open({ kind: "favorites" });
      else if (action) {
        const category = categories.find((c) => c.name === action),
          product = products.find((p) => p.name === action);
        if (el.matches(".cat") && category)
          open({
            kind: "results",
            title: action,
            items: category.items,
            footer: "category",
          });
        else if (product)
          open({ kind: "results", title: action, items: [product] });
        else notify(action + " — مسیر نمایشی");
      }
    }
    function submit(e: SubmitEvent) {
      if ((e.target as Element).matches(".newsletter")) {
        e.preventDefault();
        notify("خبرنامه آزمایشی — بدون ارسال اطلاعات");
      }
    }
    document.addEventListener("click", activate);
    document.addEventListener("submit", submit);
    return () => {
      document.removeEventListener("click", activate);
      document.removeEventListener("submit", submit);
      clearTimeout(timer.current);
    };
  }, []);
  const title =
    panel?.kind === "results"
      ? panel.title
      : panel?.kind === "cart"
        ? "سبد خرید"
        : panel?.kind === "profile"
          ? "پروفایل کاربری"
          : panel?.kind === "video"
            ? "تیزرهای کارتو پارت"
            : panel?.kind === "request"
              ? "درخواست قطعه"
              : "علاقه‌مندی‌ها";
  const close = () => dialog.current?.close();
  return (
    <ShopContext.Provider value={{ favorites, toggleFavorite, open, notify }}>
      {children}
      <div className={message ? "toast show" : "toast"}>{message}</div>
      <div className="demolabel">
        <b />
        <span />
      </div>
      {panel && (
        <ThemeDialog
          dialog={dialog}
          id={request ? "dialog" : "header-dialog"}
          title={title}
          titleId={request ? "dialogtitle" : "header-dialog-title"}
          onClose={() => open(null)}
        >
          {request ? (
            <>
              <p className="muted" id="dialogdesc">
                {panel.kind === "request"
                  ? "نام قطعه و مشخصات خودرو را وارد کنید. این فرم آزمایشی است."
                  : "محل پخش ویدئوی واقعی برند در نسخه نهایی؛ فایل تیزر ارائه نشده است."}
              </p>
              {panel.kind === "request" && (
                <form
                  id="requestform"
                  onSubmit={(e) => {
                    e.preventDefault();
                    close();
                    notify("درخواست آزمایشی ثبت شد؛ ارسال واقعی انجام نشد.");
                  }}
                >
                  <input placeholder="نام یا شماره فنی قطعه" required />
                  <input
                    placeholder="برند و مدل خودرو"
                    defaultValue={panel.vehicle}
                  />
                  <textarea placeholder="توضیحات" />
                  <button className="btn">ثبت درخواست آزمایشی</button>
                </form>
              )}
            </>
          ) : (
            <div className="header-dialog-body">
              {panel.kind === "results" && (
                <>
                  {panel.items.length ? (
                    <ProductRows
                      items={panel.items}
                      mode="results"
                      favorites={favorites}
                      toggleFavorite={toggleFavorite}
                      add={add}
                    />
                  ) : (
                    <p className="muted">
                      {panel.footer === "search"
                        ? "در فهرست محلی قطعه‌ای پیدا نشد. شماره‌های فنی در فایل اولیه وجود ندارند."
                        : "در فهرست محلی نمونه‌ای برای این دسته موجود نیست."}
                    </p>
                  )}
                  {panel.footer === "search" && (
                    <a className="btn outline" href="#new" onClick={close}>
                      مشاهده محصولات
                    </a>
                  )}
                  {panel.footer && (
                    <a className="btn" href="#request" onClick={close}>
                      درخواست قطعه
                    </a>
                  )}
                </>
              )}
              {panel.kind === "favorites" &&
                (favorites.length ? (
                  <ProductRows
                    items={products.filter((p) => favorites.includes(p.name))}
                    mode="favorites"
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                    add={add}
                  />
                ) : (
                  <p className="muted">
                    هنوز قطعه‌ای به علاقه‌مندی‌ها اضافه نشده است.
                  </p>
                ))}
              {panel.kind === "cart" && (
                <CartPanel cart={cart} saveCart={saveCart} add={add} />
              )}
              {panel.kind === "profile" && (
                <ProfilePanel
                  profile={profile}
                  onSave={(next) => {
                    saveProfile(next);
                    close();
                    notify("پروفایل در مرورگر ذخیره شد");
                  }}
                />
              )}
            </div>
          )}
        </ThemeDialog>
      )}
    </ShopContext.Provider>
  );
}
