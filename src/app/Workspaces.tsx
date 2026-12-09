import dhakaSchoolLogo from '../../assets/demo school 1.webp'
import { demoAcademicSession } from '../adapters/academic-fixtures'
import { lazy, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { demoSchools } from '../adapters/school-dashboard'
import { providerWorkspace, resolveSchoolWorkspace } from '../adapters/demo-workspaces'
import { isSchoolAdmin } from '../core/workspace'
import { isAcademicWorkspace } from '../core/academic-dashboard'
import type { Role, SchoolRole } from '../core/workspace'
import { adminPath } from '../modules/school-admin/navigation'
import { platformBrand } from '../platform/brand'
import { providerTheme } from '../platform/provider-theme'
import { useCopy } from '../shared/i18n/i18n'
import { workspaceHref } from '../shared/layout/navigation'
import { LanguageButton, WorkspaceShell } from '../shared/layout/WorkspaceShell'
import { schoolTheme } from '../shared/theme/theme'
import { Badge, Button, Feedback } from '../shared/ui/Primitives'
import { roleOptions, roleRegistry } from './role-registry'
import '../modules/school-admin/blue-glow.css'

const SchoolAdmin = lazy(() => import('../modules/school-admin/SchoolAdmin'))
const ProviderDashboard = lazy(() => import('../platform/super-admin/ProviderDashboard'))
const AcademicDashboard = lazy(() => import('../modules/academic/AcademicDashboard'))

function roleLinks(current?: Role, tenant?: string) {
  return roleOptions.map((role) => ({
    id: role.id, label: role.label, current: role.id === current,
    href: workspaceHref(role.path, '', role.scope === 'school' ? tenant : undefined),
  }))
}

function WorkspaceRecovery({ role }: { role?: SchoolRole }) {
  const { t } = useCopy()
  const definition = role ? roleRegistry[role] : undefined
  return <main className="hc-missing">
    <LanguageButton />
    <h1>{t(role ? 'unknownTenant' : 'unknownRole')}</h1>
    <p>{t(role ? 'unknownTenantDetail' : 'unknownRoleDetail')}</p>
    <h2>{t(role ? 'chooseSchool' : 'chooseDemoRole')}</h2>
    <div className="hc-menu-list">
      {definition
        ? demoSchools.map((school) => <Link key={school.id} to={workspaceHref(definition.path, '', school.id)}>{t(school.name)}</Link>)
        : roleLinks().map((option) => <Link key={option.id} to={option.href}>{t(option.label)}</Link>)}
    </div>
  </main>
}

function PlannedSchool({ role, module }: { role: SchoolRole; module?: string }) {
  const { t } = useCopy()
  const definition = roleRegistry[role]
  const selected = definition.navigation.modules.find((item) => item.id === module)
  return <div className="hc-missing">
    <Badge>{t('simulatedWorkspace')}</Badge>
    <h1>{t(module ? selected?.label ?? 'moduleUnavailable' : definition.label)}</h1>
    <Feedback status="empty" title={t('plannedDashboard')} detail={t('plannedDashboardDetail')} />
  </div>
}

function blueGlowKey(tenantId: string) {
  return 'hc-blue-glow:' + tenantId
}

function initialBlueGlow() {
  try {
    return Object.fromEntries(demoSchools.map(({ id }) => [id, sessionStorage.getItem(blueGlowKey(id)) === 'true']))
  } catch {
    return {}
  }
}

export function SchoolRoute({ preferredTenant, selectTenant, accents, setAccent }: {
  preferredTenant: string; selectTenant: (id: string) => void; accents: Record<string, string>;
  setAccent: (tenantId: string, accent: string) => void
}) {
  const { t } = useCopy()
  const [blueGlow, setBlueGlow] = useState<Record<string, boolean>>(initialBlueGlow)
  const [englishFonts, setEnglishFonts] = useState<Record<string, 'default' | 'manrope'>>({})
  const { role = '', module } = useParams()
  const [params, setParams] = useSearchParams()
  const requestedTenant = params.get('tenant')
  const resolution = resolveSchoolWorkspace(role, requestedTenant ?? preferredTenant)
  const acceptedTenant = resolution.status === 'ready' ? resolution.context.tenantId : undefined

  useEffect(() => {
    if (requestedTenant !== null && acceptedTenant && acceptedTenant !== preferredTenant) selectTenant(acceptedTenant)
  }, [requestedTenant, acceptedTenant, preferredTenant, selectTenant])

  if (resolution.status !== 'ready') {
    return <WorkspaceRecovery role={resolution.status === 'unknown-tenant' ? resolution.role : undefined} />
  }

  const { context, school } = resolution
  const schoolRole = context.profile.role
  const definition = roleRegistry[schoolRole]
  const accent = accents[context.tenantId] ?? ''
  const href = (id: string) => workspaceHref(definition.path, id, requestedTenant ?? undefined)
  const isAdmin = isSchoolAdmin(context)
  const isBlueGlow = isAdmin && blueGlow[context.tenantId] === true
  const englishFont = englishFonts[context.tenantId] ?? 'default'
  const isAcademic = isAcademicWorkspace(context)

  return <WorkspaceShell key={schoolRole} href={href} brand={platformBrand} navigation={definition.navigation}
    themeControl={isAdmin && <Button className="hc-theme-switch" aria-pressed={isBlueGlow} aria-label={t('blueGlowTheme')} onClick={() => {
      const enabled = !isBlueGlow
      setBlueGlow((themes) => ({ ...themes, [context.tenantId]: enabled }))
      try { sessionStorage.setItem(blueGlowKey(context.tenantId), String(enabled)) } catch { /* Keep the in-memory selection. */ }
    }}><span className="hc-theme-switch-swatch" aria-hidden="true" />{t('blueGlow')}<span className="hc-theme-switch-track" aria-hidden="true" /></Button>}
    roles={roleLinks(schoolRole, requestedTenant ?? (preferredTenant === demoSchools[0].id ? undefined : preferredTenant))}
    workspace={{
      scope: 'school', name: school.name, identityLabel: 'schoolCollege', navigationLabel: 'schoolNavigation',
      heading: definition.heading, icon: 'school',
      appearance: isBlueGlow ? 'blue-glow' : undefined,
      theme: isBlueGlow ? {} : { ...schoolTheme({ ...school.colors, ...(accent ? { accent } : {}) }),
        ...(isAdmin && englishFont === 'manrope' ? { '--font-en': 'Manrope Variable, Tiro Bangla, system-ui, sans-serif' } : {}) },
      ...(isAdmin ? { schoolMark: school.id === 'dhaka' ? { image: dhakaSchoolLogo, initials: 'DM' } : { initials: 'MM' },
        session: demoAcademicSession } : {}),
      contextPicker: isAdmin ? undefined : { label: 'switchSchool', options: demoSchools, selected: context.tenantId, select: (id) => {
        selectTenant(id)
        setParams({ tenant: id })
      } },
      profile: {
        name: context.profile.name, initials: context.profile.initials, title: definition.label,
        description: isAdmin ? 'syntheticSchoolAdminAccount' : 'syntheticAccount',
      },
      notifications: isAdmin ? school.activities.filter((activity) => activity.module === 'notices')
        .map((activity) => ({ id: activity.module, label: activity.title, icon: 'megaphone' }))
        : isAcademic ? [{ id: 'notices', label: 'examRoutinePublished', icon: 'megaphone' }] : [],
    }}>
    {isAdmin ? <SchoolAdmin context={context} theme={module ? { accent, change: (value) => setAccent(context.tenantId, value), englishFont, isBlueGlow,
        changeFont: (value) => setEnglishFonts((fonts) => ({ ...fonts, [context.tenantId]: value })) } : undefined} />
      : isAcademic ? <AcademicDashboard key={context.tenantId + ':' + schoolRole} context={context} href={href} module={module} />
      : <PlannedSchool role={schoolRole} module={module} />}
  </WorkspaceShell>
}

export function ProviderRoute({ preferredTenant }: { preferredTenant: string }) {
  const definition = roleRegistry['super-admin']
  return <WorkspaceShell href={(id) => workspaceHref(definition.path, id)} brand={platformBrand} navigation={definition.navigation}
    roles={roleLinks('super-admin', preferredTenant === demoSchools[0].id ? undefined : preferredTenant)}
    workspace={{
      scope: 'provider', identityLabel: 'providerWorkspace', heading: definition.heading,
      navigationLabel: 'providerNavigation', icon: 'grid', theme: providerTheme,
      profile: { ...providerWorkspace.profile, title: definition.label, description: 'syntheticAccount' },
      notifications: [{ id: 'health', label: 'alertQueue', icon: 'info' }],
    }}>
    <ProviderDashboard context={providerWorkspace} />
  </WorkspaceShell>
}

export { adminPath }
