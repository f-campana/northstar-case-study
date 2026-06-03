import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

import {
  localeCookieName,
  localeHeaderName,
  resolveLocale,
  resolveLocaleFromAcceptLanguage,
} from './i18n/config'

export function proxy(request: NextRequest) {
  const locale = resolveLocale(
    request.nextUrl.searchParams.get('locale') ??
      request.cookies.get(localeCookieName)?.value ??
      resolveLocaleFromAcceptLanguage(request.headers.get('accept-language')),
  )
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(localeHeaderName, locale)

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })

  if (request.nextUrl.searchParams.has('locale')) {
    response.cookies.set(localeCookieName, locale, {
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
      sameSite: 'lax',
    })
  }

  return response
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
}
