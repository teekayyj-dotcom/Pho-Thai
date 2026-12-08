import type { AppLanguage } from '@/i18n'

/**
 * Self-names in lockup order (English · ภาษาไทย · Tiếng Việt). Each label is written in its own
 * language — the one allowed exception to "no hard-coded UI strings" (CLAUDE.md §5).
 */
export const LANGUAGE_OPTIONS: readonly { lng: AppLanguage; label: string; code: string; prompt: string; hello: string }[] = [
  { lng: 'en', label: 'English', code: 'EN', prompt: 'Choose your language', hello: 'Hello' },
  { lng: 'th', label: 'ภาษาไทย', code: 'TH', prompt: 'เลือกภาษา', hello: 'สวัสดี' },
  { lng: 'vi', label: 'Tiếng Việt', code: 'VI', prompt: 'Chọn ngôn ngữ', hello: 'Xin chào' },
]
