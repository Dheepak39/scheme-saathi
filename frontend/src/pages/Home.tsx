import { motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  CircleHelp,
  FileSearch,
  Gauge,
  Languages,
  Scale,
  ShieldCheck,
  UserRound,
  Waypoints,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Pill, SectionHeading, StatusIcon, VerdictBadge } from '../components/ui'

const fade = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5 } }

export function Home() {
  return (
    <>
      <Hero />
      <Problems />
      <HowItDecides />
      <Principles />
      <ImpactFramework />
      <Cta />
    </>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div className="absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-marigold/20 blur-3xl" />
      <div className="absolute -left-32 top-40 h-[26rem] w-[26rem] rounded-full bg-teal-100 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pt-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="mb-6 flex flex-wrap gap-2">
            <Pill tone="teal">Phase 1 prototype</Pill>
            <Pill tone="marigold">Tamil · Kannada · English</Pill>
          </div>
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Every family's entitlements,
            <span className="block bg-gradient-to-r from-teal-800 via-teal-700 to-[#c9861a] bg-clip-text text-transparent">explained in their own language.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Scheme Saathi helps families, field workers and service centres find out which welfare schemes a household can get. Claude holds the conversation. A transparent rule engine makes every decision, and cites the official rule behind it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/assistant" className="group inline-flex items-center gap-2 rounded-full bg-teal-900 px-6 py-3.5 font-semibold text-white shadow-lg shadow-teal-900/20 transition hover:bg-teal-800">
              Try the assistant <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link to="/quick-check" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink ring-1 ring-line transition hover:ring-teal-700">
              Run a quick check
            </Link>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6">
            {[
              ['6', 'schemes in Phase 1'],
              ['3', 'languages'],
              ['30', 'eval cases'],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="text-3xl font-extrabold text-teal-900">{n}</dt>
                <dd className="mt-1 text-sm text-ink-soft">{l}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}>
          <HeroPreview />
        </motion.div>
      </div>
    </section>
  )
}

function HeroPreview() {
  return (
    <div className="relative mx-auto max-w-md">
      <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-teal-800/15 to-marigold/25 blur-xl" />
      <div className="relative rounded-[2rem] bg-white p-5 shadow-2xl shadow-teal-950/10 ring-1 ring-line">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-teal-900 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold">Scheme Saathi</p>
              <p className="text-xs text-ok">● online</p>
            </div>
          </div>
          <Pill>தமிழ்</Pill>
        </div>
        <div className="space-y-3 text-sm">
          <div className="ml-10 rounded-2xl rounded-tr-sm bg-teal-900 px-4 py-3 text-white">
            என் மகள் அரசுப் பள்ளியில் படித்தாள், இப்போது B.Sc படிக்கிறாள். அவளுக்கு என்ன உதவி கிடைக்கும்?
          </div>
          <div className="mr-6 rounded-2xl rounded-tl-sm bg-sand px-4 py-3 text-ink">
            வாழ்த்துகள்! <strong>புதுமைப் பெண்</strong> திட்டம் கிடைக்கும் என்று விதிகள் சொல்கின்றன
            <span className="mx-1 rounded bg-teal-50 px-1 font-mono text-[0.65rem] font-semibold text-teal-800 ring-1 ring-teal-100">PP-3</span>
          </div>
          <div className="rounded-2xl p-4 ring-1 ring-ok/25">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">புதுமைப் பெண்</p>
                <p className="text-xs text-ink-soft">₹1,000 a month while she studies</p>
              </div>
              <VerdictBadge verdict="eligible" />
            </div>
            <ul className="mt-3 space-y-1.5 text-xs">
              {['Lives in Tamil Nadu', 'Studied classes 6–12 in a government school', 'Enrolled in a degree course'].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <StatusIcon status="met" className="h-3.5 w-3.5" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-10 -left-8 hidden rotate-[-4deg] rounded-2xl bg-white px-4 py-3 text-xs shadow-xl ring-1 ring-line sm:block">
        <p className="font-bold text-ink">Rule engine</p>
        <p className="text-ink-soft">3/3 rules met · source cited</p>
      </div>
    </div>
  )
}

function Problems() {
  const items = [
    { icon: FileSearch, title: 'Rules are scattered', body: 'Each scheme has its own portal, its own conditions and its own exclusions. Families rarely see them side by side.' },
    { icon: Languages, title: 'Language is a barrier', body: 'Rules are mostly written in English or formal administrative language, not the way people actually speak.' },
    { icon: Scale, title: 'A wrong answer costs trust', body: 'Telling a family they qualify when they don’t wastes a trip and a day’s wages. Accuracy matters more than reach.' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <SectionHeading eyebrow="The problem" title="Help exists. Finding it is the hard part.">
        Families miss benefits they are entitled to, not because the schemes don't exist, but because working out eligibility is confusing, slow and rarely in their language.
      </SectionHeading>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {items.map(({ icon: Icon, title, body }) => (
          <motion.div key={title} {...fade} className="rounded-3xl bg-white p-7 ring-1 ring-line">
            <div className="mb-5 grid h-11 w-11 place-items-center rounded-2xl bg-marigold-soft text-[#8a5a07]">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function HowItDecides() {
  const steps = [
    { icon: UserRound, title: 'Person', body: 'Speaks in Tamil, Kannada or English, in their own words.', tone: 'bg-white text-ink ring-line' },
    { icon: Bot, title: 'Claude', body: 'Understands, asks for what’s missing, and explains the result with citations.', tone: 'bg-teal-900 text-white ring-teal-800' },
    { icon: Scale, title: 'Rule engine', body: 'Decides eligible / not eligible / need more info, rule by rule.', tone: 'bg-white text-ink ring-line' },
    { icon: BookOpenCheck, title: 'Official sources', body: 'Every rule links to the scheme’s official page and is human-reviewed.', tone: 'bg-white text-ink ring-line' },
  ]
  return (
    <section className="bg-teal-950 py-24 text-white">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-marigold">How it decides</p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">The model never decides eligibility.</h2>
            <p className="mt-4 text-lg leading-relaxed text-teal-100/80">
              Claude is brilliant at language: understanding a mother describing her family in Tamil, asking the right follow-up, and explaining a result kindly. Deciding who qualifies is a job for auditable rules. Scheme Saathi keeps the two apart, so every answer can be checked.
            </p>
            <Link to="/schemes" className="mt-8 inline-flex items-center gap-2 font-semibold text-marigold hover:underline">
              See the rules <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {steps.map(({ icon: Icon, title, body, tone }, i) => (
              <motion.div key={title} {...fade} transition={{ duration: 0.5, delay: i * 0.08 }} className={`relative rounded-3xl p-6 ring-1 ${tone}`}>
                <span className="absolute right-5 top-5 font-mono text-xs opacity-50">0{i + 1}</span>
                <Icon className="mb-4 h-6 w-6" />
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed opacity-75">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Principles() {
  const items = [
    { icon: CircleHelp, title: 'Unknown stays unknown', body: 'A fact nobody mentioned is never treated as a “no”. The assistant asks instead.' },
    { icon: BookOpenCheck, title: 'Every verdict cites a rule', body: 'Answers carry rule ids like KMUT-5 that link to the official source.' },
    { icon: ShieldCheck, title: 'No identifiers collected', body: 'It never asks for Aadhaar, bank or phone numbers. Profiles live only for the session.' },
    { icon: Gauge, title: 'Measured, not assumed', body: 'A 30-case multilingual eval scores verdicts, citations, abstention, language and cost.' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
      <SectionHeading eyebrow="Built for trust" title="Designed for the people it can't afford to get wrong" center />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body }) => (
          <motion.div key={title} {...fade} className="rounded-3xl bg-white p-6 ring-1 ring-line">
            <Icon className="mb-4 h-6 w-6 text-teal-700" />
            <h3 className="font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function ImpactFramework() {
  const metrics = [
    ['Entitlements found', 'Schemes a family qualifies for but wasn’t receiving, per 100 conversations'],
    ['Applications started', 'Share of eligible results followed by an application within 30 days'],
    ['Honest abstention', 'How often it says “I don’t know” instead of guessing'],
    ['Cost per conversation', 'Measured on every eval run, so the economics work for NGO budgets'],
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
      <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-marigold-soft via-white to-teal-50 p-8 ring-1 ring-line sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Impact framework</p>
            <h2 className="text-3xl font-extrabold tracking-tight">What a partner pilot would measure</h2>
            <p className="mt-4 leading-relaxed text-ink-soft">
              These are the outcomes a field pilot with an NGO or service-centre network would track. They are a measurement plan, not results: Phase 1 has not been piloted yet.
            </p>
            <Link to="/roadmap" className="mt-6 inline-flex items-center gap-2 font-semibold text-teal-800 hover:underline">
              <Waypoints className="h-4 w-4" /> See the roadmap
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {metrics.map(([t, d]) => (
              <div key={t} className="rounded-2xl bg-white/80 p-5 ring-1 ring-line">
                <p className="font-bold text-ink">{t}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Cta() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-teal-900 p-10 text-white sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-extrabold">Try it with a real family's situation.</h2>
          <p className="mt-2 text-teal-100/80">Start with a sample conversation in Tamil, Kannada or English.</p>
        </div>
        <Link to="/assistant" className="inline-flex items-center gap-2 rounded-full bg-marigold px-6 py-3.5 font-bold text-teal-950 transition hover:brightness-105">
          Open the assistant <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  )
}
