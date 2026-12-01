import { LoginForm } from '@front/account/AccountForm';
import { StoreHeader } from '@front/components/StoreHeader';

export const metadata = { title: 'ورود یا ثبت‌نام | کارتو پارت' };

export default function LoginPage() {
  return (
    <div className="customer-login">
      <a className="skip" href="#login-form">رفتن به فرم ورود</a>
      <StoreHeader variant="login" />
      <LoginForm />
    </div>
  );
}
