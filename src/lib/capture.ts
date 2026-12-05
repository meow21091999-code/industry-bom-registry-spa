import { WEIGHTS } from '../data'
import type { ValueCapture } from '../types'

/** Weighted capture score for one segment: the mean of the parameters that were
 *  actually scored, so a thin row reports a wide error bar rather than a low
 *  score. Shared by the table and the money map so they can never disagree. */
export function scoreCapture(vc: ValueCapture): { value: number | null; given: number } {
  let acc = 0
  let wsum = 0
  let given = 0
  for (const p of WEIGHTS.valueCapture.params) {
    const v = vc.params?.[p.id]
    if (typeof v === 'number') {
      acc += v * p.weight
      wsum += p.weight
      given += 1
    }
  }
  if (!wsum) return { value: null, given }
  return { value: acc / wsum, given }
}

/** Tone buckets for the money map: colour is capture quality, not size. */
export function captureTone(value: number | null): string {
  if (value === null) return 'vc-tone--none'
  if (value >= 4.2) return 'vc-tone--gold'
  if (value >= 3.5) return 'vc-tone--blue'
  if (value >= 3) return 'vc-tone--amber'
  return 'vc-tone--high'
}
