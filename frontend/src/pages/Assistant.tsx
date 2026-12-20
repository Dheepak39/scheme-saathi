import { AnimatePresence, motion } from 'framer-motion'
import { Bot, ChevronDown, Info, Loader2, RotateCcw, SendHorizontal, ShieldCheck, Sparkles, Wrench } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { api, type ChatResponse, type Lang, type SchemeResult, type TraceStep } from '../api'
import { EligibilityCard } from '../components/EligibilityCard'
import { RichText } from '../components/ui'

const UI: Record<Lang, { placeholder: string; results: string; empty: string; hint: string; samples: string }> = {
  en: { placeholder: 'Describe your family’s situation…', results: 'Eligibility', empty: 'Results appear here as the rule engine checks each scheme.', hint: 'Tell me about the family: where you live, who is applying, their age and roughly what the family earns.', samples: 'Try a sample conversation' },
  ta: { placeholder: 'உங்கள் குடும்ப நிலையைச் சொல்லுங்கள்…', results: 'தகுதி', empty: 'ஒவ்வொரு திட்டத்தையும் விதிகள் சரிபார்க்கும்போது முடிவுகள் இங்கே தோன்றும்.', hint: 'குடும்பத்தைப் பற்றிச் சொல்லுங்கள்: எங்கே வசிக்கிறீர்கள், யார் விண்ணப்பிக்கிறார்கள், வயது, குடும்ப வருமானம்.', samples: 'மாதிரி உரையாடலை முயற்சிக்கவும்' },
  kn: { placeholder: 'ನಿಮ್ಮ ಕುಟುಂಬದ ಬಗ್ಗೆ ತಿಳಿಸಿ…', results: 'ಅರ್ಹತೆ', empty: 'ನಿಯಮಗಳು ಪ್ರತಿ ಯೋಜನೆಯನ್ನು ಪರಿಶೀಲಿಸಿದಂತೆ ಫಲಿತಾಂಶಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.', hint: 'ಕುಟುಂಬದ ಬಗ್ಗೆ ತಿಳಿಸಿ: ಎಲ್ಲಿ ವಾಸ, ಯಾರು ಅರ್ಜಿ ಹಾಕುತ್ತಿದ್ದಾರೆ, ವಯಸ್ಸು, ಕುಟುಂಬದ ಆದಾಯ.', samples: 'ಮಾದರಿ ಸಂಭಾಷಣೆ ಪ್ರಯತ್ನಿಸಿ' },
}
const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'ta', label: 'தமிழ்' },
  { id: 'kn', label: 'ಕನ್ನಡ' },
]

interface Msg {
  role: 'user' | 'assistant'
  text: string
  trace?: TraceStep[]
  usage?: ChatResponse['usage']
  notice?: string
  redactions?: string[]
}

export function Assistant() {
  const [lang, setLang] = useState<Lang>('en')
  const [messages, setMessages] = useState<Msg[]>([])
  const [results, setResults] = useState<SchemeResult[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [sessionId, setSessionId] = useState<string>()
  const [mode, setMode] = useState<'live' | 'demo'>()
  const [samples, setSamples] = useState<{ id: string; language: Lang; prompt: string }[]>([])
  const [error, setError] = useState<string>()
  const scroller = useRef<HTMLDivElement>(null)
  const t = UI[lang]

  useEffect(() => {
    api.demoPrompts().then(setSamples).catch(() => {})
    api.health().then((h) => setMode(h.mode)).catch(() => setError('Can’t reach the Scheme Saathi API. Is the backend running on port 8000?'))
  }, [])
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  async function send(text: string) {
    const message = text.trim()
    if (!message || busy) return
    setInput('')
    setError(undefined)
    setMessages((m) => [...m, { role: 'user', text: message }])
    setBusy(true)
    try {
      const res = await api.chat(message, sessionId)
      setSessionId(res.session_id)
      setMode(res.mode)
      setMessages((m) => {
        const next = [...m]
        if (res.redactions?.length) next[next.length - 1] = { ...next[next.length - 1], redactions: res.redactions }
        return [...next, { role: 'assistant', text: res.reply, trace: res.trace, usage: res.usage, notice: res.notice }]
      })
      if (res.results.length) setResults(res.results)
    } catch {
      setError('Something went wrong reaching the assistant. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    if (sessionId) api.deleteSession(sessionId).catch(() => {})
    setMessages([])
    setResults([])
    setSessionId(undefined)
  }

  const eligible = results.filter((r) => r.verdict === 'eligible').length

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1.25fr_0.75fr] lg:px-8">
      {/* Chat */}
      <section className="flex h-[calc(100vh-8.5rem)] min-h-[560px] flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-sm ring-1 ring-line">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-teal-900 text-white">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-sm font-bold">Scheme Saathi</p>
              <p className="hidden text-xs text-ink-soft sm:block">{mode === 'live' ? 'Claude · live' : mode === 'demo' ? 'Demo mode · scripted replies, real rule engine' : '…'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-sand p-1">
              {LANGS.map((l) => (
                <button key={l.id} onClick={() => setLang(l.id)} className={clsx('rounded-full px-3 py-1 text-xs font-semibold transition', lang === l.id ? 'bg-white text-ink shadow-sm' : 'text-ink-soft hover:text-ink')}>
                  {l.label}
                </button>
              ))}
            </div>
            {messages.length > 0 && (
              <button onClick={reset} className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-sand" title="Delete this conversation from the server and start again">
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div ref={scroller} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-paper/40 px-5 py-6">
          {messages.length === 0 && (
            <div className="mx-auto max-w-xl py-6 text-center">
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-teal-800">
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="text-lg font-bold">Vanakkam · Namaskara · Hello</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{t.hint}</p>
              <p className="mb-3 mt-8 text-xs font-bold uppercase tracking-wider text-ink-soft">{t.samples}</p>
              <div className="grid gap-3 text-left">
                {samples.map((s) => (
                  <button key={s.id} onClick={() => { setLang(s.language); send(s.prompt) }} className="group rounded-2xl bg-white p-4 text-left text-sm leading-relaxed ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-md hover:ring-teal-700">
                    <span className="mb-1.5 inline-block rounded-full bg-sand px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-ink-soft">{LANGS.find((l) => l.id === s.language)?.label}</span>
                    <span className="block text-ink">{s.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={clsx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={clsx('max-w-[85%] text-[0.95rem]', m.role === 'user' ? 'rounded-2xl rounded-tr-sm bg-teal-900 px-4 py-3 text-white' : 'space-y-2')}>
                  {m.role === 'user' ? (
                    <>
                      {m.text}
                      {m.redactions && (
                        <span className="mt-2 flex items-start gap-1.5 rounded-lg bg-white/10 px-2 py-1.5 text-xs text-teal-50">
                          <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0 text-marigold" />
                          Removed before processing: {m.redactions.join(', ')}. Scheme Saathi never needs these.
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-ink shadow-sm ring-1 ring-line">
                        <RichText text={m.text} />
                      </div>
                      {m.notice && <p className="flex items-center gap-1.5 px-1 text-xs text-[#8a5a07]"><Info className="h-3.5 w-3.5" />{m.notice}</p>}
                      {(m.trace?.length ?? 0) > 0 && <Trace trace={m.trace!} usage={m.usage ?? null} />}
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {busy && (
            <div className="flex items-center gap-2 text-sm text-ink-soft">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking the rules…
            </div>
          )}
          {error && <p className="rounded-xl bg-no-soft px-4 py-3 text-sm text-no">{error}</p>}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="border-t border-line bg-white p-3">
          <div className="flex items-end gap-2 rounded-2xl bg-sand/70 p-2 ring-1 ring-transparent focus-within:bg-white focus-within:ring-teal-700">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
              rows={1}
              placeholder={t.placeholder}
              className="max-h-40 min-h-[2.5rem] flex-1 resize-none bg-transparent px-2 py-2 text-[0.95rem] outline-none placeholder:text-ink-soft/70"
            />
            <button type="submit" disabled={!input.trim() || busy} className="grid h-10 w-10 place-items-center rounded-xl bg-teal-900 text-white transition hover:bg-teal-800 disabled:opacity-40">
              <SendHorizontal className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 px-2 text-[0.7rem] text-ink-soft">Never share Aadhaar, bank or phone numbers. Rules are drafts: confirm at the official office.</p>
        </form>
      </section>

      {/* Results */}
      <aside className="flex h-[calc(100vh-8.5rem)] min-h-[560px] flex-col overflow-hidden rounded-[1.75rem] bg-sand/60 ring-1 ring-line">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="font-bold">{t.results}</p>
            <p className="text-xs text-ink-soft">Decided by the rule engine, not the model</p>
          </div>
          {results.length > 0 && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold ring-1 ring-line">
              {eligible} eligible · {results.length} checked
            </span>
          )}
        </div>
        <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto p-4">
          {results.length === 0 ? (
            <div className="grid h-full place-items-center px-6 text-center text-sm text-ink-soft">
              <div>
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-white ring-1 ring-line">
                  <Wrench className="h-5 w-5" />
                </div>
                {t.empty}
              </div>
            </div>
          ) : (
            results.map((r) => <EligibilityCard key={r.scheme_id} result={r} lang={lang} />)
          )}
        </div>
      </aside>
    </div>
  )
}

function Trace({ trace, usage }: { trace: TraceStep[]; usage: ChatResponse['usage'] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="px-1">
      <button onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-ink">
        <Wrench className="h-3.5 w-3.5" /> Why this answer · {trace.length} tool call{trace.length > 1 ? 's' : ''}
        {usage && <span className="font-normal">· ${usage.cost_usd.toFixed(4)}</span>}
        <ChevronDown className={clsx('h-3.5 w-3.5 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          {trace.map((s, i) => (
            <div key={i} className="rounded-xl bg-teal-950 p-3 font-mono text-[0.7rem] leading-relaxed text-teal-50">
              <p className="mb-1 font-bold text-marigold">{s.tool}()</p>
              <pre className="whitespace-pre-wrap break-all opacity-80">{JSON.stringify(s.input, null, 1)}</pre>
              {s.verdicts && (
                <p className="mt-1.5 text-teal-100">
                  → {Object.entries(s.verdicts).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                </p>
              )}
              {s.error && <p className="mt-1.5 text-red-300">error: {s.error}</p>}
            </div>
          ))}
          {usage && (
            <p className="text-[0.7rem] text-ink-soft">
              {usage.model} · {usage.input_tokens.toLocaleString()} in / {usage.output_tokens.toLocaleString()} out tokens · session ${usage.session_cost_usd.toFixed(4)}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
