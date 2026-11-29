import { CatalogSection } from "./CatalogSection";
const tiles = [
  {
    image: "/home/fec748048e41.webp",
    title: "مایعات و سیالات",
    description: "روغن موتور، روغن گیربکس و سیالات تخصصی",
    href: "#part-category-4",
  },
  {
    image: "/home/73f8b222d1c0.webp",
    title: "اکسسوری",
    description: "لوازم جانبی و تجهیزات خودرو",
    href: "#part-category-8",
  },
];

export function Essentials() {
  return (
    <CatalogSection
      id="bento"
      label="06 / ESSENTIALS"
      title="برای هر مسیر آماده باشید."
    >
      <div className="bento">
        {tiles.map(({ image, title, description, href }) => (
          <article key={title} className="tile reveal">
            <img src={image} alt="" />
            <h3>{title}</h3>
            <p>{description}</p>
            <a className="link" href={href}>
              مشاهده ←
            </a>
          </article>
        ))}
      </div>
    </CatalogSection>
  );
}
