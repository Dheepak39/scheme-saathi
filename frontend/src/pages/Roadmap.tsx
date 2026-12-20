import { motion } from 'framer-motion'
import { BarChart3, Blocks, Database, Mic, MessageCircle, MonitorSmartphone, Plug, RefreshCcw, Scale, ShieldCheck, Store, TestTubes } from 'lucide-react'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { api, type Integration } from '../api'
import { Pill, SectionHeading } from '../components/ui'

const ICONS: Record<string, typeof Plug> = {
  web: MonitorSmartphone,
  'rule-engine': Scale,
  evals: TestTubes,
  mcp: Plug,
  whatsapp: MessageCircle,
  voice: Mic,
  csc: Store,
  'rule-sync': RefreshCcw,
  digilocker: ShieldCheck,
  impact: BarChart3,
}

const PHASES = [
  { n: 1, title: 'Phase 1 · Foundation', when: 'Now', body: 'Prove the core is right: rules decide, Claude explains, and every change is measured.' },
  { n: 2, title: 'Phase 2 · Reach', when: 'Partner pilot', body: 'Meet families where they are: WhatsApp, voice and the operators who already help them.' },
  { n: 3, title: 'Phase 3 · Scale and trust', when: 'With government and data partners', body: 'Keep rules current, ask fewer questions with consented data, and show impact.' },
]

export function Roadmap() {
  const [items, setItems] = useState<Integration[]>([])
  useEffect(() => {
    api.integrations().then(setItems).catch(() => {})
  }, [])

  return (
    <div>
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <SectionHeading eyebrow="Roadmap" title="A small, solid core that every channel plugs into">
          Channels change how people reach the assistant. Data integrations change how facts and rules arrive. None of them can change how eligibility is decided.
        </SectionHeading>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PHASES.map((p) => (
            <div key={p.n} className={clsx('rounded-[1.75rem] p-6 ring-1', p.n === 1 ? 'bg-teal-900 text-white ring-teal-800' : 'bg-white ring-line')}>
              <div className="flex items-center justify-between">
                <p className="font-extrabold">{p.title}</p>
                <Pill tone={p.n === 1 ? 'marigold' : 'neutral'}>{p.when}</Pill>
              </div>
              <p className={clsx('mt-2 text-sm leading-relaxed', p.n === 1 ? 'text-teal-100/80' : 'text-ink-soft')}>{p.body}</p>
              <div className="mt-6 space-y-3">
                {items
                  .filter((i) => i.phase === p.n)
                  .map((i, idx) => {
                    const Icon = ICONS[i.id] ?? Blocks
                    return (
                      <motion.div key={i.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className={clsx('rounded-2xl p-4', p.n === 1 ? 'bg-white/10' : 'bg-paper ring-1 ring-line')}>
                        <div className="flex items-center justify-between gap-2">
                          <p className="flex items-center gap-2 font-bold">
                            <Icon className={clsx('h-4 w-4', p.n === 1 ? 'text-marigold' : 'text-teal-700')} /> {i.name}
                          </p>
                          <span className={clsx('rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide', i.status === 'live' ? 'bg-ok text-white' : i.status === 'sandbox' ? 'bg-marigold text-ink' : p.n === 1 ? 'bg-white/15' : 'bg-sand text-ink-soft')}>
                            {i.status === 'live' ? 'Built' : i.status === 'sandbox' ? 'Sandbox demo' : 'Planned'}
                          </span>
                        </div>
                        <p className={clsx('mt-1.5 text-sm leading-relaxed', p.n === 1 ? 'text-teal-50/85' : 'text-ink-soft')}>{i.summary}</p>
                        <p className={clsx('mt-2 text-xs font-semibold', p.n === 1 ? 'text-marigold' : 'text-teal-800')}>→ {i.unlocks}</p>
                      </motion.div>
                    )
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="mt-12 bg-sand/60 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeading eyebrow="Built to be reused" title="One partner's work should help the next">
              Scheme Saathi is designed as a set of reusable pieces, so an NGO in Odisha or a health programme in Bihar can start from what already works.
            </SectionHeading>
          </div>
          <div className="grid gap-4">
            {[
              { icon: Database, t: 'Rules as data', d: 'A JSON schema for eligibility rules with ids, sources and review status. New schemes are a data change.' },
              { icon: Plug, t: 'Tools over MCP (Phase 2)', d: 'The same three tools, served over MCP, so any Claude deployment can use verified rules.' },
              { icon: TestTubes, t: 'Eval template', d: 'Multilingual cases scoring verdicts, citations, abstention, language match and cost: copy it for any domain.' },
              { icon: ShieldCheck, t: 'Governance by design', d: 'No identifiers collected, session-only profiles, and human review on every rule change.' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                <div>
                  <p className="font-bold">{t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
