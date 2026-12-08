import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom'

import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { scrollToY, useLenis } from '@/hooks/useLenis'
import { DEFAULT_LANGUAGE, getSessionLanguage, isAppLanguage } from '@/i18n'

/**
 * `/:lang/*` shell: keeps the URL language and i18next in sync (the URL wins), mounts smooth scroll,
 * and frames every page with the header and footer. Unknown language prefixes redirect.
 */
export function LangLayout() {
  const { lang } = useParams()
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const valid = isAppLanguage(lang)
  const subPath = pathname.replace(/^\/[^/]+/u, '')

  useLenis()

  useEffect(() => {
    if (valid && i18n.resolvedLanguage !== lang) void i18n.changeLanguage(lang)
  }, [valid, lang, i18n])

  // New page (not a language switch) → start at the top.
  useEffect(() => {
    scrollToY(0)
  }, [subPath])

  if (!valid) return <Navigate to={`/${getSessionLanguage() ?? DEFAULT_LANGUAGE}`} replace />

  return (
    <>
      <SiteHeader lang={lang} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
