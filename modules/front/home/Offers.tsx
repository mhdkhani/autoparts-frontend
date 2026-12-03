import { CatalogSection } from "./CatalogSection";

const offers = [
  {
    tag: "جشنواره سیستم ترمز",
    title: "دیسک و لنت ترمز با تخفیف ویژه",
    description: "دیسک، لنت و کالیپر ترمز برندهای منتخب، متناسب با خودروهای وارداتی.",
    image: "brakes", badge: "۱۵٪", category: "part-category-0",
  },
  {
    tag: "پکیج سرویس دوره‌ای",
    title: "روغن موتور و فیلتر، یکجا و به‌صرفه",
    description: "خرید همزمان روغن موتور و فیلتر روغن با قیمت ویژه پکیج سرویس.",
    image: "service", badge: "پکیج ویژه", packagePrice: true, category: "part-category-4",
  },
  {
    tag: "کمپین سیستم تعلیق",
    title: "سواری نرم‌تر، هزینه کمتر",
    description: "کمک‌فنر، فنر، طبق و سیبک با تخفیف دوره‌ای برای قطعات تعلیق.",
    image: "suspension", badge: "۱۰٪", category: "part-category-1",
  },
  {
    tag: "پیشنهاد برق و الکترونیک",
    title: "باتری، شمع و سنسورها",
    description: "قطعات برقی و الکترونیک موتور با تخفیف ویژه و تضمین اصالت کالا.",
    image: "electrical", badge: "۱۲٪", category: "part-category-6",
  },
];

export function Offers() {
  return (
    <CatalogSection id="offers" label="OFFERS / CAMPAIGNS"
      title="پیشنهادهای تخفیفی و کمپین‌های فروش"
      description="تخفیف‌ها و پکیج‌های ویژه برای قطعات پرکاربرد خودروهای وارداتی">
      <div className="offers-grid reveal">
        {offers.map(offer => (
          <article className="offer-card" key={offer.image}>
            <div className="offer-copy">
              <span className="offer-tag">{offer.tag}</span>
              <h3>{offer.title}</h3>
              <p>{offer.description}</p>
              <a className="link" href={'#' + offer.category}>
                مشاهده پیشنهاد <span aria-hidden="true">←</span>
              </a>
            </div>
            <div className="offer-visual">
              <span className={offer.packagePrice ? "offer-badge is-text" : "offer-badge"}>
                <small>{offer.packagePrice ? "قیمت" : "تا"}</small>
                <b>{offer.badge}</b>
              </span>
              <img src={'/home/offer-' + offer.image + '.svg'} alt="" width={320} height={250} />
            </div>
          </article>
        ))}
      </div>
    </CatalogSection>
  );
}
