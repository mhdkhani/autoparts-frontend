import Forbidden from '@admin/components/Forbidden';
import TicketAttachments from '@admin/components/tickets/TicketAttachments';
import TicketForm from '@admin/components/tickets/TicketForm';
import { ReplyButton, ReplyQuote, TicketReplies } from '@admin/components/tickets/TicketReplies';
import { tones, type Ticket, type TicketCustomer, type TicketEntry, type TicketOptions } from '@admin/components/tickets/tickets';
import css from '@admin/components/tickets/tickets.module.css';
import { Card, PageHeader, Pagination, StatusBadge, readTableState, type SearchParams } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { CUSTOMERS_HREF, TICKETS_HREF } from '@admin/lib/nav';

export const metadata = { title: 'پیگیری تیکت' };

export default async function TicketPage({ params, searchParams }: { params: Promise<{id: string}>; searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const panel = await adminPage(TICKETS_HREF, query);
  if (!panel) return <Forbidden />;
  const id = idParam((await params).id);
  const [{ ticket, customer, attachments, entries, total, page, pageSize }, options] = await Promise.all([
    adminGet<{ ticket: Ticket; customer: TicketCustomer | null; attachments: string[]; entries: TicketEntry[]; total: number; page: number; pageSize: number }>(
      `/tickets/${id}?page=${Math.min(readTableState(query, {}).page, 2147483647)}`),
    adminGet<TicketOptions>('/tickets/options'),
  ]);
  const labels = { status: options.statuses, priority: options.priorities, assignee: {} } as const;
  const fields = { status: 'وضعیت', priority: 'اولویت', assignee: 'مسئول' };
  const customerName = [customer?.firstName?.trim(), customer?.lastName?.trim()].filter(Boolean).join(' ') || '—';
  return <>
    <PageHeader title={ticket.subject} {...panel.detailHeader}
      subtitle={<span>تیکت <bdi dir="ltr">{ticket.trackingNo}</bdi> · ثبت‌شده توسط {ticket.creatorName} · {faDate(ticket.createdAt)}</span>} />
    <TicketReplies key={id}>
      <section>
        <Card title="گردش تیکت" actions={<StatusBadge tone={tones[ticket.status]}>{options.statuses[ticket.status]}</StatusBadge>}>
          <div className={css.summary}>
            <span>موضوع <strong>{ticket.subject}</strong></span>
            <span>شناسه‌ی سفارش <strong>{ticket.orderId?.toLocaleString('fa-IR', { useGrouping: false }) ?? 'بدون سفارش'}</strong></span>
            <span>مسئول پیگیری <strong>{ticket.assigneeName ?? 'تعیین نشده'}</strong></span>
            <span>اولویت <StatusBadge tone={tones[ticket.priority]}>{options.priorities[ticket.priority]}</StatusBadge></span>
            <span>آخرین فعالیت <strong>{faDate(ticket.updatedAt)}</strong></span>
          </div>
          <ol className={css.history} id="ticket-history">
            {entries.map(entry => <li key={entry.id} className={entry.body ? (entry.adminId !== null ? css.adminMessage : css.customerMessage) : css.activity}>
              <div className={css.byline}>
                <span className={css.author}><strong>{entry.actorName}</strong>
                  <span>{entry.adminId !== null ? 'ادمین' : 'مشتری'}</span>
                </span>
                <time dateTime={entry.createdAt}>{faDate(entry.createdAt)}</time>
              </div>
              {entry.body && <>
                {entry.replyTo && <ReplyQuote message={entry.replyTo} />}
                <p className={css.message} dir="auto">{entry.body}</p>
                <div className={css.messageActions}>
                  {entry.adminId !== null && <span className={css.visibility}>
                    {entry.canSeeInFront ? 'قابل نمایش برای مشتری' : 'فقط برای ادمین‌ها'}
                  </span>}
                  {ticket.status !== 'closed' && <ReplyButton message={{
                    id: entry.id, actorName: entry.actorName, body: entry.body, canSeeInFront: entry.canSeeInFront,
                  }} />}
                </div>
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
      <aside>
        <TicketForm ticket={ticket} options={options} />
        {customer && <Card title="اطلاعات مشتری">
          <div className={css.customer}>
            <span>نام و نام خانوادگی{' '}
              <a href={`${CUSTOMERS_HREF}/${customer.id}`} className={css.customerLink}>
                {customerName}
                {customer.mobile && customerName !== customer.mobile && ` — ${customer.mobile}`}
              </a>
            </span>
            <span>شماره موبایل <strong dir="ltr">{customer.mobile}</strong></span>
          </div>
        </Card>}
        <Card title="تصاویر پیوست">
          <TicketAttachments ticketId={id} attachments={attachments} />
        </Card>
      </aside>
    </TicketReplies>
  </>;
}
