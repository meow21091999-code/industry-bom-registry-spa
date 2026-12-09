import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DATA_STATS, INDUSTRIES } from '../data'
import { useTitle } from '../lib/text'

type SortKey = 'pct' | 'title' | 'sector' | 'nodesTotal' | 'nodesMapped'

/** Coverage — how much of each tree actually leads somewhere.
 *
 *  The registry's promise is "click a node, see who supplies it". A node with no
 *  company mapped is a dead end, and until now you could only find those one
 *  entry at a time. This view is the to-do list: worst coverage first. */
export default function Coverage() {
  useTitle('Coverage — Industry BOM Registry')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'pct', dir: 1 })

  const rows = useMemo(() => {
    const withPct = INDUSTRIES.map((i) => ({
      ...i,
      pct: i.nodesTotal ? (i.nodesMapped / i.nodesTotal) * 100 : 0,
      empty: Math.max(0, i.nodesTotal - i.nodesMapped),
    }))
    type Row = (typeof withPct)[number]
    const cmp = (a: Row, b: Row) => {
      if (sort.key === 'title') return a.title.localeCompare(b.title) * sort.dir
      if (sort.key === 'sector') return a.sector.localeCompare(b.sector) * sort.dir
      return ((a[sort.key] as number) - (b[sort.key] as number)) * sort.dir || a.title.localeCompare(b.title)
    }
    return withPct.sort(cmp)
  }, [sort])

  const totalNodes = DATA_STATS.nodes
  const totalMapped = INDUSTRIES.reduce((s, i) => s + i.nodesMapped, 0)
  const thin = rows.filter((r) => r.pct < 60).length

  const toggle = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key && s.dir === 1 ? -1 : 1 }))

  const Th = ({ k, label, className = '' }: { k: SortKey; label: string; className?: string }) => (
    <th
      className={`sortable ${className}`}
      onClick={() => toggle(k)}
      aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      {label}
      {sort.key === k ? <span className="sort-ind">{sort.dir === 1 ? '▲' : '▼'}</span> : null}
    </th>
  )

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">Views · coverage</div>
        <h1>
          Where the tree <span>leads nowhere</span>
        </h1>
        <div className="subtitle">
          A node with no company mapped is a dead end · worst coverage first · click an entry to open it
        </div>
        <div className="scope-bar">
          <span className="chip chip--gold">
            {totalMapped} of {totalNodes} nodes mapped
          </span>
          <span className="chip">{Math.round((totalMapped / Math.max(totalNodes, 1)) * 100)}% overall</span>
          <span className={`chip${thin ? ' chip--high' : ''}`}>{thin} entries below 60%</span>
          <span className="chip">{DATA_STATS.industries} entries</span>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th className="c">#</th>
                <Th k="title" label="Entry" />
                <Th k="sector" label="Sector" className="col-sector" />
                <Th k="nodesMapped" label="Mapped" className="c" />
                <Th k="nodesTotal" label="Nodes" className="c" />
                <Th k="pct" label="Coverage" className="c" />
                <th className="col-gap">Gap nodes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.slug}>
                  <td className="c num">{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>
                    <Link to={`/industry/${r.slug}`}>{r.title}</Link>
                    <div className="cov-gaps">
                      {r.empty
                        ? `${r.empty} unmapped: ${(r.emptyNodes ?? []).slice(0, 2).join(' · ')}${
                            r.empty > 2 ? ' …' : ''
                          }`
                        : 'complete'}
                    </div>
                  </td>
                  <td className="col-sector">
                    <small>{r.sector}</small>
                  </td>
                  <td className="c num">{r.nodesMapped}</td>
                  <td className="c num">{r.nodesTotal}</td>
                  <td className="c num" style={{ fontWeight: 600, color: r.pct < 60 ? 'var(--high)' : undefined }}>
                    {Math.round(r.pct)}%
                  </td>
                  <td className="col-gap">
                    {r.empty ? (
                      <small>
                        {r.emptyNodes?.length ? r.emptyNodes.slice(0, 3).join(' · ') : '—'}
                        {r.empty > Math.min(3, r.emptyNodes?.length ?? 0)
                          ? ` +${r.empty - Math.min(3, r.emptyNodes?.length ?? 0)} more`
                          : ''}
                      </small>
                    ) : (
                      <small>complete</small>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="footnote">
        Mapped means the node carries at least one listed company. A gap is not automatically a fault — some nodes
        genuinely have no listed player in the selected universe — but it is where the registry stops being useful,
        so it belongs on a list rather than buried in the tree.
      </p>
    </>
  )
}
