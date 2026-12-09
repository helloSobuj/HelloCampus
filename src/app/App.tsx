import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { demoSchools } from '../adapters/school-dashboard'
import { LocaleContext, useCopy } from '../shared/i18n/i18n'
import type { Locale } from '../shared/i18n/resources'
import { Feedback } from '../shared/ui/Primitives'
import { adminPath, ProviderRoute, SchoolRoute } from './Workspaces'

const Showcase = lazy(() => import('./showcase/Showcase'))
const queryClient = new QueryClient()

function RouteFallback() {
  const { t } = useCopy()
  return <Feedback status="loading" title={t('loadingTheDemo')} />
}

function MissingPage() {
  const { t } = useCopy()
  return <main className="hc-missing">
    <h1>{t('pageUnavailable')}</h1>
    <Link className="hc-button hc-button-secondary" to={adminPath}>{t('backToOverview')}</Link>
  </main>
}

export function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const [preferredTenant, selectTenant] = useState<string>(demoSchools[0].id)
  const [accents, setAccents] = useState<Record<string, string>>({})

  useEffect(() => { document.documentElement.lang = locale }, [locale])

  return <QueryClientProvider client={queryClient}>
    <LocaleContext.Provider value={{ locale, toggle: () => setLocale((value) => value === 'en' ? 'bn' : 'en') }}>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to={adminPath} replace />} />
            <Route path="/showcase" element={<Showcase />} />
            <Route path="/superadmin/:module?" element={<ProviderRoute preferredTenant={preferredTenant} />} />
            <Route path="/demo/:role/:module?" element={<SchoolRoute preferredTenant={preferredTenant} selectTenant={selectTenant}
              accents={accents} setAccent={(id, accent) => setAccents((values) => ({ ...values, [id]: accent }))} />} />
            <Route path="*" element={<MissingPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </LocaleContext.Provider>
  </QueryClientProvider>
}
