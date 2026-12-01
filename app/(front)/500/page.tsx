import { StatusPage } from '@front/errors/StatusPage';

export const metadata = {
  title: 'خطای سرور | کارتو پارت',
  description: 'در پردازش درخواست مشکلی پیش آمده است.',
  robots: {
    index: false,
    follow: false,
  },
};
export const viewport = { themeColor: '#101113', viewportFit: 'cover' };

export default function ServerErrorPage() {
  return <StatusPage code={500} />;
}
