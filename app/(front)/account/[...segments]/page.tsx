import { requireCustomer } from '@front/account/session';
import { notFound } from 'next/navigation';
import { Dashboard } from '@front/account/Dashboard';
import { accountNavigation, matchAccountRoute } from '@front/account/accountRoutes';

type Props = { params: Promise<{ segments: string[] }> };

async function getRoute({ params }: Props) {
  const route = matchAccountRoute((await params).segments);
  if (!route) notFound();
  return route;
}

export async function generateMetadata(props: Props) {
  const { section, code } = await getRoute(props);
  const title = accountNavigation.find(([key]) => key === section)?.[1];
  return { title: [title, code, 'کارتو پارت'].filter(Boolean).join(' | ') };
}

export default async function AccountSectionPage(props: Props) {
  const route = await getRoute(props);
  const customer = await requireCustomer(route.section === 'profile' ? '/customer/profile' : '/customer/auth/me');
  return <Dashboard customer={customer} key={route.code ?? route.section} {...route} />;
}
