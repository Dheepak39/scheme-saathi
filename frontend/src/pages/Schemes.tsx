import { motion } from 'framer-motion'
import { ExternalLink, Flame, GraduationCap, HeartPulse, IndianRupee, Landmark, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { api, type Catalog, type Scheme } from '../api'
import { Pill, SectionHeading } from '../components/ui'

const CATEGORY = {
  economic_mobility: { label: 'Economic mobility', icon: IndianRupee, tone: 'bg-marigold-soft text-[#8a5a07]' },
  health: { label: 'Health', icon: HeartPulse, tone: 'bg-no-soft text-no' },
  education: { label: 'Education', icon: GraduationCap, tone: 'bg-ask-soft text-ask' },
} as Record<string, { label: string; icon: typeof Flame; tone: string }>

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'central', label: 'Central' },
  { id: 'TN', label: 'Tamil Nadu' },
  { id: 'KA', label: 'Karnataka' },
]

export function Schemes() {
  const [catalog, setCatalog] = useState<Catalog>()
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    api.catalog().then(setCatalog).catch(() => {})
  }, [])

  const list = (catalog?.schemes ?? []).filter((s) => filter === 'all' || (filter === 'central' ? s.level === 'central' : s.state === filter))

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading eyebrow="Scheme catalogue" title="Rules you can read, test and audit">
          Each scheme is stored as data: every rule has an id, a plain-language description and a link to its official source. Programme teams can add a scheme without touching code.
        </SectionHeading>
        <div className="flex shrink-0 rounded-full bg-white p-1 ring-1 ring-line">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={clsx('rounded-full px-4 py-1.5 text-sm font-semibold transition', filter === f.id ? 'bg-teal-900 text-white' : 'text-ink-soft hover:text-ink')}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {catalog && (
        <p className="mt-8 rounded-2xl bg-marigold-soft px-5 py-3 text-sm text-[#6b4605] ring-1 ring-marigold/30">
          <span className="font-bold">Verification status.</span> {catalog.meta.status}. {catalog.meta.translation_status}.
        </p>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {list.map((s, i) => (
          <SchemeCard key={s.id} scheme={s} index={i} />
        ))}
      </div>
    </div>
  )
}

function SchemeCard({ scheme, index }: { scheme: Scheme; index: number }) {
  const cat = CATEGORY[scheme.category] ?? CATEGORY.economic_mobility
  const Icon = cat.icon
  return (
    <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="flex flex-col rounded-3xl bg-white p-6 ring-1 ring-line">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={clsx('grid h-11 w-11 shrink-0 place-items-center rounded-2xl', cat.tone)}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold leading-tight">{scheme.name.en}</h3>
            <p className="mt-0.5 text-sm text-ink-soft">{scheme.name.ta} · {scheme.name.kn}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Pill tone={scheme.level === 'central' ? 'dark' : 'teal'}>
            {scheme.level === 'central' ? <Landmark className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
            {scheme.level === 'central' ? 'Central' : scheme.state === 'TN' ? 'Tamil Nadu' : 'Karnataka'}
          </Pill>
          <Pill>{cat.label}</Pill>
        </div>
      </div>

      <p className="mt-5 rounded-2xl bg-teal-50 px-4 py-3 font-semibold text-teal-900">{scheme.benefit.en}</p>

      <ul className="mt-5 flex-1 space-y-2.5">
        {scheme.criteria.map((c) => (
          <li key={c.id} className="text-sm">
            <div className="flex gap-3">
              <span className="mt-px w-16 shrink-0 font-mono text-xs font-semibold text-teal-700">{c.id}</span>
              <span className="text-ink">{c.text}</span>
            </div>
            {c.any_of && (
              <ul className="ml-[4.75rem] mt-1.5 space-y-1 border-l border-line pl-3">
                {c.any_of.map((sub) => (
                  <li key={sub.id} className="flex gap-2 text-xs text-ink-soft">
                    <span className="font-mono font-semibold">{sub.id}</span> {sub.text}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {scheme.notes && (
        <details className="mt-5 rounded-2xl bg-paper px-4 py-3 text-xs ring-1 ring-line">
          <summary className="cursor-pointer font-semibold text-ink">Verification notes and known gaps</summary>
          <ul className="mt-2 space-y-1.5 text-ink-soft">
            {scheme.notes.map((n) => <li key={n} className="flex gap-2"><span>•</span>{n}</li>)}
          </ul>
          {scheme.sources && (
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {scheme.sources.map((u) => <a key={u} href={u} target="_blank" rel="noreferrer" className="font-semibold text-teal-700 hover:underline">{new URL(u).hostname}</a>)}
            </p>
          )}
        </details>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-xs">
        <a href={scheme.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
          {new URL(scheme.source_url).hostname} <ExternalLink className="h-3 w-3" />
        </a>
        <span className={clsx('font-semibold', scheme.verification_status === 'needs-review' ? 'text-[#8a5a07]' : 'text-ok')}>
          {scheme.verification_status === 'needs-review' ? `Needs review · checked ${scheme.last_checked}` : `Checked ${scheme.last_checked}`}
        </span>
      </div>
    </motion.article>
  )
}
