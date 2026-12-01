<script setup lang="ts">
import { computed } from 'vue'
import { COLORS, DEFAULT_EYE_COLOR, isHexColor, resolveColor } from '@/bot/skins'
import { t } from '@/i18n'

const props = withDefaults(
  defineProps<{
    allowAuto?: boolean
  }>(),
  {
    allowAuto: false
  }
)

const model = defineModel<string>({ required: true })

const isCustom = computed(() => isHexColor(model.value))

const pickerValue = computed(() => {
  if (isHexColor(model.value)) return model.value.toLowerCase()
  if (model.value === DEFAULT_EYE_COLOR) return '#ffffff'
  return resolveColor(model.value)
})

const customIconColor = computed(() => {
  if (!isCustom.value) return undefined
  const hex = pickerValue.value
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#0a0a0c' : '#ffffff'
})

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.value) model.value = target.value.toLowerCase()
}
</script>

<template>
  <div class="mt-2 grid grid-cols-6 gap-1.5">
    <button
      v-if="props.allowAuto"
      type="button"
      class="flex aspect-square cursor-pointer items-center justify-center rounded-full border-2 transition"
      :class="
        model === DEFAULT_EYE_COLOR
          ? 'border-[var(--ink)]'
          : 'border-transparent hover:border-[var(--line)]'
      "
      :aria-label="t('panel.eyeColorAuto')"
      :aria-pressed="model === DEFAULT_EYE_COLOR"
      :title="t('panel.eyeColorAuto')"
      @click="model = DEFAULT_EYE_COLOR"
    >
      <span
        class="relative block h-[78%] w-[78%] overflow-hidden rounded-full bg-[var(--paper)] ring-1 ring-black/15 ring-inset"
      >
        <span
          class="absolute inset-0 m-auto h-px w-[120%] -rotate-45 bg-[var(--muted)]/70"
          aria-hidden="true"
        />
      </span>
    </button>

    <button
      v-for="c in COLORS"
      :key="c.id"
      type="button"
      class="flex aspect-square cursor-pointer items-center justify-center rounded-full border-2 transition"
      :class="
        c.id === model ? 'border-[var(--ink)]' : 'border-transparent hover:border-[var(--line)]'
      "
      :aria-label="t(`colors.${c.id}`)"
      :aria-pressed="c.id === model"
      @click="model = c.id"
    >
      <!-- liseré interne : sinon la pastille creme disparait sur fond clair -->
      <span
        class="block h-[78%] w-[78%] rounded-full ring-1 ring-black/10 ring-inset"
        :style="{ background: c.hex }"
      />
    </button>

    <label
      class="relative flex aspect-square cursor-pointer items-center justify-center rounded-full border-2 transition"
      :class="
        isCustom ? 'border-[var(--ink)]' : 'border-transparent hover:border-[var(--line)]'
      "
      :title="t('panel.customColor')"
    >
      <input
        type="color"
        class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        :value="pickerValue"
        :aria-label="t('panel.customColor')"
        @input="onInput"
      />
      <span
        class="pointer-events-none flex h-[78%] w-[78%] items-center justify-center rounded-full transition"
        :class="
          isCustom
            ? 'ring-1 ring-black/10 ring-inset'
            : 'border border-dashed border-[var(--line)] bg-[var(--paper)] text-[var(--muted)]'
        "
        :style="
          isCustom
            ? { background: pickerValue, color: customIconColor }
            : undefined
        "
      >
        <svg class="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M8 3.25v9.5M3.25 8h9.5"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
          />
        </svg>
      </span>
    </label>
  </div>
</template>
