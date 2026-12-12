import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useCopy } from '../i18n/i18n'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { Select } from '../ui/Primitives'

type Tone = 'green' | 'blue' | 'amber' | 'purple'

export function IconChip({ icon, tone = 'green' }: { icon: IconName; tone?: Tone }) {
  return <span className={'hc-chip hc-chip-' + tone}><Icon name={icon} size={17} /></span>
}

export function MetricCard({ title, value, caption, icon, tone, to }: {
  title: string; value: string; caption: ReactNode; icon: IconName; tone: Tone; to?: string
}) {
  const content = <>
    <span className="hc-metric-name"><IconChip icon={icon} tone={tone} />{title}</span>
    <strong className="hc-metric-value hc-number">{value}</strong>
    <span className="hc-caption">{caption}</span>
  </>
  return to ? <Link className="hc-metric" to={to}>{content}</Link> : <div className="hc-metric">{content}</div>
}

export function DataTable({ caption, columns, rows, hideCaption = false }: { caption: string; columns: string[]; rows: { id: string; values: ReactNode[] }[]; hideCaption?: boolean }) {
  return <div className="hc-table-wrap"><table className="hc-table">
    <caption className={hideCaption ? 'hc-visually-hidden' : undefined}>{caption}</caption>
    <thead><tr>{columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
    <tbody>{rows.map(({ id, values }) => <tr key={id}>{values.map((value, index) =>
      index === 0 ? <th scope="row" key={index}>{value}</th> : <td key={index} data-label={columns[index] ?? ''}>{value}</td>,
    )}</tr>)}</tbody>
  </table></div>
}

type Point = { id: string; label: string; value: number }

export function TrendChart({ points, series, averageLabel, scale, inspectPlot = false }: {
  points: Point[]; series: string; averageLabel: string; inspectPlot?: boolean
  scale?: { min: number; max: number; format: (value: number) => string }
}) {
  const gradient = useId()
  const [selection, setSelection] = useState<string>()
  const [preview, setPreview] = useState<string>()
  const { t, number, decimal } = useCopy()
  const format = scale?.format ?? ((value: number) => decimal(value) + '%')
  if (!points.length) return <p className="hc-caption">{t(scale ? 'noMatchingRows' : 'noAttendanceRecordsForThisPeriod')}</p>

  const active = points.find((point) => point.id === (preview ?? selection)) ?? points[points.length - 1]!
  const lowest = Math.min(...points.map((point) => point.value))
  const min = scale?.min ?? Math.min(85, Math.floor(lowest / 5) * 5)
  const max = scale?.max ?? 100
  const average = points.reduce((sum, point) => sum + point.value, 0) / points.length
  const y = (value: number) => 126 * (max - value) / (max - min)
  const step = 700 / points.length
  const xy = points.map(({ value }, index) => ({ x: step * (index + 0.5), y: y(value) }))
  const first = xy[0]!
  const last = xy[xy.length - 1]!
  const marker = xy[points.indexOf(active)]!
  const path = xy.slice(1).reduce((line, point, index) => {
    const previous = xy[index]!
    const midpoint = (previous.x + point.x) / 2
    return line + ' C ' + midpoint + ' ' + previous.y + ' ' + midpoint + ' ' + point.y + ' ' + point.x + ' ' + point.y
  }, 'M ' + first.x + ' ' + first.y)
  const ticks = [max, max - (max - min) / 3, max - 2 * (max - min) / 3, min]

  return <figure className="hc-trend">
    <div className="hc-chart-grid">
      <div className="hc-chart-axis" aria-hidden="true">{ticks.map((tick) => <span key={tick}>{scale ? number(tick) : number(Math.round(tick)) + '%'}</span>)}</div>
      <div className="hc-plot">
        <svg viewBox="0 0 700 126" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id={gradient} x2="0" y2="1"><stop stopColor="var(--series)" stopOpacity=".22" /><stop offset="1" stopColor="var(--series)" stopOpacity=".01" /></linearGradient></defs>
          {[0, 42, 84, 126].map((height) => <path key={height} d={'M0 ' + height + 'H700'} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)}
          <path d={path + ' L ' + last.x + ' 126 H ' + first.x + ' Z'} fill={'url(#' + gradient + ')'} />
          <path d={'M0 ' + y(average) + 'H700'} stroke="var(--muted)" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
          <path d={path} stroke="var(--series)" strokeWidth="2.8" fill="none" vectorEffect="non-scaling-stroke" />
          <path d={'M' + marker.x + ' ' + marker.y + 'V126'} stroke="var(--series)" opacity=".5" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
          {inspectPlot && points.map(({ id }, index) => <rect key={id} x={index * step} y="0" width={step} height="126"
            className="hc-chart-inspector" fill="transparent" onPointerEnter={(event) => { if (event.pointerType !== 'touch') setPreview(id) }}
            onPointerLeave={() => setPreview(undefined)} onClick={() => { setPreview(undefined); setSelection(id) }} />)}
        </svg>
        <span aria-hidden="true" className="hc-chart-marker" style={{ left: marker.x / 7 + '%', top: marker.y / 1.26 + '%' }}>{!inspectPlot && <b>{format(active.value)}</b>}</span>
        {inspectPlot && (preview || selection) && <span role="tooltip" className="hc-chart-plot-tooltip school-chart-tooltip"
          style={{ left: 'clamp(min(50%, 7rem), ' + marker.x / 7 + '%, max(50%, calc(100% - 7rem)))' }}>{active.label} ? {format(active.value)}</span>}
      </div>
      <div className="hc-chart-dates" style={{ gridTemplateColumns: 'repeat(' + points.length + ', minmax(0, 1fr))' }}>
        {points.map((point) => <button type="button" key={point.id} aria-pressed={active.id === point.id}
          aria-label={point.label + ', ' + format(point.value)} onFocus={inspectPlot ? () => setPreview(point.id) : undefined}
          onBlur={inspectPlot ? () => setPreview(undefined) : undefined} onClick={() => setSelection(point.id)}>{point.label}</button>)}
      </div>
      <div className="hc-chart-dates-mobile" aria-hidden="true"><span>{points[0]?.label}</span><span>{points[Math.floor(points.length / 2)]?.label}</span><span>{points.at(-1)?.label}</span></div>
    </div>
    <figcaption className="hc-chart-footer">
      <div className="hc-chart-legend"><span><i />{series}</span><span><i />{averageLabel}</span></div>
      <details className="hc-chart-details">
        <summary>{t('chartData')}</summary>
        <p className="hc-caption">{averageLabel} Â· {scale ? decimal(average) : format(average)}</p>
        <div className="hc-chart-day-picker"><Select label={t('highlightDate')} value={active.id} onChange={(event) => setSelection(event.target.value)}>
          {points.map((point) => <option value={point.id} key={point.id}>{point.label} Â· {format(point.value)}</option>)}
        </Select></div>
        <DataTable caption={series} columns={[t('date'), series]}
          rows={points.map((point) => ({ id: point.id, values: [point.label, format(point.value)] }))} />
      </details>
    </figcaption>
  </figure>
}

export function DistributionList({ rows, total }: {
  rows: { id: string; label: string; count: number; value: string; detail?: string }[]; total: number
}) {
  return <dl className="hc-distribution">{rows.map(({ id, label, count, value, detail }) => <div key={id}>
    <dt>{label}</dt><dd>{value}</dd>
    <dd aria-hidden="true" className="hc-distribution-track"><span style={{ width: (total > 0 ? 100 * count / total : 0) + '%' }} /></dd>
    {detail && <dd className="hc-caption">{detail}</dd>}
  </div>)}</dl>
}

export function DonutSummary({ percent, label, legend, total }: { percent: number | null; label: string; legend: { label: string; value: string }[]; total: { label: string; value: string } }) {
  const { decimal } = useCopy()
  return <>
    <div className="hc-donut-body">
      <div className="hc-donut" style={{ background: percent === null ? 'var(--line)' : 'conic-gradient(var(--series) ' + percent + '%, var(--series-other) 0)' }}>
        <div><strong className="hc-number">{percent === null ? 'â€”' : decimal(percent) + '%'}</strong><span>{label}</span></div>
      </div>
      <dl className="hc-donut-legend">{legend.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
    </div>
    <div className="hc-total"><span>{total.label}</span><strong>{total.value}</strong></div>
  </>
}

