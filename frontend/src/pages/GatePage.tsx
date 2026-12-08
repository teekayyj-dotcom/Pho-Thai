import { Navigate, useNavigate } from 'react-router-dom'

import { LanguageGate } from '@/features/language-gate'
import { getSessionLanguage } from '@/i18n'

/** `/` — a stored choice redirects to `/<lang>`; otherwise the first-visit language gate. */
export function GatePage() {
  const navigate = useNavigate()
  const stored = getSessionLanguage()
  if (stored) return <Navigate to={`/${stored}`} replace />
  return <LanguageGate onChosen={(lng) => navigate(`/${lng}`, { replace: true })} />
}
