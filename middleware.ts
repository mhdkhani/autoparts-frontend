import { NextResponse, type NextRequest } from 'next/server';
import { productPath, resolveProduct } from '@front/product';

// Same name as ADMIN_COOKIE in modules/admin/lib/auth.ts.
const ADMIN_COOKIE = 'ap_admin';

/**
 * Fast gate for the panel pages: no ap_admin cookie → /admin/login?next=<where you were going>.
 * It only checks that the cookie exists; the panel layout verifies the token with the backend
 * (getAdminSession), and every admin API endpoint checks it again.
 * /admin/api/* (the proxy) is not redirected — it answers 401 JSON itself.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  if (!isAdmin && process.env.FRONTEND_ADMIN_ONLY === 'true') {
    return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  const isProduct = /^\/product\/[^/]+\/?$/.test(pathname);
  if (!isProduct && pathname !== '/' && pathname.endsWith('/')) {
    const destination = req.nextUrl.clone();
    destination.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(destination, 308);
  }
  if (isProduct) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return NextResponse.next();
    const urlKey = pathname.slice('/product/'.length).replace(/\/$/, '');
    // The sample product route is served entirely by the storefront.
    const product = urlKey === 'test' ? null : await resolveProduct(urlKey);
    if (!product?.redirect) {
      return pathname.endsWith('/')
        ? NextResponse.redirect(new URL(productPath(urlKey) + search, req.url), 308)
        : NextResponse.next();
    }
    const destination = new URL(productPath(product.urlKey) + search, req.url);
    const response = NextResponse.redirect(destination, 301);
    // The latest key can change again, including a return to this URL.
    response.headers.set('Cache-Control', 'no-store');
    return response;
  }

  if (!isAdmin) return NextResponse.next();
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) return NextResponse.next();
  if (pathname === '/admin/api' || pathname.startsWith('/admin/api/')) return NextResponse.next();
  if (req.cookies.has(ADMIN_COOKIE)) return NextResponse.next();

  // req.url carries the browser's host:port (nginx forwards Host as $http_host).
  const login = new URL('/admin/login', req.url);
  login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!_next(?:/|$)).*)'],
};
