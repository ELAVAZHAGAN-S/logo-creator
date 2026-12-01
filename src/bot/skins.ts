import { PROFILE_SAMPLES } from './profiles'
import {
  hullOfCircles,
  profileFromPolygon,
  regularPolygonProfile,
  superellipseProfile,
  unionOfCirclesProfile
} from './shape'

/**
 * Formes et couleurs proposees par le personnalisateur du bot.
 *
 * A la difference des silhouettes d'animation (`profiles.ts`), celles-ci ne sont
 * PAS relevees sur la video : elles sont construites analytiquement d'apres la
 * grille du personnalisateur d'origine. Deux sources distinctes, donc, et c'est
 * volontaire — les etats animes doivent rester fideles a la video, les formes de
 * base sont un choix d'utilisateur.
 */

/**
 * Les identifiants sont enumeres plutot que deduits du tableau : c'est ce qui
 * permet a la couche i18n de verifier A LA COMPILATION que chaque forme a bien
 * sa traduction dans les trois langues (`t(\`shapes.${id}\`)` ne compile que si
 * la cle existe). Un `as const` sur le tableau aurait le meme effet mais
 * rendrait `radii` en lecture seule, alors que le moteur le passe tel quel.
 */
export type ShapeId =
  | 'cercle'
  | 'galet'
  | 'squircle'
  | 'capsule'
  | 'triangle'
  | 'hexagone'
  | 'nuage'
  | 'goutte'
  | 'losange'
  | 'pentagone'
  | 'etoile'
  | 'coeur'
  | 'octogone'
  | 'oeuf'
  | 'fleur'
  | 'trefle'
  | 'badge'
  | 'bouclier'
  | 'fantome'
  | 'couronne'
  | 'ours'
  | 'chat'

export interface BotShape {
  id: ShapeId
  radii: number[]
}

export interface CustomShape {
  id: string
  name: string
  radii: number[]
  eyeOffset?: { x: number; y: number }
}

/** Ramene le rayon maximal a `max` pour que toutes les formes pesent pareil a l'oeil. */
function normalize(radii: number[], max = 1): number[] {
  const peak = Math.max(...radii)
  if (peak <= 0) return radii
  const k = max / peak
  return radii.map((r) => r * k)
}

const ANGLES = Array.from({ length: PROFILE_SAMPLES }, (_, i) => (i / PROFILE_SAMPLES) * Math.PI * 2)

/** Galet : cercle deforme par deux harmoniques basses, donc irregulier mais lisse. */
const pebble = normalize(
  ANGLES.map((a) => 1 + 0.075 * Math.cos(2 * a + 0.5) + 0.035 * Math.cos(3 * a + 2.1)),
  1.02
)

/** Nuage : union de bosses, large en bas, deux lobes en haut. */
const cloud = normalize(
  unionOfCirclesProfile([
    { x: -0.44, y: 0.2, r: 0.54 },
    { x: 0.46, y: 0.2, r: 0.5 },
    { x: 0.02, y: 0.3, r: 0.6 },
    { x: -0.24, y: -0.3, r: 0.48 },
    { x: 0.3, y: -0.24, r: 0.44 }
  ]),
  1.02
)

/** Goutte : gros disque en bas, pointe effilee en haut. */
const droplet = normalize(
  profileFromPolygon(hullOfCircles(0, 0.28, 0.66, 0, -0.96, 0.05), 0, 0),
  1.04
)

/** Capsule couchee : enveloppe de deux disques cote a cote. */
const capsule = profileFromPolygon(hullOfCircles(-0.42, 0, 0.62, 0.42, 0, 0.62), 0, 0)

/** Etoile douce a 5 branches : harmonique d'ordre 5 orientee vers le haut. */
const star = normalize(
  ANGLES.map((a) => 1 + 0.14 * Math.cos(5 * a + Math.PI / 2)),
  1.06
)

/** Coeur arrondi : contour externe exact de la silhouette fournie. */
const heart = (() => {
  const segs: Array<[number, number, number, number, number, number, boolean]> = [
    [-6.823, -3.625, -14.633, -5.699, -22.954, -5.699, true],
    [-14.66, 0, -27.832, 6.438, -36.526, 16.515, true],
    [75.325, 20.815, 62.197, 14.378, 47.5, 14.378, false],
    [-8.313, 0, -16.141, 2.068, -22.957, 5.699, true],
    [9.913, 27.83, 0, 42.774, 0, 60.033, false],
    [0, 4.944, 0.835, 9.639, 2.349, 14.082, true],
    [8.125, 35.202, 60.155, 79.606, 81.733, 79.606, true],
    [20.982, 0, 73.512, -44.404, 81.672, -79.606, true],
    [1.514, -4.443, 2.346, -9.138, 2.346, -14.082, true],
    [168.107, 42.774, 158.185, 27.83, 143.558, 20.077, false]
  ]
  const pts: Array<{ x: number; y: number }> = []
  let x = 143.558
  let y = 20.077
  for (const [a, b, c, d, e, f, rel] of segs) {
    const x1 = rel ? x + a : a
    const y1 = rel ? y + b : b
    const x2 = rel ? x + c : c
    const y2 = rel ? y + d : d
    const x3 = rel ? x + e : e
    const y3 = rel ? y + f : f
    for (let i = 0; i < 12; i++) {
      const t = i / 12
      const u = 1 - t
      pts.push({
        x: u ** 3 * x + 3 * u ** 2 * t * x1 + 3 * u * t ** 2 * x2 + t ** 3 * x3,
        y: u ** 3 * y + 3 * u ** 2 * t * y1 + 3 * u * t ** 2 * y2 + t ** 3 * y3
      })
    }
    x = x3
    y = y3
  }
  return normalize(profileFromPolygon(pts, 84.05, 70), 1.08)
})()

/** Oeuf : plus etroit en haut, plus ample en bas. */
const egg = normalize(
  ANGLES.map((a) => 1 + 0.12 * Math.sin(a) - 0.06 * Math.cos(2 * a)),
  1.06
)

/** Fleur a 6 petales doux. */
const flower = normalize(
  ANGLES.map((a) => 1 + 0.12 * Math.cos(6 * a)),
  1.05
)

/** Trefle a 4 feuilles en diagonale. */
const clover = normalize(
  ANGLES.map((a) => 1 + 0.14 * Math.cos(4 * a + Math.PI)),
  1.06
)

/** Badge / sceau festonne a 8 lobes. */
const badge = normalize(
  ANGLES.map((a) => 1 + 0.09 * Math.cos(8 * a)),
  1.04
)

/** Bouclier arrondi : haut large, pointe douce en bas. */
const shield = normalize(
  profileFromPolygon(
    [
      { x: -0.78, y: -0.64 },
      { x: -0.35, y: -0.76 },
      { x: 0, y: -0.8 },
      { x: 0.35, y: -0.76 },
      { x: 0.78, y: -0.64 },
      { x: 0.84, y: -0.25 },
      { x: 0.78, y: 0.2 },
      { x: 0.56, y: 0.58 },
      { x: 0.25, y: 0.84 },
      { x: 0, y: 0.94 },
      { x: -0.25, y: 0.84 },
      { x: -0.56, y: 0.58 },
      { x: -0.78, y: 0.2 },
      { x: -0.84, y: -0.25 }
    ],
    0,
    0
  ),
  1.06
)

/** Fantome : dome en haut, trois vagues douces en bas. */
const ghost = normalize(
  profileFromPolygon(
    [
      ...Array.from({ length: 32 }, (_, i) => {
        const a = Math.PI + (i / 31) * Math.PI
        return { x: Math.cos(a) * 0.84, y: -0.08 + Math.sin(a) * 0.82 }
      }),
      { x: 0.84, y: 0.56 },
      { x: 0.7, y: 0.82 },
      { x: 0.52, y: 0.82 },
      { x: 0.34, y: 0.62 },
      { x: 0.18, y: 0.82 },
      { x: 0, y: 0.88 },
      { x: -0.18, y: 0.82 },
      { x: -0.34, y: 0.62 },
      { x: -0.52, y: 0.82 },
      { x: -0.7, y: 0.82 },
      { x: -0.84, y: 0.56 }
    ],
    0,
    0
  ),
  1.06
)

/** Couronne a 3 pointes arrondies. */
const crown = normalize(
  profileFromPolygon(
    [
      { x: -0.84, y: 0.56 },
      { x: -0.92, y: -0.44 },
      { x: -0.76, y: -0.66 },
      { x: -0.44, y: -0.52 },
      { x: -0.18, y: -0.84 },
      { x: 0, y: -0.92 },
      { x: 0.18, y: -0.84 },
      { x: 0.44, y: -0.52 },
      { x: 0.76, y: -0.66 },
      { x: 0.92, y: -0.44 },
      { x: 0.84, y: 0.56 },
      { x: 0.55, y: 0.74 },
      { x: 0, y: 0.8 },
      { x: -0.55, y: 0.74 }
    ],
    0,
    0
  ),
  1.08
)

/** Tete d'ours : grand disque et deux oreilles rondes. */
const bear = normalize(
  unionOfCirclesProfile([
    { x: 0, y: 0.1, r: 0.86 },
    { x: -0.62, y: -0.56, r: 0.35 },
    { x: 0.62, y: -0.56, r: 0.35 }
  ]),
  1.06
)

/** Tete de chat : visage arrondi et deux oreilles pointues. */
const cat = normalize(
  profileFromPolygon(
    [
      { x: -0.45, y: -0.62 },
      { x: -0.76, y: -0.94 },
      { x: -0.88, y: -0.45 },
      { x: -0.92, y: 0.05 },
      { x: -0.78, y: 0.52 },
      { x: -0.42, y: 0.78 },
      { x: 0, y: 0.84 },
      { x: 0.42, y: 0.78 },
      { x: 0.78, y: 0.52 },
      { x: 0.92, y: 0.05 },
      { x: 0.88, y: -0.45 },
      { x: 0.76, y: -0.94 },
      { x: 0.45, y: -0.62 },
      { x: 0, y: -0.7 }
    ],
    0,
    0
  ),
  1.08
)

export const SHAPES: BotShape[] = [
  { id: 'cercle', radii: new Array(PROFILE_SAMPLES).fill(1) },
  { id: 'galet', radii: pebble },
  // 1.15 et pas 1.02 : sur une superellipse le rayon maximal est la diagonale,
  // donc normaliser dessus donne une forme qui parait plus petite que le cercle.
  { id: 'squircle', radii: normalize(superellipseProfile(4.2), 1.15) },
  { id: 'capsule', radii: capsule },
  // -90deg : un sommet vers le haut de l'ecran (y est oriente vers le bas)
  { id: 'triangle', radii: regularPolygonProfile(3, 1.12, 0.34, -90) },
  // 0deg : sommets a gauche et a droite, donc aretes du haut et du bas plates
  { id: 'hexagone', radii: regularPolygonProfile(6, 1.04, 0.26, 0) },
  { id: 'nuage', radii: cloud },
  { id: 'goutte', radii: droplet },
  { id: 'losange', radii: regularPolygonProfile(4, 1.12, 0.34, 0) },
  { id: 'pentagone', radii: regularPolygonProfile(5, 1.08, 0.3, -90) },
  { id: 'etoile', radii: star },
  { id: 'coeur', radii: heart },
  { id: 'octogone', radii: regularPolygonProfile(8, 1.03, 0.22, 22.5) },
  { id: 'oeuf', radii: egg },
  { id: 'fleur', radii: flower },
  { id: 'trefle', radii: clover },
  { id: 'badge', radii: badge },
  { id: 'bouclier', radii: shield },
  { id: 'fantome', radii: ghost },
  { id: 'couronne', radii: crown },
  { id: 'ours', radii: bear },
  { id: 'chat', radii: cat }
]

// Map indexee par `string` et non par `ShapeId` : les appelants interrogent avec
// une valeur relue du localStorage ou d'une prop, donc non validee.
export const SHAPE_BY_ID = new Map<string, BotShape>(SHAPES.map((s) => [s.id, s]))
export const CUSTOM_SHAPE_BY_ID = new Map<string, CustomShape>()
export const DEFAULT_SHAPE = 'cercle'

export function getShapeRadii(id: string): number[] | null {
  return SHAPE_BY_ID.get(id)?.radii ?? CUSTOM_SHAPE_BY_ID.get(id)?.radii ?? null
}

export function isKnownShape(id: string): boolean {
  return SHAPE_BY_ID.has(id) || CUSTOM_SHAPE_BY_ID.has(id)
}

export type ColorId =
  | 'encre'
  | 'creme'
  | 'brun'
  | 'rouge'
  | 'orange'
  | 'ambre'
  | 'vert'
  | 'turquoise'
  | 'bleu'
  | 'violet'
  | 'rose'
  | 'gris'

export interface BotColor {
  id: ColorId
  hex: string
}

/** Palette du personnalisateur d'origine. */
export const COLORS: BotColor[] = [
  { id: 'encre', hex: '#0a0a0c' },
  { id: 'brun', hex: '#8b5e3c' },
  { id: 'rouge', hex: '#e8483f' },
  { id: 'orange', hex: '#f08a24' },
  { id: 'ambre', hex: '#f0b429' },
  { id: 'vert', hex: '#3ecf8e' },
  { id: 'turquoise', hex: '#2fbfa0' },
  { id: 'bleu', hex: '#3b93f0' },
  { id: 'violet', hex: '#8b5cf6' },
  { id: 'rose', hex: '#e152b0' },
  { id: 'gris', hex: '#a3a3a3' },
  { id: 'creme', hex: '#f1efe9' }
]

export const COLOR_BY_ID = new Map<string, BotColor>(COLORS.map((c) => [c.id, c]))
export const DEFAULT_COLOR = 'encre'
export const DEFAULT_EYE_COLOR = 'auto'

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

/** Verifie si une chaine est un code hex #rrggbb valide. */
export function isHexColor(value: string): boolean {
  return HEX_COLOR_RE.test(value)
}

/** Verifie si une couleur de corps est connue (palette ou hex libre). */
export function isValidColor(value: string): boolean {
  return COLOR_BY_ID.has(value) || isHexColor(value)
}

/** Verifie si une couleur d'yeux est valide (`auto`, palette ou hex libre). */
export function isValidEyeColor(value: string): boolean {
  return value === DEFAULT_EYE_COLOR || isValidColor(value)
}

/** Resout un identifiant de palette ou un hex en hex #rrggbb. */
export function resolveColor(value: string, fallback = '#0a0a0c'): string {
  const preset = COLOR_BY_ID.get(value)
  if (preset) return preset.hex
  return isHexColor(value) ? value.toLowerCase() : fallback
}

/** Melange deux couleurs hex. Sert a la brume de profondeur des particules. */
export function mixHex(from: string, to: string, t: number): string {
  const parse = (h: string) => {
    const v = parseInt(h.slice(1), 16)
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255]
  }
  const a = parse(from)
  const b = parse(to)
  const c = a.map((x, i) => Math.round(x + (b[i]! - x) * t))
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`
}
