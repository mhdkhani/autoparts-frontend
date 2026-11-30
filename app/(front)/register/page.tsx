import { RegisterForm } from '@front/account/RegisterForm';
import { AccountShell } from '@front/account/AccountShell';

export const metadata = { title: 'ثبت‌نام | کارتو پارت' };

export default function RegisterPage() {
  return <AccountShell title="ثبت‌نام"><RegisterForm /></AccountShell>;
}
