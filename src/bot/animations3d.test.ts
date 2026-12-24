import { describe, expect, it } from 'vitest'
import { ANIMATIONS_3D, sampleAnim3d } from './animations3d'

describe('animations3d', () => {
  it('defines 12 unique 3D animations with valid finite poses', () => {
    const ids = new Set(ANIMATIONS_3D.map((a) => a.id))
    expect(ids.size).toBe(12)

    for (const anim of ANIMATIONS_3D) {
      expect(anim.duration).toBeGreaterThan(0)
      for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
        const pose = sampleAnim3d(anim.id, anim.duration * frac)
        expect(Number.isFinite(pose.yaw)).toBe(true)
        expect(Number.isFinite(pose.pitch)).toBe(true)
        expect(Number.isFinite(pose.scale)).toBe(true)
        expect(Number.isFinite(pose.offsetY)).toBe(true)
        expect(Number.isFinite(pose.rollDeg)).toBe(true)
      }
    }
  })
})
