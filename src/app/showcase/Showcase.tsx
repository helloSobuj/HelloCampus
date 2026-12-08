import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { demoSchools, schoolDashboardService } from '../../adapters/school-dashboard'
import type { DemoState } from '../../core/school-dashboard'
import { AttendanceAnalytics, FeeAnalytics } from '../../modules/school-admin/Analytics'
import { adminPath } from '../../modules/school-admin/navigation'
import { platformBrand } from '../../platform/brand'
import { DataTable } from '../../shared/data-display/DataDisplay'
import { useCopy } from '../../shared/i18n/i18n'
import { LanguageButton } from '../../shared/layout/WorkspaceShell'
import { schoolTheme } from '../../shared/theme/theme'
import { ThemeAccentForm } from '../../shared/theme/ThemeAccentForm'
import { Dialog } from '../../shared/ui/Dialog'
import { Badge, Button, Card, CardHeader, Feedback, Field, Select } from '../../shared/ui/Primitives'
import './showcase.css'

export default function Showcase() {
  const [school, setSchool] = useState<(typeof demoSchools)[number]>(demoSchools[0])
  const [state, setState] = useState<DemoState>('ready')
  const [applied, setApplied] = useState('')
  const [overlay, setOverlay] = useState<'dialog' | 'sheet' | null>(null)
  const [filter, setFilter] = useState('')
  const { t, localize, number } = useCopy()

  const data = useQuery({
    queryKey: ['showcase', school.id, state],
    queryFn: ({ signal }) => schoolDashboardService.load(school.id, state, signal),
    retry: false,
    gcTime: 0,
  })

  const states = {
    ready: t('Success', 'সফল'), loading: t('Loading', 'লোড হচ্ছে'),
    empty: t('Empty', 'খালি'), error: t('Error', 'ত্রুটি'),
  } satisfies Record<DemoState, string>
  const options = Object.keys(states) as DemoState[]
  const records = [
    { id: 'active', label: t('Active sections', 'সক্রিয় শাখা'), count: data.data?.sections ?? 0 },
    { id: 'review', label: t('Admissions to review', 'পর্যালোচনার অপেক্ষায় ভর্তি'), count: data.data?.admissions ?? 0 },
  ].filter((record) => record.label.toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase()))

  return <main className="hc-showcase" style={schoolTheme({ ...school.colors, ...(applied ? { accent: applied } : {}) }) as CSSProperties}>
    <header className="hc-showcase-header">
      <Link to={adminPath}><img src={platformBrand.logo} alt={platformBrand.name} width="146" /></Link>
      <Link className="hc-button hc-button-secondary" to={adminPath}>{t('School Admin overview', 'বিদ্যালয় প্রশাসকের সংক্ষিপ্তসার')}</Link>
      <LanguageButton />
    </header>
    <h1>{t('Component showcase', 'কম্পোনেন্ট প্রদর্শনী')}</h1>
    <div className="hc-showcase-grid">
      <Card>
        <CardHeader title={t('Theme and typography', 'থিম ও অক্ষরশৈলী')} />
        <div className="hc-showcase-row">
          {demoSchools.map((item) => <Button key={item.id} variant={school.id === item.id ? 'primary' : 'secondary'} aria-pressed={school.id === item.id}
            onClick={() => { setSchool(item); if (item.id !== school.id) setApplied('') }}>{localize(item.name)}</Button>)}
        </div>
        <ThemeAccentForm key={school.id} value={applied} onChange={setApplied} />
        <p lang="en">School overview · 1,248</p><p lang="bn">বিদ্যালয় এক নজরে · ১,২৪৮</p>
      </Card>
      <Card>
        <CardHeader title={t('Actions and overlays', 'অ্যাকশন ও ওভারলে')} />
        <div className="hc-showcase-row">
          <Button variant="primary" onClick={() => setOverlay('dialog')}>{t('Open dialog', 'ডায়ালগ খুলুন')}</Button>
          <Button onClick={() => setOverlay('sheet')}>{t('Open sheet', 'শিট খুলুন')}</Button>
          <Button variant="quiet" disabled>{t('Disabled action', 'নিষ্ক্রিয় অ্যাকশন')}</Button>
        </div>
        <div className="hc-showcase-row"><Badge tone="success">{t('Confirmed', 'নিশ্চিত')}</Badge><Badge tone="warning">{t('Pending', 'অপেক্ষায়')}</Badge><Badge tone="error">{t('Failed', 'ব্যর্থ')}</Badge></div>
      </Card>
      <Card className="hc-showcase-wide">
        <CardHeader title={t('Data and feedback', 'তথ্য ও প্রতিক্রিয়া')} action={<Select label={t('Demo data state', 'নমুনা তথ্যের অবস্থা')} value={state}
          onChange={(event) => { const selected = options.find((option) => option === event.target.value); if (selected) setState(selected) }}>
          {options.map((option) => <option value={option} key={option}>{states[option]}</option>)}
        </Select>} />
        {data.isPending && <Feedback status="loading" title={t('Loading school data…', 'বিদ্যালয়ের তথ্য লোড হচ্ছে…')} />}
        {data.isError && <Feedback status="error" title={t('School data could not load', 'বিদ্যালয়ের তথ্য লোড হয়নি')}
          action={<Button onClick={() => setState('ready')}>{t('Try again', 'আবার চেষ্টা করুন')}</Button>} />}
        {data.isSuccess && !data.data && <Feedback status="empty" title={t('No school data', 'বিদ্যালয়ের তথ্য নেই')} />}
        {data.data && <>
          <Feedback status="success" title={t('School data loaded', 'বিদ্যালয়ের তথ্য লোড হয়েছে')} />
          <Field type="search" label={t('Filter table rows', 'টেবিলের সারি ছাঁকুন')} value={filter} onChange={(event) => setFilter(event.target.value)} />
          {records.length ? <DataTable caption={t('School summary', 'বিদ্যালয়ের সংক্ষিপ্তসার')} columns={[t('Metric', 'সূচক'), t('Count', 'সংখ্যা')]}
            rows={records.map(({ id, label, count }) => ({ id, values: [label, number(count)] }))} />
            : <Feedback status="empty" title={t('No matching rows', 'মিলে যাওয়া সারি নেই')} />}
        </>}
      </Card>
      {data.data && <><AttendanceAnalytics data={data.data} /><FeeAnalytics data={data.data} /></>}
    </div>
    {overlay && <Dialog variant={overlay} title={overlay === 'sheet' ? t('Example sheet', 'নমুনা শিট') : t('Example dialog', 'নমুনা ডায়ালগ')} onClose={() => setOverlay(null)}>
      <p className="hc-caption">{t('Press Escape or use Close to return to the action that opened this panel.', 'যে অ্যাকশন থেকে প্যানেল খুলেছেন সেখানে ফিরতে Escape চাপুন অথবা বন্ধ করুন।')}</p>
    </Dialog>}
  </main>
}
