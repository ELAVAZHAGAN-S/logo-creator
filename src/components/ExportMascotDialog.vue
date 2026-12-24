<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { t } from '@/i18n'

const mascotAssetUrl = '/export-mascot.gif'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    progress: number
    shape?: string
    color?: string
    eyeColor?: string
    eyeScale?: number
    material?: string
    depth?: number
    canCancel?: boolean
  }>(),
  {
    canCancel: false
  }
)

const emit = defineEmits<{ cancel: [] }>()

const FACT_KEYS = [
  'exporting.fact1',
  'exporting.fact2',
  'exporting.fact3',
  'exporting.fact4',
  'exporting.fact5'
] as const

const factIdx = ref(0)
let factTimer: ReturnType<typeof setInterval> | undefined

const canvasRef = ref<HTMLCanvasElement | null>(null)
const hasMultiFrame = ref(false)
let frames: ImageBitmap[] = []
let displayedProgress = 0
let scrubRaf = 0

async function loadTimelineFrames() {
  if (frames.length > 0 || typeof ImageDecoder === 'undefined') return
  try {
    const res = await fetch(mascotAssetUrl)
    const buf = await res.arrayBuffer()
    const decoder = new ImageDecoder({ data: buf, type: 'image/gif' })
    await decoder.tracks.ready
    const count = decoder.tracks.selectedTrack?.frameCount ?? 1
    if (count <= 1) {
      decoder.close()
      return
    }
    const decoded: ImageBitmap[] = []
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i })
      decoded.push(await createImageBitmap(image))
      image.close()
    }
    decoder.close()
    frames = decoded
    hasMultiFrame.value = frames.length > 1
    displayedProgress = props.progress
    drawFrameForProgress(displayedProgress)
  } catch {
    hasMultiFrame.value = false
  }
}

function tickScrub() {
  scrubRaf = 0
  if (!hasMultiFrame.value || !props.open) return
  const target = Math.max(0, Math.min(1, props.progress))
  if (target >= 1) {
    // At 100%, step cleanly into the final Success frame
    displayedProgress = 1
    drawFrameForProgress(1)
    return
  }
  const diff = target - displayedProgress
  if (Math.abs(diff) < 0.002) {
    displayedProgress = target
    drawFrameForProgress(displayedProgress)
    return
  }
  // If progress restarted (e.g. loop reset), jump cleanly; otherwise ease smoothly through typing frames
  displayedProgress = diff < -0.5 ? target : displayedProgress + diff * 0.22
  drawFrameForProgress(displayedProgress)
  scrubRaf = requestAnimationFrame(tickScrub)
}

function drawFrameForProgress(p: number) {
  const canvas = canvasRef.value
  if (!canvas || frames.length === 0) return
  const clamped = Math.max(0, Math.min(1, p))
  const lastIdx = frames.length - 1
  // Keep 0..99% strictly within the typing frames; reveal the final Success frame only at 100%
  const typingEnd = Math.max(0, frames.length - 4)
  const idx =
    clamped >= 1
      ? lastIdx
      : Math.min(typingEnd, Math.floor((clamped / 0.99) * typingEnd))
  const bmp = frames[idx]
  if (!bmp) return
  if (canvas.width !== bmp.width || canvas.height !== bmp.height) {
    canvas.width = bmp.width
    canvas.height = bmp.height
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bmp, 0, 0)
}

watch(
  () => props.progress,
  () => {
    if (hasMultiFrame.value && !scrubRaf) {
      scrubRaf = requestAnimationFrame(tickScrub)
    }
  }
)

watch(
  () => props.open,
  (isOpen) => {
    clearInterval(factTimer)
    cancelAnimationFrame(scrubRaf)
    scrubRaf = 0
    if (isOpen) {
      displayedProgress = props.progress
      void loadTimelineFrames()
      factIdx.value = Math.floor(Math.random() * FACT_KEYS.length)
      factTimer = setInterval(() => {
        factIdx.value = (factIdx.value + 1) % FACT_KEYS.length
      }, 2200)
    } else if (frames.length > 0) {
      for (const bmp of frames) bmp.close()
      frames = []
      hasMultiFrame.value = false
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearInterval(factTimer)
  cancelAnimationFrame(scrubRaf)
  for (const bmp of frames) bmp.close()
  frames = []
})

const pct = computed(() => Math.max(0, Math.min(100, Math.round(props.progress * 100))))
const isSuccess = computed(() => pct.value >= 100)
const factText = computed(() => t(FACT_KEYS[factIdx.value]!))
const moodLine = computed(() => {
  if (isSuccess.value) return t('exporting.almostDone')
  if (pct.value >= 45) return t('exporting.halfway')
  return t('exporting.starting')
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--paper)]/95 p-6 text-center text-[var(--ink)] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
    >
      <div class="flex w-full max-w-md flex-col items-center">
        <!-- Mascot GIF / timeline-scrubbed canvas -->
        <canvas
          v-show="hasMultiFrame"
          ref="canvasRef"
          class="h-auto max-h-60 w-auto max-w-full object-contain"
        />
        <img
          v-if="!hasMultiFrame"
          :src="mascotAssetUrl"
          alt=""
          class="h-auto max-h-60 w-auto max-w-full object-contain"
        />

        <h2 class="mt-4 text-lg font-semibold tracking-tight">{{ title }}</h2>
        <p class="mt-1 text-xs font-medium text-[var(--ink)]/75">{{ moodLine }}</p>

        <!-- Progress bar underneath -->
        <div class="mt-4 w-full">
          <div
            class="h-2.5 w-full overflow-hidden rounded-full bg-[var(--line)]"
            role="progressbar"
            :aria-valuenow="pct"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full transition-[width] duration-200 ease-out"
              :class="isSuccess ? 'bg-emerald-500' : 'bg-[var(--ink)]'"
              :style="{ width: `${pct}%` }"
            />
          </div>
          <div class="mt-1.5 flex items-center justify-between text-xs tabular-nums text-[var(--muted)]">
            <span>{{ isSuccess ? t('exporting.success') : t('exporting.rendering') }}</span>
            <span>{{ pct }}%</span>
          </div>
        </div>

        <p class="mt-4 min-h-[2.5rem] w-full rounded-xl bg-black/[0.04] px-4 py-2.5 text-xs leading-relaxed text-[var(--muted)]">
          {{ factText }}
        </p>

        <button
          v-if="canCancel"
          type="button"
          class="mt-4 cursor-pointer rounded-lg border border-[var(--line)] px-4 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
          @click="emit('cancel')"
        >
          {{ t('dialog.cancel') }}
        </button>
      </div>
    </div>
  </Teleport>
</template>
