import { NextRequest, NextResponse } from 'next/server'

export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const refreshToken = req.cookies.get('refresh_token')?.value

  const isProtected =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/section') ||
    pathname.startsWith('/analytics') ||
    pathname.startsWith('/admin')

  if (isProtected && !refreshToken) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Admin role check is handled properly in the admin layout via /api/auth/me.
  // Here we only gate on the presence of a refresh token cookie (unauthenticated redirect).

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/section/:path*', '/analytics/:path*', '/admin/:path*'],
}
