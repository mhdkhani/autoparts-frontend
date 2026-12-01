import { StatusPage } from '@front/errors/StatusPage';

export const metadata = {
  title: 'صفحه پیدا نشد | کارتو پارت',
  description: 'صفحه موردنظر در کارتو پارت پیدا نشد. قطعه موردنظر را با نام یا شماره فنی جستجو کنید.',
  robots: {
    index: false,
    follow: true,
  },
};
export const viewport = { themeColor: '#101113', viewportFit: 'cover' };

export default function NotFoundPage() {
  return <StatusPage code={404} />;
}
