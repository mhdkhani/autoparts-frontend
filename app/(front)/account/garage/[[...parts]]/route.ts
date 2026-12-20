import { NextResponse, type NextRequest } from 'next/server';
import { backendFetch, type BackendRequest } from '@shared/backend';
import { CUSTOMER_COOKIE } from '@front/account/session';

async function proxy(req: NextRequest, context: { params: Promise<{ parts?: string[] }> }) {
  const path = ((await context.params).parts ?? []).join('/');
  if (!/^(?:|requests|restore|active|active\/[1-9]\d*|[1-9]\d*)$/.test(path))
    return new Response(null, { status: 404 });
  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) return new Response(null, { status: 401 });
  const origin = req.headers.get('origin');
  if (req.method !== 'GET' && origin && URL.parse(origin)?.host !== req.headers.get('host'))
    return new Response(null, { status: 403 });
  const hasBody = req.method === 'POST' || req.method === 'PUT';
  if (hasBody && req.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return new Response(null, { status: 415 });
  const owner = req.nextUrl.searchParams.get('owner') ?? '';
  const upstream = await backendFetch(
    '/customer/garage' + (path ? '/' + path : '') + '?owner=' + encodeURIComponent(owner),
    {
      token,
      method: req.method as BackendRequest['method'],
      body: hasBody ? await req.text() : undefined,
      contentType: 'application/json',
    }
  );
  return new NextResponse(await upstream.text(), {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  });
}
export { proxy as GET, proxy as POST, proxy as PUT, proxy as DELETE };
