import { describe, expect, it } from 'vitest'
import { PROFILE_SAMPLES } from '@/bot/profiles'
import { extractProfileFromMask, keepLargestIsland, maskFromImageData, parseCustomShapes } from './imageShape'

describe('imageShape', () => {
  it('extrait un masque depuis le canal alpha quand il y a de la transparence', () => {
    const w = 10
    const h = 10
    const data = new Uint8ClampedArray(w * h * 4)
    // carre central 4x4 opaque, reste transparent
    for (let y = 3; y < 7; y++) {
      for (let x = 3; x < 7; x++) {
        data[(y * w + x) * 4 + 3] = 255
      }
    }
    const mask = maskFromImageData(data, w, h)
    expect(mask[0]).toBe(0)
    expect(mask[4 * w + 4]).toBe(1)
  })

  it('conserve les details blancs a l interieur d un objet sur fond blanc', () => {
    const w = 12
    const h = 12
    const data = new Uint8ClampedArray(w * h * 4).fill(255)
    // anneau vert de (2..9, 2..9) avec centre blanc (5..6, 5..6)
    for (let y = 2; y <= 9; y++) {
      for (let x = 2; x <= 9; x++) {
        if (x >= 5 && x <= 6 && y >= 5 && y <= 6) continue
        const i = (y * w + x) * 4
        data[i] = 20
        data[i + 1] = 180
        data[i + 2] = 40
      }
    }
    const mask = maskFromImageData(data, w, h)
    expect(mask[0]).toBe(0)
    expect(mask[5 * w + 5]).toBe(1)
  })

  it('extrait un masque depuis un fond uni opaque', () => {
    const w = 10
    const h = 10
    const data = new Uint8ClampedArray(w * h * 4)
    for (let i = 0; i < w * h; i++) {
      data[i * 4] = 255
      data[i * 4 + 1] = 255
      data[i * 4 + 2] = 255
      data[i * 4 + 3] = 255
    }
    for (let y = 3; y < 7; y++) {
      for (let x = 3; x < 7; x++) {
        const i = (y * w + x) * 4
        data[i] = 20
        data[i + 1] = 180
        data[i + 2] = 40
      }
    }
    const mask = maskFromImageData(data, w, h)
    expect(mask[0]).toBe(0)
    expect(mask[4 * w + 4]).toBe(1)
  })

  it('conserve les details blancs a l interieur d un objet sur fond blanc', () => {
    const w = 12
    const h = 12
    const data = new Uint8ClampedArray(w * h * 4).fill(255)
    // anneau vert de (2..9, 2..9) avec centre blanc (5..6, 5..6)
    for (let y = 2; y <= 9; y++) {
      for (let x = 2; x <= 9; x++) {
        if (x >= 5 && x <= 6 && y >= 5 && y <= 6) continue
        const i = (y * w + x) * 4
        data[i] = 20
        data[i + 1] = 180
        data[i + 2] = 40
      }
    }
    const mask = maskFromImageData(data, w, h)
    expect(mask[0]).toBe(0)
    expect(mask[5 * w + 5]).toBe(1)
  })

  it('ne garde que la plus grande composante connexe (largest island)', () => {
    const w = 10
    const h = 10
    const mask = new Uint8Array(w * h)
    // grand bloc 4x4
    for (let y = 1; y < 5; y++) {
      for (let x = 1; x < 5; x++) mask[y * w + x] = 1
    }
    // petits ilots detaches
    mask[8 * w + 2] = 1
    mask[8 * w + 3] = 1
    mask[8 * w + 6] = 1
    const largest = keepLargestIsland(mask, w, h)
    expect(largest[2 * w + 2]).toBe(1)
    expect(largest[8 * w + 2]).toBe(0)
    expect(largest[8 * w + 6]).toBe(0)
  })

  it('extrait 64 rayons normalises depuis un masque', () => {
    const w = 64
    const h = 64
    const mask = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (Math.hypot(x - 32, y - 32) <= 20) mask[y * w + x] = 1
      }
    }
    const radii = extractProfileFromMask(mask, w, h)
    expect(radii).not.toBeNull()
    expect(radii).toHaveLength(PROFILE_SAMPLES)
    expect(Math.max(...radii!)).toBeCloseTo(1.12, 2)
    expect(Math.min(...radii!)).toBeGreaterThan(1.0)
  })

  it('valide les formes personnalisees relues du stockage', () => {
    const valid = [{ id: 'custom-1', name: 'Owl', radii: new Array(PROFILE_SAMPLES).fill(1) }]
    const invalid = [{ id: 'bad', name: 'X', radii: [1, 2] }]
    expect(parseCustomShapes(JSON.stringify([...valid, ...invalid]))).toHaveLength(1)
  })
})
