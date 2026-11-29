import "@front/home/home.css";
export const metadata = { title: "کارتو پارت | نسخه دسکتاپ" };
export default function StoreHomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html className="cp-motion" lang="fa" dir="rtl" data-edition="pc">
      <body>{children}</body>
    </html>
  );
}
