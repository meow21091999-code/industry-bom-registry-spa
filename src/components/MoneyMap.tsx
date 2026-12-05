import { captureTone, scoreCapture } from '../lib/capture'
import type { BomNode, ValueCapture, ValuePool } from '../types'

/** Money map — where the profit sits, and whether the segment holding it keeps it.
 *
 *  Desktop: a strip (width = share of industry operating profit, colour = capture
 *  quality) plus a size-against-capture scatter.
 *  Phone: the same rows as a bar chart — bar length is the share, colour is the
 *  capture — because a colour slab per row shows quality but hides size.
 *
 *  Rows are ordered by SHARE, largest first: a bar chart is read as a ranking, so
 *  a bar that is longer than the one above it is a lie the eye has to undo. Only
 *  segments with both a pool share and a capture score can be drawn. */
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

  const totalShare = sized.reduce((s, r) => s + r.share, 0)
  const residual = Math.max(0, 100 - totalShare)

  // The unallocated remainder is a bar like any other, so it takes its place in
  // the ranking instead of trailing at the bottom where a 10% block would sit
  // under a 2% one.
  type Item = { id: string; name: string; share: number; leaks: boolean; value: number | null; rest?: boolean }
  const display: Item[] = [...sized]
  if (residual >= 1) {
    display.push({ id: '__rest', name: 'rest of chain', share: residual, leaks: false, value: null, rest: true })
  }
  display.sort((a, b) => b.share - a.share || (b.value ?? 0) - (a.value ?? 0))

  const maxShare = Math.max(...display.map((r) => r.share))
  const minShare = Math.min(...sized.map((r) => r.share))
  const barWidth = (share: number) => Math.max(3, (share / maxShare) * 100)

  return (
    <>
      <div className="mm">
        <div className="mm__scroll">
          <div
            className="mm__strip"
            role="img"
            aria-label="Segments ordered by share of industry operating profit, coloured by value capture"
          >
            {display.map((r) => (
              <div
                key={r.id}
                className={`mm__seg ${r.rest ? 'mm__seg--rest' : captureTone(r.value)}${
                  r.leaks ? ' mm__seg--leak' : ''
                }`}
                style={{ flexGrow: r.share, flexBasis: 0 }}
                title={
                  r.rest
                    ? `${r.share}% of operating profit not allocated to a scored segment`
                    : `${r.name} — ${r.share}% of operating profit · capture ${r.value?.toFixed(1) ?? '—'}`
                }
              >
                <b>{r.name}</b>
                <span>{r.rest ? `${r.share}% unscored` : `${r.share}% · ${r.value?.toFixed(1) ?? '—'}`}</span>
                <span className="mm__track">
                  <i className="mm__bar" style={{ width: `${barWidth(r.share)}%` }} aria-hidden="true" />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="mm__axis">
          <span>largest share of operating profit</span>
          <span>smallest →</span>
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
