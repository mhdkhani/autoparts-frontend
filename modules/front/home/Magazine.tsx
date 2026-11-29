import { CatalogSection } from "./CatalogSection";
const articles = [
  {
    image: "/home/a094b8a81ea5.webp",
    title: "علائم خرابی سیستم ترمز و زمان تعویض لنت",
  },
  {
    image: "/home/7a71864b0df4.webp",
    title: "راهنمای انتخاب روغن موتور مناسب",
  },
  {
    image: "/home/d4c7646c5672.webp",
    title: "زمان تعویض زنجیر تایم در خودروهای وارداتی",
  },
];

export function Magazine() {
  return (
    <CatalogSection
      id="articles"
      label="07 / CARTO MAG"
      title="دانش فنی، انتخاب بهتر."
      description="مقالات کارتو پارت"
      action={
        <button className="btn outline" data-action="کارتو مگ">
          کارتو مگ ←
        </button>
      }
    >
      <div className="articles">
        {articles.map(({ image, title }) => (
          <article key={title} className="article reveal">
            <img src={image} alt="" />
            <div className="body">
              <small>آموزش و نگهداری</small>
              <h3>{title}</h3>
              <button className="link" data-action={title}>
                مطالعه مقاله ←
              </button>
            </div>
          </article>
        ))}
      </div>
    </CatalogSection>
  );
}
