import { useState } from 'react'
import { Link } from 'react-router'
import { ChartNoAxesCombined, ClipboardList, GraduationCap, School, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Pie, PieChart, Rectangle, Sector, Tooltip, XAxis, YAxis } from 'recharts'
import type { BarShapeProps, PieSectorShapeProps } from 'recharts'
import type { demoSchoolData } from '../../adapters/demo-school-data'
import { sampleFeeHistory } from '../../adapters/demo-fee-history'
import { feeTotals } from '../../core/school-dashboard'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { useCopy } from '../../shared/i18n/i18n'
import { Card } from '../../shared/ui/Primitives'
import { AttendanceAnalytics } from './Analytics'
import { ChartData, ChartPlot, ChartTitle, chartAxis, chartMargin, tooltipStyle, useChartTooltipTrigger } from './ChartParts'
import { useSchoolAdminHref } from './navigation'

type Column = { label: string; bars: { value: number; label: string; color: string }[]; detail?: string }
const blue = 'var(--analytics-blue)'
const sky = 'var(--analytics-sky)'
const gold = 'var(--analytics-gold)'
const slate = 'var(--analytics-slate)'
const green = 'var(--analytics-green)'

function Columns({ columns, title, format, axisFormat = format, max, stacked = false, horizontal = false }: {
  columns: Column[]; title: string; format: (value: number) => string; axisFormat?: (value: number) => string
  max: number; stacked?: boolean; horizontal?: boolean
}) {
  const { t } = useCopy()
  const trigger = useChartTooltipTrigger()
  if (!columns.length) return <p className="hc-caption">{t('noMatchingRows')}</p>

  const series = columns[0]!.bars
  const rows = columns.map(({ label, bars }) => ({ label, ...Object.fromEntries(bars.map(({ value }, index) => ['series' + index, value])) }))
  const valueAxis = { ...chartAxis, domain: [0, max] as [number, number], tickCount: 5, tickFormatter: axisFormat }
  const categoryAxis = { ...chartAxis, dataKey: 'label', minTickGap: 6 }
  const radius: [number, number, number, number] = horizontal ? [0, 8, 8, 0] : [8, 8, 0, 0]

  return <>
    <ChartPlot>
      <BarChart data={rows} margin={chartMargin} layout={horizontal ? 'vertical' : 'horizontal'}
        barGap={4} maxBarSize={24} accessibilityLayer aria-label={title}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        {horizontal ? <>
          <XAxis {...valueAxis} type="number" />
          <YAxis {...categoryAxis} type="category" width={63} />
        </> : <>
          <XAxis {...categoryAxis} />
          <YAxis {...valueAxis} width={48} />
        </>}
        <Tooltip trigger={trigger} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--ink)' }} cursor={{ fill: 'var(--muted)' }}
          formatter={(value) => format(Number(value))}
          labelFormatter={(label) => columns.find((column) => column.label === label)?.detail ?? label} />
        {series.map(({ label, color }, index) => {
          function shape(props: BarShapeProps) {
            const bars = columns[props.index]?.bars
            const hasBarAbove = stacked && bars?.slice(index + 1).some(({ value }) => value > 0)
            return <Rectangle {...props} fill={bars?.[index]?.color ?? color}
              radius={hasBarAbove ? [0, 0, 0, 0] : radius} fillOpacity={props.isActive ? 0.82 : 1} />
          }
          return <Bar key={label} dataKey={'series' + index} name={label} fill={color}
            stackId={stacked ? 'total' : undefined} shape={shape} activeBar={shape} />
        })}
      </BarChart>
    </ChartPlot>
    <ChartData title={title} rows={columns.map(({ label, bars, detail }) =>
      detail ?? label + ' · ' + bars.map((bar) => bar.label + ' ' + format(bar.value)).join(' · '))} />
  </>
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return <div className="school-chart-legend">{items.map(({ label, color }) =>
    <span key={label}><i style={{ background: color }} />{label}</span>)}</div>
}

function FeeStatus({ data, school }: { data: SchoolDashboard; school: ReturnType<typeof demoSchoolData> }) {
  const { t, number, decimal, money } = useCopy()
  const href = useSchoolAdminHref()
  const fees = feeTotals(data.fees)
  const title = t('feeStatus')
  const trigger = useChartTooltipTrigger()
  const [selected, setSelected] = useState<string>()
  const [preview, setPreview] = useState<string>()
  const [overPlot, setOverPlot] = useState(false)
  const total = school.invoices.length
  const items = [
    { key: 'paid', fill: blue, count: school.invoices.filter(({ balance }) => balance === 0).length },
    { key: 'partial', fill: gold, count: school.invoices.filter(({ balance, paid }) => balance > 0 && paid > 0).length },
    { key: 'unpaid', fill: slate, count: school.invoices.filter(({ paid }) => paid === 0).length },
  ] as const
  const slices = items.map((item) => ({ ...item, label: t(item.key) }))
  const active = slices.find(({ key }) => key === (preview ?? selected))
  const format = (count: number) => number(count) + ' · ' + decimal(total ? 100 * count / total : 0) + '%'
  const toggle = (key: string) => setSelected((current) => current === key ? undefined : key)

  return <Card className="school-fee-status school-rechart">
    <div className="school-chart-heading"><ChartTitle title={title} icon={ClipboardList} />
      <Link className="dashboard-card-link" to={href('fees')}>{t('details')}</Link></div>
    <div className="school-donut" onPointerEnter={() => setOverPlot(true)} onPointerLeave={() => setOverPlot(false)}>
      <ChartPlot short>
        <PieChart accessibilityLayer aria-label={title}>
          <Pie data={slices} dataKey="count" nameKey="label" innerRadius={50} outerRadius={75}
            paddingAngle={3} stroke="none" startAngle={90} endAngle={-270}
            onClick={(sector) => toggle(String(sector.payload.key))}
            shape={(props: PieSectorShapeProps) => <Sector {...props}
              className={props.isActive || props.payload.key === (preview ?? selected) ? 'school-donut-sector is-active' : 'school-donut-sector'} />} />
          <Tooltip trigger={trigger} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--ink)' }}
            formatter={(value) => format(Number(value))} />
        </PieChart>
      </ChartPlot>
      <div className="school-donut-kpi">
        <strong>{fees.percent === null ? '—' : decimal(fees.percent) + '%'}</strong>
        <span>{t('collected')}</span>
      </div>
      {!overPlot && active && <div role="tooltip" className="school-donut-tooltip" style={tooltipStyle}>{active.label} · {format(active.count)}</div>}
    </div>
    <div className="school-fee-options">{slices.map(({ key, fill, count, label }) =>
      <button type="button" key={key} aria-pressed={selected === key}
        onPointerEnter={(event) => { if (event.pointerType !== 'touch') setPreview(key) }} onPointerLeave={() => setPreview(undefined)}
        onFocus={() => setPreview(key)} onBlur={() => setPreview(undefined)} onClick={() => toggle(key)}>
        <i style={{ background: fill }} /><strong>{number(count)}</strong><span>{label}</span>
      </button>)}</div>
    <p className="hc-caption school-fee-amount">{t('collected')} {money(fees.collected)} · {t('outstanding')} {money(fees.outstanding)}</p>
  </Card>
}

export function OverviewAnalytics({ data, school }: { data: SchoolDashboard; school: ReturnType<typeof demoSchoolData> }) {
  const { t, number, date, decimal, money, locale } = useCopy()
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
  const ceiling = (values: number[], increment: number) => Math.max(increment, Math.ceil(Math.max(...values) / increment) * increment)
  const gender = [{ label: t('boys'), color: blue }, { label: t('girls'), color: green }]
  const feeLegend = [{ label: t('collected'), color: blue }, { label: t('outstanding'), color: gold }]
  const history = sampleFeeHistory(data.fees)
  const compact = new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', { notation: 'compact' })
  return <section className="school-analytics" aria-label={t('schoolAnalytics')}>
    <div className="school-analytics-row school-analytics-attendance">
      <AttendanceAnalytics data={data} />
      <Card className="school-rechart"><ChartTitle title={t('attendanceByClass')} icon={School} />
        <Columns title={t('attendanceByClass')} max={100} format={(value) => number(Math.round(value)) + '%'}
          columns={groups.map(([grade, { present, male, female }]) => {
            const value = 100 * present / (male + female)
            return { label: number(grade), bars: [{ value, label: t('presentIncludingLate'), color: value < 90 ? gold : blue }] }
          })} /></Card>
    </div>
    <div className="school-analytics-row school-analytics-finance">
      <Card className="school-rechart"><div className="school-chart-heading"><ChartTitle title={t('feeCollection')} icon={Wallet} /><Legend items={feeLegend} /></div>
        <Columns title={t('feeCollection')} max={ceiling(history.flatMap(({ collected, outstanding }) => [collected, outstanding]), 100000)} format={money} axisFormat={(value) => compact.format(value)}
          columns={history.map((month) => ({ label: date(month.date, { month: 'short' }), bars: [
            { ...feeLegend[0]!, value: month.collected }, { ...feeLegend[1]!, value: month.outstanding },
          ] }))} /></Card>
      <FeeStatus data={data} school={school} />
    </div>
    <div className="school-analytics-row school-analytics-academics">
      <Card className="school-rechart"><div className="school-chart-heading"><ChartTitle title={t('studentsByClass')} icon={GraduationCap} /><Legend items={gender} /></div>
        <Columns title={t('studentsByClass')} max={ceiling(groups.map(([, group]) => group.male + group.female), 40)} format={number} stacked
          columns={groups.map(([grade, group]) => ({ label: number(grade), bars: [
            { ...gender[0]!, value: group.male }, { ...gender[1]!, value: group.female },
          ] }))} /></Card>
      <Card className="school-rechart"><ChartTitle title={t('averageScoreByClass')} icon={ChartNoAxesCombined} />
        <Columns title={t('averageScoreByClass')} max={100} horizontal format={(value) => decimal(value) + '%'}
          axisFormat={(value) => number(value) + '%'}
          columns={groups.map(([grade, { male, female, marks }]) => {
            const count = male + female
            const value = marks / count
            return {
              label: t('class') + ' ' + number(grade),
              bars: [{ value, label: t('performanceAverage'), color: gold }],
              detail: t('classScoreDetails', { grade: number(grade), count: number(count), score: decimal(value) + '%' }),
            }
          })} /></Card>
      <Card className="school-rechart"><ChartTitle title={t('gradeDistribution')} icon={ClipboardList} />
        <Columns title={t('gradeDistribution')} max={ceiling(distribution, 40)} format={number}
          columns={bands.map(({ label }, index) => ({ label, bars: [{ label: t('students'), value: distribution[index]!, color: sky }] }))} /></Card>
    </div>
  </section>
}
