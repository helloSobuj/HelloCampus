import { createContext, useContext } from 'react'
import { resources } from './resources'
import type { Locale, LocalizedName, TranslationKey } from './resources'

export const LocaleContext = createContext<{ locale: Locale; toggle: () => void }>({ locale: 'en', toggle: () => undefined })

export function translate(locale: Locale, key: TranslationKey, values: Record<string, string> = {}) {
  return resources[key][locale === 'en' ? 0 : 1].replace(/\{(\w+)\}/g, (placeholder, name: string) => values[name] ?? placeholder)
}

const numbers = {
  en: new Intl.NumberFormat('en-IN', { numberingSystem: 'latn' }),
  bn: new Intl.NumberFormat('bn-BD'),
}
const decimals = {
  en: new Intl.NumberFormat('en-BD', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  bn: new Intl.NumberFormat('bn-BD', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
}

export function useCopy() {
  const { locale, toggle } = useContext(LocaleContext)
  const t = (key: TranslationKey, values?: Record<string, string>) => translate(locale, key, values)
  return {
    locale, toggle, t,
    name: (value: LocalizedName | TranslationKey) => typeof value === 'string' ? t(value) : value[locale === 'en' ? 0 : 1],
    number: (value: number) => numbers[locale].format(value),
    decimal: (value: number) => decimals[locale].format(value),
    money: (value: number) => '৳' + numbers[locale].format(value),
    date: (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(
      locale === 'en' ? 'en-GB' : 'bn-BD', { timeZone: 'Asia/Dhaka', ...options },
    ).format(new Date(date)),
  }
}
