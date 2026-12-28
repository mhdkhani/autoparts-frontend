'use client';

import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { usePathname } from 'next/navigation';
import { adminSend, type SendResult } from '@admin/lib/client-api';
import type { ConfigSection, ConfigSectionInfo, ConfigValues } from '@admin/lib/types';
import { Button, FormError, PageHeader, Select } from '@admin/components/ui';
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
  const categories = [...new Set(sections.map(s => s.category))].map(category => ({
    category,
    items: sections.filter(section => section.category === category),
  }));

  function selectSection(key: string) {
    if (key !== active.key) window.history.pushState(null, '', `/admin/system/config/${key}`);
  }
  return <>
    <PageHeader title={title} crumbs={crumbs} subtitle={`${active.category} › ${active.label}`} />
    <div className={css.layout}>
      <nav className={css.side} aria-label="بخش‌های تنظیمات">
        {categories.map(({ category, items }) => (
          <details key={category} open={category === active.category}>
            <summary className={css.category}>{category}</summary>
            {items.map((s) => (
              <a
                key={s.key}
                href={`/admin/system/config/${s.key}`}
                onClick={event => {
                  if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                  event.preventDefault();
                  selectSection(s.key);
                }}
                className={`${css.sectionLink} ${s.key === active.key ? css.sectionActive : ''}`}
                aria-current={s.key === active.key ? 'page' : undefined}
              >
                {s.label}
              </a>
            ))}
          </details>
        ))}
      </nav>
      <Select
        className={css.mobileNav}
        aria-label="بخش‌های تنظیمات"
        value={active.key}
        onChange={event => selectSection(event.target.value)}
      >
        {categories.map(({ category, items }) => (
          <optgroup key={category} label={category}>
            {items.map(section => <option key={section.key} value={section.key}>{section.label}</option>)}
          </optgroup>
        ))}
      </Select>
      <SectionPanel key={active.key} sectionKey={active.key} />
    </div>
  </>;
}
