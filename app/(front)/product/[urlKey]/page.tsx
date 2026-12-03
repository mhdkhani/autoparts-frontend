import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { productPath, resolveProduct } from '@front/product';
import { StoreHeader } from '@front/components/StoreHeader';
import { StoreFooter } from '@front/components/StoreFooter';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ urlKey: string }> };

const getProduct = cache(async (urlKey: string) => {
  const product = await resolveProduct(urlKey);
  if (!product) notFound();
  // The key may change between middleware and page rendering.
  if (product.redirect) permanentRedirect(productPath(product.urlKey));
  return product;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).urlKey);
  const [index, follow] = product.metaRobots?.split('_') ?? [];
  return {
    title: product.metaTitle || product.title,
    description: product.metaDescription,
    keywords: product.metaKeywords,
    alternates: { canonical: productPath(product.urlKey) },
    robots: index && follow ? { index: index === 'index', follow: follow === 'follow' } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).urlKey);
  return (
    <>
      <StoreHeader />
      <main className="store-product-summary">
        <h1>{product.title}</h1>
        <p>شناسه فروش <bdi>{product.sku}</bdi></p>
      </main>
      <StoreFooter />
    </>
  );
}
