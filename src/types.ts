/** Shared data model for the registry SPA.
 *  Everything the UI renders comes from these shapes, so a new industry is
 *  just one JSON file in src/data/industries/ — no component changes. */

export type Priority = 'high' | 'med' | 'low'

/** How a company sits on a node. D / I / S / C in the matrix. */
export type Exposure = 'direct' | 'indirect' | 'supplier' | 'conglomerate'

export interface CompanyRef {
  /** Legal / display name */
  name: string
  /** Exchange:SYMBOL, e.g. "NSE/BSE: APEXTR" */
  ticker?: string
  exposure: Exposure
  /** One-line position metric shown in the company panel */
  metrics?: string
  /** Source line for the claim above */
  evidence?: string
}

export interface DrillLink {
  slug: string
  label: string
}

export interface BomNode {
  id: string
  name: string
  /** 0 = industry, 1 = system, 2 = component, 3 = material */
  level: number
  priority: Priority
  /** True when the node is an import / capacity constraint */
  bottleneck?: boolean
  /** What this node does in the chain */
  fn?: string
  importDep?: string
  concentration?: string
  drill?: DrillLink
  companies: CompanyRef[]
}

export interface Metric {
  val: string
  label: string
  sub?: string
  tone?: 'gold' | 'high' | 'default'
  /** Evidence bullets revealed in the metric modal */
  bullets?: string[]
}

export interface DigestItem {
  h: string
  text?: string
  bullets?: string[]
}

export interface LadderRung {
  tier: string
  /** Bold lead + body copy (plain text, **bold** supported) */
  body: string
  /** Named suppliers on the rung */
  suppliers?: string
}

export interface MatrixColumn {
  id: string
  short: string
  name?: string
}

export type MatrixCell = 'D' | 'I' | 'S' | 'C' | '-'

export interface MatrixRow {
  /** the entries have used both spellings; the component accepts either */
  company?: string
  name?: string
  ticker?: string
  cells: Record<string, MatrixCell>
}

export interface Bottleneck {
  title: string
  risk: string
  oppTitle: string
  opp: string
}

export interface ValuePool {
  name: string
  /** id of the node this pool belongs to — lets the money map size a segment
   *  by its profit share and colour it by its capture score */
  node?: string
  /** Share of industry operating profit, 0-100 */
  share: number
  note?: string
  /** True when this pool leaks to imports */
  leaks?: boolean
}

/** Value capture scores one node, not the industry: how well a segment of the
 *  chain keeps the money it generates. Deliberately separate from `scores` and
 *  never blended into the industry's overall — a segment can be a large pool
 *  and still a poor business. Each parameter is 1-5, 5 = most attractive. */
export interface ValueCaptureParams {
  op_share?: number | null
  pricing_power?: number | null
  roic?: number | null
  barriers?: number | null
  bottleneck?: number | null
  pool_growth?: number | null
  cash_conversion?: number | null
  switching?: number | null
}

export interface ValueCapture {
  /** id of a node in this entry's `nodes` */
  node: string
  params: ValueCaptureParams
  /** why these numbers — the evidence, not the verdict */
  basis?: string
}

/** One recorded change to an entry: what moved, from what, to what, and on what
 *  evidence. Revisions are otherwise invisible — analysis_date only moves on a
 *  full re-analysis, so a corrected tariff or capacity figure would show nothing. */
export interface EntryChange {
  /** ISO date the change was published */
  date: string
  /** the fact, old value, new value and source — one or two sentences */
  note: string
}

export interface Industry {
  slug: string
  title: string
  scope: string
  sector: string
  analysis_date: string
  universe?: string
  interest?: string
  depth?: string
  /** Row description on the registry grid */
  summary: string
  derived_from?: DrillLink | null
  drill_downs?: DrillLink[]
  /** Relaxed, non-hierarchical cross-links — adjacent entries, not parent/child */
  related?: DrillLink[]
  metrics: Metric[]
  digest: DigestItem[]
  /** Mermaid flowchart source for the system-overview diagram */
  diagram?: string
  ladder: LadderRung[]
  nodes: BomNode[]
  matrix?: { columns: MatrixColumn[]; rows: MatrixRow[] }
  bottlenecks: Bottleneck[]
  valuePools?: ValuePool[]
  /** node-level value capture — see ValueCapture */
  valueCapture?: ValueCapture[]
  /** categoryId -> 1..5, null when unscored */
  scores: Record<string, number | null>
  scoreBasis?: Record<string, string>
  scoreAsOf?: string
  footnote?: string
  /** last time this entry was changed at all — re-analysis or correction */
  updated?: string
  /** most recent first is NOT required; the UI sorts */
  changes?: EntryChange[]
}

export interface Category {
  id: string
  name: string
  weight: number
  lens: 'structural' | 'current'
}

export interface WeightsFile {
  categories: Category[]
  risk: { id: string; name: string }
  scale: Record<string, string>
  overall: { structural: number; current: number }
  matrixWeights?: {
    note?: string
    exposure: Record<'D' | 'S' | 'I' | 'C', number>
  }
  valueCapture: {
    note?: string
    params: { id: keyof ValueCaptureParams; name: string; short: string; weight: number }[]
    scale?: Record<string, string>
  }
}

/** A company rolled up across every industry that references it. */
export interface CompanyRollup {
  name: string
  /** url-safe id, unique across the roll-up — /company/<slug> */
  slug: string
  ticker?: string
  industriesCount: number
  directCount: number
  nodesCount: number
  industries: {
    slug: string
    title: string
    sector: string
    positions: { exposure: Exposure; nodes: string[] }[]
  }[]
}

export interface RankedIndustry {
  slug: string
  title: string
  sector: string
  structural: number | null
  current: number | null
  resilience: number | null
  riskAdjusted: number | null
  overall: number | null
  coverage: number
  scores: Record<string, number | null>
}

/* ------------------------------------------------------- generated index */
/* Everything the grid, the ranking and the company list need about an entry.
 * Generated at build time by scripts/build-index.mjs from the entry files —
 * never hand-edited. The full entry is code-split and loaded per page. */

export interface IndustrySummary {
  slug: string
  title: string
  scope: string
  sector: string
  analysis_date: string
  universe?: string
  interest?: string
  depth?: string
  summary: string
  derived_from?: DrillLink | null
  drill_downs?: DrillLink[]
  /** Relaxed, non-hierarchical cross-links — adjacent entries, not parent/child */
  related?: DrillLink[]
  scores: Record<string, number | null>
  // scoreBasis and scoreAsOf are NOT in the index - they live in the entry chunk
  /** nodes in the tree, and how many of them carry at least one company */
  nodesTotal: number
  nodesMapped: number
  /** first few unmapped node names — the research to-do list */
  emptyNodes?: string[]
}

export interface IndexNode {
  /** owning entry */
  s: string
  /** node name */
  n: string
  /** companies mapped on it — 0 is meaningful, it is a coverage gap */
  c: number
}

export interface RegistryIndex {
  generated: string
  industries: IndustrySummary[]
  companies: CompanyRollup[]
  nodes: IndexNode[]
  stats: {
    industries: number
    sectors: number
    companies: number
    mappings: number
    nodes: number
    multiIndustry: number
    latest: string
  }
}
