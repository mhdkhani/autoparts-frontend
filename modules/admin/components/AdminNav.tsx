'use client';

import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NAV, NAV_TOGGLE_ID, hasAccess, isNavGroup, type Access, type NavEntry } from '@admin/lib/nav';
import { cx, Icon } from './ui/base';
import styles from './AdminShell.module.css';

// Sidebar. The menu and each item's acl live in lib/nav.ts; items this admin may not open are hidden
// (the page itself and the backend refuse them anyway).

function isActive(href: string, pathname: string) {
  return href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(href + '/');
}

function closeDrawer() {
  const toggle = document.getElementById(NAV_TOGGLE_ID) as HTMLInputElement | null;
  if (toggle) toggle.checked = false;
}

function LinkLabel({ children }: { children: string }) {
  const { pending } = useLinkStatus();
  return <>
    <span className={styles.linkLabel}>{children}</span>
    {pending && <span className={styles.pending} aria-hidden />}
  </>;
}

export default function AdminNav({ access }: { access: Access }) {
  const pathname = usePathname();
  const [initialPath] = useState(pathname);
  const previousPath = useRef(pathname);
  const nav = useRef<HTMLElement>(null);

  // what this admin may see (empty sections / groups disappear)
  const entries = (NAV as readonly NavEntry[]).flatMap<NavEntry>((e) => {
    if (!isNavGroup(e)) return hasAccess(e.acl, access) ? [e] : [];
    const sections = e.sections
      .map((s) => ({ ...s, items: s.items.filter((i) => hasAccess(i.acl, access)) }))
      .filter((s) => s.items.length > 0);
    return sections.length ? [{ ...e, sections }] : [];
  });

  useEffect(() => {
    // Also cover back/forward and navigation from outside the sidebar.
    // On hydration the user may already have opened the drawer or a native disclosure.
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    closeDrawer();
    const activeGroup = nav.current?.querySelector('[aria-current="page"]')?.closest('details');
    if (activeGroup) activeGroup.open = true;
  }, [pathname]);

  return (
    <nav ref={nav} className={styles.nav}>
      {entries.map((e) => {
        if (!isNavGroup(e)) {
          return (
            <Link key={e.href} href={e.href} onNavigate={closeDrawer}
              aria-current={isActive(e.href, pathname) ? 'page' : undefined}
              className={cx(styles.link, isActive(e.href, pathname) && styles.active)}>
              <Icon name={e.icon} />
              <LinkLabel>{e.label}</LinkLabel>
            </Link>
          );
        }
        const hasActiveItem = (path: string) => e.sections.some(s => s.items.some(i => isActive(i.href, path)));
        const activeClass = hasActiveItem(pathname) && styles.groupActive;
        const landing = e.linkToFirstItem ? e.sections[0].items[0] : null;
        return (
          <div key={e.key} className={landing ? styles.splitGroup : undefined}>
            {landing && (
              <Link href={landing.href} onNavigate={closeDrawer} className={cx(styles.link, styles.landing, activeClass)}>
                <Icon name={e.icon} />
                <LinkLabel>{e.label}</LinkLabel>
              </Link>
            )}
            <details open={hasActiveItem(initialPath)} suppressHydrationWarning>
              <summary className={cx(styles.link, styles.groupToggle, activeClass)}
                aria-label={landing ? 'زیرمنوی ' + e.label : undefined}>
                {!landing && <>
                  <Icon name={e.icon} />
                  <span className={styles.linkLabel}>{e.label}</span>
                </>}
                <span className={styles.chevron} aria-hidden>‹</span>
              </summary>
              <div className={styles.groupBody}>
                {e.sections.map((s, n) => (
                  <div key={s.title ?? n}>
                    {s.title && <div className={styles.sectionTitle}>{s.title}</div>}
                    {s.items.map((i) => (
                      <Link
                        key={i.href}
                        href={i.href}
                        onNavigate={closeDrawer}
                        aria-current={isActive(i.href, pathname) ? 'page' : undefined}
                        className={cx(styles.subLink, isActive(i.href, pathname) && styles.active)}
                      >
                        <LinkLabel>{i.label}</LinkLabel>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </details>
          </div>
        );
      })}
    </nav>
  );
}
