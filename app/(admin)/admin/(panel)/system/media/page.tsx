import { notFound } from 'next/navigation';
import Forbidden from '@admin/components/Forbidden';
import MediaGallery, { type Listing, type Summary } from '@admin/components/media/MediaGallery';
import { ImagePreview, PageHeader } from '@admin/components/ui';
import { faDate } from '@admin/lib/format';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';

export default async function GalleryPage({ searchParams }: {
  searchParams: Promise<{ folder?: string; page?: string; preview?: string }>;
}) {
  const panel = await adminPage('/admin/system/media');
  if (!panel) return <Forbidden />;
  const { folder = '', page = '1', preview } = await searchParams;
  if (typeof preview === 'string') {
    const file = await adminGet<{ url: string }>('/media/preview?' + new URLSearchParams({ path: preview }));
    return <ImagePreview images={file.url} alt={preview.split('/').pop() || 'تصویر'} variant="detail" />;
  }
  if (typeof folder !== 'string' || (folder && folder.split('/').some(s => !s || s.startsWith('.') || s.includes('\\'))) ||
      !/^\d{1,7}$/.test(page) || +page < 1 || +page > 1000000) notFound();
  const [listing, usage] = await Promise.all([
    adminGet<Listing>('/media?' + new URLSearchParams({ folder, page })),
    adminGet<{ summary: Summary | null }>('/media/usage'),
  ]);
  return <><PageHeader title={panel.title} crumbs={panel.crumbs} />
    <MediaGallery key={folder + ':' + page} folder={folder} page={+page} listing={{
      ...listing, rows: listing.rows.map(row => ({ ...row, modifiedLabel: faDate(row.modified) })),
    }} initial={usage.summary && { ...usage.summary, measuredLabel: faDate(usage.summary.measured) }} /></>;
}
