import type { AvatarMood, AvatarState } from './studio3d/types.ts'

export type Anim3dCategory = 'showcase' | 'agent' | 'reaction'

export type Anim3dId =
  | 'turntable'
  | 'hover3d'
  | 'thinking3d'
  | 'working3d'
  | 'listening3d'
  | 'scan3d'
  | 'celebrate3d'
  | 'nod3d'
  | 'shake3d'
  | 'peek3d'
  | 'bounce3d'
  | 'alert3d'

export interface Anim3dPose {
  yaw: number
  pitch: number
  scale: number
  offsetY: number
  rollDeg: number
  studioState: AvatarState
  mood: AvatarMood
  gaze?: { x: number; y: number; weight: number }
}

export interface Anim3dPreset {
  id: Anim3dId
  category: Anim3dCategory
  duration: number
  sample: (t: number) => Anim3dPose
}

const TAU = Math.PI * 2
const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2)

export const ANIMATIONS_3D: readonly Anim3dPreset[] = [
  {
    id: 'turntable',
    category: 'showcase',
    duration: 3.6,
    sample(t) {
      const p = (t % 3.6) / 3.6
      return {
        yaw: p * TAU,
        pitch: Math.sin(p * TAU) * 0.14,
        scale: 1,
        offsetY: 0,
        rollDeg: 0,
        studioState: 'idle',
        mood: 'neutral'
      }
    }
  },
  {
    id: 'hover3d',
    category: 'showcase',
    duration: 3.2,
    sample(t) {
      const p = ((t % 3.2) / 3.2) * TAU
      return {
        yaw: Math.sin(p) * 0.32,
        pitch: Math.sin(p * 2) * 0.12,
        scale: 1 + Math.sin(p) * 0.025,
        offsetY: Math.sin(p) * -10,
        rollDeg: Math.cos(p) * 2.5,
        studioState: 'idle',
        mood: 'neutral',
        gaze: { x: Math.sin(p) * 0.35, y: Math.cos(p) * 0.2, weight: 0.7 }
      }
    }
  },
  {
    id: 'thinking3d',
    category: 'agent',
    duration: 2.8,
    sample(t) {
      const p = ((t % 2.8) / 2.8) * TAU
      return {
        yaw: 0.26 + Math.sin(p) * 0.16,
        pitch: 0.2 + Math.cos(p) * 0.08,
        scale: 1,
        offsetY: Math.sin(p) * -4,
        rollDeg: 4 + Math.sin(p) * 2,
        studioState: 'thinking',
        mood: 'neutral',
        gaze: { x: 0.45, y: -0.45, weight: 0.9 }
      }
    }
  },
  {
    id: 'working3d',
    category: 'agent',
    duration: 2.4,
    sample(t) {
      const p = ((t % 2.4) / 2.4) * TAU
      return {
        yaw: Math.sin(p) * 0.42,
        pitch: Math.cos(p * 2) * 0.14,
        scale: 1 + Math.sin(p * 2) * 0.03,
        offsetY: Math.abs(Math.sin(p)) * -6,
        rollDeg: Math.sin(p) * 3,
        studioState: 'working',
        mood: 'neutral',
        gaze: { x: Math.sin(p) * 0.6, y: 0.1, weight: 0.8 }
      }
    }
  },
  {
    id: 'listening3d',
    category: 'agent',
    duration: 2.2,
    sample(t) {
      const p = ((t % 2.2) / 2.2) * TAU
      const nod = Math.sin(p * 2) * 0.08 + Math.sin(p * 4) * 0.03
      return {
        yaw: -0.24 + Math.sin(p) * 0.06,
        pitch: -0.06 + nod,
        scale: 1.03 + Math.sin(p * 2) * 0.025,
        offsetY: Math.sin(p * 2) * -3,
        rollDeg: -7 + Math.sin(p) * 2.5,
        studioState: 'idle',
        mood: 'happy',
        gaze: { x: 0.28, y: -0.05, weight: 0.9 }
      }
    }
  },
  {
    id: 'scan3d',
    category: 'agent',
    duration: 3.0,
    sample(t) {
      const p = (t % 3.0) / 3.0
      // Smoothly dwell on left (-1), center (0), right (+1) stat screens
      const sweep = Math.sin(p * TAU) * 0.85 + Math.sin(p * TAU * 3) * 0.15
      return {
        yaw: sweep * 0.58,
        pitch: -0.34 + Math.cos(p * TAU * 2) * 0.04,
        scale: 1,
        offsetY: -6,
        rollDeg: sweep * -3.5,
        studioState: 'idle',
        mood: 'neutral',
        gaze: { x: sweep * 0.9, y: 0.85, weight: 1 }
      }
    }
  },
  {
    id: 'celebrate3d',
    category: 'reaction',
    duration: 2.6,
    sample(t) {
      const p = (t % 2.6) / 2.6
      const spin = easeInOut(Math.min(1, p * 1.4)) * TAU
      const hop = Math.abs(Math.sin(p * TAU * 2)) * -14
      return {
        yaw: spin,
        pitch: Math.sin(p * TAU * 2) * 0.16,
        scale: 1 + Math.sin(p * TAU * 2) * 0.05,
        offsetY: hop,
        rollDeg: Math.sin(p * TAU * 2) * 5,
        studioState: 'done',
        mood: 'happy'
      }
    }
  },
  {
    id: 'nod3d',
    category: 'reaction',
    duration: 1.4,
    sample(t) {
      const p = ((t % 1.4) / 1.4) * TAU
      const nod = Math.sin(p * 2) * (p < Math.PI * 1.6 ? 1 : 0.35)
      return {
        yaw: 0,
        pitch: -0.26 * nod,
        scale: 1,
        offsetY: Math.max(0, nod) * 4,
        rollDeg: 0,
        studioState: 'idle',
        mood: 'happy'
      }
    }
  },
  {
    id: 'shake3d',
    category: 'reaction',
    duration: 1.2,
    sample(t) {
      const p = (t % 1.2) / 1.2
      const damp = Math.max(0, 1 - p * 0.65)
      const osc = Math.sin(p * TAU * 3) * damp
      return {
        yaw: osc * 0.48,
        pitch: 0.05,
        scale: 1,
        offsetY: 0,
        rollDeg: osc * -4,
        studioState: 'idle',
        mood: 'neutral',
        gaze: { x: -osc * 0.5, y: 0, weight: 0.8 }
      }
    }
  },
  {
    id: 'peek3d',
    category: 'showcase',
    duration: 2.4,
    sample(t) {
      const p = (t % 2.4) / 2.4
      const side = Math.sin(p * TAU)
      return {
        yaw: side * 0.78,
        pitch: -0.14 * Math.abs(side),
        scale: 1 - Math.abs(side) * 0.04,
        offsetY: 0,
        rollDeg: side * 7,
        studioState: 'idle',
        mood: 'happy',
        gaze: { x: -side * 0.8, y: 0.05, weight: 1 }
      }
    }
  },
  {
    id: 'bounce3d',
    category: 'reaction',
    duration: 1.6,
    sample(t) {
      const p = (t % 1.6) / 1.6
      const s = Math.sin(p * TAU)
      return {
        yaw: s * 0.24,
        pitch: Math.cos(p * TAU) * 0.16,
        scale: 1 + Math.sin(p * TAU * 2) * 0.08,
        offsetY: -Math.abs(s) * 16,
        rollDeg: s * 6,
        studioState: 'idle',
        mood: 'happy'
      }
    }
  },
  {
    id: 'alert3d',
    category: 'agent',
    duration: 1.8,
    sample(t) {
      const p = ((t % 1.8) / 1.8) * TAU
      return {
        yaw: Math.sin(p * 2) * 0.22,
        pitch: 0.14 + Math.cos(p * 2) * 0.1,
        scale: 1 + Math.sin(p * 4) * 0.03,
        offsetY: 0,
        rollDeg: Math.sin(p * 2) * -4,
        studioState: 'blocked',
        mood: 'neutral'
      }
    }
  }
]

export const ANIMATION_3D_BY_ID = new Map<Anim3dId, Anim3dPreset>(
  ANIMATIONS_3D.map((a) => [a.id, a])
)

export const DEFAULT_ANIM_3D: Anim3dId = 'turntable'

export function sampleAnim3d(id: Anim3dId, t: number): Anim3dPose {
  const preset = ANIMATION_3D_BY_ID.get(id) ?? ANIMATIONS_3D[0]!
  return preset.sample(t)
}
