#!/usr/bin/env node
/** Generates src/data/registry-index.json.
 *
 *  The grid, the ranking and the company master list only need a summary of each
 *  entry plus the company roll-up. Building that here — at build time, from the
 *  entry files — lets the app code-split the full entries and load one only when
 *  its page is opened, so the first paint no longer carries every industry.
 *
 *  SOURCE OF TRUTH stays src/data/industries/*.json. This file is generated:
 *  never hand-edit it, and never commit it. Run by `prebuild` / `predev`, so it
 *  cannot drift from the entries. */

import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'src/data/industries')
const out = join(root, 'src/data/registry-index.json')

const exposureOrder = ['direct', 'indirect', 'supplier', 'conglomerate']

const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
const entries = files.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))

/** Newest analysis first, then alphabetical — the registry's default order. */
entries.sort(
  (a, b) =>
    (b.analysis_date || '').localeCompare(a.analysis_date || '') ||
    String(a.title).localeCompare(String(b.title)),
)

const industries = entries.map((i) => ({
  slug: i.slug,
  title: i.title,
  scope: i.scope,
  sector: i.sector,
  analysis_date: i.analysis_date,
  universe: i.universe,
  interest: i.interest,
  depth: i.depth,
  summary: i.summary,
  derived_from: i.derived_from ?? null,
  drill_downs: i.drill_downs ?? [],
  related: i.related ?? [],
  scores: i.scores ?? {},
  // scoreBasis (nine evidence lines per entry) is ~60% of this index and is read
  // only by the ranking page's notes, so it stays in the entry chunk and is
  // fetched on demand. scoreAsOf goes with it.
  // node coverage: how much of the tree has a company mapped. `emptyNodes` is
  // capped — enough to name the gaps on the coverage view without carrying the
  // whole tree into the index.
  nodesTotal: (i.nodes ?? []).length,
  nodesMapped: (i.nodes ?? []).filter((n) => (n.companies ?? []).length > 0).length,
  emptyNodes: (i.nodes ?? [])
    .filter((n) => (n.companies ?? []).length === 0)
    .slice(0, 5)
    .map((n) => n.name),
}))

/* --------------------------------------------------------------- companies */
/* Rolled up from every entry's nodes — the same rule the app used to apply in
   the browser, now computed once at build time. */

/* Company identity. Entries are written at different times, so the same listed
   company arrives as "Adani Enterprises", "Adani Enterprises Ltd" and
   "Adani Enterprises Limited". Keying on the raw string listed it two or three
   times in the master list, so the key is a normalised name: lowercased,
   punctuation dropped, corporate suffixes removed. Parenthetical qualifiers
   are deliberately kept — "SKF India (Industrial)" and "SKF India
   (Automotive)" are different positions, not one company. */
const SUFFIX = /\b(ltd|limited|inc|incorporated|plc|pvt|private|corp|corporation|co|company|llp)\b/g
function nameKey(name) {
  return String(name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(SUFFIX, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/* The same listed entity can also arrive under a qualified name —
   "Adani Enterprises Ltd (Adani Solar)" is still ADANIENT. The ticker is the
   identity when there is one, so a symbol match merges; a different symbol
   keeps the rows apart ("SKF India Ltd" SKFINDIA and "SKF India (Industrial)"
   SKFINDUS are two separate listed companies). */
const EXCHANGE = new Set(['NSE', 'BSE', 'NSEBSE', 'MCX', 'NASDAQ', 'NYSE', 'NSE/BSE'])
function tickerSymbol(t) {
  if (!t) return ''
  for (const tok of String(t).toUpperCase().split(/[^A-Z0-9&]+/).filter(Boolean)) {
    if (EXCHANGE.has(tok)) continue
    if (/^\d+$/.test(tok)) continue // BSE scrip codes are numbers, not symbols
    if (tok.length < 2) continue
    return tok
  }
  return ''
}

const map = new Map()
const bySymbol = new Map()
for (const industry of entries) {
  for (const node of industry.nodes ?? []) {
    for (const c of node.companies ?? []) {
      const sym = tickerSymbol(c.ticker)
      const key = (sym && bySymbol.get(sym)) || nameKey(c.name) || c.name
      if (sym && !bySymbol.has(sym)) bySymbol.set(sym, key)
      let row = map.get(key)
      if (!row) {
        row = {
          name: c.name,
          ticker: c.ticker,
          // a stable, addressable id: the merge rules above already guarantee
          // one row per company, and 432 names slugify to 432 distinct slugs
          slug: String(c.name)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, ''),
          industriesCount: 0,
          directCount: 0,
          nodesCount: 0,
          industries: [],
        }
        map.set(key, row)
      } else {
        // prefer the plain legal name over a parenthetically qualified one,
        // otherwise keep the fuller variant
        const cur = row.name ?? ''
        const plain = !String(c.name ?? '').includes('(')
        const curPlain = !cur.includes('(')
        if ((plain && !curPlain) || (plain === curPlain && (c.name ?? '').length > cur.length)) {
          row.name = c.name
        }
      }
      if ((c.ticker ?? '').length > (row.ticker ?? '').length) row.ticker = c.ticker
      let ind = row.industries.find((x) => x.slug === industry.slug)
      if (!ind) {
        ind = { slug: industry.slug, title: industry.title, sector: industry.sector, positions: [] }
        row.industries.push(ind)
        row.industriesCount += 1
      }
      let pos = ind.positions.find((p) => p.exposure === c.exposure)
      if (!pos) {
        pos = { exposure: c.exposure, nodes: [] }
        ind.positions.push(pos)
      }
      if (!pos.nodes.includes(node.name)) {
        pos.nodes.push(node.name)
        row.nodesCount += 1
      }
      if (c.exposure === 'direct') row.directCount += 1
    }
  }
}

const companies = [...map.values()]
  .map((c) => ({
    ...c,
    industries: c.industries.map((i) => ({
      ...i,
      positions: [...i.positions].sort(
        (a, b) => exposureOrder.indexOf(a.exposure) - exposureOrder.indexOf(b.exposure),
      ),
    })),
  }))
  .sort(
    (a, b) =>
      b.industriesCount - a.industriesCount ||
      b.nodesCount - a.nodesCount ||
      a.name.localeCompare(b.name),
  )

/* Slugs are assigned AFTER merging, from the final display name: computed at
   row creation they froze the first spelling seen ("SKF India" -> skf-india
   while the row later displayed "SKF India Ltd"). Collisions get a numeric
   suffix rather than silently sharing a URL. */
const usedSlugs = new Set()
for (const c of companies) {
  const base =
    String(c.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'company'
  let slug = base
  let n = 2
  while (usedSlugs.has(slug)) slug = `${base}-${n++}`
  usedSlugs.add(slug)
  c.slug = slug
}

const stats = {
  industries: entries.length,
  sectors: new Set(entries.map((i) => i.sector)).size,
  companies: companies.length,
  mappings: entries.reduce(
    (s, i) => s + (i.nodes ?? []).reduce((n, node) => n + (node.companies ?? []).length, 0),
    0,
  ),
  nodes: entries.reduce((s, i) => s + (i.nodes ?? []).length, 0),
  multiIndustry: companies.filter((c) => c.industriesCount > 1).length,
  latest: entries[0]?.analysis_date ?? '',
}

/* Every node name, flat: search needs to see the tree, including the nodes that
   carry no company and therefore appear nowhere in the company roll-up. */
const nodes = entries.flatMap((i) => (i.nodes ?? []).map((n) => ({ s: i.slug, n: n.name, c: (n.companies ?? []).length })))

writeFileSync(
  out,
  JSON.stringify({ generated: new Date().toISOString(), industries, companies, nodes, stats }, null, 1) + '\n',
  'utf8',
)

const kb = (readFileSync(out).length / 1024).toFixed(1)
console.log(
  `index: ${stats.industries} industries · ${stats.companies} companies · ${stats.nodes} nodes · ${kb} KB → src/data/registry-index.json`,
)
