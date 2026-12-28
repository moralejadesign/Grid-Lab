import { useId } from 'react'
import type { Scene } from '@/scenes/types'
import { H, W, theme } from '@/scenes/shared'
import { eio, lerp, rng, seg } from '@/lib/motion'
import { Word } from '@/scenes/glyphs'
import { TileView, tilesOf } from './shared'

// Spiral: a deck sits in the center over the brand name.
//   cards peel off the deck one by one and spiral out into a wide ring
//   the ring turns slowly, cards tilted along it, for as long as the clip allows
//   cards spiral back in, last out first in, and the deck closes over the name
// Timing is in seconds, so a longer clip holds the ring longer instead of slowing everything down.
// A clip too short for the deck plays the whole thing faster.

const N = 22 // cards in the deck, more when there are more graphics
const CW = 220, CH = 270 // card size, smaller when the deck is larger
const RX = 700, RY = 430 // ring radii, wider than tall to fill the frame
const START = 0.6 // first card leaves
const STAGGER = 0.11 // delay between cards
const FLY = 1.8 // one card's trip out
const BACK = 1.6 // one card's trip back
const TAIL = 3.6 // the first card back starts this long before the end
const TURN = 0.9 * Math.PI // ring turn per 10 seconds

export const spiral: Scene = {
  id: 'gs-spiral',
  name: 'Spiral',
  section: 'Graphics',
  defaultDuration: 10,
  keyProgress: 0.5,
  needs: null,
  Component: ({ brand, progress: p, preset, seconds }) => {
    const K = theme(preset)
    const uid = useId().replace(/[^\w-]/g, '')
    const n = Math.max(N, brand.graphics.length)
    const tiles = tilesOf(brand, n)
    const rand = rng(7)
    const tilt = tiles.map(() => (rand() - 0.5) * 36)
    const size = Math.max(0.5, Math.sqrt(N / n))
    const lift = Math.min(1.6, 35 / n) // deck thickness per card
    const cx = W / 2, cy = H / 2
    // Every card must be out before it heads back. Shorter clips run on a compressed clock.
    const span = Math.max(seconds, TAIL + START + FLY + (n - 1) * STAGGER)
    const t = p * span
    const turn = (t / 10) * TURN

    const cards = tiles.map((tile, i) => {
      const out = START + i * STAGGER
      const back = span - TAIL + (n - 1 - i) * STAGGER
      const open = eio(seg(t, out, out + FLY))
      const close = eio(seg(t, back, back + BACK))
      const f = open * (1 - close)
      const target = (i / n) * Math.PI * 2 + turn
      // Leave from the top of the deck and sweep around to the card's place on the ring.
      const ang = lerp(-Math.PI / 2 - 0.6, target, f)
      const x = cx + Math.cos(ang) * RX * f
      const y = cy - i * lift * (1 - f) + Math.sin(ang) * RY * f
      const rot = lerp(0, (ang * 180) / Math.PI + 90 + tilt[i], f)
      return { tile, i, f, x, y, rot, s: 1 + 0.08 * f }
    })
    // Cards still in the deck draw last, with the top card (index 0) on top.
    const order = [...cards].sort((a, b) => b.f - a.f || b.i - a.i)

    return (
      <g>
        <Word brand={brand} text={brand.name} x={cx} y={cy + 26} size={84} align="center" fill={K.ink} maxWidth={1000} />
        {order.map((c) => (
          <TileView key={c.i} brand={brand} tile={c.tile} id={`${uid}s${c.i}`} cx={c.x} cy={c.y} w={CW * size * c.s} h={CH * size * c.s} rot={c.rot} rx={20} />
        ))}
      </g>
    )
  },
}
