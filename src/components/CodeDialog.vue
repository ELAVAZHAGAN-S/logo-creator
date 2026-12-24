<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { t } from '@/i18n'
import type { Anim3dId } from '@/bot/animations3d'
import type { MaterialId } from '@/bot/materials'
import { telecharge } from '@/ui/capture'
import { CODE_FORMATS, generateComponentCode, type CodeFormat } from '@/ui/codeExport'
import { useModalDialog } from '@/ui/useModalDialog'

const props = defineProps<{
  shape: string
  color: string
  eyeColor: string
  eyeScale: number
  expression: string
  material?: MaterialId
  depth?: number
  yaw?: number
  pitch?: number
  anim3d?: Anim3dId | null
}>()

const open = defineModel<boolean>('open', { required: true })
const format = defineModel<CodeFormat>('format', { required: true })

const followCursor = ref(true)
const autoBlink = ref(true)
const idleBreath = ref(true)
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const boite = useTemplateRef<HTMLDialogElement>('boite')
useModalDialog(open, boite)

const code = computed(() =>
  generateComponentCode(format.value, {
    shape: props.shape,
    color: props.color,
    eyeColor: props.eyeColor,
    eyeScale: props.eyeScale,
    expression: props.expression,
    material: props.material,
    depth: props.depth,
    yaw: props.yaw,
    pitch: props.pitch,
    anim3d: props.anim3d,
    followCursor: followCursor.value,
    autoBlink: autoBlink.value,
    idleBreath: idleBreath.value
  })
)

const activeMeta = computed(() => CODE_FORMATS.find((f) => f.id === format.value)!)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(code.value)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = false), 1600)
  } catch {
    // clipboard refused
  }
}

function downloadCode() {
  const blob = new Blob([code.value], { type: 'text/plain;charset=utf-8' })
  telecharge(blob, activeMeta.value.filename)
}
</script>

<template>
  <dialog
    ref="boite"
    class="dialogue m-auto w-[min(44rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 text-[var(--ink)] shadow-xl"
    :aria-label="t('code.title')"
    @close="open = false"
  >
    <div class="flex flex-col gap-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="text-sm font-semibold">{{ t('code.title') }}</h2>
          <p class="mt-0.5 text-xs text-[var(--muted)]">{{ t('code.subtitle') }}</p>
        </div>
        <button
          type="button"
          class="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-black/5 hover:text-[var(--ink)]"
          :aria-label="t('dialog.cancel')"
          @click="open = false"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path
              d="M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="f in CODE_FORMATS"
          :key="f.id"
          type="button"
          class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition"
          :class="
            format === f.id
              ? 'bg-[var(--ink)] text-[var(--paper)]'
              : 'bg-[var(--paper)] text-[var(--muted)] hover:text-[var(--ink)]'
          "
          @click="format = f.id"
        >
          {{ f.label }}
        </button>
      </div>

      <div class="flex flex-wrap gap-4 text-xs text-[var(--ink)]">
        <label class="flex cursor-pointer items-center gap-1.5">
          <input v-model="followCursor" type="checkbox" class="accent-[var(--ink)]" />
          <span>{{ t('code.followCursor') }}</span>
        </label>
        <label class="flex cursor-pointer items-center gap-1.5">
          <input v-model="autoBlink" type="checkbox" class="accent-[var(--ink)]" />
          <span>{{ t('code.autoBlink') }}</span>
        </label>
        <label class="flex cursor-pointer items-center gap-1.5">
          <input v-model="idleBreath" type="checkbox" class="accent-[var(--ink)]" />
          <span>{{ t('code.idleBreath') }}</span>
        </label>
      </div>

      <pre
        class="max-h-72 overflow-auto rounded-xl border border-[var(--line)] bg-[#0f1117] p-3.5 font-mono text-[11px] leading-relaxed text-zinc-100"
      ><code>{{ code }}</code></pre>

      <div class="flex items-center justify-end gap-2">
        <button
          type="button"
          class="h-8 cursor-pointer rounded-lg border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--muted)]"
          @click="downloadCode"
        >
          {{ t('code.download') }} ({{ activeMeta.filename }})
        </button>
        <button
          type="button"
          class="h-8 cursor-pointer rounded-lg bg-[var(--ink)] px-3 text-xs font-medium text-[var(--paper)] transition hover:opacity-90"
          @click="copyCode"
        >
          {{ copied ? t('code.copied') : t('code.copy') }}
        </button>
      </div>
    </div>
  </dialog>
</template>
