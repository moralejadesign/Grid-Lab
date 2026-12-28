import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { defaultFont } from '@/brand/default-font'
import { sampleBrand } from '@/brand/sample'
import type { Brand, BrandFont } from '@/brand/types'
import { drawnPreset } from '@/presets'
import { SceneView } from './SceneView'
import { drawable, missingGlyphs } from './glyphs'
import { sceneById, scenes } from './registry'

// A stand-in upload whose every glyph is the same recognizable shape.
const MARK = 'M1 2L3 4L5 6Z'
const only = (chars: string[]): BrandFont => ({
  ...defaultFont, family: 'Upload',
  glyphs: Object.fromEntries(chars.map((ch) => [ch, { d: MARK, advance: 600, nodes: [], handles: [] }])),
})
const full = only(Object.keys(defaultFont.glyphs))
const render = (id: string, brand: Brand, progress: number) =>
  renderToStaticMarkup(createElement(SceneView, { scene: sceneById(id)!, brand, preset: drawnPreset, progress, showChrome: false }))

describe('brand type', () => {
  for (const [id, logo] of [['intro', true], ['principles', true], ['safe', true], ['colors', true], ['layout', false], ['outro', false]] as const) {
    it(`${id} draws the uploaded font`, () => {
      const brand = { ...sampleBrand, logo: logo ? sampleBrand.logo : undefined }
      const svg = render(id, { ...brand, font: full }, sceneById(id)!.keyProgress)
      expect(svg).toContain(MARK)
      expect(svg).not.toContain('<text')
      expect(render(id, brand, sceneById(id)!.keyProgress)).not.toContain(MARK)
    })
  }

  it('renders every scene without broken numbers', () => {
    for (const s of scenes) for (let i = 0; i <= 20; i++) expect(render(s.id, { ...sampleBrand, font: full }, i / 20)).not.toMatch(/NaN|Infinity/)
  })

  it('sets a line in the built-in font when the upload cannot draw it', () => {
    const font = only([...'abcdefghijklmnopqrstuvwxyz '])
    expect(render('intro', { ...sampleBrand, font, openingLine: 'four parts' }, 0.8)).toContain(MARK)
    expect(render('intro', { ...sampleBrand, font, openingLine: 'łódź 2026' }, 0.8)).not.toContain(MARK)
  })

  it('draws other Latin languages and typographic marks in the built-in font', () => {
    for (const s of ['Łódź', 'Škoda', 'İstanbul', 'Đà Nẵng', 'A – B™ “C”']) expect(missingGlyphs(defaultFont, s), s).toEqual([])
    expect(drawable(defaultFont, 'e\u0301')).toEqual(['é'])
    expect(missingGlyphs(defaultFont, 'Приве́т'.normalize('NFC')).length).toBeGreaterThan(0)
  })
})
