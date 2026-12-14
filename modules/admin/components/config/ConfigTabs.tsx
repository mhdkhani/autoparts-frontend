'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { usePathname } from 'next/navigation';
import { adminSend, type SendResult } from '@admin/lib/client-api';
import type { ConfigSection, ConfigSectionInfo, ConfigValues } from '@admin/lib/types';
import { Button, FormError, PageHeader } from '@admin/components/ui';
import ConfigSectionForm from './ConfigSectionForm';
import css from './config.module.css';

type SectionData = { section: ConfigSection; values: ConfigValues };

function SectionPanel({ sectionKey }: { sectionKey: string }) {
  const [result, setResult] = useState<SendResult<SectionData>>();
  const [attempt, setAttempt] = useState(0);
  const request = useRef<Promise<SendResult<SectionData>> | null>(null);
  useEffect(() => {
    let current = true;
    request.current ??= adminSend<SectionData>('GET', `/config/${encodeURIComponent(sectionKey)}`);
    request.current.then(response => { if (current) setResult(response); });
    return () => { current = false; };
  }, [sectionKey, attempt]);

  if (!result) return <p role="status">در حال دریافت تنظیمات…</p>;
  if (!result.ok) return <div>
    <FormError>{result.error}</FormError>
    <Button onClick={() => { request.current = null; setResult(undefined); setAttempt(n => n + 1); }}>تلاش دوباره</Button>
  </div>;
  return <ConfigSectionForm section={result.data.section} initial={result.data.values} />;
}

export default function ConfigTabs({ sections, title, crumbs }: {
  sections: ConfigSectionInfo[]; title: string; crumbs: ComponentProps<typeof PageHeader>['crumbs'];
}) {
  const pathname = usePathname();
  const active = sections.find(s => pathname === `/admin/system/config/${s.key}`) ?? sections[0];
  const categories = [...new Set(sections.map((s) => s.category))];
  return <>
    <PageHeader title={title} crumbs={crumbs} subtitle={`${active.category} › ${active.label}`} />
    <div className={css.layout}>
      <nav className={css.side} aria-label="بخش‌های تنظیمات">
        {categories.map((c) => (
          <div key={c}>
            <div className={css.category}>{c}</div>
            {sections
              .filter((s) => s.category === c)
              .map((s) => (
                <a
                  key={s.key}
                  href={`/admin/system/config/${s.key}`}
                  onClick={event => {
                    if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                    event.preventDefault();
                    if (s.key !== active.key) window.history.pushState(null, '', event.currentTarget.href);
                  }}
                  className={`${css.sectionLink} ${s.key === active.key ? css.sectionActive : ''}`}
                  aria-current={s.key === active.key ? 'page' : undefined}
                >
                  {s.label}
                </a>
              ))}
          </div>
        ))}
      </nav>
      <SectionPanel key={active.key} sectionKey={active.key} />
    </div>
  </>;
}
