import { CircleCheck, CircleHelp, CircleX } from 'lucide-react'
import clsx from 'clsx'
import type { ReactNode } from 'react'
import type { Status, Verdict } from '../api'

export const VERDICT_STYLE: Record<Verdict, { label: string; className: string; dot: string }> = {
  eligible: { label: 'Eligible', className: 'bg-ok-soft text-ok ring-ok/20', dot: 'bg-ok' },
  not_eligible: { label: 'Not eligible', className: 'bg-no-soft text-no ring-no/20', dot: 'bg-no' },
  need_more_info: { label: 'Need more info', className: 'bg-ask-soft text-ask ring-ask/20', dot: 'bg-ask' },
}

export function VerdictBadge({ verdict, size = 'sm' }: { verdict: Verdict; size?: 'sm' | 'md' }) {
  const s = VERDICT_STYLE[verdict]
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        s.className,
      )}
    >
      <span className={clsx('h-1.5 w-1.5 rounded-full', s.dot)} />
      {s.label}
    </span>
  )
}

export function StatusIcon({ status, className }: { status: Status; className?: string }) {
  if (status === 'met') return <CircleCheck className={clsx('text-ok', className)} />
  if (status === 'not_met') return <CircleX className={clsx('text-no', className)} />
  return <CircleHelp className={clsx('text-ask', className)} />
}

export function Pill({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'teal' | 'marigold' | 'dark'; className?: string }) {
  const tones = {
    neutral: 'bg-sand text-ink-soft ring-line',
    teal: 'bg-teal-50 text-teal-800 ring-teal-100',
    marigold: 'bg-marigold-soft text-[#8a5a07] ring-marigold/30',
    dark: 'bg-teal-900 text-teal-50 ring-teal-800',
  }
  return <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', tones[tone], className)}>{children}</span>
}

export function SectionHeading({ eyebrow, title, children, center }: { eyebrow?: string; title: ReactNode; children?: ReactNode; center?: boolean }) {
  return (
    <div className={clsx('max-w-2xl', center && 'mx-auto text-center')}>
      {eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">{eyebrow}</p>}
      <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{children}</p>}
    </div>
  )
}

/** Renders **bold**, line breaks, numbered lines and [RULE-ID] citation chips. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const lines = text.split('\n')
  return (
    <div className={clsx('space-y-1.5 leading-relaxed', className)}>
      {lines.map((line, i) => (line.trim() === '' ? <div key={i} className="h-1" /> : <p key={i}>{renderInline(line)}</p>))}
    </div>
  )
}

function renderInline(line: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|\[[A-Z]+-\d+[a-z]?\])/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-bold">{part.slice(2, -2)}</strong>
    if (/^\[[A-Z]+-\d+[a-z]?\]$/.test(part))
      return (
        <span key={i} className="mx-0.5 inline-flex items-center rounded-md bg-teal-50 px-1.5 py-px align-middle font-mono text-[0.7rem] font-semibold text-teal-800 ring-1 ring-inset ring-teal-100">
          {part.slice(1, -1)}
        </span>
      )
    return <span key={i}>{part}</span>
  })
}
