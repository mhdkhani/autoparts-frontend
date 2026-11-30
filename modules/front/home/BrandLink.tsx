export function BrandLink({ alt, href = "#hero" }: { alt: string; href?: string }) {
  return (
    <a className="brand" href={href}>
      <img src="/home/a6074c479f4c.webp" alt={alt} />
    </a>
  );
}
