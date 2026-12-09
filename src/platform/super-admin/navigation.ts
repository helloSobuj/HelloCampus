import type { Destination, WorkspaceNavigation } from '../../shared/layout/navigation'

export const providerPath = '/superadmin'

const overview = { id: '', label: 'overview', icon: 'grid' } satisfies Destination
const schools = { id: 'schools', label: 'schools', icon: 'school' } satisfies Destination
const subscriptions = { id: 'subscriptions', label: 'subscriptions', icon: 'wallet' } satisfies Destination
const plugins = { id: 'plugins', label: 'plugins', icon: 'grid' } satisfies Destination
const support = { id: 'support', label: 'support', icon: 'clipboard' } satisfies Destination
const health = { id: 'health', label: 'systemHealth', icon: 'info' } satisfies Destination

export const providerNavigation = {
  groups: [
    { label: 'workspace', items: [overview, schools, subscriptions, plugins] },
    { label: 'platformOperations', items: [support, health] },
  ],
  modules: [schools, subscriptions, plugins, support, health],
  mobile: [{ ...overview, label: 'home' }, schools, subscriptions, support],
} satisfies WorkspaceNavigation
