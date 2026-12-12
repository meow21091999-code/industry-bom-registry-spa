import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BY_SLUG, COMPANIES, EXPOSURE_LABEL, INDUSTRIES, NODES, matches } from '../data'
import { fmtDate, useTitle } from '../lib/text'

/** Search across the whole registry — entries, companies and every node name.
 *
 *  The query lives in the URL (`#/search?q=igbt`) so a search can be shared or
 *  bookmarked, which none of the page filters can do. Scope is the index: entry
 *  metadata, the company roll-up and the flat node list. Metric bullets and
 *  digest prose stay in the entry chunks and are NOT searched — shipping them
 *  would cost more than the index split just saved. */

const LIMIT = 40

function snippet(text: string, q: string, width = 150): string {
  const i = text.toLowerCase().indexOf(q)
  if (i < 0) return text.slice(0, width) + (text.length > width ? '…' : '')
  const start = Math.max(0, i - 55)
  const end = Math.min(text.length, start + width)
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`
}

export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  useTitle(q ? `${q} — search` : 'Search — Industry BOM Registry')

  const hits = useMemo(() => {
    if (!q) return { entries: [], companies: [], nodes: [] }

    const entries = INDUSTRIES.filter((i) =>
      matches(q, i.title, i.summary, i.sector, i.scope, i.universe, i.interest, i.depth, i.slug),
    ).slice(0, LIMIT)

    const companies = COMPANIES.filter((c) =>
      matches(q, c.name, c.ticker, ...c.industries.map((i) => i.title)),
    ).slice(0, LIMIT)

    const nodes = NODES.filter((n) => matches(q, n.n)).slice(0, LIMIT)

    return { entries, companies, nodes }
  }, [q])

  const total = hits.entries.length + hits.companies.length + hits.nodes.length

  const setQuery = (value: string) => {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">Views · search</div>
        <h1>
          Search the <span>registry</span>
        </h1>
        <div className="subtitle">
          Entries, companies and every node name · the query is in the URL, so a search can be shared
        </div>
      </div>

      <div className="controls">
        <input
          className="q"
          type="search"
          value={q}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search industries, companies, nodes…"
          aria-label="Search the registry"
          autoFocus
        />
        <span className="filter-count" aria-live="polite">
          {q ? `${total} result${total === 1 ? '' : 's'}` : ''}
        </span>
      </div>

      {!q ? (
        <p className="footnote">
          Searches entry titles, summaries, sectors and scope; company names and tickers; and all {NODES.length} node
          names — including the nodes that carry no company. Metric bullets and digest prose are not searched.
        </p>
      ) : null}

      {q && hits.entries.length ? (
        <>
          <div className="sec-head">
            <span className="sec-num">01</span>
            <h2 className="sec-title">Entries</h2>
            <span className="sec-note">{hits.entries.length} matching industries</span>
          </div>
          <div className="search-list">
            {hits.entries.map((i) => (
              <Link className="search-hit" to={`/industry/${i.slug}`} key={i.slug}>
                <div className="search-hit__title">
                  {i.title} <span className="search-hit__scope">{i.scope}</span>
                </div>
                <div className="search-hit__meta">
                  {i.sector} · {fmtDate(i.analysis_date)} · {i.nodesMapped}/{i.nodesTotal} nodes mapped
                </div>
                <div className="search-hit__body">{snippet(i.summary, q)}</div>
              </Link>
            ))}
          </div>
        </>
      ) : null}

      {q && hits.nodes.length ? (
        <>
          <div className="sec-head">
            <span className="sec-num">02</span>
            <h2 className="sec-title">Nodes</h2>
            <span className="sec-note">{hits.nodes.length} matching tree nodes</span>
          </div>
          <div className="search-list">
            {hits.nodes.map((n) => {
              const owner = BY_SLUG.get(n.s)
              return (
                <Link className="search-hit search-hit--row" to={`/industry/${n.s}`} key={`${n.s}-${n.n}`}>
                  <span className="search-hit__title">{n.n}</span>
                  <span className="search-hit__meta">{owner?.title ?? n.s}</span>
                  <span className={`chip${n.c === 0 ? ' chip--high' : ''}`}>
                    {n.c === 0 ? 'no company mapped' : `${n.c} compan${n.c === 1 ? 'y' : 'ies'}`}
                  </span>
                </Link>
              )
            })}
          </div>
        </>
      ) : null}

      {q && hits.companies.length ? (
        <>
          <div className="sec-head">
            <span className="sec-num">03</span>
            <h2 className="sec-title">Companies</h2>
            <span className="sec-note">{hits.companies.length} matching companies</span>
          </div>
          <div className="search-list">
            {hits.companies.map((c) => (
              <Link className="search-hit" to={`/companies?q=${encodeURIComponent(c.name)}`} key={c.name}>
                <div className="search-hit__title">
                  {c.name} {c.ticker ? <span className="search-hit__scope">{c.ticker}</span> : null}
                </div>
                <div className="search-hit__meta">
                  {c.industriesCount} {c.industriesCount === 1 ? 'industry' : 'industries'} · {c.directCount} direct
                  · {c.nodesCount} node mappings
                </div>
                <div className="search-hit__body">
                  {c.industries
                    .map((i) => `${i.title} (${i.positions.map((p) => EXPOSURE_LABEL[p.exposure]).join(', ')})`)
                    .join(' · ')}
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : null}

      {q && total === 0 ? (
        <div className="empty">
          Nothing in the registry matches “{q}”. Search covers entries, companies and node names — not the prose
          inside metric bullets or digest cards.
        </div>
      ) : null}
    </>
  )
}
