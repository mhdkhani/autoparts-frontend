import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Forbidden from '@admin/components/Forbidden';
import ConfigTabs from '@admin/components/config/ConfigTabs';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { navLabel } from '@admin/lib/nav';
import type { ConfigSectionInfo } from '@admin/lib/types';

const HREF = '/admin/system/config';
export const metadata: Metadata = { title: navLabel(HREF) };

export default async function ConfigSectionPage({ params }: { params: Promise<{ section?: string[] }> }) {
  const page = await adminPage(HREF);
  if (!page) return <Forbidden />;
  const { section: segments = [] } = await params;
  if (segments.length > 1) notFound();

  const { sections } = await adminGet<{ sections: ConfigSectionInfo[] }>('/config');
  if (!sections.length || (segments.length && !sections.some(s => s.key === segments[0]))) notFound();
  return <ConfigTabs sections={sections} title={page.title} crumbs={page.crumbs} />;
}
