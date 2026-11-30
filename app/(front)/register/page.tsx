import { AccountForm } from '@front/account/AccountForm';
import { AccountShell } from '@front/account/AccountShell';

export const metadata = { title: 'ثبت‌نام | کارتو پارت' };

export default function RegisterPage() {
  return <AccountShell title="ثبت‌نام"><AccountForm mode="register" /></AccountShell>;
}
