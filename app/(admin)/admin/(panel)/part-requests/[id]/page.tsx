import Forbidden from '@admin/components/Forbidden';
import PartRequestForm from '@admin/components/part-requests/PartRequestForm';
import { customerName, requestTones, type PartRequest, type PartRequestEntry, type PartRequestOptions } from '@admin/components/part-requests/partRequests';
import css from '@admin/components/tickets/tickets.module.css';
import own from '@admin/components/part-requests/partRequests.module.css';
import { Card, PageHeader, StatusBadge } from '@admin/components/ui';
import { adminGet, idParam } from '@admin/lib/api';
import { adminPage } from '@admin/lib/auth';
import { faDate } from '@admin/lib/format';
import { CUSTOMERS_HREF, PART_REQUESTS_HREF } from '@admin/lib/nav';

export const metadata = { title: 'پیگیری درخواست قطعه' };

export default async function PartRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const panel = await adminPage(PART_REQUESTS_HREF);
  if (!panel) return <Forbidden />;
  const id = idParam((await params).id);
  const [{ request, entries }, options] = await Promise.all([
    adminGet<{ request: PartRequest; entries: PartRequestEntry[] }>(`/part-requests/${id}`),
    adminGet<PartRequestOptions>('/part-requests/options'),
  ]);
  const fields = { status: 'وضعیت', assignee: 'مسئول رسیدگی' } as const;
  const labels: Record<keyof typeof fields, Record<string, string>> = { status: options.statuses, assignee: {} };
  const name = customerName(request);
  return <>
    <PageHeader title={request.title} {...panel.detailHeader}
      subtitle={<span>درخواست <bdi dir="ltr">{request.trackingNo}</bdi> · ثبت‌شده در {faDate(request.createdAt)}</span>} />
    <div className={css.detail}>
      <section>
        <Card title="گردش درخواست" actions={<StatusBadge tone={requestTones[request.status]}>{options.statuses[request.status]}</StatusBadge>}>
          <div className={css.summary}>
            <span>عنوان <strong>{request.title}</strong></span>
            <span>نوع درخواست <strong>{options.kinds[request.kind]}</strong></span>
            <span>مسئول رسیدگی <strong>{request.assigneeName ?? 'تعیین نشده'}</strong></span>
            <span>خودرو <strong>{request.vehicle ?? '—'}</strong></span>
            <span>شماره قطعه <strong><bdi dir="ltr">{request.partNumber ?? '—'}</bdi></strong></span>
            <span>آخرین فعالیت <strong>{faDate(request.updatedAt)}</strong></span>
          </div>
          <div className={own.requestText}>
            <span className={own.requestLabel}>متن درخواست</span>
            <p className={css.message} dir="auto">{request.description}</p>
          </div>
          <ol className={css.history}>
            {entries.map(entry => <li key={entry.id} className={entry.body && entry.adminId !== null ? css.adminMessage : css.activity}>
              <div className={css.byline}>
                <span className={css.author}><strong>{entry.actorName}</strong>
                  {entry.adminId !== null && <span>ادمین</span>}
                </span>
                <time dateTime={entry.createdAt}>{faDate(entry.createdAt)}</time>
              </div>
              {entry.body && <p className={css.message} dir="auto">{entry.body}</p>}
              {Object.entries(entry.changes).map(([key, pair]) => {
                const field = key as keyof typeof fields;
                if (!pair) return null;
                const names = labels[field];
                const display = (value: string | null) => value == null ? 'بدون مسئول' : (names[value] ?? value);
                return <div key={key} className={css.change}>{fields[field]} {pair[0] == null ? '' : `از «${display(pair[0])}» `}
                  به «{display(pair[1])}» {pair[0] == null ? 'تعیین شد.' : 'تغییر کرد.'}</div>;
              })}
            </li>)}
          </ol>
        </Card>
      </section>
      <aside>
        <Card title="اطلاعات مشتری">
          <div className={css.customer}>
            <span>نام و نام خانوادگی{' '}
              <a href={`${CUSTOMERS_HREF}/${request.customerId}`} className={css.customerLink}>
                {name || '—'}
                {request.customerMobile && name !== request.customerMobile && ` — ${request.customerMobile}`}
              </a>
            </span>
            <span>شماره موبایل <strong dir="ltr">{request.customerMobile ?? '—'}</strong></span>
            {request.customerEmail && <span>ایمیل <strong dir="ltr">{request.customerEmail}</strong></span>}
          </div>
        </Card>
        <PartRequestForm request={request} options={options} />
      </aside>
    </div>
  </>;
}
