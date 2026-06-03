import { euroCentsFromNumberMinorUnits, formatEuroCents } from '@repo/domain'
import { type AppLocale, defaultLocale } from '@/i18n/config'
import type { MoneyMinorUnitsDTO } from '@/server/deals'

export const formatMoney = (
  money: MoneyMinorUnitsDTO,
  locale: AppLocale = defaultLocale,
): string => {
  const amount = euroCentsFromNumberMinorUnits(money.amountMinor)

  if (amount.isError()) {
    throw new Error(`Invalid ${money.currency} minor-unit amount: ${amount.error._tag}`)
  }

  const formatted = formatEuroCents(amount.value, { locale })

  if (formatted.isError()) {
    throw new Error(`Unable to format ${money.currency} minor-unit amount: ${formatted.error._tag}`)
  }

  return formatted.value
}

export const formatDateTimeLabel = (value: string, locale: AppLocale = defaultLocale): string =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Paris',
  }).format(new Date(value))

export const countLabel = (count: number, noun: string): string | undefined =>
  count > 0 ? `${count} ${pluralize(count, noun)}` : undefined

export const pluralize = (count: number, noun: string): string => (count === 1 ? noun : `${noun}s`)
