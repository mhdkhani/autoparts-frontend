'use client';

import { useEffect, useState } from 'react';
import { setGarageOwner } from './previewStore';

// The path-scoped customer cookie reaches this route even from a public store page.
export function watchCustomerSession(onChange: (id: number | null) => void, checkNow: boolean) {
  let request: AbortController | undefined;
  async function refresh() {
    request?.abort();
    const controller = new AbortController();
    request = controller;
    try {
      const response = await fetch('/account/auth/me', { cache: 'no-store', signal: controller.signal });
      if (!response.ok && response.status !== 401) return;
      const id = response.ok ? (await response.json()).user?.id : null;
      if (!controller.signal.aborted) onChange(Number.isInteger(id) ? id : null);
    } catch {
      // Keep the last confirmed state while the connection is unavailable.
    }
  }
  function restore(event: PageTransitionEvent) {
    if (event.persisted) void refresh();
  }
  if (checkNow) void refresh();
  window.addEventListener('focus', refresh);
  window.addEventListener('pageshow', restore);
  return () => {
    request?.abort();
    window.removeEventListener('focus', refresh);
    window.removeEventListener('pageshow', restore);
  };
}

export function useCustomerSession(knownSession?: boolean) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (knownSession !== undefined) return;
    return watchCustomerSession(id => {
      setSignedIn(id !== null);
      setGarageOwner(id);
    }, true);
  }, [knownSession]);
  return knownSession ?? signedIn;
}
