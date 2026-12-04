import { requireCustomer } from '@front/account/session';
import { Dashboard } from '@front/account/Dashboard';

export const metadata = { title: 'حساب کاربری | کارتو پارت' };

export default async function AccountPage() {
  const customer = await requireCustomer();
  return <Dashboard section="dashboard" customer={customer} />;
}
