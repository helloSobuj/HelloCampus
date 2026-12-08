import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useCopy } from '../i18n/i18n'
import type { Localized } from '../i18n/i18n'
import { schoolTheme } from '../theme/theme'
import type { SchoolColors } from '../theme/theme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { Button, Field, IconButton } from '../ui/Primitives'
import { Dialog } from '../ui/Dialog'

type Entry = { id: string; label: Localized; icon: IconName }
type School = { id: string; name: Localized; colors: SchoolColors }
type Navigation = { groups: readonly { label: Localized; items: readonly Entry[] }[]; footer: Entry; modules: readonly Entry[]; mobile: readonly Entry[] }
type Overlay = 'school' | 'search' | 'modules' | 'notifications' | 'profile'

export function LanguageButton() {
  const { locale, toggle, t } = useCopy()
  return <Button className="hc-language" variant="quiet" lang={locale === 'en' ? 'bn' : 'en'} onClick={toggle}
    aria-label={t('Switch to Bangla', 'ইংরেজিতে পরিবর্তন করুন')}>{t('বাংলা', 'English')}</Button>
}

export function WorkspaceShell({ base, brand, navigation, school, schools, onSchoolChange, children }: {
  base: string; brand: { name: string; logo: string }; navigation: Navigation; school: School; schools: readonly School[];
  onSchoolChange: (id: string) => void; children: ReactNode
}) {
  const { t, localize } = useCopy()
  const location = useLocation()
  const [compact, setCompact] = useState(false)
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const [search, setSearch] = useState('')
  const [unread, setUnread] = useState(true)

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

  const href = (id: string) => id ? base + '/' + id : base
  const close = () => setOverlay(null)
  const openSearch = () => { setSearch(''); setOverlay('search') }
  const mobileName = localize(school.name)
  const searchLabel = t('Search modules', 'মডিউল খুঁজুন')
  const moduleLabel = t('All modules', 'সব মডিউল')
  const schoolLabel = t('Switch school', 'বিদ্যালয় পরিবর্তন করুন')
  const role = t('School admin', 'বিদ্যালয় প্রশাসক')
  const profile = t('Account', 'অ্যাকাউন্ট')
  const notifications = t('Notifications', 'বিজ্ঞপ্তি')
  const titles = { school: schoolLabel, search: searchLabel, modules: moduleLabel, notifications, profile }
  const visibleModules = overlay === 'search'
    ? navigation.modules.filter(({ label }) => label.some((value) => value.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())))
    : navigation.modules

  const railItem = ({ icon, id, label }: Entry) => <NavLink key={id} className="hc-nav-item" to={href(id)} end title={localize(label)}>
    <Icon name={icon} /><span>{localize(label)}</span>
  </NavLink>

  return <div className={'hc-workspace' + (compact ? ' hc-compact' : '')} style={schoolTheme(school.colors) as CSSProperties}>
    <a className="hc-skip" href="#workspace-content">{t('Skip to dashboard', 'ড্যাশবোর্ডে যান')}</a>
    <aside className="hc-rail" id="school-rail">
      <Link className="hc-brand" to={base} aria-label={brand.name}><img src={brand.logo} alt="" /></Link>
      <button type="button" className="hc-rail-school" aria-label={schoolLabel} onClick={() => setOverlay('school')}>
        <span className="hc-school-icon"><Icon name="school" /></span>
        <span><strong>{mobileName}</strong><small>{t('School & College', 'স্কুল ও কলেজ')}</small></span>
        <Icon name="chevron" size={14} />
      </button>
      <nav aria-label={t('School navigation', 'বিদ্যালয়ের নেভিগেশন')} className="hc-rail-nav">
        {navigation.groups.map(({ label, items }) => <div className="hc-nav-group" key={label[0]}>
          <p>{localize(label)}</p>{items.map(railItem)}
        </div>)}
        <div className="hc-rail-end">
          <button type="button" className="hc-nav-item" title={moduleLabel} aria-label={moduleLabel} onClick={() => setOverlay('modules')}><Icon name="grid" /><span>{moduleLabel}</span></button>
          {railItem(navigation.footer)}
        </div>
      </nav>
    </aside>
    <header className="hc-topbar">
      <div className="hc-workspace-title">
        <IconButton icon="panel" label={compact ? t('Expand sidebar', 'সাইডবার প্রসারিত করুন') : t('Collapse sidebar', 'সাইডবার সংকুচিত করুন')} aria-expanded={!compact} aria-controls="school-rail" onClick={() => setCompact(!compact)} />
        <strong>{t('Admin workspace', 'প্রশাসকের কর্মক্ষেত্র')}</strong>
      </div>
      <button type="button" className="hc-mobile-school" aria-label={schoolLabel} onClick={() => setOverlay('school')}>
        <span className="hc-school-icon"><Icon name="school" /></span><span><strong>{mobileName}</strong><small>{role}</small></span>
      </button>
      <div className="hc-top-actions">
        <Button className="hc-search-trigger" aria-label={searchLabel} onClick={openSearch}><Icon name="search" size={15} /><span>{t('Search', 'খুঁজুন')}</span><kbd>Ctrl K</kbd></Button>
        <LanguageButton />
        <IconButton className={unread ? 'hc-unread' : ''} icon="bell" label={notifications} onClick={() => { setUnread(false); setOverlay('notifications') }} />
        <button type="button" className="hc-profile" aria-label={profile} onClick={() => setOverlay('profile')}>
          <span className="hc-avatar" aria-hidden="true">RA</span><span className="hc-profile-name"><strong>{t('R. Ahmed', 'আর. আহমেদ')}</strong><small>{role}</small></span><span className="hc-profile-caret"><Icon name="chevron" size={14} /></span>
        </button>
      </div>
    </header>
    <main className="hc-main" id="workspace-content" tabIndex={-1}>{children}</main>
    <nav className="hc-bottom-nav" aria-label={t('Mobile navigation', 'মোবাইল নেভিগেশন')}>
      {navigation.mobile.map(({ id, icon, label }) => <NavLink key={id} to={href(id)} end><span><Icon name={icon} size={18} /></span>{localize(label)}</NavLink>)}
      <button type="button" onClick={() => setOverlay('modules')}><span><Icon name="grid" size={18} /></span>{t('More', 'আরও')}</button>
    </nav>
    {overlay && <Dialog title={titles[overlay]} variant={overlay === 'modules' ? 'sheet' : 'dialog'} onClose={close}>
      {overlay === 'school' && <div className="hc-menu-list">
        {schools.map((candidate) => <Button key={candidate.id} aria-pressed={school.id === candidate.id} onClick={() => { onSchoolChange(candidate.id); close() }}>
          <Icon name={school.id === candidate.id ? 'check' : 'school'} />{localize(candidate.name)}
        </Button>)}
      </div>}
      {(overlay === 'modules' || overlay === 'search') && <div className="hc-menu-list">
        {overlay === 'search'
          ? <Field autoFocus type="search" label={searchLabel} value={search} onChange={(event) => setSearch(event.target.value)} />
          : <Button variant="quiet" onClick={openSearch}><Icon name="search" />{searchLabel}</Button>}
        {visibleModules.map(({ id, label, icon }) => <Link to={href(id)} key={id} onClick={close}><Icon name={icon} />{localize(label)}</Link>)}
        {!visibleModules.length && <p role="status" className="hc-caption">{t('No modules match your search.', 'খোঁজের সঙ্গে কোনো মডিউল মেলেনি।')}</p>}
      </div>}
      {overlay === 'notifications' && <div className="hc-menu-list"><Link to={href('notices')} onClick={close}><Icon name="megaphone" />{t('Exam routine published', 'পরীক্ষার রুটিন প্রকাশিত হয়েছে')}</Link></div>}
      {overlay === 'profile' && <div className="hc-menu-list"><p><strong>{t('R. Ahmed', 'আর. আহমেদ')}</strong> · {role}</p><p className="hc-caption">{t('Synthetic School Admin account', 'নমুনা বিদ্যালয় প্রশাসক অ্যাকাউন্ট')}</p><Link to="/showcase" onClick={close}>{t('Component showcase', 'কম্পোনেন্ট প্রদর্শনী')}</Link></div>}
    </Dialog>}
  </div>
}
