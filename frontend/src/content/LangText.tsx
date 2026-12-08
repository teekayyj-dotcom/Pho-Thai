import { parseLangRuns } from '@/lib/text'

/** Renders a locale string, giving `<vi>…</vi>` runs a `lang="vi"` span (CLAUDE.md §5). */
export function LangText({ text }: { text: string }) {
  return (
    <>
      {parseLangRuns(text).map((run, i) =>
        run.lang ? (
          <span key={i} lang={run.lang}>
            {run.text}
          </span>
        ) : (
          run.text
        ),
      )}
    </>
  )
}
