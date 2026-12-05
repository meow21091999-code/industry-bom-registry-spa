import { captureTone, scoreCapture } from '../lib/capture'
import type { BomNode, ValueCapture, ValuePool } from '../types'

/** Money map — where the profit sits, and whether the segment holding it keeps it.
 *
 *  Desktop: a strip in chain order (width = share of industry operating profit,
 *  colour = capture quality) plus a size-against-capture scatter.
 *  Phone: the same rows as a bar chart — the bar length is the share, its colour
 *  is the capture — because a colour slab per row shows quality but hides size.
 *  Only segments with BOTH a pool share and a capture score can be drawn. */
export default function MoneyMap({
  pools,
  capture,
  nodes,
}: {
  pools: ValuePool[]
  capture: ValueCapture[]
  nodes: BomNode[]
}) {
  if (!pools?.length || !capture?.length) return null

  const byId = new Map(nodes.map((n) => [n.id, n]))
  const poolByNode = new Map<string, ValuePool>()
  for (const p of pools) if (p.node) poolByNode.set(p.node, p)

  const rows = capture.map((vc) => {
    const pool = poolByNode.get(vc.node)
    const { value } = scoreCapture(vc)
    return {
      id: vc.node,
      name: byId.get(vc.node)?.name ?? vc.node,
      share: typeof pool?.share === 'number' ? pool.share : null,
      leaks: Boolean(pool?.leaks),
      value,
    }
  })

  type Sized = (typeof rows)[number] & { share: number }
  const sized = rows.filter((r): r is Sized => r.share !== null)
  const unsized = rows.filter((r) => r.share === null)
  if (!sized.length) return null

  // left-to-right in node order, which is the order the tree declares
  const order = new Map(nodes.map((n, i) => [n.id, i]))
  sized.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))

  const totalShare = sized.reduce((s, r) => s + r.share, 0)
  const residual = Math.max(0, 100 - totalShare)
  const maxShare = Math.max(...sized.map((r) => r.share))
  const minShare = Math.min(...sized.map((r) => r.share))
  // bars are scaled against the largest share so the biggest segment fills the row
  const barWidth = (share: number) => Math.max(3, (share / maxShare) * 100)

  return (
    <>
      <div className="mm">
        <div className="mm__scroll">
          <div
            className="mm__strip"
            role="img"
            aria-label="Share of industry operating profit by segment, coloured by value capture"
          >
            {sized.map((r) => (
              <div
                key={r.id}
                className={`mm__seg ${captureTone(r.value)}${r.leaks ? ' mm__seg--leak' : ''}`}
                style={{ flexGrow: r.share, flexBasis: 0 }}
                title={`${r.name} — ${r.share}% of operating profit · capture ${r.value?.toFixed(1) ?? '—'}`}
              >
                <b>{r.name}</b>
                <span>
                  {r.share}% · {r.value?.toFixed(1) ?? '—'}
                </span>
                <span className="mm__track">
                  <i className="mm__bar" style={{ width: `${barWidth(r.share)}%` }} aria-hidden="true" />
                </span>
              </div>
            ))}
            {residual >= 1 ? (
              <div className="mm__seg mm__seg--rest" style={{ flexGrow: residual, flexBasis: 0 }}>
                <b>rest of chain</b>
                <span>{residual}% unscored</span>
                <span className="mm__track">
                  <i className="mm__bar" style={{ width: `${barWidth(residual)}%` }} aria-hidden="true" />
                </span>
              </div>
            ) : null}
          </div>
        </div>
        <div className="mm__axis">
          <span>upstream · materials</span>
          <span>equipment</span>
          <span>integration · ownership · service</span>
        </div>

        <div className="mm__legend">
          <span>
            <i className="mm__sw vc-tone--high" /> capture 1–2 poor
          </span>
          <span>
            <i className="mm__sw vc-tone--amber" /> 3 mixed
          </span>
          <span>
            <i className="mm__sw vc-tone--blue" /> 3.5–4 good
          </span>
          <span>
            <i className="mm__sw vc-tone--gold" /> 4.2+ excellent
          </span>
          <span>
            <i className="mm__sw mm__sw--leak" /> hatched = leaks to imports
          </span>
        </div>

        <div className="mm__plot">
          {sized.map((r) => {
            const x = maxShare === minShare ? 50 : ((r.share - minShare) / (maxShare - minShare)) * 82 + 8
            const y = ((r.value ?? 1) - 1) / 4
            return (
              <span
                key={r.id}
                className="mm__pt"
                style={{ left: `${x}%`, bottom: `${y * 88 + 4}%` }}
                title={`${r.name} — ${r.share}% · capture ${r.value?.toFixed(1)}`}
              >
                <i className={`mm__dot ${captureTone(r.value)}`} />
                {r.name}
              </span>
            )
          })}
          <span className="mm__q" style={{ left: 8, top: 6 }}>
            big pool · poor capture
          </span>
          <span className="mm__q" style={{ right: 8, top: 6 }}>
            big pool · good capture
          </span>
          <span className="mm__q" style={{ left: 8, bottom: 4 }}>
            small · poor
          </span>
          <span className="mm__q" style={{ right: 8, bottom: 4 }}>
            small · good
          </span>
        </div>
        <div className="mm__axl">
          <span>← share of operating profit</span>
          <span>capture score ↑</span>
        </div>
      </div>

      {unsized.length ? (
        <p className="footnote">
          Not drawn — no pool share recorded for: {unsized.map((r) => r.name).join(', ')}. Add a{' '}
          <code>node</code> to the matching <code>valuePools</code> entry to place them on the map.
        </p>
      ) : null}
    </>
  )
}
