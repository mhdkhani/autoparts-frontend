import { redirect } from 'next/navigation';
import { PRICING_REQUESTS_HREF } from '@admin/lib/nav';

export default function PricingPage() {
  redirect(PRICING_REQUESTS_HREF);
}
