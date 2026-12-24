<script setup lang="ts">
import { ANIMATIONS_3D, type Anim3dId } from '@/bot/animations3d'
import { DEFAULT_DEPTH, MAX_DEPTH, MIN_DEPTH, type MaterialId } from '@/bot/materials'
import { t } from '@/i18n'

const MATERIALS_3D: readonly MaterialId[] = ['3d', 'glass', 'fluffy']
const SPEEDS = [0.5, 1, 1.5, 2] as const

const anim3d = defineModel<Anim3dId>('anim3d', { required: true })
const playing = defineModel<boolean>('playing', { required: true })
const speed = defineModel<number>('speed', { required: true })
const material = defineModel<MaterialId>('material', { required: true })
const depth = defineModel<number>('depth', { required: true })
const followCursor = defineModel<boolean>('followCursor', { required: true })

const emit = defineEmits<{
  copyCode: []
}>()
</script>

<template>
  <div data-tour="anim3d-panel" class="space-y-5">
    <div>
      <h2 class="text-sm font-semibold">{{ t('panel.material') }}</h2>
      <div class="mt-2 grid grid-cols-3 gap-1.5">
        <button
          v-for="m in MATERIALS_3D"
          :key="m"
          type="button"
          class="cursor-pointer rounded-xl border-2 px-2 py-2 text-xs font-medium transition"
          :class="
            material === m
              ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
              : 'border-[var(--line)] text-[var(--ink)] hover:border-[var(--muted)]'
          "
          @click="material = m"
        >
          {{ t(`materials.${m}`) }}
        </button>
      </div>
    </div>

    <div>
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold">{{ t('panel.depth') }}</h2>
        <button
          v-if="depth !== DEFAULT_DEPTH"
          type="button"
          class="cursor-pointer text-xs text-[var(--muted)] underline underline-offset-2 hover:text-[var(--ink)]"
          @click="depth = DEFAULT_DEPTH"
        >
          {{ depth }} · {{ t('panel.resetRotation') }}
        </button>
        <span v-else class="text-xs tabular-nums text-[var(--muted)]">{{ depth }}</span>
      </div>
      <input
        v-model.number="depth"
        type="range"
        :min="MIN_DEPTH"
        :max="MAX_DEPTH"
        step="1"
        :aria-label="t('panel.depth')"
        class="mt-2 w-full cursor-pointer accent-[var(--ink)]"
      />
    </div>

    <div>
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold">{{ t('anim3d.playback') }}</h2>
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--ink)]"
          @click="playing = !playing"
        >
          {{ playing ? t('anim3d.pause') : t('anim3d.play') }}
        </button>
      </div>
      <div class="mt-2 grid grid-cols-4 gap-1.5">
        <button
          v-for="s in SPEEDS"
          :key="s"
          type="button"
          class="cursor-pointer rounded-lg border py-1 text-xs tabular-nums transition"
          :class="
            speed === s
              ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
              : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--muted)] hover:text-[var(--ink)]'
          "
          @click="speed = s"
        >
          {{ s }}×
        </button>
      </div>
      <label class="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-[var(--ink)] select-none">
        <input v-model="followCursor" type="checkbox" class="accent-[var(--ink)]" />
        {{ t('anim3d.followCursor') }}
      </label>
    </div>

    <div>
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold">{{ t('anim3d.title') }}</h2>
        <button
          type="button"
          class="cursor-pointer text-xs text-[var(--muted)] underline underline-offset-2 hover:text-[var(--ink)]"
          @click="emit('copyCode')"
        >
          {{ t('anim3d.copyCode') }}
        </button>
      </div>

      <div class="mt-2 grid grid-cols-2 gap-1.5">
        <button
          v-for="a in ANIMATIONS_3D"
          :key="a.id"
          type="button"
          class="flex cursor-pointer flex-col items-start gap-1 rounded-xl border-2 p-2.5 text-left transition"
          :class="
            anim3d === a.id
              ? 'border-[var(--ink)] bg-[var(--ink)]/5'
              : 'border-[var(--line)] hover:border-[var(--muted)]'
          "
          @click="anim3d = a.id; playing = true"
        >
          <div class="flex w-full items-center justify-between gap-1">
            <span class="text-xs font-semibold text-[var(--ink)]">
              {{ t(`anim3d.items.${a.id}.name`) }}
            </span>
            <span class="rounded bg-black/5 px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
              {{ t(`anim3d.categories.${a.category}`) }}
            </span>
          </div>
          <span class="text-[11px] leading-snug text-[var(--muted)]">
            {{ t(`anim3d.items.${a.id}.desc`) }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>
