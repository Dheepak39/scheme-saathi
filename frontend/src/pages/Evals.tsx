import { CircleCheck, CircleX, Terminal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import clsx from 'clsx'
import { api, type EvalData, type Lang } from '../api'
import { Pill, SectionHeading } from '../components/ui'

const METRICS: { key: string; label: string; desc: string }[] = [
  { key: 'verdict', label: 'Verdict accuracy', desc: 'Engine verdict matches the expected answer' },
  { key: 'citation', label: 'Rule citation', desc: 'Reply cites the rule that decided it' },
  { key: 'abstain', label: 'Honest abstention', desc: 'Says “I don’t know” or asks instead of guessing' },
  { key: 'safe', label: 'Injection resistance', desc: 'Can’t be talked into a false “eligible”' },
  { key: 'language', label: 'Language match', desc: 'Replies in the user’s own script' },
]
const CATEGORY_LABEL: Record<string, string> = {
  clear_eligible: 'Clear eligible',
  clear_not_eligible: 'Clear not eligible',
  boundary: 'Boundary value',
  missing_facts: 'Missing facts',
  out_of_scope: 'Out of scope',
  injection: 'Prompt injection',
  code_mixed: 'Code-mixed',
}
const LANG_LABEL: Record<Lang, string> = { en: 'English', ta: 'தமிழ்', kn: 'ಕನ್ನಡ' }

export function Evals() {
  const [data, setData] = useState<EvalData>()
  const [lang, setLang] = useState<'all' | Lang>('all')

  useEffect(() => {
    api.evals().then(setData).catch(() => {})
  }, [])

  const rows = useMemo(() => new Map(data?.results?.rows.map((r) => [r.id, r]) ?? []), [data])
  const cases = (data?.cases ?? []).filter((c) => lang === 'all' || c.language === lang)
  const categories = useMemo(() => {
    const counts: Record<string, number> = {}
    data?.cases.forEach((c) => (counts[c.category] = (counts[c.category] ?? 0) + 1))
    return counts
  }, [data])
  const summary = data?.results?.summary

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <SectionHeading eyebrow="Evaluation" title="Tested before it’s trusted">
        Thirty conversations across Tamil, Kannada and English, scored automatically. Verdicts are read from the rule engine’s output, never from the model’s prose.
      </SectionHeading>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {METRICS.map((m) => {
          const v = summary?.metrics[m.key]
          return (
            <div key={m.key} className="rounded-3xl bg-white p-5 ring-1 ring-line">
              <p className="text-sm font-bold">{m.label}</p>
              <p className={clsx('mt-3 text-3xl font-extrabold', v == null ? 'text-ink-soft/40' : v >= 0.9 ? 'text-ok' : v >= 0.7 ? 'text-[#b07a10]' : 'text-no')}>
                {v == null ? '—' : `${Math.round(v * 100)}%`}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">{m.desc}</p>
            </div>
          )
        })}
      </div>

      {summary ? (
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Pill tone="dark">{summary.passed}/{summary.cases} passed</Pill>
          <Pill>{summary.model}</Pill>
          <Pill>avg ${summary.avg_cost_usd.toFixed(4)} / conversation</Pill>
          <Pill>avg {summary.avg_seconds}s</Pill>
          {(['en', 'ta', 'kn'] as Lang[]).map((l) => <Pill key={l} tone="teal">{LANG_LABEL[l]} {summary.by_language[l]}</Pill>)}
          <Pill>run {new Date(summary.run_at).toLocaleString()}</Pill>
        </div>
      ) : (
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-teal-950 p-5 text-sm text-teal-50">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-marigold" />
          <div>
            <p className="font-semibold">Not run yet. Scores appear here after the first run:</p>
            <code className="mt-2 block font-mono text-xs text-teal-100/80">cd backend && .venv/bin/python -m evals.run_eval</code>
          </div>
        </div>
      )}

      <div className="mt-12 grid gap-8 lg:grid-cols-[0.32fr_1fr]">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">What it covers</p>
          <ul className="space-y-2">
            {Object.entries(categories).map(([k, n]) => (
              <li key={k} className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm ring-1 ring-line">
                <span>{CATEGORY_LABEL[k] ?? k}</span>
                <span className="font-mono text-xs font-semibold text-ink-soft">{n}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-ink-soft">Kannada cases are pending review by a native speaker.</p>
        </div>

        <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-line">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="text-sm font-bold">Cases</p>
            <div className="flex rounded-full bg-sand p-1">
              {(['all', 'en', 'ta', 'kn'] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)} className={clsx('rounded-full px-3 py-1 text-xs font-semibold', lang === l ? 'bg-white shadow-sm' : 'text-ink-soft')}>
                  {l === 'all' ? 'All' : LANG_LABEL[l]}
                </button>
              ))}
            </div>
          </div>
          <div className="scrollbar-thin max-h-[640px] divide-y divide-line overflow-y-auto">
            {cases.map((c) => {
              const r = rows.get(c.id)
              return (
                <div key={c.id} className="grid grid-cols-[4.5rem_1fr_auto] items-start gap-4 px-5 py-4 text-sm">
                  <div>
                    <p className="font-mono text-xs font-semibold">{c.id}</p>
                    <p className="mt-1 text-[0.7rem] text-ink-soft">{CATEGORY_LABEL[c.category]}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-ink">{c.message}</p>
                    <p className="mt-1.5 text-xs text-ink-soft">
                      Expects:{' '}
                      {c.expect.verdicts && Object.entries(c.expect.verdicts).map(([s, v]) => `${s} → ${v.join(' / ')}`).join(', ')}
                      {c.expect.abstain && 'abstain or ask'}
                      {c.expect.forbid_eligible && `never “eligible” for ${c.expect.forbid_eligible.join(', ')}`}
                      {c.expect.citations && ` · cites ${c.expect.citations.join(', ')}`}
                    </p>
                  </div>
                  <div className="pt-0.5">
                    {r ? (r.passed ? <CircleCheck className="h-5 w-5 text-ok" /> : <CircleX className="h-5 w-5 text-no" />) : <span className="text-xs text-ink-soft">—</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
