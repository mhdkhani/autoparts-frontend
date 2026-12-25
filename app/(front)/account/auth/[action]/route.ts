import { NextResponse, type NextRequest } from 'next/server';
import { backendFetch } from '@shared/backend';
import { CUSTOMER_COOKIE } from '@front/account/session';

type Context = { params: Promise<{ action: string }> };
const privateHeaders = { 'Cache-Control': 'private, no-store' };

function message(text: string, status: number) {
  return NextResponse.json({ message: text }, { status, headers: privateHeaders });
}

async function proxy(req: NextRequest, { params }: Context) {
  const { action } = await params;
  const isPublic = ['start', 'login', 'verify-otp'].includes(action);
  if (!isPublic && action !== 'me' && action !== 'logout') {
    return message('مسیر پیدا نشد', 404);
  }
  if (req.method !== (action === 'me' ? 'GET' : 'POST')) {
    return message('متد درخواست معتبر نیست', 405);
  }
  const origin = req.headers.get('origin');
  if (req.method === 'POST' && origin && URL.parse(origin)?.host !== req.headers.get('host')) {
    return message('مبدأ درخواست معتبر نیست', 403);
  }
  if (isPublic && req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return message('بدنه‌ی درخواست باید JSON باشد', 415);
  }
  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!isPublic && !token && action === 'me') return message('ابتدا وارد حساب شوید', 401);

  const cookie = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'strict' as const,
    path: '/account',
  };
  try {
    const upstream = await backendFetch('/customer/auth/' + action, {
      method: req.method as 'GET' | 'POST',
      token: isPublic ? undefined : token,
      body: isPublic ? await req.text() : undefined,
      contentType: isPublic ? 'application/json' : undefined,
      forwardedFor: isPublic ? req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() : undefined,
    });
    if (action === 'logout' && (upstream.ok || upstream.status === 401)) {
      const out = new NextResponse(null, { status: 204, headers: privateHeaders });
      out.cookies.set(CUSTOMER_COOKIE, '', { ...cookie, maxAge: 0 });
      return out;
    }
    const data = await upstream.json();
    if (upstream.ok && (action === 'login' || action === 'verify-otp')) {
      const expires = new Date(data.expiresAt);
      if (typeof data.token !== 'string' || !data.token || !data.user || !Number.isFinite(expires.getTime())) {
        return message('پاسخ ورود معتبر نیست', 502);
      }
      const out = NextResponse.json({ user: data.user }, { headers: privateHeaders });
      out.cookies.set(CUSTOMER_COOKIE, data.token, { ...cookie, expires });
      return out;
    }
    return NextResponse.json(data, { status: upstream.status, headers: privateHeaders });
  } catch {
    return message('ارتباط با سرویس حساب کاربری برقرار نشد', 502);
  }
}

export { proxy as GET, proxy as POST };
