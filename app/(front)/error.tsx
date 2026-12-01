'use client';

import { StatusPage } from '@front/errors/StatusPage';

export default function FrontError({ error }: { error: Error & { digest?: string } }) {
  return <StatusPage code={500} requestId={error.digest} />;
}
