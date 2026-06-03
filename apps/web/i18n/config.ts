export const supportedLocales = ['fr-FR', 'en-US'] as const
export type AppLocale = (typeof supportedLocales)[number]

export const defaultLocale = 'fr-FR' satisfies AppLocale
export const localeCookieName = 'NEXT_LOCALE'
export const localeHeaderName = 'x-northstar-locale'

export const isSupportedLocale = (value: unknown): value is AppLocale =>
  typeof value === 'string' && supportedLocales.includes(value as AppLocale)

export const resolveLocale = (value: string | null | undefined): AppLocale =>
  isSupportedLocale(value) ? value : defaultLocale

export const resolveLocaleFromAcceptLanguage = (
  value: string | null | undefined,
): AppLocale | undefined => {
  if (!value) {
    return undefined
  }

  const requested = value
    .split(',')
    .map((part) => part.trim().split(';')[0])
    .filter((part): part is string => part !== undefined && part.length > 0)

  for (const locale of requested) {
    if (isSupportedLocale(locale)) {
      return locale
    }

    const language = locale.split('-')[0]
    const matchedLocale = supportedLocales.find((supportedLocale) =>
      supportedLocale.startsWith(`${language}-`),
    )

    if (matchedLocale) {
      return matchedLocale
    }
  }

  return undefined
}
