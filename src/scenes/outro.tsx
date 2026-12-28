import type { Scene } from './types'
import { H, LogoSolid, W, place, theme } from './shared'
import { Word } from './glyphs'
import { eout, seg } from '@/lib/motion'

export const outro: Scene = {
  id: 'outro',
  name: 'Closing',
  section: 'Brand',
  defaultDuration: 2.5,
  keyProgress: 0.9,
  needs: null,
  Component: ({ brand, progress: p, preset }) => {
    const K = theme(preset)
    const a = eout(seg(p, 0, 0.4))
    if (!brand.logo) {
      return <Word brand={brand} text={brand.name || 'Brand'} x={W / 2} y={H / 2} size={130} align="center" base="middle" fill={K.ink} a={a} maxWidth={W * 0.84} />
    }
    const sc = 0.94 + 0.06 * a
    return (
      <g transform={`translate(${W / 2} ${H / 2}) scale(${sc}) translate(${-W / 2} ${-H / 2})`}>
        <LogoSolid brand={brand} pl={place(brand.logo.bbox, W / 2, H / 2, 440, 280)} a={a} />
      </g>
    )
  },
}
