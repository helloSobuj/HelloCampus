import { sectionLetterKeys } from '../../shared/i18n/resources'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { AcademicAction, AgendaItem, Section } from '../../core/academic-dashboard'
import type { RollCall } from '../../core/school-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import type { TranslationKey } from '../../shared/i18n/resources'
import { Icon } from '../../shared/ui/Icon'
import { Dialog } from '../../shared/ui/Dialog'
import { Badge, Button, Card, CardHeader, Feedback, Select } from '../../shared/ui/Primitives'

export type AcademicHref = (module: string) => string
export type AcademicCommand = (action: AcademicAction) => Promise<boolean>

export function useAcademicCopy() {
  const copy = useCopy()
  return {
    ...copy,
    section: (section: Section) => copy.t('classSection', {
      grade: copy.number(section.grade), section: copy.t(sectionLetterKeys[section.letter]),
    }),
    shortDate: (value: string) => copy.date(value, { day: 'numeric', month: 'short' }),
    clock: (value: string) => copy.date(value, { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase(),
  }
}

export function AcademicHeader({ title, school, date, subtitle, action }: {
  title: TranslationKey; school: TranslationKey; date: string; subtitle?: ReactNode; action?: ReactNode
}) {
  const copy = useCopy()
  return <header className="academic-header">
    <div>
      <Badge>{copy.t('academicDemo')}</Badge>
      <h1>{copy.t(title)}</h1>
      <p className="academic-header-context"><Icon name="calendar" size={16} />
        <span>{copy.t(school)}</span><span aria-hidden="true">·</span>
        <time dateTime={date}>{copy.date(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</time>
      </p>
      {subtitle && <p className="hc-caption">{subtitle}</p>}
    </div>
    {action && <div className="academic-actions">{action}</div>}
  </header>
}

export function ShowModuleLink({ href }: { href: string }) {
  const { t } = useCopy()
  return <Link className="academic-link" to={href}>{t('details')}<Icon name="chevron" size={14} /></Link>
}

export function RollCounts({ rollCall }: { rollCall: RollCall }) {
  const { t, number } = useCopy()
  return <dl className="academic-roll-counts">
    {(['present', 'late', 'absent'] as const).map((status) => <div className={'academic-roll-' + status} key={status}><dt>{t(status)}</dt><dd>{number(rollCall[status])}</dd></div>)}
  </dl>
}

export function DemoCommandButton({ action, command, children, onSaved }: {
  action: AcademicAction; command: AcademicCommand; children: ReactNode; onSaved: () => void
}) {
  const { t } = useCopy()
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle')
  return <div className="academic-command">
    <Button variant="primary" disabled={status === 'saving'} onClick={async () => {
      setStatus('saving')
      if (await command(action)) onSaved()
      else setStatus('error')
    }}>{status === 'saving' ? t('savingDemo') : children}</Button>
    {status === 'error' && <Feedback status="error" title={t('academicActionFailed')} />}
  </div>
}

type AgendaKind = AgendaItem['kind']
const kindLabels = { exam: 'exam', event: 'event', notice: 'notice' } as const

export function AgendaPanel({ items, title = 'academicCalendar', sections = [], kind, href, compact = false }: {
  items: AgendaItem[]; title?: TranslationKey; sections?: Section[]; kind?: AgendaKind; href?: string; compact?: boolean
}) {
  const [filter, setFilter] = useState<AgendaKind | 'all'>('all')
  const [opened, setOpened] = useState<AgendaItem>()
  const copy = useAcademicCopy()
  const mode = kind ?? filter
  const sorted = items.filter((item) => mode === 'all' || item.kind === mode).sort((a, b) => a.date.localeCompare(b.date))
  const visible = compact ? sorted.slice(0, 4) : sorted
  const activeSection = sections.find(({ id }) => id === opened?.sectionId)

  return <Card>
    <CardHeader title={copy.t(title)} action={href ? <ShowModuleLink href={href} /> : !kind && <Select label={copy.t('calendarFilter')} value={filter}
      onChange={(event) => {
        const value = event.target.value
        if (value === 'all' || value === 'exam' || value === 'event' || value === 'notice') setFilter(value)
      }}>
      <option value="all">{copy.t('allCalendarItems')}</option>
      <option value="exam">{copy.t('exams')}</option>
      <option value="event">{copy.t('comingUp')}</option>
      <option value="notice">{copy.t('notices')}</option>
    </Select>} />
    {visible.length ? <ul className="academic-list">{visible.map((item) => <li key={item.id}>
      <Button variant="quiet" aria-label={copy.t('openDetails', { title: copy.t(item.title) })} onClick={() => setOpened(item)}>
        <time className="academic-date" dateTime={item.date}><strong>{copy.date(item.date, { day: 'numeric' })}</strong><small>{copy.date(item.date, { month: 'short' })}</small></time>
        <span className="academic-item-copy"><strong>{copy.t(item.title)}</strong><small>{copy.t(kindLabels[item.kind])}</small></span>
        <Icon name="chevron" size={15} />
      </Button>
    </li>)}</ul> : <Feedback status="empty" title={copy.t('noAcademicItems')} />}
    {opened && <Dialog title={copy.t(opened.title)} onClose={() => setOpened(undefined)}>
      <div className="academic-dialog-content">
        <Badge>{copy.t(kindLabels[opened.kind])}</Badge>
        <p><time dateTime={opened.date}>{copy.date(opened.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
        {activeSection && <p>{copy.section(activeSection)}</p>}
        {opened.subject && <p>{copy.t(opened.subject)}</p>}
      </div>
    </Dialog>}
  </Card>
}
