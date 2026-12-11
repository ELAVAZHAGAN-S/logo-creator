<script setup lang="ts">
import BloubBot from '@/components/BloubBot.vue'
import { DEFAULT_EXPRESSION } from '@/bot/expressions'
import { DEFAULT_DEPTH, DEFAULT_MATERIAL, type MaterialId } from '@/bot/materials'
import { DEFAULT_COLOR, DEFAULT_EYE_COLOR, DEFAULT_SHAPE } from '@/bot/skins'
import type { StateId } from '@/bot/states'

/**
 * Vignette cliquable de la barre de droite : un bot fige, son nom dessous, une
 * bordure quand elle est retenue. Sert aux formes, aux expressions et aux
 * animations — les trois grilles doivent rester identiques a l'oeil, d'ou le
 * composant partage plutot que la meme chaine de classes recopiee.
 *
 * `frozenAt` est obligatoire : une vignette animee ferait tourner autant de
 * boucles rAF qu'il y a de cases.
 */
withDefaults(
  defineProps<{
    label: string
    selected: boolean
    frozenAt: number
    state?: StateId
    shape?: string
    color?: string
    eyeColor?: string
    eyeScale?: number
    expression?: string
    material?: MaterialId
    depth?: number
    size?: number
  }>(),
  {
    state: 'idle',
    shape: DEFAULT_SHAPE,
    color: DEFAULT_COLOR,
    eyeColor: DEFAULT_EYE_COLOR,
    eyeScale: 1,
    expression: DEFAULT_EXPRESSION,
    material: DEFAULT_MATERIAL,
    depth: DEFAULT_DEPTH,
    size: 60
  }
)
</script>

<template>
  <button
    type="button"
    class="flex cursor-pointer flex-col items-center rounded-xl border-2 p-1 transition"
    :class="selected ? 'border-[var(--ink)]' : 'border-transparent hover:border-[var(--line)]'"
    :aria-label="label"
    :aria-pressed="selected"
  >
    <BloubBot
      :state="state"
      :size="size"
      :shape="shape"
      :color="color"
      :eye-color="eyeColor"
      :eye-scale="eyeScale"
      :expression="expression"
      :material="material"
      :depth="depth"
      :frozen-at="frozenAt"
    />
    <!-- 12 px : en dessous, une legende n'est plus lisible pour tout le monde -->
    <span class="text-center text-xs leading-tight text-[var(--muted)]">{{ label }}</span>
  </button>
</template>
