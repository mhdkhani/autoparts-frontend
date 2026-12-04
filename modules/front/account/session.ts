import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { backendFetch } from '@shared/backend';

export const CUSTOMER_COOKIE = 'ap_customer';

export type AccountCustomer = {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  mobile: string;
  mobileVerifiedAt: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  // Additional fields returned by GET /customer/profile.
  birthDate?: string | null;
  methodLogin?: 'password' | 'otp' | null;
};

export async function requireCustomer(path: '/customer/auth/me' | '/customer/profile' = '/customer/auth/me'): Promise<AccountCustomer> {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) redirect('/');
  const response = await backendFetch(path, { method: 'GET', token });
  if (response.status === 401) redirect('/');
  if (!response.ok) throw new Error('بررسی نشست کاربری در دسترس نیست');
  return (await response.json()).user;
}
