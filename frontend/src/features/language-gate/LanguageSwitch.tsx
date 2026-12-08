import { useTranslation } from 'react-i18next'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { isAppLanguage } from '@/i18n'
import { cn } from '@/lib/utils'

import { LANGUAGE_OPTIONS } from './languages'
import { useSwitchLanguage } from './useSwitchLanguage'

/** Header switch: EN | TH | VI (shadcn ToggleGroup). Keeps the reader on the same chapter. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { t, i18n } = useTranslation()
  const switchLanguage = useSwitchLanguage()
  const current = i18n.resolvedLanguage

  return (
    <ToggleGroup
      type="single"
      value={current}
      spacing={0}
      size="sm"
      aria-label={t('nav.changeLanguage')}
      onValueChange={(v) => {
        if (isAppLanguage(v) && v !== current) void switchLanguage(v)
      }}
      className={cn('rounded-full bg-steam/60 p-0.5 ring-1 ring-ink/10 backdrop-blur-sm', className)}
    >
      {LANGUAGE_OPTIONS.map((o) => (
        <ToggleGroupItem
          key={o.lng}
          value={o.lng}
          aria-label={o.label}
          lang={o.lng}
          className="h-7 min-w-9 rounded-full! border-0 px-2.5 text-[0.7rem] font-semibold tracking-[0.08em] text-ink-soft hover:bg-paper-deep/70 hover:text-ink data-[state=on]:bg-copper-deep data-[state=on]:text-steam"
        >
          <span aria-hidden="true">{o.code}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
