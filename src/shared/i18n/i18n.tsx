import { createContext, useContext } from 'react'
import type { Locale } from '../messages'

export type Localized = readonly [english: string, bangla: string]
export const LocaleContext = createContext<{ locale: Locale; toggle: () => void }>({ locale: 'en', toggle: () => undefined })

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
  const t = (en: string, bn: string) => locale === 'en' ? en : bn
  return {
    locale, toggle, t, localize: (copy: Localized) => t(...copy),
    number: (value: number) => numbers[locale].format(value),
    decimal: (value: number) => decimals[locale].format(value),
    money: (value: number) => '৳' + numbers[locale].format(value),
    date: (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(
      locale === 'en' ? 'en-GB' : 'bn-BD', { timeZone: 'Asia/Dhaka', ...options },
    ).format(new Date(date)),
  }
}
