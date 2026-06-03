import { cookies, headers } from 'next/headers'
import type { AbstractIntlMessages } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import {
  type AppLocale,
  localeCookieName,
  localeHeaderName,
  resolveLocale,
  resolveLocaleFromAcceptLanguage,
} from './config'

const messageLoaders = {
  'en-US': () => import('../messages/en-US.json'),
  'fr-FR': () => import('../messages/fr-FR.json'),
} satisfies Record<AppLocale, () => Promise<{ default: AbstractIntlMessages }>>

export default getRequestConfig(async ({ locale, requestLocale }) => {
  const [requestHeaders, requestCookies, requestedLocale] = await Promise.all([
    headers(),
    cookies(),
    requestLocale,
  ])
  const resolvedLocale = resolveLocale(
    locale ??
      requestedLocale ??
      requestHeaders.get(localeHeaderName) ??
      requestCookies.get(localeCookieName)?.value ??
      resolveLocaleFromAcceptLanguage(requestHeaders.get('accept-language')),
  )

  return {
    locale: resolvedLocale,
    messages: (await messageLoaders[resolvedLocale]()).default,
  }
})
