import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { messages } from '../shared/messages'
import type { Locale } from '../shared/messages'

const ScaffoldScreen = lazy(() => import('./ScaffoldScreen'))
const queryClient = new QueryClient()

export function App() {
  const [locale, setLocale] = useState<Locale>('en')
  const nextLocale = locale === 'en' ? 'bn' : 'en'
  const copy = messages[locale]

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <QueryClientProvider client={queryClient}>
      <main className="scaffold">
        <div className="scaffold-panel w-full max-w-md">
          <div className="flex justify-end">
            <button className="language-button" lang={nextLocale} onClick={() => setLocale(nextLocale)} type="button">
              {messages[nextLocale].languageName}
            </button>
          </div>
          <BrowserRouter>
            <Suspense fallback={<p role="status">{copy.loading}</p>}>
              <Routes>
                <Route path="/" element={<ScaffoldScreen copy={copy} />} />
                <Route path="*" element={<h1>{copy.pageMissing}</h1>} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </div>
      </main>
    </QueryClientProvider>
  )
}
