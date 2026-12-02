# Industry BOM Registry — React SPA

A single-page application for a registry of industry bill-of-materials and value-chain
dissections. One page per industry, each with:

- a **metric strip** — every headline number opens its evidence in a modal
- a **digest** — the three-card summary read before any table
- a **system-overview diagram** — level 0 → systems → components, zoomable and pannable
- a **value-chain ladder** — raw material → aftermarket, with supplier tiers
- a **BOM tree + click-through company map** — click a node, see its listed companies, exposure and evidence
- a **company × node matrix** — D direct · I indirect · S supplier · C conglomerate
- **bottlenecks** — each risk paired with the substitution it creates
- **value pools** — where the profit sits, and which pool leaks to imports
- a **nine-category scorecard** — 1 very unattractive → 5 highly attractive, missing evidence shown as unavailable

Plus three derived views that rebuild themselves from the industry files:

| Route | View | Derived from |
| --- | --- | --- |
| `/` | Registry grid, grouped by sector, filterable | `src/data/industries/*.json` |
| `/ranked` | Industry ranking table, sortable on every column | category scores × `src/data/weights.json` |
| `/companies` | Company master list, expandable positions | every `companies[]` on every node |

> **The registry is empty until you publish.** `src/data/industries/` holds the entries —
> one JSON file per industry, added by the agent as it analyses each one. Every screen reads
> from those files; nothing in the UI is hard-coded.

## Stack

Vite · React 18 · TypeScript · React Router (hash routing, so deep links work on GitHub
Pages without a server rewrite) · plain CSS design system in `src/styles/registry.css`.
No component library, no CSS framework, no state library.

## Commands

```bash
npm install
npm run dev            # local dev server
npm run validate:data  # check every industry JSON against the schema
npm run build          # index + typecheck + production build into dist/
npm run build:index    # regenerate the summary index on its own
npm run preview        # serve the production build
```

`dev` and `build` regenerate the summary index first (`predev` / `prebuild`), so it can
never drift from the entry files. It is gitignored — never edit or commit it.

## How the data is loaded

Two tiers, so first paint stays small however many industries the registry holds:

| Tier | What | When |
| --- | --- | --- |
| `src/data/registry-index.json` | generated summary of every entry — slug, title, sector, scope, date, scores, plus the company roll-up and the stats | built by `scripts/build-index.mjs`, shipped with the app (~3 KB per entry) |
| `src/data/industries/<slug>.json` | the full entry — metrics, digest, diagram, ladder, nodes, matrix, bottlenecks, pools | code-split into its own chunk, fetched only when its page opens (~3 KB gzipped) |

The grid, `/ranked` and `/companies` read the index; a detail page calls `loadIndustry(slug)`
and renders once its chunk arrives. Adding entries therefore grows the first load only by the
index, not by the whole dataset. There is no API and no database — the JSON files in the repo
are the store, and git is the history.

## Adding an industry

1. Create `src/data/industries/<slug>.json`. The file name must equal the `slug`.
2. Run `npm run validate:data`.
3. `npm run build` — the registry grid, ranking and company list pick it up automatically.

Minimum viable entry:

```jsonc
{
  "slug": "my-industry-india",
  "title": "My Industry",
  "scope": "INDIA",
  "sector": "Power & Electrical Infrastructure",
  "analysis_date": "2026-11-29",
  "summary": "One paragraph shown on the registry grid.",
  "metrics":  [{ "val": "₹0", "label": "Headline", "sub": "basis", "tone": "gold", "bullets": ["Evidence"] }],
  "digest":   [{ "h": "Snapshot", "text": "Three sentences." }],
  "ladder":   [{ "tier": "Tier 4 · Raw", "body": "**Input** · other inputs", "suppliers": "Named suppliers" }],
  "nodes":    [{ "id": "node-1", "name": "Node name", "level": 2, "priority": "high",
                 "bottleneck": true, "fn": "What the node does",
                 "importDep": "High — imported inputs", "concentration": "Oligopoly",
                 "companies": [{ "name": "Example Ltd", "ticker": "NSE/BSE: EXMPL",
                                 "exposure": "direct", "metrics": "Position line",
                                 "evidence": "Source and date" }] }],
  "matrix":   { "columns": [{ "id": "node-1", "short": "Node" }],
                "rows": [{ "company": "Example Ltd", "ticker": "EXMPL", "cells": { "node-1": "D" } }] },
  "bottlenecks": [{ "title": "Input", "risk": "Why it constrains the chain",
                    "oppTitle": "Domestic substitute", "opp": "Who captures the switch" }],
  "valuePools":  [{ "name": "Pool", "share": 40, "note": "Comment", "leaks": false }],
  "scores":   { "economics": 3, "opportunity": 4, "competitive": 3, "value_chain": 3,
                "capital": 3, "technology": 3, "cycle": 3, "valuation": 3, "risk": 3 },
  "scoreBasis": { "economics": "Why this score." },
  "footnote": "Method note."
}
```

Optional keys: `universe`, `interest`, `depth`, `derived_from`, `drill_downs`, `related`,
`diagram` (mermaid flowchart source), `scoreAsOf`.

`universe`, `interest` and `depth` are short **controlled values**, not prose — they render as
labels beside the title. Use `INDIA — NSE / BSE listed`, `Investment research`, and
`Breadth-first Phase 1` or `Depth-first drill-down`. Any qualifier (NSE Emerge SME inclusion,
the materiality floor, a foreign/unlisted context tier, how deep the expansion went) belongs
in `summary`.

Three link types, deliberately distinct:

| Field | Shape | Meaning |
| --- | --- | --- |
| `derived_from` | `{slug, label}` | **Strict.** This entry was carved out of that node. One parent, and the parent must list this entry in `drill_downs`. |
| `drill_downs` | `[{slug, label}]` | **Strict.** Children promoted out of this entry. Each child must name this entry in `derived_from`. |
| `related` | `[{slug, label}]` | **Relaxed.** Adjacent entries on the same supply chain, with no parent/child claim. Need not be reciprocated. |

Rules the validator enforces:

- `slug` equals the file name and is unique
- `metrics` and `nodes` are non-empty
- node `priority` is `high | med | low`; `level` is a number (1 system, 2 component, 3 material)
- every company `exposure` is `direct | indirect | supplier | conglomerate`
- `matrix.columns[].id` must be a node id; cells are `D | I | S | C | -`
- scores are integers 1–5 or `null`; unknown category ids are rejected
- `derived_from.slug` and `drill_downs[].slug` must point at real entries (drill-downs only warn, so a page can be listed before it is written)
- `related[].slug` must point at a real entry (warning only — a related entry may be written later)
- `scope`, `universe`, `interest` and `depth` are length-warned: they render as labels, so a description there is a warning, not an error

## How the derived numbers work

The company roll-up and the registry stats are computed at build time by
`scripts/build-index.mjs`; the ranking is computed in the browser from the index's scores.
Weights live in `src/data/weights.json` (six structural categories, two current, one risk
category). Change them there — nothing else needs editing.

- **structural** = weight-normalised mean of the six structural scores × 20 → 0–100
- **current** = same for `cycle` and `valuation` → 0–100
- **resilience** = the `risk` score, 1–5, where 5 is the lowest risk
- **risk-adj** = structural × resilience / 5
- **overall** = (0.65 × structural + 0.35 × current) × resilience / 5
- **coverage** = share of the nine categories that actually have a score

An industry with missing categories is scored on what it has; coverage tells the reader how
much that is. The company master list is a pure roll-up — a company appears once with its
industries, positions and node count.

## Deploying

The build is fully static and uses a relative base (`base: './'`), so it works at any path.

**GitHub Pages** — build, then publish `dist/` to a `gh-pages` branch:

```bash
npm run build
npx gh-pages -d dist          # or commit dist/ to a gh-pages branch yourself
```

Then point *Settings → Pages* at the `gh-pages` branch. Routing is hash-based
(`/#/industry/my-industry-india`), so no 404 fallback is needed.

**Netlify / Vercel** — build command `npm run build`, publish directory `dist`.

## Accessibility & mobile

- Sticky header with a drawer nav under 760 px; section jump-links on a detail page
- Metric cards become a swipeable rail under 560 px
- Tables scroll with a frozen first column; the matrix keeps its sticky header
- Every interactive element is a real button or link; modals close on Escape
- Dark theme by default, light theme toggle persisted in `localStorage`
- `prefers-reduced-motion` disables all animation
