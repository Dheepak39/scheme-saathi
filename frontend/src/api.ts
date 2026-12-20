export type Lang = 'en' | 'ta' | 'kn'
export type Verdict = 'eligible' | 'not_eligible' | 'need_more_info'
export type Status = 'met' | 'not_met' | 'unknown'
export type Localized = Record<Lang, string>

export interface FieldSpec {
  type: 'bool' | 'int' | 'number' | 'enum'
  label: string
  ask: string
  options?: string[]
}

export interface Criterion {
  id: string
  text: string
  field?: string
  op?: string
  value?: unknown
  any_of?: Criterion[]
}

export interface Scheme {
  id: string
  name: Localized
  level: 'central' | 'state'
  state: string | null
  category: string
  benefit: Localized
  source_url: string
  how_to_apply: string
  last_checked: string | null
  verification_status: string
  notes?: string[]
  sources?: string[]
  criteria: Criterion[]
}

export interface Catalog {
  meta: { version: string; status: string; translation_status: string }
  fields: Record<string, FieldSpec>
  schemes: Scheme[]
}

export interface CriterionResult {
  id: string
  text: string
  status: Status
  field?: string
  any_of?: CriterionResult[]
}

export interface SchemeResult {
  scheme_id: string
  scheme_name: Localized
  benefit: Localized
  verdict: Verdict
  criteria: CriterionResult[]
  missing_fields: string[]
  questions: string[]
  source_url: string
  how_to_apply: string
  verification_status: string
}

export interface TraceStep {
  tool: string
  input: Record<string, unknown>
  ok: boolean
  error?: string
  verdicts?: Record<string, Verdict>
}

export interface ChatResponse {
  session_id: string
  mode: 'live' | 'demo'
  reply: string
  results: SchemeResult[]
  trace: TraceStep[]
  usage: { input_tokens: number; output_tokens: number; cost_usd: number; session_cost_usd: number; model: string } | null
  notice?: string
  redactions?: string[]
}

export interface PrivacyInfo {
  collected: { item: string; examples: string; why: string; where: string; kept: string }[]
  not_collected: string[]
  session_ttl_minutes: number
}

export interface DigiDoc {
  id: string
  title: string
  issuer: string
  shares: string[]
  never_shares: string[]
}

export interface DigiReceipt {
  consent_id: string
  provider: string
  purpose: string
  documents_read: string[]
  facts_shared: string[]
  documents_stored: boolean
  sent_to_model: string
  issued_at: string
}

export interface Integration {
  id: string
  name: string
  kind: 'channel' | 'core' | 'platform' | 'data' | 'insight'
  phase: 1 | 2 | 3
  status: 'live' | 'planned' | 'sandbox'
  summary: string
  unlocks: string
}

export interface EvalCase {
  id: string
  language: Lang
  category: string
  message: string
  expect: { verdicts?: Record<string, Verdict[]>; citations?: string[]; abstain?: boolean; forbid_eligible?: string[] }
}

export interface EvalRow {
  id: string
  passed: boolean
  checks: Record<string, boolean>
  seconds: number
  cost_usd: number
}

export interface EvalData {
  cases: EvalCase[]
  results: {
    summary: {
      run_at: string
      model: string
      cases: number
      passed: number
      metrics: Record<string, number | null>
      by_language: Record<Lang, string>
      avg_cost_usd: number
      avg_seconds: number
      total_cost_usd: number
    }
    rows: EvalRow[]
  } | null
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json() as Promise<T>
}

export const api = {
  health: () => request<{ ok: boolean; mode: 'live' | 'demo'; model: string }>('/api/health'),
  catalog: () => request<Catalog>('/api/catalog'),
  check: (profile: Record<string, unknown>) =>
    request<{ results: SchemeResult[]; warnings: string[] }>('/api/check', { method: 'POST', body: JSON.stringify({ profile }) }),
  chat: (message: string, session_id?: string) =>
    request<ChatResponse>('/api/chat', { method: 'POST', body: JSON.stringify({ message, session_id }) }),
  demoPrompts: () => request<{ id: string; language: Lang; prompt: string }[]>('/api/demo-prompts'),
  integrations: () => request<Integration[]>('/api/integrations'),
  evals: () => request<EvalData>('/api/evals'),
  privacy: () => request<PrivacyInfo>('/api/privacy'),
  deleteSession: (id: string) => request<{ deleted: boolean }>(`/api/session/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  digiDocuments: () => request<DigiDoc[]>('/api/digilocker/documents'),
  digiFetch: (documents: string[]) =>
    request<{ facts: Record<string, string | number | boolean>; receipt: DigiReceipt }>('/api/digilocker/fetch', { method: 'POST', body: JSON.stringify({ documents }) }),
}
