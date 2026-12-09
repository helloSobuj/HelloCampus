import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { academicService } from '../../adapters/academic-dashboard'
import { academicRoles } from '../../core/academic-dashboard'
import type { AcademicAction, AcademicContext } from '../../core/academic-dashboard'
import { dashboardKey } from '../../core/workspace'
import type { TranslationKey } from '../../shared/i18n/resources'
import { Icon } from '../../shared/ui/Icon'
import { Button, Feedback } from '../../shared/ui/Primitives'
import { AcademicHeader, useAcademicCopy } from './AcademicCommon'
import type { AcademicHref } from './AcademicCommon'
import { ClassTeacher } from './ClassTeacher'
import { Principal } from './Principal'
import { Teacher } from './Teacher'
import { academicNavigation } from './navigation'
import './academic.css'

const saved = {
  'roll-call': 'attendanceSaved', 'review-task': 'demoReviewComplete', approve: 'approvalSaved',
  leave: 'leaveSaved', draft: 'draftSaved',
} satisfies Record<AcademicAction['kind'], TranslationKey>

export default function AcademicDashboard({ context, href, module }: {
  context: AcademicContext; href: AcademicHref; module?: string
}) {
  const copy = useAcademicCopy()
  const client = useQueryClient()
  const key = dashboardKey(context)
  const query = useQuery({ queryKey: key, queryFn: ({ signal }) => academicService.load(context, signal), retry: false })
  const mutation = useMutation({
    mutationFn: async (action: AcademicAction) => {
      await academicService.apply(context, action)
      return saved[action.kind]
    },
    onSuccess: () => client.invalidateQueries({
      queryKey: key.slice(0, 3),
      predicate: (candidate) => academicRoles.some((role) => role === candidate.queryKey[3]),
    }),
  })
  if (query.isPending) return <Feedback status="loading" title={copy.t('loadingTheDemo')} />
  if (query.isError) return <Feedback status="error" title={copy.t('academicLoadFailed')}
    action={<Button onClick={() => void query.refetch()}>{copy.t('tryAgain')}</Button>} />

  const data = query.data
  const entry = academicNavigation[data.role].modules.find(({ id }) => id === module)
  const command = (action: AcademicAction) => mutation.mutateAsync(action).then(() => true, () => false)
  const renderModule = !module || (entry && module !== 'academics')
  return <div className={'academic-dashboard academic-' + data.role}>
    {module && <>
      <Link className="academic-link" to={href('')}><Icon name="arrow" />{copy.t('backToOverview')}</Link>
      <AcademicHeader title={entry?.label ?? 'moduleUnavailable'} school={data.schoolName} date={data.date} />
    </>}
    {mutation.isSuccess && <Feedback status="success" title={copy.t(mutation.data)} />}
    {!renderModule ? <Feedback status="empty" title={copy.t(entry ? 'academicModulePreview' : 'moduleUnavailable')}
      detail={entry ? copy.t('academicModulePreviewDetail') : undefined} />
      : data.role === 'principal' ? <Principal key={module ?? 'overview'} data={data} href={href} command={command} module={module} />
      : data.role === 'teacher' ? <Teacher key={module ?? 'overview'} data={data} href={href} command={command} module={module} />
      : <ClassTeacher key={module ?? 'overview'} data={data} href={href} command={command} module={module} />}
  </div>
}
