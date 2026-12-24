import Forbidden from '@admin/components/Forbidden';
import ReviewForm from '@admin/components/catalog/ReviewForm';
import { PageHeader, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { REVIEWS_HREF } from '@admin/lib/nav';
import type { ProductReview } from '@admin/lib/types';

export const metadata = { title: 'ویرایش نظر محصول' };

export default async function EditReviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(REVIEWS_HREF, await searchParams);
  if (!panel) return <Forbidden />;
  const id = idParam((await params).id);
  const review = await adminGet<ProductReview>(`/catalog/reviews/${id}`);
  return <>
    <PageHeader title="ویرایش نظر محصول" {...panel.detailHeader}
      subtitle={<>محصول <bdi>{review.sku}</bdi> · {review.customerName ?? 'مهمان'}</>} />
    <ReviewForm key={review.id + '-' + review.version} review={review} />
  </>;
}
