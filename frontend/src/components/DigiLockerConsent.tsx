import { AnimatePresence, motion } from 'framer-motion'
import { Check, FileCheck2, Loader2, ShieldCheck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { api, type DigiDoc, type DigiReceipt } from '../api'

type Facts = Record<string, string | number | boolean>

export function DigiLockerConsent({ open, onClose, onFacts }: { open: boolean; onClose: () => void; onFacts: (facts: Facts, receipt: DigiReceipt) => void }) {
  const [docs, setDocs] = useState<DigiDoc[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open && !docs.length) api.digiDocuments().then((d) => { setDocs(d); setPicked(d.filter((x) => x.id !== 'community_certificate').map((x) => x.id)) }).catch(() => {})
  }, [open, docs.length])

  async function consent() {
    setBusy(true)
    try {
      const r = await api.digiFetch(picked)
      onFacts(r.facts, r.receipt)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm" onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="dl-title" initial={{ y: 16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, scale: 0.98 }} onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.75rem] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-marigold-soft px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-[#8a5a07]">Sandbox simulation · fictional persona</span>
                <h2 id="dl-title" className="mt-2 text-xl font-extrabold">Share facts from DigiLocker</h2>
                <p className="mt-1 text-sm text-ink-soft">Choose what to share. Only the facts shown are kept; the documents themselves are never stored or sent to the AI.</p>
              </div>
              <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-sand"><X className="h-4 w-4" /></button>
            </div>

            <div className="mt-5 space-y-3">
              {docs.map((d) => {
                const on = picked.includes(d.id)
                return (
                  <button key={d.id} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== d.id) : [...p, d.id]))} className={clsx('w-full rounded-2xl p-4 text-left ring-1 transition', on ? 'bg-teal-50 ring-teal-700' : 'bg-paper ring-line hover:ring-teal-700/50')}>
                    <div className="flex items-start gap-3">
                      <span className={clsx('mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md ring-1', on ? 'bg-teal-900 text-white ring-teal-900' : 'bg-white ring-line')}>{on && <Check className="h-3.5 w-3.5" />}</span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 font-bold"><FileCheck2 className="h-4 w-4 shrink-0 text-teal-700" />{d.title}</p>
                        <p className="mt-0.5 text-xs text-ink-soft">{d.issuer}</p>
                        <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                          <div><p className="font-semibold text-ok">Shares</p><p className="text-ink-soft">{d.shares.join(' · ')}</p></div>
                          <div><p className="font-semibold text-no">Never shares</p><p className="text-ink-soft">{d.never_shares.join(' · ')}</p></div>
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-2xl bg-sand/70 p-3 text-xs text-ink-soft">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              Purpose: check eligibility for welfare schemes. You get a consent receipt, and you can delete everything from this session at any time.
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold text-ink-soft hover:bg-sand">Cancel</button>
              <button disabled={!picked.length || busy} onClick={consent} className="inline-flex items-center gap-2 rounded-full bg-teal-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">
                {busy && <Loader2 className="h-4 w-4 animate-spin" />} I consent, share {picked.length} document{picked.length === 1 ? '' : 's'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ConsentReceipt({ receipt, onClear }: { receipt: DigiReceipt; onClear: () => void }) {
  return (
    <div className="rounded-3xl bg-teal-950 p-5 text-sm text-teal-50">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-bold text-white"><ShieldCheck className="h-4 w-4 text-marigold" /> Consent receipt #{receipt.consent_id}</p>
        <button onClick={onClear} className="text-xs font-semibold text-marigold hover:underline">Clear shared facts</button>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
        <div><dt className="text-teal-100/60">Read from</dt><dd>{receipt.documents_read.join(', ')}</dd></div>
        <div><dt className="text-teal-100/60">Facts kept</dt><dd>{receipt.facts_shared.map((f) => f.replace(/_/g, ' ')).join(', ')}</dd></div>
        <div><dt className="text-teal-100/60">Documents stored</dt><dd>{receipt.documents_stored ? 'Yes' : 'No, discarded after reading'}</dd></div>
        <div><dt className="text-teal-100/60">Sent to the AI</dt><dd>{receipt.sent_to_model}</dd></div>
      </dl>
    </div>
  )
}
