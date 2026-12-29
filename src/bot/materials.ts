/**
 * Surface finish / material variations for the bot body.
 *
 * - `flat`: Pupil's native 2D SVG morphing renderer.
 * - `3d`: Studio3D stacked cross-section 3D renderer.
 * - `glass`: Studio3D WebGL2 refracting/reflecting tinted glass shader.
 * - `fluffy`: Studio3D WebGL2 volumetric fur shader.
 */
export type MaterialId = 'flat' | '3d' | 'glass' | 'fluffy'

export const MATERIALS: readonly MaterialId[] = ['flat', '3d', 'glass', 'fluffy']

export const DEFAULT_MATERIAL: MaterialId = 'flat'
export const DEFAULT_DEPTH = 6
export const MIN_DEPTH = 0
export const MAX_DEPTH = 14

const MATERIAL_SET = new Set<string>(MATERIALS)

export function isValidMaterial(value: string): value is MaterialId {
  return MATERIAL_SET.has(value)
}

export function clampDepth(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DEPTH
  return Math.max(MIN_DEPTH, Math.min(MAX_DEPTH, Math.round(value)))
}
