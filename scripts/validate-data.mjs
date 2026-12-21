#!/usr/bin/env node
/** Data contract check for src/data/industries/*.json.
 *  Run: npm run validate:data
 *  Exits non-zero on an error; warnings do not fail the build. */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'src/data/industries')
const weights = JSON.parse(readFileSync(join(root, 'src/data/weights.json'), 'utf8'))
const sectorVocab = JSON.parse(readFileSync(join(root, 'src/data/sectors.json'), 'utf8')).sectors
const sectorSet = new Set(sectorVocab)



const files = readdirSync(dir).filter((f) => f.endsWith('.json'))

const errors = []
const warnings = []

/* ------------------------------------------------------------------ css guard
   Three layout bugs came from the same shape: a data-driven string inside a
   `white-space: nowrap` element widened the page, Android expanded the layout
   viewport, and every fixed-position popup hung off the right edge. The CSS
   below is reviewed and safe; a NEW nowrap rule has to be a deliberate choice,
   because whatever it wraps will eventually receive a long string. */
const NOWRAP_ALLOWED = new Set([
  '.sr-only',
  '.brand__title',
  '.app-nav__link',
  '.chip',
  '.ctrl-btn',
  '.vc th',
  '.node-btn__meta',
  'table.data thead th',
  '.industry-cell',
  '.section-nav a',
  '.mm__pt',
])
const cssPath = join(root, 'src/styles/registry.css')
if (existsSync(cssPath)) {
  const css = readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].split('\n').pop().trim().replace(/\s+/g, ' ')
    if (!/white-space:\s*nowrap/.test(m[2])) continue
    if (NOWRAP_ALLOWED.has(selector)) continue
    errors.push(`css: "${selector}" uses white-space: nowrap and is not on the reviewed list — long data in it will widen the page on mobile (see scripts/check-layout.mjs)`)
  }
}

const slugs = new Set()
const industries = []

for (const file of files) {
  let data
  try {
    data = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  } catch (e) {
    errors.push(`${file}: invalid JSON — ${e.message}`)
    continue
  }
  const at = (msg) => `${file}: ${msg}`

  if (!data.slug) errors.push(at('missing "slug"'))
  else {
    if (data.slug !== file.replace(/\.json$/, '')) {
      errors.push(at(`slug "${data.slug}" must match the file name`))
    }
    if (slugs.has(data.slug)) errors.push(at(`duplicate slug "${data.slug}"`))
    slugs.add(data.slug)
  }

  for (const key of ['title', 'scope', 'sector', 'analysis_date', 'summary']) {
    if (!data[key]) errors.push(at(`missing "${key}"`))
  }

  // change log: a revision must say what moved and when, and cannot predate the
  // analysis it revises
  if (data.updated) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) errors.push(at('"updated" must be YYYY-MM-DD'))
    else if (String(data.updated) < String(data.analysis_date)) {
      errors.push(at('"updated" is before "analysis_date"'))
    }
  }
  if (data.changes !== undefined) {
    if (!Array.isArray(data.changes)) errors.push(at('"changes" must be an array'))
    else {
      data.changes.forEach((c, i) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(c?.date ?? ''))) errors.push(at(`changes[${i}].date must be YYYY-MM-DD`))
        if (!c?.note || String(c.note).trim().length < 15) {
          errors.push(at(`changes[${i}].note must say what changed — the fact, old value, new value and source`))
        }
      })
      if (data.changes.length && !data.updated) {
        errors.push(at('"changes" is set but "updated" is not — a revision must carry the date it was made'))
      }
    }
  }

  // sector is a controlled vocabulary: a near-duplicate name splits the grid,
  // which is how "Electrical & electronics", "Electronics & semiconductors" and
  // "Semiconductors & power electronics" all ended up in one registry
  if (data.sector && !sectorSet.has(data.sector)) {
    errors.push(
      at(
        `sector "${data.sector}" is not in src/data/sectors.json — reuse one of the ${sectorVocab.length} sectors there, or add this one deliberately`,
      ),
    )
  }
  // AGENT.md §22.5: a "Market & growth" digest card is mandatory — an entry
  // without one has no growth read at all
  if (!(data.digest ?? []).some((c) => /market|growth/i.test(String(c?.h ?? '')))) {
    warnings.push(at('no "Market & growth" digest card — §22.5 makes it mandatory'))
  }

  // scope is the geography + lens ("INDIA"), not a description — a long one
  // becomes the page's H1 alongside the title and swamps the masthead
  if (typeof data.scope === 'string' && data.scope.length > 60) {
    warnings.push(at(`"scope" is ${data.scope.length} chars — keep it to the geography/lens (e.g. "INDIA"); the description belongs in "summary"`))
  }
  // universe / interest / depth are short controlled labels as well — same failure mode,
  // same rule: a sentence here renders as a label and crowds out the content beside it
  for (const key of ['universe', 'interest', 'depth']) {
    if (typeof data[key] === 'string' && data[key].length > 40) {
      warnings.push(at(`"${key}" is ${data[key].length} chars — keep it to a short controlled value; the qualifier belongs in "summary"`))
    }
  }

  if (!Array.isArray(data.metrics) || data.metrics.length === 0) errors.push(at('"metrics" must be a non-empty array'))
  if (!Array.isArray(data.nodes) || data.nodes.length === 0) errors.push(at('"nodes" must be a non-empty array'))

  const nodeIds = new Set()
  for (const n of data.nodes ?? []) {
    if (!n.id) errors.push(at('node without "id"'))
    if (nodeIds.has(n.id)) errors.push(at(`duplicate node id "${n.id}"`))
    nodeIds.add(n.id)
    if (!['high', 'med', 'low'].includes(n.priority)) {
      errors.push(at(`node "${n.id}": priority must be high | med | low`))
    }
    if (typeof n.level !== 'number') errors.push(at(`node "${n.id}": "level" must be a number`))
    for (const c of n.companies ?? []) {
      if (!c.name) errors.push(at(`node "${n.id}": company without "name"`))
      if (!['direct', 'indirect', 'supplier', 'conglomerate'].includes(c.exposure)) {
        errors.push(at(`company "${c.name}": exposure must be direct | indirect | supplier | conglomerate`))
      }
    }
  }

  for (const [id, score] of Object.entries(data.scores ?? {})) {
    const known = weights.categories.some((c) => c.id === id) || id === weights.risk.id
    if (!known) errors.push(at(`unknown score category "${id}"`))
    if (score !== null && (!Number.isInteger(score) || score < 1 || score > 5)) {
      errors.push(at(`score "${id}" must be an integer 1–5 or null`))
    }
  }
  for (const c of weights.categories) {
    if (data.scores?.[c.id] === undefined) warnings.push(at(`no score for "${c.id}" (shown as unscored)`))
  }

  // Value capture became part of the standard on 2026-12-06: every entry
  // analysed from then on must carry it. Older entries are exempt until the
  // backfill reaches them, so the rule cannot block the current pipeline.
  const VC_REQUIRED_FROM = '2026-12-06'
  if (String(data.analysis_date ?? '') >= VC_REQUIRED_FROM && !(data.valueCapture ?? []).length) {
    errors.push(at(`no "valueCapture" — mandatory for every entry analysed on or after ${VC_REQUIRED_FROM}`))
  }

  // node-level value capture: separate from scores, keyed by node id
  const vcParams = new Set((weights.valueCapture?.params ?? []).map((x) => x.id))
  const vcSeen = new Set()
  for (const vc of data.valueCapture ?? []) {
    if (!vc.node) errors.push(at('valueCapture entry without "node"'))
    else if (!nodeIds.has(vc.node)) errors.push(at(`valueCapture node "${vc.node}" is not a node id`))
    if (vcSeen.has(vc.node)) errors.push(at(`valueCapture node "${vc.node}" scored twice`))
    vcSeen.add(vc.node)
    for (const [k, v] of Object.entries(vc.params ?? {})) {
      if (!vcParams.has(k)) errors.push(at(`valueCapture unknown parameter "${k}"`))
      if (v !== null && (!Number.isInteger(v) || v < 1 || v > 5)) {
        errors.push(at(`valueCapture ${vc.node}.${k} must be an integer 1-5 or null`))
      }
    }
    const given = Object.values(vc.params ?? {}).filter((v) => typeof v === 'number').length
    if (given === 0) errors.push(at(`valueCapture "${vc.node}" scores nothing`))
    if (given < 4) warnings.push(at(`valueCapture "${vc.node}" covers ${given} of 8 parameters — thin`))
    if (!vc.basis) warnings.push(at(`valueCapture "${vc.node}" has no basis line`))
    if (!(data.valuePools ?? []).some((p) => p.node === vc.node)) {
      warnings.push(at(`valueCapture "${vc.node}" has no valuePools entry with "node" — it cannot be sized on the money map`))
    }
  }

  if (data.matrix?.columns) {
    for (const col of data.matrix.columns) {
      if (!nodeIds.has(col.id)) errors.push(at(`matrix column "${col.id}" is not a node id`))
    }
    for (const row of data.matrix.rows ?? []) {
      if (!row.company && !row.name) {
        errors.push(at(`matrix row has neither "company" nor "name" — it would render blank`))
      }
      for (const [k, v] of Object.entries(row.cells ?? {})) {
        if (!['D', 'I', 'S', 'C', '-'].includes(v)) errors.push(at(`matrix cell ${row.company}/${k} = "${v}" is invalid`))
      }
    }
  }

  if (data.diagram && !data.diagram.trim().startsWith('graph')) {
    warnings.push(at('"diagram" does not look like mermaid flowchart source'))
  }
  // one line per entry, not one per node: 600+ empty-node warnings buried the
  // warnings that matter (a bad score id, a broken lineage link)
  const emptyNodes = (data.nodes ?? []).filter((n) => (n.companies ?? []).length === 0)
  if (emptyNodes.length) {
    const pct = Math.round(((data.nodes.length - emptyNodes.length) / Math.max(data.nodes.length, 1)) * 100)
    warnings.push(
      at(
        `${emptyNodes.length} of ${data.nodes.length} nodes have no company (${pct}% mapped) — see /coverage`,
      ),
    )
  }

  industries.push(data)
}

// sector drift: "Electronics & semiconductors" and "Semiconductors & power
// electronics" are one family, but they render as two groups at opposite ends
// of the registry grid
const SECTOR_STOP = new Set(['and', 'the', 'of', 'for'])
const sectorWords = (s) =>
  new Set(
    String(s).toLowerCase().replace(/&/g, ' ').split(/[^a-z0-9]+/).filter((w) => w && !SECTOR_STOP.has(w)),
  )
const sectorNames = [...new Set(industries.map((i) => i.sector))]
for (let i = 0; i < sectorNames.length; i++) {
  for (let j = i + 1; j < sectorNames.length; j++) {
    const a = sectorWords(sectorNames[i])
    const b = sectorWords(sectorNames[j])
    const shared = [...a].filter((w) => b.has(w)).length
    const union = new Set([...a, ...b]).size
    if (shared >= 2 && shared / union >= 0.5) {
      warnings.push(`sectors "${sectorNames[i]}" and "${sectorNames[j]}" overlap — use one name`)
    }
  }
}

// related[] is a sideways link: it must point at a written entry and be
// symmetric, or one page shows a link the other does not return
for (const ind of industries) {
  for (const r of ind.related ?? []) {
    if (!r.slug) errors.push(`${ind.slug}: related entry without a slug`)
    else if (r.slug === ind.slug) errors.push(`${ind.slug}: related points at itself`)
    else if (!slugs.has(r.slug)) errors.push(`${ind.slug}: related "${r.slug}" does not exist`)
  }
}
for (const ind of industries) {
  for (const r of ind.related ?? []) {
    const other = industries.find((x) => x.slug === r.slug)
    if (other && !(other.related ?? []).some((x) => x.slug === ind.slug)) {
      errors.push(`${ind.slug} → ${r.slug}: related link is one-way (${r.slug} does not link back)`)
    }
  }
}

// cross-entry links
for (const ind of industries) {
  if (ind.derived_from && !slugs.has(ind.derived_from.slug)) {
    errors.push(`${ind.slug}: derived_from "${ind.derived_from.slug}" does not exist`)
  }
  for (const d of ind.drill_downs ?? []) {
    if (!slugs.has(d.slug)) warnings.push(`${ind.slug}: drill-down "${d.slug}" not written yet`)
  }
  // `related` is relaxed: it need not be reciprocated, and it is not a parent link.
  // It still must not point at a slug that will never exist.
  for (const r of ind.related ?? []) {
    if (!slugs.has(r.slug)) warnings.push(`${ind.slug}: related "${r.slug}" not written yet`)
  }
}

console.log(`checked ${files.length} industries · ${slugs.size} slugs`)
for (const w of warnings) console.log(`  warn  ${w}`)
for (const e of errors) console.log(`  ERROR ${e}`)
if (errors.length) {
  console.log(`\n${errors.length} error(s) — fix before shipping.`)
  process.exit(1)
}
console.log('data OK')
