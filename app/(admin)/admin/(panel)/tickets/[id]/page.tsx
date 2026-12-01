import Forbidden from '@admin/components/Forbidden';
import TicketForm from '@admin/components/tickets/TicketForm';
import { tones, type Ticket, type TicketEntry, type TicketOptions } from '@admin/components/tickets/tickets';
import css from '@admin/components/tickets/tickets.module.css';
import { Card, PageHeader, Pagination, StatusBadge, readTableState, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { TICKETS_HREF } from '@admin/lib/nav';

export const metadata = { title: 'پیگیری تیکت' };

export default async function TicketPage({ params, searchParams }: { params: Promise<{id: string}>; searchParams: Promise<SearchParams> }) {
  const panel = await adminPage(TICKETS_HREF);
  if (!panel) return <Forbidden />;
  const id = idParam((await params).id);
  const query = await searchParams;
  const [{ ticket, entries, total, page, pageSize }, options] = await Promise.all([
    adminGet<{ ticket: Ticket; entries: TicketEntry[]; total: number; page: number; pageSize: number }>(
      `/tickets/${id}?page=${Math.min(readTableState(query, {}).page, 2147483647)}`),
    adminGet<TicketOptions>('/tickets/options'),
  ]);
  const labels = { status: options.statuses, priority: options.priorities, assignee: {} } as const;
  const fields = { status: 'وضعیت', priority: 'اولویت', assignee: 'مسئول' };
  const number = id.toLocaleString('fa-IR', { useGrouping: false });
  return <>
    <PageHeader title={ticket.subject} crumbs={panel.subCrumbs}
      subtitle={`تیکت ${number} · ثبت‌شده توسط ${ticket.creatorName} · ${faDate(ticket.createdAt)}`} />
    <div className={css.detail}>
      <section>
        <Card title="گردش تیکت" actions={<StatusBadge tone={tones[ticket.status]}>{options.statuses[ticket.status]}</StatusBadge>}>
          <div className={css.summary}>
            <span>شناسهٔ مشتری <strong>{ticket.customerId.toLocaleString('fa-IR', { useGrouping: false })}</strong></span>
            <span>شناسهٔ سفارش <strong>{ticket.orderId?.toLocaleString('fa-IR', { useGrouping: false }) ?? 'بدون سفارش'}</strong></span>
            <span>مسئول پیگیری <strong>{ticket.assigneeName ?? 'تعیین نشده'}</strong></span>
            <span>اولویت <StatusBadge tone={tones[ticket.priority]}>{options.priorities[ticket.priority]}</StatusBadge></span></div>
          <ol className={css.history}>
            {entries.map(entry => <li key={entry.id} className={entry.body ? (entry.adminId !== null ? css.adminMessage : css.customerMessage) : css.activity}>
              <div className={css.byline}>
                <span className={css.author}><strong>{entry.actorName}</strong>
                  <span>{entry.adminId !== null ? 'ادمین' : 'مشتری'}</span>
                </span>
                <time dateTime={entry.createdAt}>{faDate(entry.createdAt)}</time>
              </div>
              {entry.body && <><p className={css.message} dir="auto">{entry.body}</p>
                {entry.adminId !== null && <span className={css.visibility}>
                  {entry.canSeeInFront ? 'قابل نمایش برای مشتری' : 'فقط برای ادمین‌ها'}
                </span>}
              </>}
              {Object.entries(entry.changes).map(([key, pair]) => {
                const field = key as keyof typeof fields;
                const names: Record<string, string> = labels[field];
                const display = (v: string | null) => v == null ? 'بدون مسئول' : (names[v] ?? v);
                return <div key={key} className={css.change}>{fields[field]} {pair[0] == null ? '' : `از «${display(pair[0])}» `}
                  به «{display(pair[1])}» {pair[0] == null ? 'تعیین شد.' : 'تغییر کرد.'}</div>;
              })}
            </li>)}
          </ol>
          <Pagination page={page} total={total} pageSize={pageSize} params={query} />
        </Card>
      </section>
      <aside><TicketForm ticket={ticket} options={options} /></aside>
    </div>
  </>;
}
