import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router'
import { demoSchools } from '../adapters/school-dashboard'
import type { DemoSchool } from '../adapters/school-dashboard'
import { adminNavigation, adminPath } from '../modules/school-admin/navigation'
import { platformBrand } from '../platform/brand'
import { LocaleContext, useCopy } from '../shared/i18n/i18n'
import { WorkspaceShell } from '../shared/layout/WorkspaceShell'
import { Feedback } from '../shared/ui/Primitives'
import type { Locale } from '../shared/messages'

const SchoolAdmin = lazy(() => import('../modules/school-admin/SchoolAdmin'))
const Showcase = lazy(() => import('./showcase/Showcase'))
const queryClient = new QueryClient()

function RouteFallback() {
  const { t } = useCopy()
  return <Feedback status="loading" title={t('Loading the demo…', 'ডেমো লোড হচ্ছে…')} />
}

function MissingPage() {
  const { t } = useCopy()
  return <main className="hc-missing">
    <h1>{t('Page unavailable', 'পৃষ্ঠাটি পাওয়া যায়নি')}</h1>
    <Link className="hc-button hc-button-secondary" to={adminPath}>{t('Back to overview', 'সংক্ষিপ্তসারে ফিরুন')}</Link>
  </main>
}

export function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const [school, setSchool] = useState<DemoSchool>(demoSchools[0])
  const [accents, setAccents] = useState<Record<string, string>>({})
  const accent = accents[school.id] ?? ''
  const themedSchool = accent ? { ...school, colors: { ...school.colors, accent } } : school

  useEffect(() => { document.documentElement.lang = locale }, [locale])

  return <QueryClientProvider client={queryClient}>
    <LocaleContext.Provider value={{ locale, toggle: () => setLocale((value) => value === 'en' ? 'bn' : 'en') }}>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to={adminPath} replace />} />
            <Route path="/showcase" element={<Showcase />} />
              <Route path={adminPath} element={<WorkspaceShell base={adminPath} brand={platformBrand} school={themedSchool} schools={demoSchools}
                onSchoolChange={(id) => setSchool(demoSchools.find((candidate) => candidate.id === id) ?? demoSchools[0])}
                navigation={adminNavigation}><Outlet /></WorkspaceShell>}>
              <Route index element={<SchoolAdmin schoolId={school.id} />} />
                <Route path=":module" element={<SchoolAdmin schoolId={school.id}
                  theme={{ accent, change: (color) => setAccents((values) => ({ ...values, [school.id]: color })) }} />} />
            </Route>
            <Route path="*" element={<MissingPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LocaleContext.Provider>
  </QueryClientProvider>
}
