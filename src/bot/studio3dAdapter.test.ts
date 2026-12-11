import { describe, expect, it } from 'vitest'
import { BotEngine } from './engine'
import { RAYON } from './repere'
import { SHAPES, getShapeRadii } from './skins'
import {
  buildStudio3dDefinition,
  moodForExpression,
  pupilPathToStudio3d,
  resolveStudio3dMaterial
} from './studio3dAdapter'
import { avatarFrame, validateAvatar } from './studio3d/index.ts'

describe('studio3dAdapter', () => {
  it('converts Pupil bodyPath to a valid 0..100 Open Bot Avatar definition for all built-in shapes', () => {
    for (const s of SHAPES) {
      const engine = new BotEngine(RAYON, 'idle', getShapeRadii(s.id))
      const frame = engine.sample(1)
      const def = buildStudio3dDefinition({
        id: s.id,
        name: s.id,
        bodyPath: frame.bodyPath,
        eyeScale: 1
      })
      const res = validateAvatar(def)
      expect(res.ok, `shape ${s.id} should validate`).toBe(true)
      const frame3d = avatarFrame(def, { depth: 6, view: { yaw: 0.2, pitch: -0.1 }, time: 1 })
      expect(frame3d.shapes.length).toBeGreaterThan(0)
    }
  })

  it('transforms coordinates into the 0..100 viewBox', () => {
    const path = pupilPathToStudio3d('M -158 0 L 158 0 Z')
    expect(path).toBe('M 0 50 L 100 50 Z')
  })

  it('maps happy expressions and materials correctly', () => {
    expect(moodForExpression('content')).toBe('happy')
    expect(moodForExpression('neutre')).toBe('neutral')
    expect(resolveStudio3dMaterial('3d')).toBe('flat')
    expect(typeof resolveStudio3dMaterial('glass')).toBe('object')
    expect(typeof resolveStudio3dMaterial('fluffy')).toBe('object')
  })
})
