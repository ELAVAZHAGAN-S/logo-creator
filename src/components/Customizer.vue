<script setup lang="ts">
import BotTile from '@/components/BotTile.vue'
import ColorPicker from '@/components/ColorPicker.vue'
import { EXPRESSIONS } from '@/bot/expressions'
import { DEFAULT_DEPTH, MATERIALS, MAX_DEPTH, MIN_DEPTH, type MaterialId } from '@/bot/materials'
import { SHAPES, type CustomShape } from '@/bot/skins'
import { t } from '@/i18n'

defineProps<{
  customShapes: CustomShape[]
}>()

const emit = defineEmits<{
  importShape: []
  editShape: [shape: CustomShape]
  removeShape: [id: string]
}>()

const shape = defineModel<string>('shape', { required: true })
const color = defineModel<string>('color', { required: true })
const eyeColor = defineModel<string>('eyeColor', { required: true })
const eyeScale = defineModel<number>('eyeScale', { required: true })
const expression = defineModel<string>('expression', { required: true })
const material = defineModel<MaterialId>('material', { required: true })
const depth = defineModel<number>('depth', { required: true })
const bgColor = defineModel<string>('bgColor', { required: true })

/**
 * Les vignettes sont figees a la meme date que la pose de repos : elles montrent
 * la forme et le visage tels qu'ils apparaitront, pas un aplat abstrait.
 */
const PREVIEW_AT = 1
</script>

<template>
  <div>
    <div data-tour="shapes">
      <h2 class="text-sm font-semibold">{{ t('panel.shape') }}</h2>
    <div class="mt-2 grid grid-cols-4 gap-1.5">
      <BotTile
        v-for="s in SHAPES"
        :key="s.id"
        :label="t(`shapes.${s.id}`)"
        :selected="s.id === shape"
        :shape="s.id"
        :color="color"
        :eye-color="eyeColor"
        :eye-scale="eyeScale"
        :expression="expression"
        :material="material"
        :depth="depth"
        :frozen-at="PREVIEW_AT"
        @click="shape = s.id"
      />

      <div v-for="cs in customShapes" :key="cs.id" class="group relative">
        <BotTile
          class="w-full"
          :label="cs.name"
          :selected="cs.id === shape"
          :shape="cs.id"
          :color="color"
          :eye-color="eyeColor"
          :expression="expression"
          :material="material"
          :depth="depth"
          :frozen-at="PREVIEW_AT"
          @click="shape = cs.id"
        />
        <button
          type="button"
          class="absolute top-1 left-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[var(--ink)] opacity-0 shadow-sm ring-1 ring-black/10 transition group-hover:opacity-100 hover:bg-white focus-visible:opacity-100"
          :aria-label="t('panel.editCustomShape', { name: cs.name })"
          :title="t('panel.editCustomShape', { name: cs.name })"
          @click.stop="emit('editShape', cs)"
        >
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M11.5 2.5a1.5 1.5 0 0 1 2.12 2.12L5.5 12.75l-3 .75.75-3L11.5 2.5Z"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          class="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-500 text-white opacity-0 shadow-sm transition group-hover:opacity-100 hover:bg-red-600 focus-visible:opacity-100"
          :aria-label="t('panel.removeCustomShape', { name: cs.name })"
          :title="t('panel.removeCustomShape', { name: cs.name })"
          @click.stop="emit('removeShape', cs.id)"
        >
          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 4.5h10M6.25 4.5V3a.75.75 0 0 1 .75-.75h2a.75.75 0 0 1 .75.75v1.5m-5 0 .6 8a1 1 0 0 0 1 .92h3.3a1 1 0 0 0 1-.92l.6-8"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>

      <button
        type="button"
        class="flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[var(--line)] p-1 text-[var(--muted)] transition hover:border-[var(--muted)] hover:text-[var(--ink)]"
        :aria-label="t('panel.importShape')"
        :title="t('panel.importShape')"
        @click="emit('importShape')"
      >
        <svg class="h-5 w-5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 3.25v9.5M3.25 8h9.5"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>
    </div>

    <div data-tour="material" class="mt-5">
      <h2 class="text-sm font-semibold">{{ t('panel.material') }}</h2>
      <div class="mt-2 grid grid-cols-4 gap-1.5">
        <BotTile
          v-for="m in MATERIALS"
          :key="m"
          :label="t(`materials.${m}`)"
          :selected="m === material"
          :shape="shape"
          :color="color"
          :eye-color="eyeColor"
          :eye-scale="eyeScale"
          :expression="expression"
          :material="m"
          :depth="depth"
          :frozen-at="PREVIEW_AT"
          @click="material = m"
        />
      </div>
    </div>

    <div v-if="material !== 'flat'" class="mt-4">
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

    <div v-if="material === 'flat' || material === '3d'" data-tour="expressions" class="mt-5">
      <h2 class="text-sm font-semibold">{{ t('panel.expression') }}</h2>
    <div class="mt-2 grid grid-cols-4 gap-1.5">
      <BotTile
        v-for="e in EXPRESSIONS"
        :key="e.id"
        :label="t(`expressions.${e.id}`)"
        :selected="e.id === expression"
        :shape="shape"
        :color="color"
        :eye-color="eyeColor"
        :eye-scale="eyeScale"
        :expression="e.id"
        :frozen-at="PREVIEW_AT"
        @click="expression = e.id"
      />
    </div>

    </div>

    <div data-tour="color" class="mt-5">
      <h2 class="text-sm font-semibold">{{ t('panel.color') }}</h2>
      <ColorPicker v-model="color" />
    </div>

    <div data-tour="eye-color" class="mt-5">
      <h2 class="text-sm font-semibold">{{ t('panel.eyeColor') }}</h2>
      <ColorPicker v-model="eyeColor" allow-auto />
    </div>

    <div data-tour="bg-color" class="mt-5">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold">{{ t('panel.bgColor') }}</h2>
        <button
          v-if="bgColor !== '#f9f9f9'"
          type="button"
          class="cursor-pointer text-xs text-[var(--muted)] underline underline-offset-2 hover:text-[var(--ink)]"
          @click="bgColor = '#f9f9f9'"
        >
          {{ t('panel.resetRotation') }}
        </button>
      </div>
      <ColorPicker v-model="bgColor" />
    </div>

    <div data-tour="eye-size" class="mt-5">
      <div class="flex items-center justify-between">
      <h2 class="text-sm font-semibold">{{ t('panel.eyeSize') }}</h2>
      <button
        v-if="eyeScale !== 1"
        type="button"
        class="cursor-pointer text-xs text-[var(--muted)] underline underline-offset-2 hover:text-[var(--ink)]"
        @click="eyeScale = 1"
      >
        {{ Math.round(eyeScale * 100) }}% · {{ t('panel.importResetEyes') }}
      </button>
      <span v-else class="text-xs tabular-nums text-[var(--muted)]">100%</span>
    </div>
      <input
        v-model.number="eyeScale"
        type="range"
        min="0.5"
        max="1.8"
        step="0.05"
        :aria-label="t('panel.eyeSize')"
        class="mt-2 w-full cursor-pointer accent-[var(--ink)]"
      />
    </div>
  </div>
</template>
