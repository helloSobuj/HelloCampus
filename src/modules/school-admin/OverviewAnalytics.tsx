import { useState } from 'react'
import { Link } from 'react-router'
import type { demoSchoolData } from '../../adapters/demo-school-data'
import { sampleFeeHistory } from '../../adapters/demo-fee-history'
import { feeTotals } from '../../core/school-dashboard'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Card } from '../../shared/ui/Primitives'
import { Icon } from '../../shared/ui/Icon'
import type { IconName } from '../../shared/ui/Icon'
import { AttendanceAnalytics } from './Analytics'
import { useSchoolAdminHref } from './navigation'

type Bar = { value: number; label: string; color: string }
type Column = { label: string; bars: Bar[] }
const blue = 'var(--analytics-blue)'
const sky = 'var(--analytics-sky)'
const gold = 'var(--analytics-gold)'
const red = 'var(--analytics-red)'
const green = 'var(--analytics-green)'

function Columns({ columns, title, format, axisFormat = format, max, stacked = false }: {
  columns: Column[]; title: string; format: (value: number) => string; axisFormat?: (value: number) => string; max: number; stacked?: boolean
}) {
  const { t } = useCopy()
  const [selected, setSelected] = useState<string>()
  const [preview, setPreview] = useState<string>()
  const active = columns.find(({ label }) => label === (preview ?? selected))
  const describe = ({ label, bars }: Column) => label + ' ? ' + bars.map((bar) => bar.label + ' ' + format(bar.value)).join(' ? ')
  const activeIndex = active ? columns.indexOf(active) : 0
  const step = 350 / columns.length
  return <figure className="school-columns">
    <div className="school-column-plot">
      <svg viewBox="0 0 400 152" role="group" aria-label={title}>
        {[0, 1, 2, 3, 4].map((tick) => {
          const y = 11 + tick * 29
          return <g key={tick} aria-hidden="true"><text x="38" y={y + 3} textAnchor="end">{axisFormat(max * (4 - tick) / 4)}</text>
            <line x1="46" x2="396" y1={y} y2={y} /></g>
        })}
        {columns.map(({ label, bars }, index) => {
          const x = 46 + step * (index + .5)
          const width = Math.min(21, step / (stacked ? 2 : bars.length + 1))
          let baseline = 127
          const toggle = () => setSelected((current) => current === label ? undefined : label)
          return <g key={label} className="school-column-control" role="button" tabIndex={0} aria-pressed={selected === label}
            aria-label={describe({ label, bars })} data-active={active?.label === label}
            onPointerEnter={(event) => { if (event.pointerType !== 'touch') setPreview(label) }} onPointerLeave={() => setPreview(undefined)}
            onFocus={() => setPreview(label)} onBlur={() => setPreview(undefined)} onClick={toggle}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle() } }}>
            <rect className="school-column-hit" x={46 + index * step} y="10" width={step} height="141" rx="5" aria-hidden="true" />
            {bars.map((bar, series) => {
              const height = 116 * bar.value / max
              const left = stacked ? x - width / 2 : x + (series - bars.length / 2) * width
              const y = (stacked ? baseline : 127) - height
              if (stacked) baseline = y
              return <rect key={bar.label} aria-hidden="true" x={left} y={y} width={width - (stacked ? 0 : 3)} height={height} rx={stacked ? 0 : 4} fill={bar.color} />
            })}
            <text aria-hidden="true" x={x} y="143" textAnchor="middle">{label}</text>
          </g>
        })}
      </svg>
      {active && <span role="tooltip" className="school-chart-tooltip" style={{ left: 'clamp(min(50%, 7rem), ' + (46 + step * (activeIndex + .5)) / 4 + '%, max(50%, calc(100% - 7rem)))' }}>{describe(active)}</span>}
    </div>
    <figcaption><details className="hc-chart-details"><summary>{t('chartData')}</summary>
      <ul aria-label={title}>{columns.map(({ label, bars }) =>
        <li key={label}>{label} · {bars.map((bar) => bar.label + ' ' + format(bar.value)).join(' · ')}</li>)}</ul>
    </details></figcaption>
  </figure>
}

function ChartTitle({ title, icon }: { title: string; icon: IconName }) {
  return <h2 className="school-chart-title"><span><Icon name={icon} size={15} /></span>{title}</h2>
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return <div className="school-chart-legend">{items.map(({ label, color }) =>
    <span key={label}><i style={{ background: color }} />{label}</span>)}</div>
}

function FeeStatus({ data, school }: { data: SchoolDashboard; school: ReturnType<typeof demoSchoolData> }) {
  const { t, number, decimal, money } = useCopy()
  const href = useSchoolAdminHref()
  const fees = feeTotals(data.fees)
  const [selected, setSelected] = useState<'paid' | 'partial' | 'unpaid'>()
  const [preview, setPreview] = useState<typeof selected>()
  const items = [
    { key: 'paid', color: blue, count: school.invoices.filter(({ balance }) => balance === 0).length },
    { key: 'partial', color: gold, count: school.invoices.filter(({ balance, paid }) => balance > 0 && paid > 0).length },
    { key: 'unpaid', color: red, count: school.invoices.filter(({ paid }) => paid === 0).length },
  ] as const
  const active = items.find(({ key }) => key === (preview ?? selected))
  let offset = 0
  return <Card className="school-fee-status">
    <div className="school-chart-heading"><ChartTitle title={t('feeStatus')} icon="clipboard" />
      <Link className="dashboard-card-link" to={href('fees')}>{t('details')}</Link></div>
    <div className="dashboard-fee-ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {items.map(({ key, color, count }) => {
          const share = 100 * count / school.invoices.length
          const start = offset
          offset += share
          return <circle key={key} cx="60" cy="60" r="48" pathLength="100" stroke={color} data-active={active?.key === key}
            onPointerEnter={(event) => { if (event.pointerType !== 'touch') setPreview(key) }} onPointerLeave={() => setPreview(undefined)}
            strokeDasharray={Math.max(0, share - 1) + ' 100'} strokeDashoffset={-start}
            onClick={() => setSelected(selected === key ? undefined : key)} />
        })}
      </svg>
      <div className="dashboard-fee-value" aria-live="polite">
        <strong>{decimal(fees.percent ?? 0)}%</strong>
        <span>{t('collected')}</span>
      </div>
      {active && <span role="tooltip" className="school-chart-tooltip school-tooltip-ring">{t(active.key)} ? {number(active.count)} ? {decimal(100 * active.count / school.invoices.length)}%</span>}
    </div>
    <div className="school-fee-options">{items.map(({ key, color, count }) =>
      <button type="button" key={key} aria-pressed={selected === key} onFocus={() => setPreview(key)} onBlur={() => setPreview(undefined)} onClick={() => setSelected(selected === key ? undefined : key)}>
        <i style={{ background: color }} /><strong>{number(count)}</strong><span>{t(key)}</span>
      </button>)}</div>
    <p className="hc-caption school-fee-amount">{t('collected')} {money(fees.collected)} · {t('outstanding')} {money(fees.outstanding)}</p>
  </Card>
}

export function OverviewAnalytics({ data, school }: { data: SchoolDashboard; school: ReturnType<typeof demoSchoolData> }) {
  const { t, number, date, decimal, money, locale } = useCopy()
  const [scoreSelection, setScoreSelection] = useState<number>()
  const [scorePreview, setScorePreview] = useState<number>()
  const grades = new Map(school.sections.map(({ id, grade }) => [id, grade]))
  const counts = new Map<number, { present: number; male: number; female: number; marks: number }>()
  const bands = [{ label: 'A+', min: 80 }, { label: 'A', min: 70 }, { label: 'A−', min: 60 },
    { label: 'B', min: 50 }, { label: 'C', min: 40 }, { label: 'D', min: 33 }, { label: 'F', min: 0 }]
  const distribution = bands.map(() => 0)
  for (const student of school.students) {
    const grade = grades.get(student.sectionId)!
    const score = student.results.currentTerm
    const group = counts.get(grade) ?? { present: 0, male: 0, female: 0, marks: 0 }
    group[student.gender]++
    if (student.status !== 'absent') group.present++
    group.marks += score
    counts.set(grade, group)
    distribution[bands.findIndex(({ min }) => score >= min)]!++
  }
  const groups = [...counts].sort(([a], [b]) => a - b)
  const activeScore = groups.find(([grade]) => grade === (scorePreview ?? scoreSelection))
  const ceiling = (values: number[], increment: number) => Math.max(increment, Math.ceil(Math.max(...values) / increment) * increment)
  const gender = [{ label: t('boys'), color: blue }, { label: t('girls'), color: green }]
  const feeLegend = [{ label: t('collected'), color: blue }, { label: t('outstanding'), color: gold }]
  const history = sampleFeeHistory(data.fees)
  const compact = new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', { notation: 'compact' })
  return <section className="school-analytics" aria-label={t('schoolAnalytics')}>
    <div className="school-analytics-row school-analytics-attendance">
      <AttendanceAnalytics data={data} inspectPlot />
      <Card><ChartTitle title={t('attendanceByClass')} icon="school" />
        <Columns title={t('attendanceByClass')} max={100} format={(value) => number(Math.round(value)) + '%'}
          columns={groups.map(([grade, { present, male, female }]) => {
            const value = 100 * present / (male + female)
            return { label: number(grade), bars: [{ value, label: t('presentIncludingLate'), color: value < 90 ? red : sky }] }
          })} /></Card>
    </div>
    <div className="school-analytics-row school-analytics-finance">
      <Card><div className="school-chart-heading"><ChartTitle title={t('feeCollection')} icon="wallet" /><Legend items={feeLegend} /></div>
        <Columns title={t('feeCollection')} max={ceiling(history.flatMap(({ collected, outstanding }) => [collected, outstanding]), 100000)} format={money} axisFormat={(value) => compact.format(value)}
          columns={history.map((month) => ({ label: date(month.date, { month: 'short' }), bars: [
            { ...feeLegend[0]!, value: month.collected }, { ...feeLegend[1]!, value: month.outstanding },
          ] }))} /></Card>
      <FeeStatus data={data} school={school} />
    </div>
    <div className="school-analytics-row school-analytics-academics">
      <Card><div className="school-chart-heading"><ChartTitle title={t('studentsByClass')} icon="student" /><Legend items={gender} /></div>
        <Columns title={t('studentsByClass')} max={ceiling(groups.map(([, group]) => group.male + group.female), 40)} format={number} stacked
          columns={groups.map(([grade, group]) => ({ label: number(grade), bars: [
            { ...gender[0]!, value: group.male }, { ...gender[1]!, value: group.female },
          ] }))} /></Card>
      <Card><ChartTitle title={t('averageScoreByClass')} icon="trend" />
        <ul className="dashboard-bars school-score-bars">{groups.map(([grade, { male, female, marks }]) => {
          const average = marks / (male + female)
          const detail = t('classScoreDetails', { grade: number(grade), count: number(male + female), score: decimal(average) + '%' })
          return <li key={grade}><button type="button" aria-label={detail} aria-pressed={scoreSelection === grade} data-active={activeScore?.[0] === grade}
            onPointerEnter={(event) => { if (event.pointerType !== 'touch') setScorePreview(grade) }} onPointerLeave={() => setScorePreview(undefined)}
            onFocus={() => setScorePreview(grade)} onBlur={() => setScorePreview(undefined)}
            onClick={() => setScoreSelection((current) => current === grade ? undefined : grade)}>
            <span>{t('class')} {number(grade)}</span><span className="dashboard-bar-track" aria-hidden="true"><span style={{ width: average + '%' }} /></span>
            <strong>{decimal(average)}%</strong></button>
            {activeScore?.[0] === grade && <span role="tooltip" className="school-chart-tooltip school-tooltip-score">{detail}</span>}</li>
        })}</ul></Card>
      <Card><ChartTitle title={t('gradeDistribution')} icon="clipboard" />
        <Columns title={t('gradeDistribution')} max={ceiling(distribution, 40)} format={number}
          columns={bands.map(({ label }, index) => ({ label, bars: [{ label: t('students'), value: distribution[index]!, color: sky }] }))} /></Card>
    </div>
  </section>
}
