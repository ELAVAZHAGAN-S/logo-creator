import { setCustomEyeOffset } from '@/bot/eyefit'
import { TAU } from '@/bot/math'
import { PROFILE_SAMPLES } from '@/bot/profiles'
import { CUSTOM_SHAPE_BY_ID, type CustomShape } from '@/bot/skins'

const MAX_CANVAS_SIZE = 192
const MAX_CUSTOM_SHAPES = 24

/**
 * Construit un masque binaire (1 = objet, 0 = fond) a partir des pixels RGBA.
 *
 * - Si l'image utilise la transparence (> 2 % de pixels transparents), le canal
 *   alpha fait foi et les trous interieurs sont bouches par flood-fill.
 * - Sinon, on detecte la couleur de fond sur le pourtour et on lance un
 *   flood-fill depuis les bords : tout ce qui n'est pas atteint reste solide
 *   (les yeux blancs ou details clairs a l'interieur ne sont jamais creuses).
 */
export function maskFromImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number
): Uint8Array {
  const total = width * height
  const mask = new Uint8Array(total)
  if (total === 0) return mask

  let transparentCount = 0
  for (let i = 3; i < data.length; i += 4) {
    if (data[i]! < 200) transparentCount++
  }
  const hasAlpha = transparentCount > total * 0.02

  let bgR = 0
  let bgG = 0
  let bgB = 0
  if (!hasAlpha) {
    const rs: number[] = []
    const gs: number[] = []
    const bs: number[] = []
    const pushPixel = (x: number, y: number) => {
      const idx = (y * width + x) * 4
      rs.push(data[idx]!)
      gs.push(data[idx + 1]!)
      bs.push(data[idx + 2]!)
    }
    for (let x = 0; x < width; x++) {
      pushPixel(x, 0)
      if (height > 1) pushPixel(x, height - 1)
    }
    for (let y = 1; y < height - 1; y++) {
      pushPixel(0, y)
      if (width > 1) pushPixel(width - 1, y)
    }
    const median = (arr: number[]) => {
      arr.sort((a, b) => a - b)
      return arr[Math.floor(arr.length / 2)] ?? 255
    }
    bgR = median(rs)
    bgG = median(gs)
    bgB = median(bs)
  }

  const thresholdSq = 42 * 42
  const isBg = (p: number) => {
    const i = p * 4
    if (hasAlpha) return data[i + 3]! < 128
    const dr = data[i]! - bgR
    const dg = data[i + 1]! - bgG
    const db = data[i + 2]! - bgB
    return dr * dr + dg * dg + db * db <= thresholdSq
  }

  // Flood-fill depuis les bords : 1 = fond exterieur visite, 0 = objet (ou trou ferme)
  const visitedBg = new Uint8Array(total)
  const queue = new Int32Array(total)
  let head = 0
  let tail = 0

  const trySeed = (x: number, y: number) => {
    const p = y * width + x
    if (visitedBg[p] || !isBg(p)) return
    visitedBg[p] = 1
    queue[tail++] = p
  }

  for (let x = 0; x < width; x++) {
    trySeed(x, 0)
    if (height > 1) trySeed(x, height - 1)
  }
  for (let y = 1; y < height - 1; y++) {
    trySeed(0, y)
    if (width > 1) trySeed(width - 1, y)
  }

  while (head < tail) {
    const p = queue[head++]!
    const x = p % width
    const y = (p - x) / width
    if (x > 0) trySeed(x - 1, y)
    if (x + 1 < width) trySeed(x + 1, y)
    if (y > 0) trySeed(x, y - 1)
    if (y + 1 < height) trySeed(x, y + 1)
  }

  for (let p = 0; p < total; p++) {
    mask[p] = visitedBg[p] ? 0 : 1
  }
  return keepLargestIsland(mask, width, height)
}

/**
 * Ne garde que la plus grande composante connexe (« largest island ») du masque,
 * afin d'eliminer les petits elements detaches (ombre, texte, pattes separees, bruit).
 */
export function keepLargestIsland(
  mask: Uint8Array,
  width: number,
  height: number
): Uint8Array {
  const total = width * height
  const visited = new Uint8Array(total)
  const queue = new Int32Array(total)
  let bestComponent: number[] = []

  for (let start = 0; start < total; start++) {
    if (!mask[start] || visited[start]) continue
    let head = 0
    let tail = 0
    visited[start] = 1
    queue[tail++] = start
    const component: number[] = []

    while (head < tail) {
      const p = queue[head++]!
      component.push(p)
      const x = p % width
      const y = (p - x) / width
      if (x > 0 && mask[p - 1] && !visited[p - 1]) {
        visited[p - 1] = 1
        queue[tail++] = p - 1
      }
      if (x + 1 < width && mask[p + 1] && !visited[p + 1]) {
        visited[p + 1] = 1
        queue[tail++] = p + 1
      }
      if (y > 0 && mask[p - width] && !visited[p - width]) {
        visited[p - width] = 1
        queue[tail++] = p - width
      }
      if (y + 1 < height && mask[p + width] && !visited[p + width]) {
        visited[p + width] = 1
        queue[tail++] = p + width
      }
    }

    if (component.length > bestComponent.length) {
      bestComponent = component
    }
  }

  const out = new Uint8Array(total)
  for (const p of bestComponent) out[p] = 1
  return out
}

/**
 * Extrait un profil radial de `samples` rayons depuis le barycentre du masque,
 * en prenant le pixel le plus eloigne sur chaque rayon (contour externe).
 */
export function extractProfileFromMask(
  mask: Uint8Array,
  width: number,
  height: number,
  samples = PROFILE_SAMPLES
): number[] | null {
  let sumX = 0
  let sumY = 0
  let count = 0
  let minX = width
  let maxX = 0
  let minY = height
  let maxY = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x]) {
        sumX += x
        sumY += y
        count++
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (count < 16) return null

  const boxCx = (minX + maxX) / 2
  const boxCy = (minY + maxY) / 2
  const insideBoxCenter = mask[Math.round(boxCy) * width + Math.round(boxCx)] === 1
  const cx = insideBoxCenter ? boxCx : sumX / count
  const cy = insideBoxCenter ? boxCy : sumY / count
  const maxDist = Math.hypot(width, height)
  const raw = new Array<number>(samples).fill(0)

  for (let k = 0; k < samples; k++) {
    const a = (k / samples) * TAU
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    let furthest = 0
    for (let d = 1; d <= maxDist; d += 0.5) {
      const px = Math.round(cx + dx * d)
      const py = Math.round(cy + dy * d)
      if (px < 0 || py < 0 || px >= width || py >= height) break
      if (mask[py * width + px]) furthest = d
    }
    raw[k] = furthest
  }

  // Comble les rayons eventuellement vides par interpolation circulaire
  for (let k = 0; k < samples; k++) {
    if (raw[k]! > 0) continue
    let prev = 0
    let next = 0
    for (let step = 1; step < samples; step++) {
      const p = raw[(k - step + samples) % samples]!
      if (p > 0) {
        prev = p
        break
      }
    }
    for (let step = 1; step < samples; step++) {
      const n = raw[(k + step) % samples]!
      if (n > 0) {
        next = n
        break
      }
    }
    raw[k] = prev && next ? (prev + next) / 2 : prev || next
  }

  // Lissage leger (1 passe) pour garder les details nets du logo
  const smoothed = raw.map((_, k) => {
    const a = raw[(k - 1 + samples) % samples]!
    const b = raw[k]!
    const c = raw[(k + 1) % samples]!
    return 0.2 * a + 0.6 * b + 0.2 * c
  })

  const peak = Math.max(...smoothed)
  if (peak <= 0) return null
  const scale = 1.12 / peak
  return smoothed.map((r) => Math.max(0.15, Math.round(r * scale * 10000) / 10000))
}

/** Charge une image utilisateur et en extrait le contour radial. */
export async function extractShapeFromFile(
  file: File
): Promise<{ name: string; radii: number[] }> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()

    const w = img.naturalWidth || img.width
    const h = img.naturalHeight || img.height
    if (!w || !h) throw new Error('empty image')

    const k = Math.min(MAX_CANVAS_SIZE / w, MAX_CANVAS_SIZE / h, 1)
    const cw = Math.max(1, Math.round(w * k))
    const ch = Math.max(1, Math.round(h * k))

    const canvas = document.createElement('canvas')
    canvas.width = cw
    canvas.height = ch
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas unavailable')

    ctx.drawImage(img, 0, 0, cw, ch)
    const imageData = ctx.getImageData(0, 0, cw, ch)
    const mask = maskFromImageData(imageData.data, cw, ch)
    const radii = extractProfileFromMask(mask, cw, ch)
    if (!radii) throw new Error('no foreground silhouette found')

    const baseName = file.name.replace(/\.[^.]+$/, '').trim() || 'Custom'
    return { name: baseName.slice(0, 24), radii }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Synchronise le registre global `CUSTOM_SHAPE_BY_ID` et les decalages d'yeux. */
export function syncCustomShapes(shapes: CustomShape[]) {
  CUSTOM_SHAPE_BY_ID.clear()
  for (const s of shapes) {
    CUSTOM_SHAPE_BY_ID.set(s.id, s)
    if (s.eyeOffset) setCustomEyeOffset(s.radii, s.eyeOffset)
  }
}

/** Relit et valide les formes personnalisees depuis `localStorage`. */
export function parseCustomShapes(raw: string | null): CustomShape[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const out: CustomShape[] = []
    for (const item of parsed.slice(0, MAX_CUSTOM_SHAPES)) {
      if (typeof item !== 'object' || item === null) continue
      const { id, name, radii, eyeOffset } = item as {
        id?: unknown
        name?: unknown
        radii?: unknown
        eyeOffset?: unknown
      }
      if (typeof id !== 'string' || !id.startsWith('custom-')) continue
      if (typeof name !== 'string' || !name.trim()) continue
      if (
        !Array.isArray(radii) ||
        radii.length !== PROFILE_SAMPLES ||
        !radii.every((r) => typeof r === 'number' && Number.isFinite(r) && r > 0)
      ) {
        continue
      }
      const shape: CustomShape = {
        id,
        name: name.trim().slice(0, 24),
        radii
      }
      if (
        typeof eyeOffset === 'object' &&
        eyeOffset !== null &&
        typeof (eyeOffset as { x?: unknown }).x === 'number' &&
        typeof (eyeOffset as { y?: unknown }).y === 'number' &&
        Number.isFinite((eyeOffset as { x: number }).x) &&
        Number.isFinite((eyeOffset as { y: number }).y)
      ) {
        shape.eyeOffset = {
          x: (eyeOffset as { x: number }).x,
          y: (eyeOffset as { y: number }).y
        }
      }
      out.push(shape)
    }
    syncCustomShapes(out)
    return out
  } catch {
    return []
  }
}
