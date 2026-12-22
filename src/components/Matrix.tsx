import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { WEIGHTS, companySlugFor } from '../data'
import { scoreCapture } from '../lib/capture'
import type { MatrixCell, ValueCapture, ValuePool } from '../types'

const CELL_CLASS: Record<MatrixCell, string> = {
  D: 'cell-d',
  I: 'cell-i',
  S: 'cell-s',
  C: 'cell-c',
  '-': 'cell-x',
}

type Row = { company?: string; name?: string; ticker?: string; cells: Record<string, MatrixCell> }
type SortKey = 'name' | 'breadth' | 'depth' | 'value'

/** Company x node matrix, ranked.
 *
 *  Two computed columns, because a wall of D/I/S letters does not say who
 *  matters:
 *
 *  WEIGHTED — how much of the chain a company deals in, counting direct as the
 *  strongest claim on a node (weights live in weights.json, so the judgement is
 *  visible and editable, not buried here).
 *
 *  VALUE — the profit pool a company is positioned on: each node's share of
 *  industry operating profit, times how well that node captures value (the value
 *  capture score / 5), times the exposure weight. Read it as effective profit
 *  share. Nodes with no capture score contribute their share at face value and
 *  are counted in the coverage figure shown beside the number, so the column
 *  never pretends to be complete. */
export default function Matrix({
  matrix,
  nodes,
  capture,
  pools,
}: {
  matrix: {
    columns: { id: string; short: string; name?: string }[]
    rows: Row[]
  }
  nodes?: { id: string; name: string }[]
  capture?: ValueCapture[]
  pools?: ValuePool[]
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'breadth', dir: -1 })
  if (!matrix?.columns?.length) return null

  const w = WEIGHTS.matrixWeights?.exposure ?? { D: 1, S: 0.6, I: 0.5, C: 0.25 }
  const weightOf = (cell: MatrixCell) => w[cell as keyof typeof w] ?? 0

  const nodeName = new Map((nodes ?? []).map((n) => [n.id, n.name]))
  const captureByNode = new Map<string, number>()
  for (const vc of capture ?? []) {
    const { value } = scoreCapture(vc)
    if (value !== null) captureByNode.set(vc.node, value)
  }
  const shareByNode = new Map<string, number>()
  for (const p of pools ?? []) if (p.node && typeof p.share === 'number') shareByNode.set(p.node, p.share)

  const rows = useMemo(() => {
    const computed = matrix.rows.map((r) => {
      let breadth = 0 // profit-weighted coverage: share of the pool touched
      let exposureSum = 0 // exposure weights over the same nodes, for depth
      let value = 0
      let valueNodes = 0
      let scoredNodes = 0
      for (const c of matrix.columns) {
        const cell = (r.cells[c.id] ?? '-') as MatrixCell
        if (cell === '-') continue
        const share = shareByNode.get(c.id)
        // a node with no profit share earns nothing here: it used to add a full
        // exposure point for being listed against a node the registry knows
        // nothing economically about
        if (share === undefined) continue
        const w = weightOf(cell)
        breadth += share * w
        exposureSum += w
        valueNodes += 1
        const cap = captureByNode.get(c.id)
        if (cap !== undefined) scoredNodes += 1
        value += (share / 100) * (cap !== undefined ? cap / 5 : 1) * w
      }
      return {
        ...r,
        name: r.company ?? r.name ?? '—',
        breadth: Math.round(breadth * 10) / 10,
        depth: valueNodes ? Math.round((exposureSum / valueNodes) * 100) / 100 : null,
        value: valueNodes ? Math.round(value * 1000) / 10 : null,
        valueNodes,
        scoredNodes,
      }
    })
    const cmp = (a: (typeof computed)[number], b: (typeof computed)[number]) => {
      if (sort.key === 'name') return a.name.localeCompare(b.name) * sort.dir
      if (sort.key === 'breadth') return (a.breadth - b.breadth) * sort.dir || a.name.localeCompare(b.name)
      if (sort.key === 'depth') {
        // a company with no profit-share data has no depth — always last
        const ad = a.depth ?? -1
        const bd = b.depth ?? -1
        return (ad - bd) * sort.dir || a.name.localeCompare(b.name)
      }
      // unranked (no profit-share data) always sorts last
      const av = a.value ?? -1
      const bv = b.value ?? -1
      return (av - bv) * sort.dir || a.name.localeCompare(b.name)
    }
    return computed.sort(cmp)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matrix, sort, capture, pools])

  const toggle = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }))
  const Th = ({ k, label, className = '', title }: { k: SortKey; label: string; className?: string; title?: string }) => (
    <th
      className={`sortable ${className}`}
      onClick={() => toggle(k)}
      title={title}
      aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      {label}
      {sort.key === k ? <span className="sort-ind">{sort.dir === 1 ? '▲' : '▼'}</span> : null}
    </th>
  )

  return (
    <div className="table-wrap">
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <Th k="name" label="Company" />
              <Th
                k="breadth"
                label="Breadth"
                className="c"
                title="How much of the chain's profit pool the company touches, weighted by how directly it participates: node's share of operating profit × exposure weight (direct 1.0 · supplier 0.6 · indirect 0.5 · conglomerate 0.25). Nodes with no profit share earn nothing."
              />
              <Th
                k="depth"
                label="Depth"
                className="c"
                title="Average exposure per node it touches, over the nodes that carry a profit share. 1.00 = direct everywhere it appears; lower means it leans on indirect or supplier positions. A narrow company can score 1.00, which is why breadth is shown beside it."
              />
              <Th
                k="value"
                label="Value"
                className="c"
                title="Effective share of industry operating profit the company is positioned on: pool share × value capture × exposure. Number in brackets = nodes with a capture score."
              />
              {matrix.columns.map((c) => (
                <th key={c.id} className="c" title={c.name ?? nodeName.get(c.id) ?? c.short}>
                  {c.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const slug = companySlugFor(r.name, r.ticker)
              return (
                <tr key={`${r.name}-${i}`}>
                  <td>
                    {slug ? <Link to={`/company/${slug}`}>{r.name}</Link> : r.name}
                    {r.ticker ? (
                      <>
                        {' '}
                        <small>{r.ticker}</small>
                      </>
                    ) : null}
                  </td>
                  <td className="c num" title={`${r.valueNodes} node${r.valueNodes === 1 ? '' : 's'} with a profit share`}>
                    {r.valueNodes ? r.breadth.toFixed(1) : <span className="dim">—</span>}
                  </td>
                  <td className="c num">{r.depth === null ? <span className="dim">—</span> : r.depth.toFixed(2)}</td>
                  <td className="c num" title={`${r.valueNodes} node${r.valueNodes === 1 ? '' : 's'} with a profit share`}>
                    {r.value === null ? (
                      <span className="dim">—</span>
                    ) : (
                      <>
                        {r.value.toFixed(1)}
                        {r.scoredNodes < r.valueNodes ? (
                          <small className="dim"> ({r.scoredNodes}/{r.valueNodes})</small>
                        ) : null}
                      </>
                    )}
                  </td>
                  {matrix.columns.map((c) => {
                    const cell = (r.cells[c.id] ?? '-') as MatrixCell
                    return (
                      <td key={c.id} className={`c ${CELL_CLASS[cell] ?? 'cell-x'}`}>
                        {cell === '-' ? '—' : cell}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
