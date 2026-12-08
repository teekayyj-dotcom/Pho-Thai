import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { scrollToY } from '@/hooks/useLenis'
import { chooseLanguage, type AppLanguage } from '@/i18n'
import { ScrollTrigger } from '@/lib/gsap'

import { anchorScrollTop, captureScrollAnchor } from './scrollAnchor'

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

/** Replace the `/:lang` prefix of a path. */
export function withLanguage(pathname: string, lng: AppLanguage): string {
  return /^\/(en|th|vi)(?=\/|$)/u.test(pathname) ? pathname.replace(/^\/(en|th|vi)/u, `/${lng}`) : `/${lng}`
}

/**
 * Switch language from anywhere on the page and stay on the same chapter:
 * remember position → change language + URL → fonts ready → ScrollTrigger.refresh() → restore.
 */
export function useSwitchLanguage() {
  const navigate = useNavigate()
  const location = useLocation()

  return useCallback(
    async (lng: AppLanguage) => {
      const anchor = captureScrollAnchor()
      await chooseLanguage(lng)
      navigate(
        { pathname: withLanguage(location.pathname, lng), search: location.search, hash: location.hash },
        { replace: true, preventScrollReset: true },
      )
      await document.fonts.ready
      await nextFrame()
      ScrollTrigger.refresh()
      if (anchor) {
        const y = anchorScrollTop(anchor)
        if (y !== null) scrollToY(y)
      }
    },
    [navigate, location.pathname, location.search, location.hash],
  )
}
