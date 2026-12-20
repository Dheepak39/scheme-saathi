import { motion } from 'framer-motion'
import { Ban, Clock, EyeOff, FileLock2, KeyRound, ListChecks, Lock, Scale, ServerCog, ShieldCheck, Trash2, UserCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, type PrivacyInfo } from '../api'
import { Pill, SectionHeading } from '../components/ui'

const PRINCIPLES = [
  { icon: ListChecks, t: 'Collect only what a rule needs', d: 'The assistant asks only for facts that a scheme rule still needs. The Quick check drops any field that isn’t in the rule catalogue.' },
  { icon: EyeOff, t: 'Identifiers removed at the door', d: 'Aadhaar, PAN, bank, IFSC, phone numbers and emails are stripped from every message before it is stored, logged or sent to the model, and the person is told.' },
  { icon: FileLock2, t: 'Consented facts, not uploads', d: 'Instead of uploading certificates, a family can share specific facts through DigiLocker consent. The document is read, the fact is kept, the document is discarded.' },
  { icon: Clock, t: 'Short-lived by default', d: 'Conversations live in server memory only, expire after 30 minutes of inactivity and can be deleted at any time with one tap. Nothing is written to disk.' },
  { icon: Scale, t: 'The model never decides', d: 'Eligibility is decided by auditable rules with ids and sources. Claude can’t be talked into a false “eligible”, which the eval tests directly.' },
  { icon: UserCheck, t: 'Humans approve rule changes', d: 'Rules are data with a review status. Any update, even one Claude drafts, needs a person to approve it before it goes live.' },
]

const CONTROLS: { area: string; built: string[]; production: string[] }[] = [
  {
    area: 'Data handling',
    built: ['Identifier redaction before processing, with tests', 'Session-only memory, 30-minute expiry, delete endpoint', 'Stateless Quick check; unknown fields dropped', 'No names, addresses, caste names or documents stored'],
    production: ['Data Protection Impact Assessment under India’s DPDP Act 2023', 'Consent notices in Tamil and Kannada, reviewed by a lawyer', 'Data residency in India; Anthropic zero-data-retention agreement where eligible'],
  },
  {
    area: 'Application security',
    built: ['Security headers: CSP, no-store, nosniff, frame-deny, no-referrer', 'Rate limits on chat and DigiLocker endpoints', 'Input size limits; API docs disabled; CORS locked to the app', 'Prompt-injection cases in the eval set'],
    production: ['TLS everywhere, WAF and gateway rate limits', 'Authentication and role-based access for operator and admin views', 'Secrets in a managed vault; dependency and container scanning', 'Third-party penetration test before launch'],
  },
  {
    area: 'Accountability',
    built: ['Every verdict cites a rule id and official source', 'Tool-call trace visible to the user (“Why this answer”)', 'DigiLocker consent receipt: what was read, why, what was withheld'],
    production: ['Content-free audit log (what decision, which rule version, never who)', 'Grievance officer and a way to report a wrong answer', 'Quarterly bias review of outcomes by language and district'],
  },
]

export function Trust() {
  const [info, setInfo] = useState<PrivacyInfo>()
  useEffect(() => {
    api.privacy().then(setInfo).catch(() => {})
  }, [])

  return (
    <div>
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <SectionHeading eyebrow="Trust & privacy" title="Built for the most sensitive data a family has">
          Income, land, family role and category are personal. Scheme Saathi is designed so that the safest choice is the default: ask less, keep less, and show the work.
        </SectionHeading>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, t, d }, i) => (
            <motion.div key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-3xl bg-white p-6 ring-1 ring-line">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-50 text-teal-800">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 font-bold">{t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{d}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {info && (
        <section className="bg-teal-950 py-16 text-white">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-marigold">Data inventory</p>
            <h2 className="mt-2 text-3xl font-extrabold">Everything we hold, and everything we don’t</h2>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/10">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase tracking-wide text-teal-100/60">
                    <tr>
                      <th className="px-5 py-3">What</th>
                      <th className="px-5 py-3">Why</th>
                      <th className="px-5 py-3">Where & how long</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {info.collected.map((c) => (
                      <tr key={c.item} className="align-top">
                        <td className="px-5 py-4">
                          <p className="font-semibold">{c.item}</p>
                          <p className="mt-1 text-xs text-teal-100/60">{c.examples}</p>
                        </td>
                        <td className="px-5 py-4 text-teal-50/85">{c.why}</td>
                        <td className="px-5 py-4 text-teal-50/85">{c.where}. <span className="text-marigold">{c.kept}.</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
                <p className="flex items-center gap-2 font-bold"><Ban className="h-4 w-4 text-marigold" /> Never collected</p>
                <ul className="mt-4 space-y-2.5 text-sm text-teal-50/85">
                  {info.not_collected.map((n) => (
                    <li key={n} className="flex gap-2"><span className="text-marigold">×</span>{n}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <SectionHeading eyebrow="Security controls" title="What’s built now, and what a real deployment adds">
          Phase 1 implements the controls that shape the design. Production controls are listed honestly as next steps, not claimed as done.
        </SectionHeading>
        <div className="mt-10 space-y-4">
          {CONTROLS.map((c) => (
            <div key={c.area} className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-line lg:grid-cols-[0.6fr_1fr_1fr]">
              <p className="flex items-center gap-2 text-lg font-extrabold">
                {c.area === 'Data handling' ? <Lock className="h-5 w-5 text-teal-700" /> : c.area === 'Application security' ? <ServerCog className="h-5 w-5 text-teal-700" /> : <KeyRound className="h-5 w-5 text-teal-700" />}
                {c.area}
              </p>
              <div>
                <Pill tone="teal"><ShieldCheck className="h-3 w-3" /> Built and tested</Pill>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {c.built.map((b) => <li key={b} className="flex gap-2"><span className="text-ok">✓</span>{b}</li>)}
                </ul>
              </div>
              <div>
                <Pill>Before go-live</Pill>
                <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
                  {c.production.map((b) => <li key={b} className="flex gap-2"><span>→</span>{b}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-xs text-ink-soft">
          <Trash2 className="h-3.5 w-3.5" /> In the assistant, the reset button deletes the conversation from the server, not just the screen.
        </p>
      </div>
    </div>
  )
}
