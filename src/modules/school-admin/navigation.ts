import type { Localized } from '../../shared/i18n/i18n'
import type { IconName } from '../../shared/ui/Icon'

export const adminPath = '/demo/school-admin'

type Destination = { id: string; label: Localized; icon: IconName }

export const workspace = [
  { id: '', label: ['Overview', 'এক নজরে'], icon: 'grid' },
  { id: 'students', label: ['Students', 'শিক্ষার্থী'], icon: 'student' },
  { id: 'teachers', label: ['Teachers', 'শিক্ষক'], icon: 'users' },
  { id: 'admissions', label: ['Admissions', 'ভর্তি'], icon: 'clipboard' },
] as const satisfies readonly Destination[]

export const operations = [
  { id: 'attendance', label: ['Attendance', 'উপস্থিতি'], icon: 'attendance' },
  { id: 'fees', label: ['Fees & accounts', 'ফি ও হিসাব'], icon: 'wallet' },
  { id: 'academics', label: ['Academics', 'শিক্ষা কার্যক্রম'], icon: 'book' },
  { id: 'notices', label: ['Notices', 'নোটিশ'], icon: 'megaphone' },
] as const satisfies readonly Destination[]

export const additional = [
  { id: 'calendar', label: ['Calendar', 'ক্যালেন্ডার'], icon: 'calendar' },
  { id: 'library', label: ['Library', 'গ্রন্থাগার'], icon: 'book' },
  { id: 'activity', label: ['Recent activity', 'সাম্প্রতিক কার্যক্রম'], icon: 'clipboard' },
  { id: 'settings', label: ['Settings', 'সেটিংস'], icon: 'settings' },
] as const satisfies readonly Destination[]

export const adminNavigation = {
  groups: [
    { label: ['Workspace', 'কর্মক্ষেত্র'] as const, items: workspace },
    { label: ['School operations', 'বিদ্যালয় পরিচালনা'] as const, items: operations },
  ],
  footer: additional[3],
  modules: [...workspace.slice(1), ...operations, ...additional],
  mobile: [
    { ...workspace[0], label: ['Home', 'হোম'] as const },
    workspace[1], operations[0], { ...operations[1], label: ['Fees', 'ফি'] as const },
  ],
}
