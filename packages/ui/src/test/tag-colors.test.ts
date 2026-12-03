import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it, expect } from 'vitest'
import { getContrastRatio, severityColors, speedboatTokens, studioTokens, tagColors, terraTokens, voltTokens } from '@opencosmos/tokens'

/**
 * Tag and severity colors are the same in every theme, so each has to read on every theme's surfaces. A soft Badge is
 * small text on a 10% tint of its own color, which is what this measures against WCAG AA.
 */
const themes = { studio: studioTokens, terra: terraTokens, volt: voltTokens, speedboat: speedboatTokens }
const surfaces = ['background', 'backgroundSecondary', 'card', 'surface'] as const
const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

function tint(color: string, surface: string, amount = 0.1) {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16)
  return `#${[1, 3, 5].map((at) => Math.round(channel(color, at) * amount + channel(surface, at) * (1 - amount)).toString(16).padStart(2, '0')).join('')}`
}

describe.each(['light', 'dark'] as const)('tag and severity colors, %s', (mode) => {
  const { caution, cautionForeground, serious, seriousForeground } = severityColors[mode]

  it.each(Object.entries({ ...tagColors[mode], caution, serious }))('%s reads at 4.5:1 on its tint in every theme', (_, color) => {
    for (const [theme, tokens] of Object.entries(themes)) {
      const colors = tokens[mode].colors as Record<string, unknown>
      for (const surface of surfaces) {
        const value = colors[surface]
        if (!isHex(value)) continue
        expect(getContrastRatio(color, tint(color, value)), `${theme} ${surface}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('text on a solid caution or serious fill reads at 4.5:1', () => {
    expect(getContrastRatio(cautionForeground, caution)).toBeGreaterThanOrEqual(4.5)
    expect(getContrastRatio(seriousForeground, serious)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('globals.css', () => {
  // The stylesheet paints the first frame, before ThemeProvider applies the tokens. If the two differ, colors jump.
  const css = readFileSync(resolve(__dirname, '../globals.css'), 'utf8')
  const declared = (name: string) => [...css.matchAll(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'g'))].map((match) => match[1])

  it('holds the same tag and severity colors as the tokens', () => {
    for (const name of Object.keys(tagColors.light) as (keyof typeof tagColors.light)[]) {
      expect(declared(`tag-${name}`), name).toEqual([tagColors.light[name], tagColors.dark[name]])
    }
    expect(declared('caution')).toEqual([severityColors.light.caution, severityColors.dark.caution])
    expect(declared('serious')).toEqual([severityColors.light.serious, severityColors.dark.serious])
  })
})
