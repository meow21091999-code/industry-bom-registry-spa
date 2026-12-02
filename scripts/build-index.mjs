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
  scoreBasis: i.scoreBasis,
  scoreAsOf: i.scoreAsOf,
}))

/* --------------------------------------------------------------- companies */
/* Rolled up from every entry's nodes — the same rule the app used to apply in
   the browser, now computed once at build time. */

const map = new Map()
for (const industry of entries) {
  for (const node of industry.nodes ?? []) {
    for (const c of node.companies ?? []) {
      let row = map.get(c.name)
      if (!row) {
        row = {
          name: c.name,
          ticker: c.ticker,
          industriesCount: 0,
          directCount: 0,
          nodesCount: 0,
          industries: [],
        }
        map.set(c.name, row)
      }
      if (!row.ticker && c.ticker) row.ticker = c.ticker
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

writeFileSync(
  out,
  JSON.stringify({ generated: new Date().toISOString(), industries, companies, stats }, null, 1) + '\n',
  'utf8',
)

const kb = (readFileSync(out).length / 1024).toFixed(1)
console.log(
  `index: ${stats.industries} industries · ${stats.companies} companies · ${stats.nodes} nodes · ${kb} KB → src/data/registry-index.json`,
)
