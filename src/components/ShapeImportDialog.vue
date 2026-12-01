<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import BloubBot from '@/components/BloubBot.vue'
import { setCustomEyeOffset } from '@/bot/eyefit'
import { CUSTOM_SHAPE_BY_ID, type CustomShape } from '@/bot/skins'
import { t } from '@/i18n'
import { extractShapeFromFile } from '@/ui/imageShape'
import { useModalDialog } from '@/ui/useModalDialog'

const props = defineProps<{
  editing?: CustomShape | null
  color: string
  eyeColor: string
  eyeScale?: number
  expression: string
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ add: [shape: CustomShape] }>()

const boite = useTemplateRef<HTMLDialogElement>('boite')
useModalDialog(open, boite)

const PREVIEW_ID = '__shape-import-preview__'

const name = ref('')
const radii = ref<number[] | null>(null)
const eyeX = ref(0)
const eyeY = ref(0)
const error = ref(false)
const dragging = ref(false)
const previewKey = ref(0)

watch(open, (isOpen) => {
  if (!isOpen) {
    CUSTOM_SHAPE_BY_ID.delete(PREVIEW_ID)
    return
  }
  error.value = false
  dragging.value = false
  if (props.editing) {
    name.value = props.editing.name
    radii.value = [...props.editing.radii]
    eyeX.value = props.editing.eyeOffset?.x ?? 0
    eyeY.value = props.editing.eyeOffset?.y ?? 0
    syncPreview()
  } else {
    name.value = ''
    radii.value = null
    eyeX.value = 0
    eyeY.value = 0
  }
})

function syncPreview() {
  if (!radii.value) return
  CUSTOM_SHAPE_BY_ID.set(PREVIEW_ID, {
    id: PREVIEW_ID,
    name: name.value || 'Custom',
    radii: radii.value,
    eyeOffset: { x: eyeX.value, y: eyeY.value }
  })
  setCustomEyeOffset(radii.value, { x: eyeX.value, y: eyeY.value })
  previewKey.value++
}

watch([eyeX, eyeY], syncPreview)

async function processFile(file: File | undefined) {
  if (!file) return
  error.value = false
  try {
    const extracted = await extractShapeFromFile(file)
    name.value = extracted.name
    radii.value = extracted.radii
    eyeX.value = 0
    eyeY.value = 0
    syncPreview()
  } catch {
    radii.value = null
    error.value = true
  }
}

async function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  await processFile(file)
}

async function onDrop(event: DragEvent) {
  dragging.value = false
  const file = event.dataTransfer?.files?.[0]
  await processFile(file)
}

function resetEyes() {
  eyeX.value = 0
  eyeY.value = 0
}

function confirm() {
  if (!radii.value) return
  const hasOffset = eyeX.value !== 0 || eyeY.value !== 0
  emit('add', {
    id: props.editing?.id ?? `custom-${Date.now().toString(36)}`,
    name: name.value.trim() || 'Custom',
    radii: radii.value,
    ...(hasOffset ? { eyeOffset: { x: eyeX.value, y: eyeY.value } } : {})
  })
  open.value = false
}
</script>

<template>
  <dialog
    ref="boite"
    class="dialogue m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-[var(--ink)] shadow-xl"
    :aria-label="props.editing ? t('panel.editShape') : t('panel.importShape')"
    @close="open = false"
  >
    <form class="flex flex-col gap-4" @submit.prevent="confirm">
      <div class="flex flex-col gap-1">
        <h2 class="text-sm font-semibold">
          {{ props.editing ? t('panel.editShape') : t('panel.importShape') }}
        </h2>
        <p class="text-xs text-[var(--muted)]">
          {{ props.editing ? t('panel.editShapeDetail') : t('panel.importShapeDetail') }}
        </p>
        <ul
          v-if="!props.editing"
          class="mt-1 list-disc space-y-0.5 pl-4 text-[11px] leading-snug font-medium text-red-600"
        >
          <li>{{ t('panel.importRuleOne') }}</li>
          <li>{{ t('panel.importRuleSize') }}</li>
          <li>{{ t('panel.importRuleConnected') }}</li>
        </ul>
      </div>

      <label
        class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-center text-xs transition"
        :class="[
          radii ? 'min-h-16 py-3' : 'min-h-40 py-8',
          dragging
            ? 'border-[var(--ink)] bg-black/[0.04] text-[var(--ink)]'
            : 'border-[var(--line)] text-[var(--muted)] hover:border-[var(--muted)] hover:text-[var(--ink)]'
        ]"
        @dragenter.prevent="dragging = true"
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="onDrop"
      >
        <input
          type="file"
          accept="image/*"
          class="sr-only"
          @change="onFileChange"
        />
        <svg class="h-6 w-6 opacity-75" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>{{ t('panel.importChooseFile') }}</span>
      </label>

      <p v-if="error" class="text-xs text-red-600">{{ t('panel.importError') }}</p>

      <template v-if="radii">
        <div class="flex items-center justify-center rounded-xl bg-[var(--paper)] py-2">
          <BloubBot
            :key="previewKey"
            :size="136"
            :shape="PREVIEW_ID"
            :color="props.color"
            :eye-color="props.eyeColor"
            :eye-scale="props.eyeScale"
            :expression="props.expression"
            :frozen-at="1"
          />
        </div>

        <label class="flex flex-col gap-1 text-xs">
          <span class="font-medium text-[var(--muted)]">{{ t('panel.importName') }}</span>
          <input
            v-model="name"
            type="text"
            maxlength="24"
            class="h-8 rounded-lg border border-[var(--line)] bg-white px-2.5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
          />
        </label>

        <div class="flex flex-col gap-2">
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-[var(--muted)]">
              {{ t('panel.importEyeX') }} ({{ eyeX.toFixed(2) }})
            </span>
            <button
              v-if="eyeX !== 0 || eyeY !== 0"
              type="button"
              class="cursor-pointer text-[var(--muted)] underline underline-offset-2 hover:text-[var(--ink)]"
              @click="resetEyes"
            >
              {{ t('panel.importResetEyes') }}
            </button>
          </div>
          <input
            v-model.number="eyeX"
            type="range"
            min="-0.45"
            max="0.45"
            step="0.02"
            class="w-full accent-[var(--ink)]"
          />

          <span class="text-xs font-medium text-[var(--muted)]">
            {{ t('panel.importEyeY') }} ({{ eyeY.toFixed(2) }})
          </span>
          <input
            v-model.number="eyeY"
            type="range"
            min="-0.45"
            max="0.45"
            step="0.02"
            class="w-full accent-[var(--ink)]"
          />
        </div>
      </template>

      <div class="flex justify-end gap-2 pt-1">
        <button
          type="button"
          class="h-8 cursor-pointer rounded-lg px-3 text-xs text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--ink)]"
          @click="open = false"
        >
          {{ t('dialog.cancel') }}
        </button>
        <button
          type="submit"
          :disabled="!radii"
          class="h-8 cursor-pointer rounded-lg bg-[var(--ink)] px-3 text-xs text-[var(--paper)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {{ props.editing ? t('panel.saveShape') : t('panel.importConfirm') }}
        </button>
      </div>
    </form>
  </dialog>
</template>
