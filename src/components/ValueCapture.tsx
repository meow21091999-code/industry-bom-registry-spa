import { WEIGHTS } from '../data'
import type { BomNode, ValueCapture } from '../types'

/** Node-level value capture — "which segment of this chain keeps the money".
 *
 *  Deliberately not part of the industry scorecard: a node can be a large pool
 *  and still a poor business, and blending the two hides exactly the contrast
 *  this table exists to show. Each parameter is 1–5 (5 = most attractive); the
 *  node score is the weighted mean of the parameters that were actually
 *  scored, so a thin row reports a wide coverage gap rather than a low score. */
export default function ValueCaptureTable({
  items,
  nodes,
}: {
  items: ValueCapture[]
  nodes: BomNode[]
}) {
  if (!items?.length) return null

  const params = WEIGHTS.valueCapture.params
  const byId = new Map(nodes.map((n) => [n.id, n]))

  const score = (vc: ValueCapture) => {
    let acc = 0
    let wsum = 0
    let given = 0
    for (const p of params) {
      const v = vc.params?.[p.id as keyof typeof vc.params]
      if (typeof v === 'number') {
        acc += v * p.weight
        wsum += p.weight
        given += 1
      }
    }
    if (!wsum) return { value: null as number | null, given }
    return { value: acc / wsum, given }
  }

  const rows = items
    .map((vc) => ({ vc, node: byId.get(vc.node), ...score(vc) }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1))

  return (
    <>
      <div className="table-wrap">
        <div className="table-scroll">
          <table className="data vc">
            <thead>
              <tr>
                <th>Segment</th>
                {params.map((p) => (
                  <th key={p.id} className="c" title={`${p.name} · weight ${Math.round(p.weight * 100)}%`}>
                    {p.short}
                  </th>
                ))}
                <th className="c">Score</th>
                <th className="c">/100</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ vc, node, value, given }) => (
                <tr key={vc.node}>
                  <td style={{ fontWeight: 600 }}>
                    {node?.name ?? vc.node}
                    {given < params.length ? (
                      <small className="vc__cover"> {given}/8 scored</small>
                    ) : null}
                  </td>
                  {params.map((p) => {
                    const v = vc.params?.[p.id as keyof typeof vc.params]
                    return (
                      <td key={p.id} className={`c vc__cell${typeof v === 'number' ? ` vc__cell--${v}` : ''}`}>
                        {typeof v === 'number' ? v : '—'}
                      </td>
                    )
                  })}
                  <td className="c num" style={{ fontWeight: 600 }}>
                    {value === null ? '—' : value.toFixed(1)}
                  </td>
                  <td className="c num">{value === null ? '—' : Math.round((value / 5) * 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="vc__basis">
        {rows.map(({ vc, node }) =>
          vc.basis ? (
            <p key={vc.node}>
              <strong>{node?.name ?? vc.node}</strong> — {vc.basis}
            </p>
          ) : null,
        )}
      </div>

      <p className="footnote">
        Each parameter 1–5, 5 = most attractive. Weights: {params.map((p) => `${p.short} ${Math.round(p.weight * 100)}%`).join(' · ')}.
        The score is the weighted mean of the parameters scored, so a row with fewer than eight carries a wider error bar, not a lower score.
      </p>
    </>
  )
}
