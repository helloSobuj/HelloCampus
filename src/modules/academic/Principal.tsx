import { useState } from 'react'
import { Link } from 'react-router'
import { terms } from '../../core/academic-dashboard'
import type { AcademicApproval, PrincipalOverview, Term } from '../../core/academic-dashboard'
import { attendance, feeTotals } from '../../core/school-dashboard'
import { DistributionList, DonutSummary, MetricCard } from '../../shared/data-display/DataDisplay'
import { Dialog } from '../../shared/ui/Dialog'
import { Icon } from '../../shared/ui/Icon'
import { Badge, Button, Card, CardHeader, Select } from '../../shared/ui/Primitives'
import { AcademicHeader, AgendaPanel, DemoCommandButton, RollCounts, ShowModuleLink, useAcademicCopy } from './AcademicCommon'
import type { AcademicCommand, AcademicHref } from './AcademicCommon'

function Performance({ reports }: { reports: PrincipalOverview['comparison'] }) {
  const copy = useAcademicCopy()
  const [term, setTerm] = useState<Term>('currentTerm')
  return <Card>
    <CardHeader title={copy.t('classPerformance')} subtitle={copy.t('classSampleScope')} action={
      <Select label={copy.t('termFilter')} value={term}
        onChange={(event) => setTerm(terms.find((candidate) => candidate === event.target.value) ?? 'currentTerm')}>
        {terms.map((item) => <option value={item} key={item}>{copy.t(item)}</option>)}
      </Select>
    } />
    <DistributionList total={100} rows={reports.map(({ section, average, rollCall }) => ({
      id: section.id, label: copy.section(section), count: average[term] ?? 0,
      value: average[term] === null ? '—' : copy.decimal(average[term]) + '%',
      detail: copy.t('checkedIn', { present: copy.number(rollCall.present + rollCall.late), total: copy.number(rollCall.present + rollCall.late + rollCall.absent) }),
    }))} />
  </Card>
}

function Finance({ fees }: Pick<PrincipalOverview, 'fees'>) {
  const copy = useAcademicCopy()
  const total = feeTotals(fees)
  return <Card>
    <CardHeader title={copy.t('feeCollection')} subtitle={copy.t('december2026')} />
    <DonutSummary percent={total.percent} label={copy.t('collected2')} legend={[
      { label: copy.t('collected'), value: copy.money(total.collected) },
      { label: copy.t('outstanding'), value: copy.money(total.outstanding) },
    ]} total={{ label: copy.t('totalBilled'), value: copy.money(total.total) }} />
  </Card>
}

function Approvals({ approvals, command, href }: { approvals: AcademicApproval[]; command: AcademicCommand; href?: string }) {
  const copy = useAcademicCopy()
  const [chosen, setChosen] = useState<AcademicApproval>()
  return <Card>
    <CardHeader title={copy.t('academicApprovals')} subtitle={copy.t('pendingCount', { count: copy.number(approvals.filter((item) => !item.approved).length) })}
      action={href && <ShowModuleLink href={href} />} />
    <ul className="academic-list">{approvals.map((item) => <li key={item.id}>
      <Button variant="quiet" onClick={() => setChosen(item)}>
        <span className="academic-item-copy"><strong>{copy.t(item.title)}</strong></span>
        <Badge tone={item.approved ? 'success' : 'warning'}>{copy.t(item.approved ? 'confirmed' : 'pending')}</Badge>
      </Button>
    </li>)}</ul>
    {chosen && <Dialog title={copy.t(chosen.title)} onClose={() => setChosen(undefined)}>
      <div className="academic-dialog-content">
        <p>{copy.t('sampleApprovalDetail')}</p>
        {chosen.approved ? <Badge tone="success">{copy.t('confirmed')}</Badge> :
          <DemoCommandButton action={{ kind: 'approve', id: chosen.id }} command={command} onSaved={() => setChosen(undefined)}>{copy.t('approveSample')}</DemoCommandButton>}
      </div>
    </Dialog>}
  </Card>
}

function InstitutionAttendance({ data }: { data: PrincipalOverview }) {
  const copy = useAcademicCopy()
  return <Card>
    <CardHeader title={copy.t('schoolStudentAttendance')} subtitle={copy.shortDate(data.date)} />
    <RollCounts rollCall={data.schoolAttendance} />
    <p className="hc-caption">{copy.t('staffOnCampus', { present: copy.number(data.teachersOnCampus), total: copy.number(data.teachers) })}</p>
  </Card>
}

export function Principal({ data, command, href, module }: { data: PrincipalOverview; command: AcademicCommand; href: AcademicHref; module?: string }) {
  const copy = useAcademicCopy()
  const { schoolAttendance, teachers, teachersOnCampus, fees, comparison, agenda, approvals } = data
  const sections = comparison.map((report) => report.section)
  if (module === 'performance') return <Performance reports={comparison} />
  if (module === 'fees') return <Finance fees={fees} />
  if (module === 'attendance') return <InstitutionAttendance data={data} />
  if (module === 'approvals') return <Approvals approvals={approvals} command={command} />
  if (module === 'calendar' || module === 'notices') return <AgendaPanel items={agenda} sections={sections}
    title={module === 'notices' ? 'notices' : 'academicCalendar'} kind={module === 'notices' ? 'notice' : undefined} />

  const studentTotal = schoolAttendance.present + schoolAttendance.late + schoolAttendance.absent
  const rollPercent = attendance(schoolAttendance)
  const collected = feeTotals(fees)
  const scores = comparison.flatMap(({ average }) => average.currentTerm === null ? [] : [average.currentTerm])
  const average = scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null
  const percent = (value: number | null) => value === null ? '—' : copy.decimal(value) + '%'
  const affectedSections = comparison.filter(({ rollCall }) => rollCall.absent > 0).length
  return <>
    <AcademicHeader title="principalOverview" school={data.schoolName} date={data.date} subtitle={copy.t('principalSupport')}
      action={<Link className="hc-button hc-button-primary" to={href('approvals')}><Icon name="clipboard" />{copy.t('academicApprovals')}</Link>} />
    <section className="principal-summary">
      <div><h2>{copy.t('institutionSnapshot')}</h2><p>{copy.t('institutionDetail', { students: copy.number(studentTotal), sections: copy.number(data.sections) })}</p></div>
      <Badge tone="warning">{copy.t('pendingCount', { count: copy.number(approvals.filter((item) => !item.approved).length) })}</Badge>
    </section>
    <div className="academic-metrics">
      <MetricCard title={copy.t('schoolStudentAttendance')} value={percent(rollPercent)} caption={copy.t('checkedIn', { present: copy.number(schoolAttendance.present + schoolAttendance.late), total: copy.number(studentTotal) })} icon="attendance" tone="green" to={href('attendance')} />
      <MetricCard title={copy.t('schoolTeacherAttendance')} value={percent(teachers ? 100 * teachersOnCampus / teachers : null)} caption={copy.t('staffOnCampus', { present: copy.number(teachersOnCampus), total: copy.number(teachers) })} icon="users" tone="blue" to={href('attendance')} />
      <MetricCard title={copy.t('feesCollected')} value={copy.money(collected.collected)} caption={collected.percent === null ? '—' : copy.t('feeShare', { percent: copy.decimal(collected.percent) })} icon="wallet" tone="amber" to={href('fees')} />
      <MetricCard title={copy.t('performanceAverage')} value={percent(average)} caption={copy.t('sampleSectionAverage', { count: copy.number(scores.length) })} icon="trend" tone="purple" to={href('performance')} />
    </div>
    <div className="academic-pair principal-pair"><Performance reports={comparison} /><Finance fees={fees} /></div>
    <div className="academic-pair">
      <Approvals approvals={approvals} command={command} href={href('approvals')} />
      <Card>
        <CardHeader title={copy.t('academicAlerts')} subtitle={copy.t('operationsReview')} />
        <ul className="academic-list">
          <li><Link to={href('attendance')}><Icon name="attendance" /><span className="academic-item-copy">{copy.t('classesWithAbsences', { count: copy.number(affectedSections) })}</span></Link></li>
          <li><Link to={href('calendar')}><Icon name="calendar" /><span className="academic-item-copy">{copy.t('upcomingExamsCount', { count: copy.number(agenda.filter((item) => item.kind === 'exam').length) })}</span></Link></li>
          <li><Link to={href('fees')}><Icon name="wallet" /><span className="academic-item-copy">{copy.t('outstandingFees')}</span><strong>{copy.money(collected.outstanding)}</strong></Link></li>
        </ul>
      </Card>
    </div>
    <div className="academic-pair">
      <AgendaPanel items={agenda} sections={sections} title="upcomingExams" kind="exam" href={href('calendar')} compact />
      <AgendaPanel items={agenda} sections={sections} title="comingUp" kind="event" href={href('calendar')} compact />
    </div>
  </>
}
