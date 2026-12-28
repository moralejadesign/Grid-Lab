import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { sampleBrand } from '@/brand/sample'
import type { Brand } from '@/brand/types'
import { drawnPreset } from '@/presets'
import { brandShowcase, graphicTemplates } from '@/scenes/registry'
import { SceneView } from '@/scenes/SceneView'
import { tilesOf } from './shared'

const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
const withGraphics: Brand = {
  ...sampleBrand,
  graphics: [
    { src: PIXEL, width: 800, height: 1000, name: 'a.png' },
    { src: PIXEL, width: 1600, height: 900, name: 'b.png' },
  ],
}

const render = (scene: (typeof graphicTemplates)[number], brand: Brand, progress: number, seconds?: number) =>
  renderToStaticMarkup(createElement(SceneView, { scene, brand, preset: drawnPreset, progress, seconds, showChrome: true }))

const many: Brand = {
  ...sampleBrand,
  graphics: Array.from({ length: 40 }, (_, i) => ({ src: `${PIXEL}#${i}`, width: 800 + i * 10, height: 1000, name: `g${i}.png` })),
}

describe('showcases', () => {
  for (const scene of [...graphicTemplates, brandShowcase]) {
    for (const [label, brand] of [['sample', sampleBrand], ['with graphics', withGraphics]] as const) {
      it(`${scene.id} renders every frame with ${label}`, () => {
        for (let i = 0; i <= 40; i++) {
          const svg = render(scene, brand, i / 40)
          expect(svg).not.toMatch(/NaN|Infinity/)
        }
      })
    }
  }

  it('renders the same frame twice for the same input', () => {
    for (const scene of [...graphicTemplates, brandShowcase]) {
      expect(render(scene, withGraphics, 0.37)).toBe(render(scene, withGraphics, 0.37))
    }
  })

  it('keeps the same speed when the clip is longer', () => {
    // Carousel, orbit and stack: the frame 3 seconds in matches whatever the clip length.
    for (const scene of graphicTemplates.filter((t) => t.id !== 'gs-spiral')) {
      expect(render(scene, withGraphics, 3 / 30, 30)).toBe(render(scene, withGraphics, 3 / 9, 9))
    }
  })

  it('renders 40 graphics on every template', () => {
    for (const scene of graphicTemplates) {
      for (const seconds of [3, scene.defaultDuration, 40]) {
        for (let i = 0; i <= 20; i++) expect(render(scene, many, i / 20, seconds)).not.toMatch(/NaN|Infinity/)
      }
    }
  })

  it('shows every graphic once when there are many', () => {
    const tiles = tilesOf(many, 50)
    const srcs = tiles.flatMap((t) => (t.kind === 'image' ? [t.src] : []))
    expect(tiles).toHaveLength(50)
    expect(new Set(srcs).size).toBe(40)
    expect(srcs).toHaveLength(40)
  })

  it('fills tiles with palette cards when there are no graphics', () => {
    const tiles = tilesOf(sampleBrand, 7)
    expect(tiles).toHaveLength(7)
    expect(tiles.every((t) => t.kind === 'color')).toBe(true)
  })

  it('alternates graphics and palette cards', () => {
    const kinds = tilesOf(withGraphics, 4).map((t) => t.kind)
    expect(kinds).toEqual(['image', 'color', 'image', 'color'])
  })
})
