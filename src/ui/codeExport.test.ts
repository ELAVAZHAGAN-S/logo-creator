import { describe, expect, it } from 'vitest'
import { generateComponentCode } from './codeExport'

const OPTS = {
  shape: 'coeur',
  color: '#3b93f0',
  eyeColor: '#ffffff',
  eyeScale: 1.1,
  expression: 'heureux',
  followCursor: true,
  autoBlink: true,
  idleBreath: true
}

describe('codeExport', () => {
  it('genere du code HTML + Tailwind avec suivi du curseur', () => {
    const code = generateComponentCode('html', OPTS)
    expect(code).toContain('<svg')
    expect(code).toContain('#3b93f0')
    expect(code).toContain('#ffffff')
    expect(code).toContain('pointermove')
  })

  it('genere un composant React JSX + Tailwind', () => {
    const code = generateComponentCode('jsx', OPTS)
    expect(code).toContain('export function BloubBot(')
    expect(code).toContain('className=')
    expect(code).not.toContain('interface BloubBotProps')
  })

  it('genere un composant React TSX + Tailwind type', () => {
    const code = generateComponentCode('tsx', OPTS)
    expect(code).toContain('interface BloubBotProps')
    expect(code).toContain('<SVGSVGElement | null>')
  })

  it('genere un composant Vue 3 + Tailwind', () => {
    const code = generateComponentCode('vue', OPTS)
    expect(code).toContain('<script setup lang="ts">')
    expect(code).toContain('<template>')
  })

  it('generates self-contained canvas code for 3d, glass, and fluffy materials without external imports', () => {
    const glassTsx = generateComponentCode('tsx', {
      ...OPTS,
      material: 'glass',
      depth: 8,
      yaw: 0.3,
      pitch: -0.1
    })
    expect(glassTsx).not.toContain('esm.sh')
    expect(glassTsx).not.toContain('pnpm add')
    expect(glassTsx).toContain("const MATERIAL = 'glass'")
    expect(glassTsx).toContain('const DEPTH = 8')
    expect(glassTsx).toContain('mountBot3D')

    const fluffyVue = generateComponentCode('vue', {
      ...OPTS,
      material: 'fluffy',
      depth: 6,
      anim3d: 'scan3d'
    })
    expect(fluffyVue).not.toContain('esm.sh')
    expect(fluffyVue).not.toContain('pnpm add')
    expect(fluffyVue).toContain("const MATERIAL = 'fluffy'")
    expect(fluffyVue).toContain('samplePose')
  })
})
