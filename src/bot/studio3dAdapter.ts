import { DEMI_VIEWBOX } from './repere'
import type { BotFrame } from './engine'
import type { MaterialId } from './materials'
import { avatarFrame, validateAvatar } from './studio3d/index.ts'
import type { AvatarDefinition, AvatarMood, AvatarState, RenderOptions } from './studio3d/types.ts'
import { mountCanvas, paintCanvas, releaseCanvas, type CanvasSurface } from './studio3d/dom/paint.ts'
import { eyeBox } from './studio3d/dom/eye.ts'
import { fluffy } from './studio3d/dom/materials/fluffy.ts'
import { glass } from './studio3d/dom/materials/glass.ts'
import type { AvatarMaterial } from './studio3d/dom/materials/material.ts'

export { mountCanvas, paintCanvas, releaseCanvas, type CanvasSurface }
export type { AvatarDefinition, AvatarMood }

const SCALE_TO_100 = 50 / DEMI_VIEWBOX
const FALLBACK_CIRCLE_PATH =
  'M50 18.4C67.5 18.4 81.6 32.5 81.6 50C81.6 67.5 67.5 81.6 50 81.6C32.5 81.6 18.4 67.5 18.4 50C18.4 32.5 32.5 18.4 50 18.4Z'

const HAPPY_EXPRESSIONS = new Set(['content', 'coquin', 'coeur', 'etoile', 'malicieux'])

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Converts a Pupil SVG bodyPath (centered at 0,0 in [-DEMI_VIEWBOX, DEMI_VIEWBOX])
 * into an Open Bot Avatar SVG path in the [0, 100] viewBox.
 */
export function pupilPathToStudio3d(bodyPath: string): string {
  const tokens = bodyPath.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g)
  if (!tokens) return FALLBACK_CIRCLE_PATH

  const out: string[] = []
  let cmd = ''
  let coordIndex = 0

  for (const tok of tokens) {
    if (/^[a-zA-Z]$/.test(tok)) {
      cmd = tok
      coordIndex = 0
      out.push(tok)
      continue
    }
    const val = Number(tok)
    if (!Number.isFinite(val)) continue

    // Absolute coordinate pairs for M, L, C, Q, S, T
    if (cmd === 'M' || cmd === 'L' || cmd === 'C' || cmd === 'Q' || cmd === 'S' || cmd === 'T') {
      const mapped = round2(50 + val * SCALE_TO_100)
      out.push(String(mapped))
      coordIndex++
    } else {
      out.push(String(round2(val * SCALE_TO_100)))
      coordIndex++
    }
  }

  return out.join(' ')
}

const definitionCache = new Map<string, AvatarDefinition>()

/**
 * Builds and validates an Open Bot Avatar `AvatarDefinition` from a Pupil
 * `bodyPath` and `eyeScale`, clamping eye scale if a narrow shape requires it.
 */
export function buildStudio3dDefinition(opts: {
  id: string
  name: string
  bodyPath: string
  eyeScale?: number
}): AvatarDefinition {
  const safeId = opts.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'pupil'
  const rawScale = Math.max(0.5, Math.min(1.8, opts.eyeScale ?? 1))
  const cacheKey = `${safeId}|${opts.bodyPath}|${rawScale.toFixed(2)}`
  const cached = definitionCache.get(cacheKey)
  if (cached) return cached

  const path = pupilPathToStudio3d(opts.bodyPath)
  let def: AvatarDefinition = {
    version: 1,
    id: safeId,
    name: opts.name || 'Pupil',
    body: { path },
    eyes: { x: 50, y: 49, spacing: 11, scale: rawScale }
  }

  let check = validateAvatar(def)
  if (!check.ok) {
    // Try progressively smaller eye scales so narrow silhouettes still validate
    for (const s of [Math.min(rawScale, 1), 0.85, 0.7, 0.55]) {
      const candidate: AvatarDefinition = {
        ...def,
        eyes: { ...def.eyes, scale: s }
      }
      const res = validateAvatar(candidate)
      if (res.ok) {
        def = res.value
        check = res
        break
      }
    }
  } else {
    def = check.value
  }

  if (!check.ok) {
    def = {
      version: 1,
      id: safeId,
      name: opts.name || 'Pupil',
      body: { path: FALLBACK_CIRCLE_PATH },
      eyes: { x: 50, y: 49, spacing: 11, scale: Math.min(rawScale, 1.1) }
    }
  }

  if (definitionCache.size >= 64) {
    const first = definitionCache.keys().next().value
    if (first !== undefined) definitionCache.delete(first)
  }
  definitionCache.set(cacheKey, def)
  return def
}

export function resolveStudio3dMaterial(material: MaterialId): AvatarMaterial {
  if (material === 'fluffy') return fluffy
  if (material === 'glass') return glass
  return 'flat'
}

export function moodForExpression(expressionId: string): AvatarMood {
  return HAPPY_EXPRESSIONS.has(expressionId) ? 'happy' : 'neutral'
}

export interface Studio3dRenderParams {
  definition: AvatarDefinition
  size: number
  color: string
  eyeColor: string
  material: MaterialId
  depth: number
  yaw: number
  pitch: number
  time: number
  expression: string
  pupilEyes?: BotFrame['eyes']
  studioState?: AvatarState
  studioMood?: AvatarMood
  stateAge?: number
  gaze?: { x: number; y: number; weight?: number }
  reducedMotion?: boolean
}

function parseSvgMatrix(m: string): [number, number, number, number, number, number] {
  const match = m.match(/^matrix\(([^,]+),([^,]+),([^,]+),([^,]+),([^,]+),([^)]+)\)$/)
  if (!match) return [1, 0, 0, 1, 0, 0]
  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6])
  ]
}

function eyeCenterInViewBox(shape: Extract<ReturnType<typeof avatarFrame>['shapes'][number], { kind: 'eye' }>): [number, number] {
  const box = eyeBox(shape.mark)
  const lx = box.x + box.w / 2
  const ly = box.y + box.h / 2
  const [a, b, c, d, e, f] = shape.matrix
  return [a * lx + c * ly + e, b * lx + d * ly + f]
}

function drawCustom3dEyes(
  surface: CanvasSurface,
  frame3d: ReturnType<typeof avatarFrame>,
  eyeShapes: Array<Extract<ReturnType<typeof avatarFrame>['shapes'][number], { kind: 'eye' }>>,
  pupilEyes: BotFrame['eyes'],
  size: number,
  eyeColor: string
): void {
  const ctx = surface.ctx
  if (!ctx || pupilEyes.length === 0 || eyeShapes.length === 0) return

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  const scale = (size / 100) * dpr
  const [ra, rb, rc, rd, re, rf] = frame3d.root

  // Compute 3D face anchor & separation from studio3d's projected eye centers
  const leftShape = eyeShapes.find((s) => s.key === 'eye-0') ?? eyeShapes[0]!
  const rightShape = eyeShapes.find((s) => s.key === 'eye-1') ?? eyeShapes[eyeShapes.length - 1]!
  const [x0, y0] = eyeCenterInViewBox(leftShape)
  const [x1, y1] = eyeCenterInViewBox(rightShape)
  const faceX = (x0 + x1) / 2
  const faceY = (y0 + y1) / 2
  const dx3d = x1 - x0
  const dy3d = y1 - y0
  const dist3d = Math.hypot(dx3d, dy3d)
  const angle3d = eyeShapes.length >= 2 && dist3d > 0.5 ? Math.atan2(dy3d, dx3d) : 0

  const parsed = pupilEyes.map((e) => ({ eye: e, m: parseSvgMatrix(e.matrix) }))
  const p0 = parsed[0]!.m
  const p1 = parsed[parsed.length - 1]!.m
  const pMidX = (p0[4] + p1[4]) / 2
  const pMidY = (p0[5] + p1[5]) / 2
  const pdx = p1[4] - p0[4]
  const pdy = p1[5] - p0[5]
  const pDist = Math.hypot(pdx, pdy)
  const pAngle = parsed.length >= 2 && pDist > 1 ? Math.atan2(pdy, pdx) : 0
  const ratio = parsed.length >= 2 && pDist > 1 && dist3d > 0.5 ? dist3d / pDist : SCALE_TO_100
  const rot = angle3d - pAngle

  ctx.save()
  ctx.setTransform(
    scale * ra,
    scale * rb,
    scale * rc,
    scale * rd,
    scale * re - surface.left,
    scale * rf - surface.top
  )
  ctx.translate(faceX, faceY)
  ctx.rotate(rot)
  ctx.scale(ratio, ratio)
  ctx.translate(-pMidX, -pMidY)
  ctx.fillStyle = eyeColor

  for (const { eye, m } of parsed) {
    if (eye.alpha <= 0.001) continue
    ctx.save()
    ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5])
    ctx.globalAlpha = eye.alpha
    ctx.fill(new Path2D(eye.d))
    ctx.restore()
  }
  ctx.restore()
}

/**
 * Renders one frame of a Pupil avatar into an Open Bot Avatar `CanvasSurface`
 * using `avatarFrame` + `paintCanvas` (3D stacked slices, Glass, or Fluffy).
 */
export function renderStudio3dToSurface(surface: CanvasSurface, params: Studio3dRenderParams): void {
  const opts: RenderOptions = {
    color: params.color,
    eyeColor: params.eyeColor,
    size: params.size,
    depth: params.depth,
    view: { yaw: params.yaw, pitch: params.pitch },
    time: params.time,
    mood: params.studioMood ?? moodForExpression(params.expression),
    state: params.studioState ?? 'idle',
    stateAge: params.stateAge,
    gaze: params.gaze,
    reducedMotion: params.reducedMotion
  }
  const frame = avatarFrame(params.definition, opts)
  const mat = resolveStudio3dMaterial(params.material)

  // For '3d' material, render Pupil's dynamic eye expressions on the 3D face
  if (params.material === '3d' && params.pupilEyes && params.pupilEyes.length > 0) {
    const eyeShapes = frame.shapes.filter(
      (s): s is Extract<(typeof frame.shapes)[number], { kind: 'eye' }> => s.kind === 'eye'
    )
    const bodyOnlyFrame = {
      ...frame,
      shapes: frame.shapes.filter((s) => s.kind !== 'eye')
    }
    paintCanvas(surface, bodyOnlyFrame, params.size, params.color, params.eyeColor, mat)
    drawCustom3dEyes(surface, frame, eyeShapes, params.pupilEyes, params.size, params.eyeColor)
    return
  }

  paintCanvas(surface, frame, params.size, params.color, params.eyeColor, mat)
}
