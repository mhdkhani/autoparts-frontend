import Forbidden from '@admin/components/Forbidden';
import { PageHeader } from '@admin/components/ui/base';
import ReportsPanel, { type ReportOption } from '@admin/components/reports/ReportsPanel';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { navLabel, REPORTS_HREF } from '@admin/lib/nav';

export const metadata = { title: navLabel(REPORTS_HREF) };
export default async function ReportsPage() {
  const panel = await adminPage(REPORTS_HREF);
  if (!panel) return <Forbidden />;
  const catalog = await adminGet<ReportOption[]>('/reports');
  return (
    <>
      <PageHeader title={panel.title} crumbs={panel.crumbs} />
      <ReportsPanel catalog={catalog} />
    </>
  );
}
