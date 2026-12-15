import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { COMPANIES, DATA_STATS, EXPOSURE_LABEL, matches } from '../data'
import { useTitle } from '../lib/text'
import type { CompanyRollup } from '../types'

type SortKey = 'name' | 'industriesCount' | 'directCount' | 'nodesCount'

/** A pure-play is mapped to one industry only and never as a conglomerate
 *  segment — the registry's own way of saying "this is the business", not a
 *  diversified company that happens to touch the chain. */
const isPurePlay = (c: CompanyRollup) =>
  c.industriesCount === 1 &&
  !c.industries.some((ind) => ind.positions.some((p) => p.exposure === 'conglomerate'))

export default function Companies() {
  useTitle('Company master list — Industry BOM Registry')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'industriesCount', dir: -1 })
  const [active, setActive] = useState<CompanyRollup | null>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!active) return
    panel.current?.focus() // take focus off the row that opened the popup
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  const filtered = useMemo(
    () =>
      COMPANIES.filter((c) =>
        matches(
          query,
          c.name,
          c.ticker,
          ...c.industries.map((i) => i.title),
          ...c.industries.flatMap((i) => i.positions.flatMap((p) => p.nodes)),
        ),
      ),
    [query],
  )

  const sorted = useMemo(() => {
    const cmp = (a: CompanyRollup, b: CompanyRollup) => {
      if (sort.key === 'name') return a.name.localeCompare(b.name) * sort.dir
      return (a[sort.key] - b[sort.key]) * sort.dir || a.name.localeCompare(b.name)
    }
    return {
      pure: [...filtered.filter(isPurePlay)].sort(cmp),
      all: [...filtered].sort(cmp),
    }
  }, [filtered, sort])

  const pureTotal = useMemo(() => COMPANIES.filter(isPurePlay).length, [])

  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }))

  const Th = ({ k, label, className = '' }: { k: SortKey; label: string; className?: string }) => (
    <th
      className={`sortable ${className}`}
      onClick={() => toggleSort(k)}
      aria-sort={sort.key === k ? (sort.dir === -1 ? 'descending' : 'ascending') : 'none'}
    >
      {label}
      {sort.key === k ? <span className="sort-ind">{sort.dir === -1 ? '▼' : '▲'}</span> : null}
    </th>
  )

  const table = (rows: CompanyRollup[]) => (
    <div className="table-wrap">
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th className="c">#</th>
              <Th k="name" label="Company" />
              <th>Ticker</th>
              <Th k="industriesCount" label="Industries" className="c" />
              <Th k="directCount" label="Direct in" className="c" />
              <Th k="nodesCount" label="Nodes" className="c" />
              <th>Industries &amp; position</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c, i) => (
              <Fragment key={c.name}>
                <tr onClick={() => setActive(c)} style={{ cursor: 'pointer' }} aria-haspopup="dialog">
                  <td className="c num">{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>
                    <span className="chev" style={{ display: 'inline-block', marginRight: 6 }}>
                      ›
                    </span>
                    {c.name}
                  </td>
                  <td>
                    <small>{c.ticker ?? '—'}</small>
                  </td>
                  <td className="c num">{c.industriesCount}</td>
                  <td className="c num">{c.directCount}</td>
                  <td className="c num">{c.nodesCount}</td>
                  <td>
                    <div className="row__meta">
                      {c.industries.slice(0, 2).map((ind) => (
                        <span className="chip" key={ind.slug}>
                          {ind.title}
                        </span>
                      ))}
                      {c.industries.length > 2 ? (
                        <span className="chip chip--gold">+{c.industries.length - 2}</span>
                      ) : null}
                    </div>
                  </td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">Views · company map</div>
        <h1>
          Company <span>master list</span>
        </h1>
        <div className="subtitle">
          Every company mapped to a BOM node, rolled up across industries · click a row for its positions
        </div>
        <div className="scope-bar">
          <span className="chip chip--gold">{DATA_STATS.companies} companies</span>
          <span className="chip">{pureTotal} pure-plays</span>
          <span className="chip">{DATA_STATS.multiIndustry} in more than one industry</span>
          <span className="chip">{DATA_STATS.mappings} node mappings</span>
          <span className="chip">{DATA_STATS.industries} industries</span>
        </div>
      </div>

      <div className="controls">
        <input
          className="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by company, ticker, industry or node…"
          aria-label="Filter companies"
        />
        <span className="filter-count" aria-live="polite">
          {sorted.pure.length} pure-plays · {sorted.all.length} of {COMPANIES.length} shown
        </span>
      </div>

      <div className="legend">
        <span className="legend-item">D direct · I indirect · S supplier · C conglomerate</span>
      </div>

      <div className="sec-head">
        <span className="sec-num">01</span>
        <h2 className="sec-title">Pure-plays</h2>
        <span className="sec-note">one industry only, never a conglomerate segment</span>
      </div>
      {sorted.pure.length ? (
        table(sorted.pure)
      ) : (
        <div className="empty">No pure-play matches “{query}”.</div>
      )}

      <div className="sec-head" style={{ marginTop: 30 }}>
        <span className="sec-num">02</span>
        <h2 className="sec-title">All companies</h2>
        <span className="sec-note">pure-plays plus diversified and conglomerate exposure</span>
      </div>
      {sorted.all.length ? table(sorted.all) : <div className="empty">No company matches “{query}”.</div>}

      {active ? (
        <div className="modal" role="dialog" aria-modal="true" aria-label={`${active.name} — positions`}>
          <button className="modal__backdrop" onClick={() => setActive(null)} aria-label="Close" />
          <div className="modal__panel" ref={panel} tabIndex={-1}>
            <button className="modal__close" onClick={() => setActive(null)} aria-label="Close">
              ✕
            </button>
            <div className="modal__kicker">Company</div>
            <div className="co-name">{active.name}</div>
            <div className="modal__label">
              {active.ticker ? <>{active.ticker} · </> : null}
              {active.industriesCount} {active.industriesCount === 1 ? 'industry' : 'industries'} ·{' '}
              {active.directCount} direct · {active.nodesCount} node mappings
            </div>
            <p style={{ marginTop: 10 }}>
        <Link to={`/company/${active.slug}`} onClick={() => setActive(null)}>
          Open the full page →
        </Link>
      </p>

      {active.industries.map((ind) => (
              <div className="co-block" key={ind.slug}>
                <div className="co-block__head">
                  <Link to={`/industry/${ind.slug}`} onClick={() => setActive(null)}>
                    {ind.title}
                  </Link>
                  <small>{ind.sector}</small>
                </div>
                {ind.positions.map((p) => (
                  <div className="map-panel__row" key={p.exposure}>
                    <span>
                      {p.nodes.length} {EXPOSURE_LABEL[p.exposure].toLowerCase()}
                    </span>
                    <span>{p.nodes.join(' · ')}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </>
  )
}
