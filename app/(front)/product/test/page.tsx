import { ProductDetail } from '@front/product-detail/ProductDetail';
import { brakePads, titleOf } from '@front/product-detail/sample';

export const metadata = {
  title: titleOf(brakePads[0]) + ' | کارتو پارت',
  robots: { index: false, follow: false },
};

export default function SampleProductPage() {
  return <ProductDetail />;
}
