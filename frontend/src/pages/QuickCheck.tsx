import { FileCheck2, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import clsx from 'clsx'
import { api, type Catalog, type DigiReceipt, type FieldSpec, type SchemeResult } from '../api'
import { ConsentReceipt, DigiLockerConsent } from '../components/DigiLockerConsent'
import { EligibilityCard } from '../components/EligibilityCard'
import { SectionHeading } from '../components/ui'

const GROUPS: { title: string; fields: string[] }[] = [
  { title: 'About the applicant', fields: ['state', 'age', 'gender', 'is_head_of_family'] },
  { title: 'Household', fields: ['has_ration_card', 'annual_family_income', 'annual_electricity_units', 'household_has_lpg', 'owns_four_wheeler', 'poor_household_declaration', 'secc_listed'] },
  { title: 'Land and work', fields: ['owns_cultivable_land', 'wet_land_acres', 'dry_land_acres', 'is_income_tax_payer', 'is_gst_filer', 'is_govt_employee', 'is_registered_professional', 'pension_over_10k'] },
  { title: 'Education', fields: ['studied_govt_school_6_to_12', 'enrolled_higher_education'] },
]
const OPTION_LABELS: Record<string, string> = { TN: 'Tamil Nadu', KA: 'Karnataka', OTHER: 'Other state', female: 'Woman', male: 'Man', other: 'Other' }

type Profile = Record<string, string | number | boolean>

export function QuickCheck() {
  const [catalog, setCatalog] = useState<Catalog>()
  const [profile, setProfile] = useState<Profile>({})
  const [results, setResults] = useState<SchemeResult[]>([])
  const [dlOpen, setDlOpen] = useState(false)
  const [receipt, setReceipt] = useState<DigiReceipt>()

  useEffect(() => {
    api.catalog().then(setCatalog).catch(() => {})
  }, [])
  useEffect(() => {
    const id = setTimeout(() => api.check(profile).then((r) => setResults(r.results)).catch(() => {}), 150)
    return () => clearTimeout(id)
  }, [profile])

  const counts = useMemo(() => ({
    eligible: results.filter((r) => r.verdict === 'eligible').length,
    need: results.filter((r) => r.verdict === 'need_more_info').length,
    no: results.filter((r) => r.verdict === 'not_eligible').length,
  }), [results])

  function set(field: string, value: string | number | boolean | undefined) {
    setProfile((p) => {
      const next = { ...p }
      if (value === undefined || value === '') delete next[field]
      else next[field] = value
      return next
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <SectionHeading eyebrow="Quick check · for field workers and service centres" title="Check a family in under a minute">
        The same rule engine the assistant uses, as a form. Leave anything you don't know as “Not sure”: it stays unknown instead of counting as a no.
      </SectionHeading>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold">Skip the typing, without uploading documents</p>
              <p className="mt-0.5 text-sm text-ink-soft">Share only the needed facts from DigiLocker, with consent. Documents are never stored.</p>
            </div>
            <button onClick={() => setDlOpen(true)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-teal-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
              <FileCheck2 className="h-4 w-4" /> Fill from DigiLocker
            </button>
          </div>
          {receipt && <ConsentReceipt receipt={receipt} onClear={() => { setProfile((p) => { const n = { ...p }; receipt.facts_shared.forEach((f) => delete n[f]); return n }); setReceipt(undefined) }} />}
          {catalog &&
            GROUPS.map((g) => (
              <fieldset key={g.title} className="rounded-3xl bg-white p-6 ring-1 ring-line">
                <legend className="sr-only">{g.title}</legend>
                <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">{g.title}</p>
                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  {g.fields.map((f) => (
                    <FieldInput key={f} name={f} spec={catalog.fields[f]} value={profile[f]} onChange={(v) => set(f, v)} />
                  ))}
                </div>
              </fieldset>
            ))}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-sand/60 p-5 ring-1 ring-line">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex gap-2 text-xs font-semibold">
                <span className="rounded-full bg-ok-soft px-2.5 py-1 text-ok">{counts.eligible} eligible</span>
                <span className="rounded-full bg-ask-soft px-2.5 py-1 text-ask">{counts.need} need info</span>
                <span className="rounded-full bg-no-soft px-2.5 py-1 text-no">{counts.no} not eligible</span>
              </div>
              <button onClick={() => { setProfile({}); setReceipt(undefined) }} className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft hover:text-ink">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
            <div className="scrollbar-thin max-h-[calc(100vh-12rem)] space-y-3 overflow-y-auto pr-1">
              {results.map((r) => (
                <EligibilityCard key={r.scheme_id} result={r} defaultOpen={r.verdict === 'eligible'} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <DigiLockerConsent open={dlOpen} onClose={() => setDlOpen(false)} onFacts={(facts, r) => { setProfile((p) => ({ ...p, ...facts })); setReceipt(r) }} />
    </div>
  )
}

function FieldInput({ name, spec, value, onChange }: { name: string; spec: FieldSpec; value: Profile[string] | undefined; onChange: (v: string | number | boolean | undefined) => void }) {
  if (!spec) return null
  const label = <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-ink">{spec.label}</label>

  if (spec.type === 'bool') {
    const opts: [string, boolean | undefined][] = [['Yes', true], ['No', false], ['Not sure', undefined]]
    return (
      <div>
        {label}
        <div className="inline-flex rounded-full bg-sand p-1">
          {opts.map(([l, v]) => (
            <button key={l} type="button" onClick={() => onChange(v)} className={clsx('rounded-full px-3.5 py-1.5 text-xs font-semibold transition', value === v ? (v === undefined ? 'bg-white text-ink shadow-sm' : 'bg-teal-900 text-white shadow-sm') : 'text-ink-soft hover:text-ink')}>
              {l}
            </button>
          ))}
        </div>
      </div>
    )
  }
  if (spec.type === 'enum') {
    return (
      <div>
        {label}
        <select id={name} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value || undefined)} className="w-full rounded-xl bg-sand/70 px-3 py-2.5 text-sm outline-none ring-1 ring-transparent focus:bg-white focus:ring-teal-700">
          <option value="">Not sure</option>
          {spec.options?.map((o) => (
            <option key={o} value={o}>{OPTION_LABELS[o] ?? o}</option>
          ))}
        </select>
      </div>
    )
  }
  return (
    <div>
      {label}
      <input
        id={name}
        type="number"
        min={0}
        inputMode="decimal"
        value={value === undefined ? '' : String(value)}
        placeholder="Not sure"
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        className="w-full rounded-xl bg-sand/70 px-3 py-2.5 text-sm outline-none ring-1 ring-transparent placeholder:text-ink-soft/60 focus:bg-white focus:ring-teal-700"
      />
    </div>
  )
}
