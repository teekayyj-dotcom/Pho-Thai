import { Suspense } from 'react'
import { Navigate, Route, Routes, useParams } from 'react-router-dom'

import { AboutPage } from '@/pages/AboutPage'
import { GatePage } from '@/pages/GatePage'
import { HomePage } from '@/pages/HomePage'
import { LangLayout } from '@/pages/LangLayout'

/** Unknown page under a language → that language's home. */
function LangHomeRedirect() {
  const { lang } = useParams()
  return <Navigate to={`/${lang ?? ''}`} replace />
}

/** Routes (architecture §4.1). The URL language (/en, /th, /vi) is the source of truth on a page. */
export default function App() {
  return (
    <Suspense fallback={<div className="min-h-svh" />}>
      <Routes>
        <Route path="/" element={<GatePage />} />
        <Route path=":lang" element={<LangLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<LangHomeRedirect />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
