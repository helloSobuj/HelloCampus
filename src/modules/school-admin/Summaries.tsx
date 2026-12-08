import { attendance, feeTotals } from '../../core/school-dashboard'
import type { SchoolDashboard } from '../../core/school-dashboard'
import { MetricCard } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { Icon } from '../../shared/ui/Icon'
import { adminPath } from './navigation'

function CampusDrawing() {
  return <svg className="campus-drawing" viewBox="0 0 590 190" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1">
      <path opacity=".45" d="M20 164h560M20 146h560M20 128h560M20 110h560M20 92h560M20 74h560M20 56h560M20 38h560M20 20h560M59 0v190M77 0v190M95 0v190M113 0v190M131 0v190M149 0v190M167 0v190M185 0v190M203 0v190M221 0v190M239 0v190M257 0v190M275 0v190M293 0v190M311 0v190M329 0v190M347 0v190M365 0v190M383 0v190M401 0v190M419 0v190M437 0v190M455 0v190M473 0v190M491 0v190M509 0v190M527 0v190M545 0v190M563 0v190" />
      <path d="M38 190v-38h81v-38h87V87h49V67h37V52h20V36h15V22h124v14h15v16h21v15h37v20h49v103M25 177h555M119 118h88m0-26h49m0-20h36m0-15h195m0 15h37m0 20h49M128 190v-48a12 12 0 0 1 24 0v48m9 0v-48a12 12 0 0 1 24 0v48m35 0v-68a13 13 0 0 1 26 0v68m17 0v-73a15 15 0 0 1 30 0v73m195 0v-73a15 15 0 0 1 30 0v73m15 0v-68a13 13 0 0 1 26 0v68" />
      <path d="M314 190v-70a76 76 0 0 1 152 0v70m-141 0v-70a65 65 0 0 1 130 0v70m-118 0v-70a53 53 0 0 1 106 0v70m-94 0v-70a41 41 0 0 1 82 0v70M323 22a87 87 0 0 1 135 0m-82-3h28M390 4v15m-8-7h16m-9 21a5 5 0 1 0 0 10 5 5 0 0 0 0-10M83 86v18m-9-9h18m437-78v18m-9-9h18" />
    </g>
  </svg>
}

export function AttendanceHero({ data }: { data: SchoolDashboard }) {
  const { t, number, decimal } = useCopy()
  const current = attendance(data.today)
  const previous = attendance(data.priorDay)
  const delta = current === null || previous === null ? null : current - previous
  const cells = [
    [t('Present', 'উপস্থিত'), data.today.present],
    [t('Late', 'বিলম্বে'), data.today.late],
    [t('Absent', 'অনুপস্থিত'), data.today.absent],
  ] as const

  return <section className="attendance-hero" aria-labelledby="attendance-today">
    <CampusDrawing />
    <div className="attendance-hero-copy">
      <h2 id="attendance-today"><Icon name="attendance" />{t('Today’s attendance', 'আজকের উপস্থিতি')}</h2>
      <strong className="hero-value hc-number">{current === null ? '—' : decimal(current) + '%'}</strong>
      {delta !== null && <p><span className="hero-change"><Icon name="trend" size={14} />{delta >= 0 ? '+' : ''}{decimal(delta)} {t('pp', 'পয়েন্ট')}</span>{t('vs previous school day', 'আগের স্কুল দিনের তুলনায়')}</p>}
    </div>
    <dl className="hero-counts">{cells.map(([label, count]) => <div key={label}><dt>{label}</dt><dd className="hc-number">{number(count)}</dd></div>)}</dl>
  </section>
}

export function SchoolMetrics({ data }: { data: SchoolDashboard }) {
  const { t, number, decimal, money } = useCopy()
  const fees = feeTotals(data.fees)
  const students = data.today.present + data.today.late + data.today.absent
  return <section className="dashboard-metrics" aria-label={t('School metrics', 'বিদ্যালয়ের পরিসংখ্যান')}>
    <MetricCard title={t('Students', 'শিক্ষার্থী')} value={number(students)} caption={t('Across ' + number(data.sections) + ' sections', number(data.sections) + 'টি শাখায়')} icon="student" tone="green" to={adminPath + '/students'} />
    <MetricCard title={t('Teachers', 'শিক্ষক')} value={number(data.teachers)} caption={t(number(data.onCampus) + ' on campus today', 'আজ ক্যাম্পাসে ' + number(data.onCampus) + ' জন')} icon="users" tone="blue" to={adminPath + '/teachers'} />
    <MetricCard title={t('Fees collected', 'আদায় করা ফি')} value={money(fees.collected)} caption={<><b>{fees.percent === null ? '—' : decimal(fees.percent) + '%'}</b> {t('of December dues', 'ডিসেম্বরের ধার্যের')}</>} icon="wallet" tone="amber" to={adminPath + '/fees'} />
    <MetricCard title={t('Admissions', 'ভর্তি')} value={number(data.admissions)} caption={t('Applications to review', 'পর্যালোচনার অপেক্ষায় আবেদন')} icon="clipboard" tone="purple" to={adminPath + '/admissions'} />
  </section>
}
