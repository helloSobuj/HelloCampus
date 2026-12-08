const defaults = { nav: '#112c28', hero: '#143b31', accent: '#d7f678', series: '#116953' }
const dark = '#192e29'
const light = '#ffffff'

type Color = keyof typeof defaults
export type SchoolColors = Partial<Record<Color, string>>

function luminance(hex: string) {
  const channels = [1, 3, 5].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return channels.reduce((sum, channel, index) => sum + channel * ([0.2126, 0.7152, 0.0722][index] ?? 0), 0)
}

export function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

export function isThemeColor(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value)
}

export function schoolTheme(input: SchoolColors = {}) {
  function color(key: Color, against?: string, minimum = 4.5) {
    const value = input[key]
    return value && isThemeColor(value) && (!against || contrast(value, against) >= minimum) ? value : defaults[key]
  }
  const nav = color('nav', light, 6.5)
  const hero = color('hero', light)
  const accent = color('accent')
  const onAccent = contrast(accent, dark) >= 4.5 ? dark : contrast(accent, light) >= 4.5 ? light : '#000000'
  return {
    '--nav': nav,
    '--hero': hero,
    '--accent': accent,
    '--on-accent': onAccent,
    '--hero-accent': contrast(accent, hero) >= 4.5 ? accent : light,
    '--series': color('series', '#e6f2eb'),
  }
}
