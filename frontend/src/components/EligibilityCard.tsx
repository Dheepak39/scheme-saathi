import { motion } from 'framer-motion'
import { ChevronDown, ExternalLink, MessageCircleQuestion } from 'lucide-react'
import { useState } from 'react'
import clsx from 'clsx'
import type { Lang, SchemeResult } from '../api'
import { StatusIcon, VerdictBadge } from './ui'

const RING: Record<SchemeResult['verdict'], string> = {
  eligible: 'ring-ok/25',
  not_eligible: 'ring-line',
  need_more_info: 'ring-ask/20',
}

export function EligibilityCard({ result, lang = 'en', defaultOpen }: { result: SchemeResult; lang?: Lang; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen ?? result.verdict !== 'not_eligible')
  const met = result.criteria.filter((c) => c.status === 'met').length

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx('rounded-2xl bg-white p-4 shadow-sm ring-1', RING[result.verdict])}>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-start justify-between gap-3 text-left">
        <div className="min-w-0">
          <p className="font-bold text-ink">{result.scheme_name[lang] || result.scheme_name.en}</p>
          {lang !== 'en' && <p className="text-xs text-ink-soft">{result.scheme_name.en}</p>}
          <p className="mt-1 text-sm text-ink-soft">{result.benefit[lang] || result.benefit.en}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <VerdictBadge verdict={result.verdict} />
          <span className="flex items-center gap-1 text-xs text-ink-soft">
            {met}/{result.criteria.length} rules met
            <ChevronDown className={clsx('h-3.5 w-3.5 transition', open && 'rotate-180')} />
          </span>
        </div>
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <ul className="space-y-2">
            {result.criteria.map((c) => (
              <li key={c.id} className="text-sm">
                <div className="flex items-start gap-2">
                  <StatusIcon status={c.status} className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="text-ink">
                    <span className="mr-1.5 font-mono text-[0.7rem] font-semibold text-ink-soft">{c.id}</span>
                    {c.text}
                  </span>
                </div>
                {c.any_of && (
                  <ul className="ml-6 mt-1.5 space-y-1 border-l border-line pl-3">
                    {c.any_of.map((sub) => (
                      <li key={sub.id} className="flex items-start gap-2 text-xs text-ink-soft">
                        <StatusIcon status={sub.status} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <span className="mr-1 font-mono font-semibold">{sub.id}</span>
                          {sub.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          {result.questions.length > 0 && (
            <div className="rounded-xl bg-ask-soft/60 p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ask">
                <MessageCircleQuestion className="h-3.5 w-3.5" /> Still needed
              </p>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink">
                {result.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          {result.verdict === 'eligible' && <p className="rounded-xl bg-ok-soft/60 p-3 text-sm text-ink"><span className="font-semibold">How to apply: </span>{result.how_to_apply}</p>}

          <div className="flex items-center justify-between text-xs text-ink-soft">
            <a href={result.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
              Official source <ExternalLink className="h-3 w-3" />
            </a>
            <span className="rounded-full bg-marigold-soft px-2 py-0.5 font-semibold text-[#8a5a07]">{result.verification_status === 'needs-review' ? 'Rule needs review' : 'Confirm at the office'}</span>
          </div>
        </div>
      )}
    </motion.div>
  )
}
