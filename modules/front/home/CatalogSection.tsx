import type { ReactNode } from "react";
type SectionProps = {
  id: string;
  tone?: "light" | "dark";
  label: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};
export function CatalogSection({
  id,
  tone,
  label,
  title,
  description,
  action,
  children,
}: SectionProps) {
  return (
    <section id={id} className={tone ? "section " + tone : "section"}>
      <div className="wrap">
        <div className="section-title reveal">
          <div>
            <div className="label">{label}</div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}
