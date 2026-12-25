import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const locales = ['es', 'en'] as const
const defaultLocale = 'es'
const COOKIE_NAME = 'AFS_LOCALE'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if pathname has a supported locale prefix
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameLocale) {
    // Valid locale prefix — set cookie and continue
    const response = NextResponse.next()
    response.cookies.set(COOKIE_NAME, pathnameLocale, {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      httpOnly: false,
      path: '/',
    })
    return response
  }

  // No locale prefix — check cookie for returning visitors
  const cookieLocale = request.cookies.get(COOKIE_NAME)?.value

  if (cookieLocale && locales.includes(cookieLocale as (typeof locales)[number])) {
    // Valid cookie — redirect to prefixed path
    request.nextUrl.pathname = `/${cookieLocale}${pathname}`
    return NextResponse.redirect(request.nextUrl, 307)
  }

  // Invalid cookie value — remove it and redirect to default locale
  if (cookieLocale && !locales.includes(cookieLocale as (typeof locales)[number])) {
    const response = NextResponse.redirect(
      new URL(`/${defaultLocale}${pathname}`, request.url),
      307
    )
    response.cookies.delete(COOKIE_NAME)
    return response
  }

  // First-time visitor, no cookie — rewrite to /es/... without changing URL
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`
  return NextResponse.rewrite(request.nextUrl)
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|logos|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)).*)',
  ],
}
