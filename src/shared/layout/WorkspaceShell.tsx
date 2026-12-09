import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useCopy } from '../i18n/i18n'
import { resources } from '../i18n/resources'
import type { TranslationKey } from '../i18n/resources'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { Button, Field, IconButton } from '../ui/Primitives'
import { Dialog } from '../ui/Dialog'
import type { Destination, WorkspaceNavigation } from './navigation'

type ContextOption = { id: string; name: TranslationKey }
type Overlay = 'session' | 'context' | 'search' | 'modules' | 'notifications' | 'profile' | 'roles'

export type WorkspacePresentation = {
  scope: 'school' | 'provider'
  name?: TranslationKey
  identityLabel: TranslationKey
  navigationLabel: TranslationKey
  heading: TranslationKey
  icon: IconName
  appearance?: 'blue-glow'
  theme: Record<`--${string}`, string>
  schoolMark?: { image?: string; initials: string }
  session?: { year: number; startsOn: string; endsOn: string }
  contextPicker?: { label: TranslationKey; selected: string; options: readonly ContextOption[]; select: (id: string) => void }
  profile: { name: TranslationKey; initials: string; title: TranslationKey; description: TranslationKey }
  notifications: readonly { id: string; label: TranslationKey; icon: IconName }[]
}

export function LanguageButton() {
  const { locale, toggle, t } = useCopy()
  return <Button className="hc-language" variant="quiet" lang={locale === 'en' ? 'bn' : 'en'} onClick={toggle}
    aria-label={t('switchToBangla')}>{t('languageSwitch')}</Button>
}

export function WorkspaceShell({ href, brand, navigation, workspace, roles, themeControl, children }: {
  href: (id: string) => string
  brand: { name: string; logo: string }
  navigation: WorkspaceNavigation
  workspace: WorkspacePresentation
  roles: readonly { id: string; label: TranslationKey; href: string; current: boolean }[]
  themeControl?: ReactNode
  children: ReactNode
}) {
  const { t, date } = useCopy()
  const location = useLocation()
  const [compact, setCompact] = useState(false)
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [search, setSearch] = useState('')
  const [notificationsSeen, setNotificationsSeen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch('')
        setOverlay('search')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])

  const close = () => setOverlay(null)
  const openSearch = () => { setSearch(''); setOverlay('search') }
  const { contextPicker, profile, session } = workspace
  const sessionYear = session ? date(session.startsOn, { year: 'numeric' }) : undefined
  const name = workspace.name ? t(workspace.name) : brand.name
  const searchLabel = t('searchModules')
  const moduleLabel = t('allModules')
  const titles = {
    session: t('session'), context: contextPicker ? t(contextPicker.label) : name, search: searchLabel,
    modules: moduleLabel, notifications: t('notifications'), profile: t('account'), roles: t('chooseDemoRole'),
  }
  const visibleModules = overlay === 'search'
    ? navigation.modules.filter(({ label }) => resources[label].some((value) => value.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())))
    : navigation.modules

  const railItem = ({ icon, id, label }: Destination) => <NavLink key={id} className="hc-nav-item" to={href(id)} end title={t(label)}>
    <Icon name={icon} /><span>{t(label)}</span>
  </NavLink>

  function identity(mobile: boolean) {
    const className = mobile ? 'hc-mobile-identity' : 'hc-rail-identity'
    const content = <>
      <span className="hc-context-icon">{workspace.schoolMark?.image ? <img src={workspace.schoolMark.image} alt="" /> : workspace.schoolMark?.initials ?? <Icon name={workspace.icon} />}</span>
      <span><strong>{name}</strong><small>{t(mobile ? profile.title : workspace.identityLabel)}</small></span>
      {contextPicker && !mobile && <Icon name="chevron" size={14} />}
    </>
    return contextPicker
      ? <button type="button" className={className} aria-label={t(contextPicker.label)} onClick={() => setOverlay('context')}>{content}</button>
      : <div className={className}>{content}</div>
  }

  return <div className={'hc-workspace' + (workspace.schoolMark ? ' hc-school-identity' : '') + (compact ? ' hc-compact' : '') + (themeControl ? ' hc-has-theme-control' : '')} data-appearance={workspace.appearance} data-scope={workspace.scope} style={workspace.theme as CSSProperties}>
    <a className="hc-skip" href="#workspace-content">{t('skipToDashboard')}</a>
    <aside className="hc-rail" id="workspace-rail">
      {!workspace.schoolMark && <Link className="hc-brand" to={href('')} aria-label={brand.name}><img src={brand.logo} alt="" /></Link>}
      {identity(false)}
      <nav aria-label={t(workspace.navigationLabel)} className="hc-rail-nav">
        {navigation.groups.map(({ label, items }) => <div className="hc-nav-group" key={label}>
          <p>{t(label)}</p>{items.map(railItem)}
        </div>)}
        <div className="hc-rail-end">
          <button type="button" className="hc-nav-item" title={moduleLabel} aria-label={moduleLabel} onClick={() => setOverlay('modules')}><Icon name="grid" /><span>{moduleLabel}</span></button>
          {navigation.footer && railItem(navigation.footer)}
        </div>
      </nav>
    </aside>
    <header className="hc-topbar">
      <div className="hc-workspace-title">
        <IconButton icon="panel" label={compact ? t('expandSidebar') : t('collapseSidebar')} aria-expanded={!compact} aria-controls="workspace-rail" onClick={() => setCompact(!compact)} />
        <strong>{t(workspace.heading)}</strong>
      </div>
      {identity(true)}
      <div className="hc-top-actions">
        {workspace.session && <Button className="hc-session-trigger" onClick={() => setOverlay('session')} aria-label={t('session') + ' ' + sessionYear}><Icon name="book" size={16} /><span>{t('session')}</span>{sessionYear}</Button>}
        <Button className="hc-search-trigger" aria-label={searchLabel} onClick={openSearch}><Icon name="search" size={15} /><span>{t('search')}</span><kbd>Ctrl K</kbd></Button>
        <LanguageButton />
        <IconButton className={!notificationsSeen && workspace.notifications.length ? 'hc-unread' : ''} icon="bell" label={t('notifications')} onClick={() => { setNotificationsSeen(true); setOverlay('notifications') }} />
        <button type="button" className="hc-profile" aria-label={t('account')} onClick={() => setOverlay('profile')}>
          <span className="hc-avatar" aria-hidden="true">{profile.initials}</span><span className="hc-profile-name"><strong>{t(profile.name)}</strong><small>{t(profile.title)}</small></span><span className="hc-profile-caret"><Icon name="chevron" size={14} /></span>
        </button>
      </div>
    </header>
    {themeControl}
    <main className="hc-main" id="workspace-content" tabIndex={-1}>{children}</main>
    <nav className="hc-bottom-nav" aria-label={t('mobileNavigation')}
      style={{ gridTemplateColumns: 'repeat(' + (navigation.mobile.length + 1) + ', minmax(0, 1fr))' }}>
      {navigation.mobile.map(({ id, icon, label }) => <NavLink key={id} to={href(id)} end><span><Icon name={icon} size={18} /></span>{t(label)}</NavLink>)}
      <button type="button" onClick={() => setOverlay('modules')}><span><Icon name="grid" size={18} /></span>{t('more')}</button>
    </nav>
    {overlay && <Dialog title={titles[overlay]} variant={overlay === 'modules' ? 'sheet' : 'dialog'} onClose={close}>
      {overlay === 'session' && workspace.session && <p className="hc-session-details">{date(workspace.session.startsOn, { dateStyle: 'long' })} ? {date(workspace.session.endsOn, { dateStyle: 'long' })}</p>}
      {overlay === 'context' && contextPicker && <div className="hc-menu-list">
        {contextPicker.options.map((candidate) => <Button key={candidate.id} aria-pressed={contextPicker.selected === candidate.id}
          onClick={() => { contextPicker.select(candidate.id); close() }}>
          <Icon name={contextPicker.selected === candidate.id ? 'check' : workspace.icon} />{t(candidate.name)}
        </Button>)}
      </div>}
      {(overlay === 'modules' || overlay === 'search') && <div className="hc-menu-list">
        {overlay === 'search'
          ? <Field autoFocus type="search" label={searchLabel} value={search} onChange={(event) => setSearch(event.target.value)} />
          : <Button variant="quiet" onClick={openSearch}><Icon name="search" />{searchLabel}</Button>}
        {visibleModules.map(({ id, label, icon }) => <Link to={href(id)} key={id} onClick={close}><Icon name={icon} />{t(label)}</Link>)}
        {!visibleModules.length && <p role="status" className="hc-caption">{t('noModulesMatchYourSearch')}</p>}
      </div>}
      {overlay === 'notifications' && <div className="hc-menu-list">
        {workspace.notifications.length ? workspace.notifications.map(({ id, label, icon }) =>
          <Link key={id} to={href(id)} onClick={close}><Icon name={icon} />{t(label)}</Link>,
        ) : <p className="hc-caption">{t('noNotifications')}</p>}
      </div>}
      {overlay === 'profile' && <div className="hc-menu-list">
        <p><strong>{t(profile.name)}</strong> · {t(profile.title)}</p>
        <p className="hc-caption">{t(profile.description)}</p>
        <Button variant="quiet" onClick={() => setOverlay('roles')}><Icon name="users" />{t('demoRole')}</Button>
        <Link to="/showcase" onClick={close}>{t('componentShowcase')}</Link>
      </div>}
      {overlay === 'roles' && <div className="hc-menu-list">
        <p className="hc-caption">{t('demoRoleHint')}</p>
        {roles.map((role) => <Link key={role.id} to={role.href} aria-current={role.current ? 'page' : undefined} onClick={close}>
          {role.current && <Icon name="check" />}{t(role.label)}
        </Link>)}
      </div>}
    </Dialog>}
  </div>
}
