import { CatalogSection } from "./CatalogSection";
import type { ReactNode } from "react";
import {
  OilIllustration,
  FilterIllustration,
} from "./MaintenanceIllustrations";
function MaintenanceCard({
  title,
  description,
  href,
  children,
}: {
  title: string;
  description: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <article className="maintenance-card">
      <div className="maintenance-copy">
        <h3>{title}</h3>
        <p>{description}</p>
        <a className="link" href={href}>
          مشاهده دسته‌بندی <span aria-hidden="true">←</span>
        </a>
      </div>
      <div className="maintenance-visual">{children}</div>
    </article>
  );
}
export function Maintenance() {
  return (
    <CatalogSection
      id="new"
      tone="light"
      label="02 / MAINTENANCE"
      title="لوازم مصرفی و نگهداری خودرو"
    >
      <div className="maintenance-grid">
        <MaintenanceCard
          title="روغن‌ها و مایعات خودرو"
          description="روغن موتور، روغن گیربکس و مایعات موردنیاز سرویس دوره‌ای خودرو."
          href="#part-category-4"
        >
          <OilIllustration />
        </MaintenanceCard>
        <MaintenanceCard
          title="فیلترهای مصرفی"
          description="فیلتر روغن، فیلتر هوا، فیلتر کابین و فیلتر سوخت متناسب با خودرو."
          href="#part-category-5"
        >
          <FilterIllustration />
        </MaintenanceCard>
      </div>
    </CatalogSection>
  );
}
