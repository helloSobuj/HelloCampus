import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { demoSchools, schoolDashboardService } from '../../adapters/school-dashboard'
import { schoolAdminWorkspace } from '../../adapters/demo-workspaces'
import type { DemoState } from '../../core/school-dashboard'
import { dashboardKey } from '../../core/workspace'
import { AttendanceAnalytics, FeeAnalytics } from '../../modules/school-admin/Analytics'
import { adminPath } from '../../modules/school-admin/navigation'
import { platformBrand } from '../../platform/brand'
import { DataTable } from '../../shared/data-display/DataDisplay'
import { translate, useCopy } from '../../shared/i18n/i18n'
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
  const { t, number } = useCopy()
  const context = schoolAdminWorkspace(school.id)

  const data = useQuery({
    queryKey: [...dashboardKey(context), 'showcase', state],
    queryFn: ({ signal }) => schoolDashboardService.load(context, signal, state),
    retry: false,
    gcTime: 0,
  })

  const states = {
    ready: t('success'), loading: t('loading'),
    empty: t('empty'), error: t('error'),
  } satisfies Record<DemoState, string>
  const options = Object.keys(states) as DemoState[]
  const records = [
    { id: 'active', label: t('activeSections'), count: data.data?.sections ?? 0 },
    { id: 'review', label: t('admissionsToReview'), count: data.data?.admissions ?? 0 },
  ].filter((record) => record.label.toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase()))

  return <main className="hc-showcase" style={schoolTheme({ ...school.colors, ...(applied ? { accent: applied } : {}) }) as CSSProperties}>
    <header className="hc-showcase-header">
      <Link to={adminPath}><img src={platformBrand.logo} alt={platformBrand.name} width="146" /></Link>
      <Link className="hc-button hc-button-secondary" to={adminPath}>{t('schoolAdminOverview')}</Link>
      <LanguageButton />
    </header>
    <h1>{t('componentShowcase')}</h1>
    <div className="hc-showcase-grid">
      <Card>
        <CardHeader title={t('themeAndTypography')} />
        <div className="hc-showcase-row">
          {demoSchools.map((item) => <Button key={item.id} variant={school.id === item.id ? 'primary' : 'secondary'} aria-pressed={school.id === item.id}
            onClick={() => { setSchool(item); if (item.id !== school.id) setApplied('') }}>{t(item.name)}</Button>)}
        </div>
        <ThemeAccentForm key={school.id} value={applied} onChange={setApplied} />
        <p lang="en">{translate('en', 'typographyExample')}</p><p lang="bn">{translate('bn', 'typographyExample')}</p>
      </Card>
      <Card>
        <CardHeader title={t('actionsAndOverlays')} />
        <div className="hc-showcase-row">
          <Button variant="primary" onClick={() => setOverlay('dialog')}>{t('openDialog')}</Button>
          <Button onClick={() => setOverlay('sheet')}>{t('openSheet')}</Button>
          <Button variant="quiet" disabled>{t('disabledAction')}</Button>
        </div>
        <div className="hc-showcase-row"><Badge tone="success">{t('confirmed')}</Badge><Badge tone="warning">{t('pending')}</Badge><Badge tone="error">{t('failed')}</Badge></div>
      </Card>
      <Card className="hc-showcase-wide">
        <CardHeader title={t('dataAndFeedback')} action={<Select label={t('demoDataState')} value={state}
          onChange={(event) => { const selected = options.find((option) => option === event.target.value); if (selected) setState(selected) }}>
          {options.map((option) => <option value={option} key={option}>{states[option]}</option>)}
        </Select>} />
        {data.isPending && <Feedback status="loading" title={t('loadingSchoolData')} />}
        {data.isError && <Feedback status="error" title={t('schoolDataCouldNotLoad')}
          action={<Button onClick={() => setState('ready')}>{t('tryAgain')}</Button>} />}
        {data.isSuccess && !data.data && <Feedback status="empty" title={t('noSchoolData')} />}
        {data.data && <>
          <Feedback status="success" title={t('schoolDataLoaded')} />
          <Field type="search" label={t('filterTableRows')} value={filter} onChange={(event) => setFilter(event.target.value)} />
          {records.length ? <DataTable caption={t('schoolSummary')} columns={[t('metric'), t('count')]}
            rows={records.map(({ id, label, count }) => ({ id, values: [label, number(count)] }))} />
            : <Feedback status="empty" title={t('noMatchingRows')} />}
        </>}
      </Card>
      {data.data && <><AttendanceAnalytics data={data.data} /><FeeAnalytics data={data.data} /></>}
    </div>
    {overlay && <Dialog variant={overlay} title={overlay === 'sheet' ? t('exampleSheet') : t('exampleDialog')} onClose={() => setOverlay(null)}>
      <p className="hc-caption">{t('pressEscapeOrUseCloseToReturn')}</p>
    </Dialog>}
  </main>
}
