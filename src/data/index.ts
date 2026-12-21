/** Data access layer.
 *
 *  Two tiers, so the first paint stays small however many industries the
 *  registry holds:
 *
 *  1. A generated SUMMARY INDEX (./registry-index.json) — slug, title, sector,
 *     scope, date, scores, plus the company roll-up and the stats. It is built
 *     from the entry files by scripts/build-index.mjs on every build, and it is
 *     what the registry grid, the ranking and the company list read.
 *
 *  2. The FULL ENTRIES, code-split one chunk per industry and fetched only when
 *     its page is opened (loadIndustry).
 *
 *  The source of truth is still one JSON file per industry in ./industries:
 *  add a file, run the build, and both tiers regenerate. Never hand-edit the
 *  index. */

import type {
  CompanyRollup,
  Exposure,
  Industry,
  IndexNode,
  IndustrySummary,
  RankedIndustry,
  RegistryIndex,
  WeightsFile,
} from '../types'
import index from './registry-index.json'
import weights from './weights.json'

export const WEIGHTS = weights as WeightsFile
export const CATEGORIES = WEIGHTS.categories
export const RISK = WEIGHTS.risk

const registry = index as RegistryIndex

/** Summaries, newest analysis first — the registry's default order. */
export const INDUSTRIES: IndustrySummary[] = registry.industries

export const BY_SLUG = new Map(INDUSTRIES.map((i) => [i.slug, i]))

export function getSummary(slug: string | undefined): IndustrySummary | undefined {
  return slug ? BY_SLUG.get(slug) : undefined
}

/* ------------------------------------------------------------ full entries */
/* Non-eager glob: Vite emits one chunk per industry and nothing is fetched
   until a page asks for it. */

const loaders = import.meta.glob('./industries/*.json') as Record<
  string,
  () => Promise<{ default: Industry }>
>

const cache = new Map<string, Industry>()

/** Fetch one full entry (metrics, digest, tree, matrix, pools). Cached. */
export async function loadIndustry(slug: string | undefined): Promise<Industry | undefined> {
  if (!slug) return undefined
  const hit = cache.get(slug)
  if (hit) return hit
  const loader = loaders[`./industries/${slug}.json`]
  if (!loader) return undefined
  const mod = await loader()
  cache.set(slug, mod.default)
  return mod.default
}

/** True when the slug exists — from the summary index, without loading the entry. */
export function hasIndustry(slug: string | undefined): boolean {
  return Boolean(slug && BY_SLUG.has(slug))
}

export interface SectorGroup {
  sector: string
  industries: IndustrySummary[]
}

/** Registry grid: sectors in first-seen order, industries newest first. */
export const SECTORS: SectorGroup[] = (() => {
  const map = new Map<string, IndustrySummary[]>()
  for (const i of INDUSTRIES) {
    const list = map.get(i.sector) ?? []
    list.push(i)
    map.set(i.sector, list)
  }
  return [...map.entries()]
    .map(([sector, industries]) => ({ sector, industries }))
    // alphabetical: the list is navigated by name, and count-ordering moved a
    // sector every time an entry was added
    .sort((a, b) => a.sector.localeCompare(b.sector))
})()

/* ---------------------------------------------------------------- ranking */

function weightedScore(
  scores: Record<string, number | null>,
  lens: 'structural' | 'current',
): number | null {
  const cats = CATEGORIES.filter((c) => c.lens === lens)
  let acc = 0
  let wsum = 0
  for (const c of cats) {
    const v = scores[c.id]
    if (typeof v === 'number') {
      acc += v * c.weight
      wsum += c.weight
    }
  }
  if (!wsum) return null
  // mean of the categories that actually have a score, on a 0-100 scale,
  // so an unscored category lowers coverage rather than the score itself
  return (acc / wsum) * 20
}

export function rankIndustry(i: IndustrySummary): RankedIndustry {
  const structural = weightedScore(i.scores, 'structural')
  const current = weightedScore(i.scores, 'current')
  const resilience = typeof i.scores[RISK.id] === 'number' ? (i.scores[RISK.id] as number) : null
  const base =
    structural !== null && current !== null
      ? structural * WEIGHTS.overall.structural + current * WEIGHTS.overall.current
      : (structural ?? current)
  const overall = base === null ? null : base * (resilience ? resilience / 5 : 1)
  const riskAdjusted = structural === null ? null : structural * (resilience ? resilience / 5 : 1)
  const scored = CATEGORIES.filter((c) => typeof i.scores[c.id] === 'number').length
  return {
    slug: i.slug,
    title: i.title,
    sector: i.sector,
    structural,
    current,
    resilience,
    riskAdjusted,
    overall,
    coverage: Math.round((scored / (CATEGORIES.length + 1)) * 100),
    scores: i.scores,
  }
}

export const RANKED: RankedIndustry[] = INDUSTRIES.map(rankIndustry).sort(
  (a, b) => (b.overall ?? -1) - (a.overall ?? -1),
)

/* --------------------------------------------------------------- companies */

/** Rolled up at build time from every entry's nodes — see scripts/build-index.mjs. */
export const COMPANIES: CompanyRollup[] = registry.companies

/** Every node name in the registry, flat — what makes node-level search possible. */
export const NODES: IndexNode[] = registry.nodes

export const DATA_STATS = registry.stats

/** When the summary index was generated — useful for spotting a stale build. */
export const INDEX_GENERATED = registry.generated

/** Simple, case-insensitive substring match across any of the given strings. */
export function matches(query: string, ...haystack: (string | undefined | null)[]): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return haystack.some((h) => (h ?? '').toLowerCase().includes(q))
}

export const EXPOSURE_LABEL: Record<Exposure, string> = {
  direct: 'Direct',
  indirect: 'Indirect',
  supplier: 'Supplier',
  conglomerate: 'Conglomerate',
}

/* ------------------------------------------------------- company page links */

const CORP_SUFFIX = /\b(ltd|limited|inc|incorporated|plc|pvt|private|corp|corporation|co|company|llp)\b/g
const EXCHANGES = new Set(['NSE', 'BSE', 'NSEBSE', 'MCX', 'NYSE', 'NASDAQ'])

const normName = (v: string) =>
  String(v)
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(CORP_SUFFIX, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** "NSE/BSE: SKFINDIA" -> "SKFINDIA"; skips exchange names and BSE scrip codes. */
const symbol = (t?: string) => {
  if (!t) return ''
  const tokens = String(t)
    .toUpperCase()
    .split(/[^A-Z0-9&]+/)
    .filter((x) => x && !EXCHANGES.has(x) && !/^\d+$/.test(x) && x.length >= 2)
  return tokens[0] ?? ''
}

/** The /company/<slug> for a company as an entry spells it.
 *
 *  Ticker first, because that is the identity; the name is a fallback. Returns
 *  undefined when the match is ambiguous — a wrong link is worse than no link. */
export function companySlugFor(name: string, ticker?: string): string | undefined {
  const sym = symbol(ticker)
  if (sym) {
    const hit = COMPANIES.find((c) => symbol(c.ticker) === sym)
    if (hit) return hit.slug
  }
  const key = normName(name)
  if (!key) return undefined
  const byName = COMPANIES.filter((c) => normName(c.name) === key)
  return byName.length === 1 ? byName[0].slug : undefined
}
