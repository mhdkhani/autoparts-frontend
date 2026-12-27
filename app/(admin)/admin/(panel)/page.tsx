import type { Metadata } from 'next';
import { Suspense } from 'react';
import Forbidden from '@admin/components/Forbidden';
import DashboardSummary, { type Summary } from '@admin/components/DashboardSummary';
import { PageHeader } from '@admin/components/ui/base';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { navLabel } from '@admin/lib/nav';

export const metadata: Metadata = { title: navLabel('/admin') };

async function Dashboard({ title }: { title: string }) {
  return <DashboardSummary title={title} initial={await adminGet<Summary>('/dashboard')} />;
}

export default async function AdminDashboard() {
  const page = await adminPage('/admin');
  if (!page) return <Forbidden />;
  return (
    <Suspense fallback={<><PageHeader title={page.title} /><p role="status">در حال بارگذاری داشبورد…</p></>}>
      <Dashboard title={page.title} />
    </Suspense>
  );
}
