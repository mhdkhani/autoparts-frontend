import { BrandLink } from "./BrandLink";
export function StoreFooter() {
  return (
    <footer className="footer" id="footer">
      <div className="wrap">
        <div className="footgrid">
          <div>
            <BrandLink alt="" />
            <p>تأمین تخصصی قطعات خودروهای وارداتی</p>
            <a id="contact" data-action="تماس با ما">
              ☎ تماس با ما
            </a>
            <a id="whatsapp-contact" data-action="واتساپ">
              ◉ پیام در واتساپ
            </a>
            <a data-action="ارسال پیام">✉ ارسال پیام</a>
          </div>
          <div id="about">
            <h3>شرکت ما</h3>
            <a data-action="درباره ما">درباره ما</a>
            <a data-action="تماس با ما">تماس با ما</a>
            <a data-action="فروشگاه‌ها">فروشگاه‌ها و محل فروشگاه</a>
            <a data-action="سؤالات متداول">سؤالات متداول</a>
          </div>
          <div>
            <h3>پیوندهای سریع</h3>
            <a data-action="قوانین و مقررات">قوانین و مقررات</a>
            <a data-action="حریم خصوصی">حریم خصوصی</a>
            <a data-action="علاقه‌مندی‌ها">علاقه‌مندی‌ها</a>
            <a data-action="مقایسه محصولات">مقایسه محصولات</a>
            <a data-action="پیگیری سفارش">پیگیری سفارش</a>
          </div>
          <div>
            <h3>ثبت‌نام در خبرنامه</h3>
            <p>تازه‌ترین محصولات و مقالات تخصصی</p>
            <form className="newsletter">
              <input
                type="email"
                placeholder="ایمیل خود را وارد کنید"
                required
              />
              <button>←</button>
            </form>
            <a data-action="شبکه‌های اجتماعی">اینستاگرام　تلگرام　یوتیوب</a>
          </div>
        </div>
        <div className="trust-reserve" aria-labelledby="trust-reserve-title">
          <div>
            <h3 id="trust-reserve-title">
              نمادهای اعتماد و مجوزهای الکترونیکی
            </h3>
            <p>جایگاه اختصاصی نمایش نمادهای رسمی</p>
          </div>
          <div className="trust-slots" aria-hidden="true">
            <div className="trust-slot"></div>
            <div className="trust-slot"></div>
          </div>
        </div>
        <div className="bottom">
          <span>© کارتو پارت — تمامی حقوق محفوظ است.</span>
          <a href="#hero">بازگشت به بالا ↑</a>
        </div>
      </div>
    </footer>
  );
}
