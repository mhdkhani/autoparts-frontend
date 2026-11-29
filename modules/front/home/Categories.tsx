import { categories } from "./catalog";
import { CatalogSection } from "./CatalogSection";
export function Categories() {
  return (
    <CatalogSection
      id="categories"
      label="01 / EXPLORE"
      title="هر قطعه، یک مسیر مشخص"
      description="دسته‌بندی تخصصی قطعات خودرو"
      action={
        <button className="link" data-action="همه دسته‌بندی‌ها">
          همه دسته‌بندی‌ها ←
        </button>
      }
    >
      <div className="cat-grid">
        {categories.map(({ name, image, anchor }, index) => (
          <button
            key={anchor}
            className="cat reveal"
            data-action={name}
            id={anchor}
          >
            <img src={image} alt={name} />
            <small>{String(index + 1).padStart(2, "0")} / CATEGORY</small>
            <strong>{name}</strong>
            <span className="arrow">↖</span>
          </button>
        ))}
      </div>
    </CatalogSection>
  );
}
