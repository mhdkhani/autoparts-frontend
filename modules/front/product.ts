import { backendFetch } from '@shared/backend';

type ProductAddress = {
  urlKey: string;
  redirect: true;
} | {
  urlKey: string;
  redirect: false;
  sku: string;
  title: string;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string | null;
  metaRobots: string | null;
};

export const productPath = (urlKey: string) => `/product/${encodeURIComponent(urlKey)}`;

export async function resolveProduct(urlKey: string): Promise<ProductAddress | null> {
  if (urlKey.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(urlKey)) return null;
  const response = await backendFetch(`/v1/products/by-url-key/${encodeURIComponent(urlKey)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Product lookup failed (${response.status})`);
  return response.json();
}
