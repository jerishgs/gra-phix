import { NextResponse, type NextRequest } from 'next/server';

// Passes the current path to server components (the admin layout uses it to enforce
// the password-change step). Also blocks admin pages from being indexed.
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set('x-pathname', request.nextUrl.pathname);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export const config = { matcher: ['/admin/:path*'] };
