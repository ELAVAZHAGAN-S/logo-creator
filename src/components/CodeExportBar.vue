<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { t } from '@/i18n'
import { CODE_FORMATS, type CodeFormat } from '@/ui/codeExport'

const props = defineProps<{
  format: CodeFormat
  copied: boolean
}>()

const emit = defineEmits<{
  copy: []
  pick: [format: CodeFormat]
  view: []
}>()

const open = ref(false)
const root = ref<HTMLElement | null>(null)

const activeMeta = computed(() => CODE_FORMATS.find((f) => f.id === props.format)!)

function selectFormat(id: CodeFormat) {
  open.value = false
  emit('pick', id)
}

function openView() {
  open.value = false
  emit('view')
}

function onOutside(e: PointerEvent) {
  if (!root.value?.contains(e.target as Node)) open.value = false
}

watch(open, (on) => {
  if (on) window.addEventListener('pointerdown', onOutside)
  else window.removeEventListener('pointerdown', onOutside)
})

onBeforeUnmount(() => window.removeEventListener('pointerdown', onOutside))
</script>

<template>
  <div ref="root" class="relative" @keydown.esc="open = false">
    <div
      class="flex overflow-hidden rounded-xl bg-[var(--ink)] text-[var(--paper)] shadow-sm transition"
    >
      <button
        type="button"
        class="flex cursor-pointer items-center gap-2 py-2.5 pr-3 pl-3.5 text-sm font-medium transition hover:bg-white/10"
        :aria-label="`${t('code.copy')} (${activeMeta.label})`"
        :title="t('code.copy')"
        @click="emit('copy')"
      >
        <svg
          v-if="copied"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <g fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.5 12.5L10.5 14.5L15.5 9.5" />
          </g>
        </svg>
        <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect
            x="9"
            y="9"
            width="11"
            height="11"
            rx="2"
            stroke="currentColor"
            stroke-width="1.6"
          />
          <path
            d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
        {{ copied ? t('code.copied') : activeMeta.label }}
      </button>

      <div class="w-px self-stretch bg-current opacity-25"></div>

      <button
        type="button"
        class="flex cursor-pointer items-center px-2.5 transition hover:bg-white/10"
        :aria-label="t('export.more')"
        aria-haspopup="true"
        :aria-expanded="open"
        @click="open = !open"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          aria-hidden="true"
          class="transition-transform"
          :class="open && 'rotate-180'"
        >
          <path
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M19 9L12 15L5 9"
          />
        </svg>
      </button>
    </div>

    <div
      v-if="open"
      class="absolute right-0 bottom-full z-10 mb-2 w-60 rounded-xl border border-[var(--line)] bg-[var(--paper)] p-1 shadow-lg"
    >
      <button
        v-for="f in CODE_FORMATS"
        :key="f.id"
        type="button"
        class="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition hover:bg-black/5"
        :class="f.id === format ? 'font-medium text-[var(--ink)]' : 'text-[var(--muted)]'"
        @click="selectFormat(f.id)"
      >
        <span>{{ f.label }}</span>
        <span class="text-xs opacity-60">{{ f.filename }}</span>
      </button>
      <div class="my-1 h-px bg-[var(--line)]"></div>
      <button
        type="button"
        class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--ink)] transition hover:bg-black/5"
        @click="openView"
      >
        <span>{{ t('code.viewCode') }}</span>
      </button>
    </div>
  </div>
</template>
