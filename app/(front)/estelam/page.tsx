import { StoreHeader } from '@front/components/StoreHeader';
import { StoreFooter } from '@front/components/StoreFooter';
import { PartRequestForm } from '@front/components/PartRequestForm';
import './inquiry.css';

export const metadata = { title: 'درخواست قطعه و استعلام قیمت | کارتو پارت' };

export default function PartInquiryPage() {
  return (
    <div className="part-inquiry">
      <StoreHeader />
      <main>
        <h1>درخواست قطعه و استعلام قیمت</h1>
        <p>نام قطعه، مشخصات خودرو یا عکس قطعه را وارد کنید. فرم در حالت پیش‌نمایش است.</p>
        <PartRequestForm />
      </main>
      <StoreFooter />
    </div>
  );
}
