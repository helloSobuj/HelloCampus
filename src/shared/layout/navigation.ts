import type { TranslationKey } from '../i18n/resources'
import type { IconName } from '../ui/Icon'

export interface Destination {
  id: string
  label: TranslationKey
  icon: IconName
}

export interface WorkspaceNavigation {
  groups: readonly { label: TranslationKey; items: readonly Destination[] }[]
  footer?: Destination
  modules: readonly Destination[]
  mobile: readonly Destination[]
}

export function workspaceHref(base: string, id = '', tenant?: string) {
  const path = id ? base + '/' + id : base
  return tenant === undefined ? path : path + '?' + new URLSearchParams({ tenant }).toString()
}
