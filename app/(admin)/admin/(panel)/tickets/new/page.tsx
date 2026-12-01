import { randomUUID } from 'node:crypto';
import Forbidden from '@admin/components/Forbidden';
import TicketForm from '@admin/components/tickets/TicketForm';
import type { NewTicketOptions } from '@admin/components/tickets/tickets';
import { PageHeader } from '@admin/components/ui';
import { adminGet } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { TICKETS_HREF } from '@admin/lib/nav';

export const metadata = { title: 'ثبت تیکت' };

export default async function NewTicketPage() {
  const panel = await adminPage(TICKETS_HREF);
  if (!panel) return <Forbidden />;
  const options = await adminGet<NewTicketOptions>('/tickets/new');
  return <><PageHeader title="ثبت تیکت" crumbs={panel.subCrumbs} />
    <TicketForm options={options} requestId={randomUUID()} /></>;
}
